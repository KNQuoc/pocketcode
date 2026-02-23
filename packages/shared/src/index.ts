// ── Session Types ──

export interface Session {
  id: string;
  agent: string;
  cwd: string;
  status: "running" | "stopped" | "error";
  startedAt: string;
  output: string[];
}

// ── WebSocket Message Types ──

export type WsMessageType =
  | "output"
  | "input"
  | "session:start"
  | "session:end"
  | "error"
  | "ping"
  | "pong";

export interface WsMessage {
  type: WsMessageType;
  sessionId?: string;
  data?: string;
  timestamp: string;
}

export interface OutputMessage extends WsMessage {
  type: "output";
  sessionId: string;
  data: string;
}

export interface InputMessage extends WsMessage {
  type: "input";
  sessionId: string;
  data: string;
}

// ── File Types ──

export interface FileEntry {
  name: string;
  path: string;
  type: "file" | "directory";
  size?: number;
  modified?: string;
}

export interface FileContent {
  path: string;
  content: string;
  language?: string;
}

// ── Diff Types ──

export interface DiffResult {
  raw: string;
  files: DiffFile[];
}

export interface DiffFile {
  path: string;
  additions: number;
  deletions: number;
  patch: string;
}

// ── Config ──

export interface PocketcodeConfig {
  port: number;
  token: string;
  agent: string;
}

export const DEFAULT_PORT = 3838;
export const DEFAULT_AGENT = "claude";
