import { useEffect, useState } from "react";

interface FileEntry {
  name: string;
  path: string;
  type: "file" | "directory";
  size?: number;
}

export function FileBrowser() {
  const [files, setFiles] = useState<FileEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("pocketcode_token") || "";
    fetch("/api/files", { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => r.json())
      .then(setFiles)
      .catch(() => {
        // Placeholder
        setFiles([
          { name: "src", path: "/src", type: "directory" },
          { name: "package.json", path: "/package.json", type: "file", size: 1024 },
          { name: "README.md", path: "/README.md", type: "file", size: 2048 },
          { name: "tsconfig.json", path: "/tsconfig.json", type: "file", size: 512 },
        ]);
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">📂 Files</h1>

      {loading ? (
        <div className="text-slate-500 animate-pulse">Loading...</div>
      ) : (
        <div className="bg-slate-900 rounded-xl border border-slate-800 divide-y divide-slate-800">
          {files.map((f) => (
            <div key={f.path} className="flex items-center justify-between px-4 py-3 hover:bg-slate-800/50 transition-colors">
              <div className="flex items-center gap-3">
                <span>{f.type === "directory" ? "📁" : "📄"}</span>
                <span className="text-sm font-mono">{f.name}</span>
              </div>
              {f.size && (
                <span className="text-xs text-slate-600">
                  {f.size > 1024 ? `${(f.size / 1024).toFixed(1)}KB` : `${f.size}B`}
                </span>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
