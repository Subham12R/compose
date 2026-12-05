# `compose-ui-cli`

Official CLI for installing **ComposeUI** primitives, charts, full-screen blocks, and concentric bevel design tokens into Next.js + Tailwind CSS v4 applications.

## Quick Start

```bash
# Initialize tokens, lib/utils.ts, and compose.json
npx compose-ui-cli init

# Configure your AI coding agent (MCP + SKILL.md)
npx compose-ui-cli init --agent claude   # or grok, codex, agy

# Install flagship components, primitives, charts, or blocks
npx compose-ui-cli add liquid-glass signature button sidebar-01

# Browse all registry entries
npx compose-ui-cli list

# Check local changes against the registry
npx compose-ui-cli diff
```

## Supported `--agent` Targets

| Flag | Agent | MCP Config Path |
| --- | --- | --- |
| `--agent claude` | Claude Code | `.mcp.json` |
| `--agent grok` | Grok Build | `.grok/mcp.json` |
| `--agent codex` | Codex | `.codex/mcp.json` |
| `--agent agy` | Antigravity | `.gemini/mcp_config.json` |

All `--agent` options also generate `.compose-ui/SKILL.md` with concentric geometry and optical styling rules.

## Registry Resolution

By default, `compose-ui` fetches the latest files from `https://compose.subham12r.dev/r` (override via `COMPOSE_UI_REGISTRY_URL`) and automatically falls back to its bundled offline snapshot so every command keeps working even without network access or with `--offline`.

## License

The tool code is MIT licensed. Component and block content supplied through the registry follows the [ComposeUI usage guidelines](https://compose.subham12r.dev/usage-guidelines). Previously granted licenses remain effective for those copies.
