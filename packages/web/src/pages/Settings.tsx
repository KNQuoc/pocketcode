import { useState } from "react";

export function Settings() {
  const [serverUrl, setServerUrl] = useState(
    () => localStorage.getItem("pocketcode_server") || "http://localhost:3838"
  );
  const [token, setToken] = useState(
    () => localStorage.getItem("pocketcode_token") || ""
  );
  const [saved, setSaved] = useState(false);

  const save = () => {
    localStorage.setItem("pocketcode_server", serverUrl);
    localStorage.setItem("pocketcode_token", token);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold">⚙️ Settings</h1>

      <div className="space-y-4">
        <div>
          <label className="block text-sm text-slate-400 mb-1">Server URL</label>
          <input
            type="text"
            value={serverUrl}
            onChange={(e) => setServerUrl(e.target.value)}
            className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-emerald-500"
          />
        </div>

        <div>
          <label className="block text-sm text-slate-400 mb-1">Auth Token</label>
          <input
            type="password"
            value={token}
            onChange={(e) => setToken(e.target.value)}
            placeholder="Paste token from ~/.pocketcode/config.json"
            className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-emerald-500 placeholder:text-slate-600"
          />
        </div>

        <button
          onClick={save}
          className="w-full bg-emerald-500 hover:bg-emerald-600 text-white py-3 rounded-xl font-medium transition-colors"
        >
          {saved ? "✅ Saved!" : "Save"}
        </button>
      </div>

      <div className="bg-slate-900 rounded-xl p-4 border border-slate-800 text-xs text-slate-500">
        <p className="mb-2">💡 Find your auth token at:</p>
        <code className="text-emerald-400">~/.pocketcode/config.json</code>
      </div>
    </div>
  );
}
