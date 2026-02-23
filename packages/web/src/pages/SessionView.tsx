import { useParams } from "react-router-dom";
import { useEffect, useRef, useState } from "react";

export function SessionView() {
  const { id } = useParams();
  const [output, setOutput] = useState<string[]>([
    "$ claude\n",
    "\x1b[32m●\x1b[0m Claude Code connected\n",
    "\n> Waiting for input...\n",
  ]);
  const [input, setInput] = useState("");
  const outputRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Connect to WebSocket for real-time output
    const token = localStorage.getItem("pocketcode_token") || "";
    const wsUrl = `ws://${window.location.hostname}:3838?token=${token}`;
    
    try {
      const ws = new WebSocket(wsUrl);
      ws.onmessage = (e) => {
        const msg = JSON.parse(e.data);
        if (msg.type === "output" && msg.sessionId === id) {
          setOutput((prev) => [...prev, msg.data]);
        }
      };
      return () => ws.close();
    } catch {
      // Server not running, use placeholder
    }
  }, [id]);

  useEffect(() => {
    outputRef.current?.scrollTo(0, outputRef.current.scrollHeight);
  }, [output]);

  const sendInput = () => {
    if (!input.trim()) return;
    const token = localStorage.getItem("pocketcode_token") || "";
    fetch(`/api/sessions/${id}/input`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ input }),
    }).catch(() => {});
    setOutput((prev) => [...prev, `\n> ${input}\n`]);
    setInput("");
  };

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)]">
      <div className="flex items-center gap-2 mb-3">
        <span className="text-emerald-400 font-mono text-sm">Session</span>
        <span className="text-slate-600 text-xs font-mono">#{id?.slice(0, 8)}</span>
      </div>

      {/* Output */}
      <div
        ref={outputRef}
        className="flex-1 bg-slate-900 rounded-xl p-4 font-mono text-sm overflow-auto border border-slate-800"
      >
        {output.map((line, i) => (
          <span key={i} className="whitespace-pre-wrap break-all">
            {line}
          </span>
        ))}
      </div>

      {/* Input */}
      <div className="mt-3 flex gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && sendInput()}
          placeholder="Type a message..."
          className="flex-1 bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-emerald-500 placeholder:text-slate-600"
        />
        <button
          onClick={sendInput}
          className="bg-emerald-500 hover:bg-emerald-600 text-white px-4 rounded-xl font-medium transition-colors"
        >
          Send
        </button>
      </div>
    </div>
  );
}
