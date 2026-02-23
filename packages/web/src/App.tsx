import { Outlet, Link, useLocation } from "react-router-dom";

const navItems = [
  { path: "/", label: "📊", title: "Dashboard" },
  { path: "/files", label: "📂", title: "Files" },
  { path: "/diff", label: "🔀", title: "Diff" },
  { path: "/settings", label: "⚙️", title: "Settings" },
];

export function App() {
  const location = useLocation();

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      {/* Header */}
      <header className="bg-slate-900 border-b border-slate-800 px-4 py-3 flex items-center justify-between">
        <Link to="/" className="text-lg font-bold tracking-tight">
          📱 <span className="text-emerald-400">pocket</span>code
        </Link>
        <span className="text-xs text-slate-500">v0.1.0</span>
      </header>

      {/* Content */}
      <main className="flex-1 overflow-auto p-4">
        <Outlet />
      </main>

      {/* Bottom Nav */}
      <nav className="bg-slate-900 border-t border-slate-800 flex justify-around py-2 safe-bottom">
        {navItems.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            className={`flex flex-col items-center px-3 py-1 rounded-lg text-xs transition-colors ${
              location.pathname === item.path
                ? "text-emerald-400"
                : "text-slate-500 hover:text-slate-300"
            }`}
          >
            <span className="text-lg">{item.label}</span>
            <span>{item.title}</span>
          </Link>
        ))}
      </nav>
    </div>
  );
}
