import { Link } from "react-router-dom";
import { useEffect, useState } from "react";

interface Session {
  id: string;
  agent: string;
  status: string;
  startedAt: string;
}

export function Dashboard() {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("pocketcode_token") || "";
    fetch("/api/sessions", { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => r.json())
      .then(setSessions)
      .catch(() => {
        // Use placeholder data when server isn't running
        setSessions([
          { id: "demo-001", agent: "claude", status: "running", startedAt: new Date().toISOString() },
        ]);
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">Active Sessions</h1>

      {loading ? (
        <div className="text-slate-500 animate-pulse">Loading...</div>
      ) : sessions.length === 0 ? (
        <div className="bg-slate-900 rounded-xl p-6 text-center text-slate-500">
          <p className="text-3xl mb-2">🤖</p>
          <p>No active sessions</p>
          <p className="text-sm mt-1">
            Run <code className="text-emerald-400">npx pocketcode</code> to start
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {sessions.map((s) => (
            <Link
              key={s.id}
              to={`/session/${s.id}`}
              className="block bg-slate-900 rounded-xl p-4 border border-slate-800 hover:border-emerald-500/50 transition-colors"
            >
              <div className="flex items-center justify-between">
                <div>
                  <span className="font-mono text-sm text-emerald-400">{s.agent}</span>
                  <span className="text-slate-600 text-xs ml-2">#{s.id.slice(0, 8)}</span>
                </div>
                <span
                  className={`text-xs px-2 py-0.5 rounded-full ${
                    s.status === "running"
                      ? "bg-emerald-500/20 text-emerald-400"
                      : "bg-slate-700 text-slate-400"
                  }`}
                >
                  {s.status}
                </span>
              </div>
              <div className="text-xs text-slate-600 mt-1">
                Started {new Date(s.startedAt).toLocaleTimeString()}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
