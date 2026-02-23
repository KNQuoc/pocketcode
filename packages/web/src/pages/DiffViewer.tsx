import { useEffect, useState } from "react";

export function DiffViewer() {
  const [diff, setDiff] = useState<string>("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("pocketcode_token") || "";
    fetch("/api/diff", { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => r.json())
      .then((d) => setDiff(d.raw))
      .catch(() => {
        setDiff(
          `diff --git a/src/index.ts b/src/index.ts
index abc1234..def5678 100644
--- a/src/index.ts
+++ b/src/index.ts
@@ -1,5 +1,7 @@
 import express from "express";
+import cors from "cors";
 
 const app = express();
+app.use(cors());
 
-app.listen(3000);
+app.listen(3838);`
        );
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">🔀 Diff</h1>

      {loading ? (
        <div className="text-slate-500 animate-pulse">Loading...</div>
      ) : diff ? (
        <pre className="bg-slate-900 rounded-xl p-4 border border-slate-800 font-mono text-xs overflow-auto">
          {diff.split("\n").map((line, i) => (
            <div
              key={i}
              className={
                line.startsWith("+") && !line.startsWith("+++")
                  ? "text-emerald-400 bg-emerald-500/10"
                  : line.startsWith("-") && !line.startsWith("---")
                  ? "text-red-400 bg-red-500/10"
                  : line.startsWith("@@")
                  ? "text-blue-400"
                  : "text-slate-400"
              }
            >
              {line}
            </div>
          ))}
        </pre>
      ) : (
        <div className="bg-slate-900 rounded-xl p-6 text-center text-slate-500">
          <p className="text-3xl mb-2">✨</p>
          <p>No changes detected</p>
        </div>
      )}
    </div>
  );
}
