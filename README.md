# 📱 pocketcode

**Control your AI coding agents from anywhere. Open source.**

> The open-source alternative to [Omnara](https://omnara.dev). Free, self-hosted, works with **any** AI coding agent.

---

## ✨ Features

- 🤖 **Agent-agnostic** — Works with Claude Code, Codex, OpenCode, or any PTY-based CLI
- 📱 **Mobile-first PWA** — Install on your phone's home screen, control agents on the go
- 🔒 **Self-hosted & private** — Everything runs on your machine. No cloud, no accounts
- ⚡ **Real-time streaming** — Watch agent output live via WebSocket
- 📂 **File browser** — Browse your project files from your phone
- 🔀 **Diff viewer** — See git diffs with syntax highlighting
- 🌙 **Dark theme** — Easy on the eyes, day or night
- 🆓 **100% free & open source** — MIT licensed

## 🚀 Quick Start

```bash
npx pocketcode
```

Then open **http://localhost:3838** on your phone or any browser.

That's it. Your AI coding agent is now accessible from anywhere on your local network.

### With a specific agent

```bash
npx pocketcode --agent codex
npx pocketcode --agent claude
npx pocketcode --agent opencode
```

## 🏗️ Architecture

```
[Your Laptop]                        [Your Phone/Browser]
┌─────────────┐    WebSocket     ┌──────────────────────┐
│  Claude Code │◄──►  CLI Proxy  │    PWA Dashboard     │
│  / Codex /   │    ┌──────────┐ │  ┌────────────────┐  │
│  OpenCode    │◄──►│  Server   │◄──►│ Real-time view │  │
└─────────────┘    │ :3838     │ │  │ File browser   │  │
                   └──────────┘ │  │ Diff viewer    │  │
                                │  └────────────────┘  │
                                └──────────────────────┘
```

## 📦 Monorepo Structure

```
pocketcode/
├── packages/
│   ├── cli/      — CLI wrapper (npx pocketcode)
│   ├── server/   — Express + WebSocket API
│   ├── web/      — React PWA dashboard
│   └── shared/   — Shared TypeScript types
├── package.json
└── pnpm-workspace.yaml
```

## 🛠️ Development

```bash
# Clone and install
git clone https://github.com/KNQuoc/pocketcode.git
cd pocketcode
pnpm install

# Build all packages
pnpm build

# Dev mode (all packages in parallel)
pnpm dev
```

## 🆚 pocketcode vs Omnara

| | pocketcode | Omnara |
|---|---|---|
| Price | **Free** | Paid |
| Open source | ✅ MIT | ❌ |
| Self-hosted | ✅ | ❌ |
| Agent support | **Any** PTY CLI | Limited |
| Cloud dependency | **None** | Required |

## 🤝 Contributing

Contributions welcome! Please:

1. Fork the repo
2. Create a feature branch (`git checkout -b feat/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feat/amazing-feature`)
5. Open a Pull Request

## 📸 Screenshots

> _Coming soon — the UI is being built!_

## 📄 License

[MIT](LICENSE) — do whatever you want with it.
