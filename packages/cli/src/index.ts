#!/usr/bin/env node

import { randomBytes } from "crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "fs";
import { homedir } from "os";
import { join } from "path";
import { WebSocket } from "ws";
import { startServer } from "@pocketcode/server";
import type { PocketcodeConfig, WsMessage } from "@pocketcode/shared";
import { DEFAULT_PORT, DEFAULT_AGENT } from "@pocketcode/shared";

// ── Config ──

const CONFIG_DIR = join(homedir(), ".pocketcode");
const CONFIG_FILE = join(CONFIG_DIR, "config.json");

function loadOrCreateConfig(): PocketcodeConfig {
  if (existsSync(CONFIG_FILE)) {
    return JSON.parse(readFileSync(CONFIG_FILE, "utf-8"));
  }
  const config: PocketcodeConfig = {
    port: DEFAULT_PORT,
    token: randomBytes(32).toString("hex"),
    agent: DEFAULT_AGENT,
  };
  mkdirSync(CONFIG_DIR, { recursive: true });
  writeFileSync(CONFIG_FILE, JSON.stringify(config, null, 2));
  console.log(`📝 Config created at ${CONFIG_FILE}`);
  return config;
}

// ── CLI Args ──

function parseArgs(): { agent?: string; port?: number } {
  const args = process.argv.slice(2);
  const result: { agent?: string; port?: number } = {};
  for (let i = 0; i < args.length; i++) {
    if (args[i] === "--agent" && args[i + 1]) result.agent = args[++i];
    if (args[i] === "--port" && args[i + 1]) result.port = parseInt(args[++i], 10);
  }
  return result;
}

// ── Main ──

async function main() {
  const config = loadOrCreateConfig();
  const args = parseArgs();
  const agent = args.agent || config.agent;
  const port = args.port || config.port;

  console.log(`
  ┌─────────────────────────────────────┐
  │  📱 pocketcode                       │
  │  Agent: ${agent.padEnd(28)}│
  │  Server: http://localhost:${String(port).padEnd(11)}│
  │  Token: ${config.token.slice(0, 8)}...${" ".repeat(19)}│
  └─────────────────────────────────────┘
  `);

  // Start the server
  const { broadcast } = startServer(port, config.token);

  // Create session
  const sessionId = randomBytes(8).toString("hex");

  // Spawn the agent via node-pty
  // node-pty requires native compilation, so we use a dynamic import
  // and fall back to a basic spawn if not available
  try {
    const pty = await import("node-pty");
    const shell = process.platform === "win32" ? "cmd.exe" : "/bin/bash";
    const ptyProcess = pty.spawn(shell, [process.platform === "win32" ? "/c" : "-c", agent], {
      name: "xterm-256color",
      cols: 120,
      rows: 40,
      cwd: process.cwd(),
    });

    // Notify session start
    broadcast({
      type: "session:start",
      sessionId,
      data: agent,
      timestamp: new Date().toISOString(),
    } as WsMessage);

    // Forward PTY output to server
    ptyProcess.onData((data: string) => {
      process.stdout.write(data);
      broadcast({
        type: "output",
        sessionId,
        data,
        timestamp: new Date().toISOString(),
      } as WsMessage);
    });

    ptyProcess.onExit(({ exitCode }: { exitCode: number }) => {
      console.log(`\n Agent exited with code ${exitCode}`);
      broadcast({
        type: "session:end",
        sessionId,
        timestamp: new Date().toISOString(),
      } as WsMessage);
      process.exit(exitCode);
    });

    // Forward stdin to PTY
    process.stdin.setRawMode?.(true);
    process.stdin.resume();
    process.stdin.on("data", (data) => {
      ptyProcess.write(data.toString());
    });
  } catch {
    console.log("⚠️  node-pty not available — running in server-only mode");
    console.log(`   Open http://localhost:${port} to access the dashboard`);
    console.log("   Install node-pty for full agent wrapping: pnpm add node-pty");
    console.log("\n   Press Ctrl+C to stop.\n");
  }
}

main().catch((err) => {
  console.error("Fatal:", err);
  process.exit(1);
});
