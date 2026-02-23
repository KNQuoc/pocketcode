import express from "express";
import cors from "cors";
import { createServer } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { readdir, stat, readFile } from "fs/promises";
import { execSync } from "child_process";
import { join, resolve } from "path";
import type { Session, FileEntry, WsMessage } from "@pocketcode/shared";

// ── State ──

const sessions = new Map<string, Session>();
const wsClients = new Set<WebSocket>();

// ── Express App ──

export function createApp(token: string): express.Express {
  const app = express();
  app.use(cors());
  app.use(express.json());

  // Auth middleware
  const auth: express.RequestHandler = (req, res, next) => {
    const header = req.headers.authorization;
    if (header !== `Bearer ${token}`) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }
    next();
  };

  app.use("/api", auth);

  // ── Sessions ──

  app.get("/api/sessions", (_req, res) => {
    res.json([...sessions.values()]);
  });

  app.get("/api/sessions/:id", (req, res) => {
    const session = sessions.get(req.params.id);
    if (!session) {
      res.status(404).json({ error: "Session not found" });
      return;
    }
    res.json(session);
  });

  app.post("/api/sessions/:id/input", (req, res) => {
    const session = sessions.get(req.params.id);
    if (!session) {
      res.status(404).json({ error: "Session not found" });
      return;
    }
    const { input } = req.body;
    // Broadcast input to WebSocket clients so CLI can pick it up
    broadcast({ type: "input", sessionId: session.id, data: input, timestamp: new Date().toISOString() });
    res.json({ ok: true });
  });

  // ── Files ──

  app.get("/api/files", async (req, res) => {
    try {
      const cwd = (req.query.cwd as string) || process.cwd();
      const entries = await readdir(cwd, { withFileTypes: true });
      const files: FileEntry[] = await Promise.all(
        entries
          .filter((e) => !e.name.startsWith(".") && e.name !== "node_modules")
          .map(async (e) => {
            const fullPath = join(cwd, e.name);
            const s = await stat(fullPath).catch(() => null);
            return {
              name: e.name,
              path: fullPath,
              type: e.isDirectory() ? "directory" as const : "file" as const,
              size: s?.size,
              modified: s?.mtime.toISOString(),
            };
          })
      );
      res.json(files);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.get("/api/files/*", async (req: express.Request, res: express.Response) => {
    try {
      const filePath = resolve((req.params as Record<string, string>)[0] || "");
      const content = await readFile(filePath, "utf-8");
      res.json({ path: filePath, content });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // ── Diff ──

  app.get("/api/diff", (req, res) => {
    try {
      const cwd = (req.query.cwd as string) || process.cwd();
      const diff = execSync("git diff", { cwd, encoding: "utf-8" });
      res.json({ raw: diff, files: [] }); // TODO: parse diff into files
    } catch (err: any) {
      res.json({ raw: "", files: [] });
    }
  });

  return app;
}

// ── WebSocket ──

function broadcast(msg: WsMessage) {
  const data = JSON.stringify(msg);
  for (const client of wsClients) {
    if (client.readyState === WebSocket.OPEN) {
      client.send(data);
    }
  }
}

export function startServer(port: number, token: string) {
  const app = createApp(token);
  const server = createServer(app);
  const wss = new WebSocketServer({ server });

  wss.on("connection", (ws, req) => {
    // Check token in query string for WebSocket auth
    const url = new URL(req.url || "/", `http://localhost:${port}`);
    if (url.searchParams.get("token") !== token) {
      ws.close(4001, "Unauthorized");
      return;
    }

    wsClients.add(ws);
    ws.on("close", () => wsClients.delete(ws));

    ws.on("message", (raw) => {
      try {
        const msg = JSON.parse(raw.toString()) as WsMessage;
        // Handle incoming messages from CLI
        if (msg.type === "output" && msg.sessionId) {
          const session = sessions.get(msg.sessionId);
          if (session) {
            session.output.push(msg.data || "");
          }
          // Forward to all other clients (web dashboard)
          broadcast(msg);
        }
        if (msg.type === "session:start" && msg.sessionId) {
          sessions.set(msg.sessionId, {
            id: msg.sessionId,
            agent: msg.data || "unknown",
            cwd: process.cwd(),
            status: "running",
            startedAt: msg.timestamp,
            output: [],
          });
          broadcast(msg);
        }
        if (msg.type === "session:end" && msg.sessionId) {
          const session = sessions.get(msg.sessionId);
          if (session) session.status = "stopped";
          broadcast(msg);
        }
      } catch {
        // ignore malformed messages
      }
    });
  });

  server.listen(port, () => {
    console.log(`🚀 pocketcode server running on http://localhost:${port}`);
  });

  return { server, wss, sessions, broadcast };
}
