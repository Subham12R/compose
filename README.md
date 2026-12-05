<p align="center">
  <a href="https://compose.subham12r.dev">
    <img src="./public/og-image.jpg" alt="ComposeUI — Tactile React, Motion & AI-Native Components" width="100%" />
  </a>
</p>

<h1 align="center">ComposeUI</h1>

<p align="center">
  Sculpted React 19 &amp; Tailwind CSS v4 components, macOS Genie motion primitives, optical WebGL surfaces, interactive SVG charts, and AI-native blocks crafted with concentric bevels.
</p>

<p align="center">
  <a href="./LICENSE"><img src="https://img.shields.io/badge/license-MIT-18181b.svg" alt="MIT License" /></a>
  <a href="https://www.npmjs.com/package/compose-ui-cli"><img src="https://img.shields.io/npm/v/compose-ui-cli?label=compose-ui-cli&color=18181b" alt="compose-ui-cli on npm" /></a>
  <a href="https://www.npmjs.com/package/compose-ui-mcp"><img src="https://img.shields.io/npm/v/compose-ui-mcp?label=compose-ui-mcp&color=4f46e5" alt="compose-ui-mcp on npm" /></a>
  <a href="https://compose.subham12r.dev"><img src="https://img.shields.io/badge/docs-compose.subham12r.dev-10b981" alt="Live Documentation" /></a>
</p>

---

## Highlights

- **127+ Components & 9 Full Blocks** — Tactile controls, optical `liquid-glass`, `gooey-hover`, macOS Aqua `genie-viewer` & `genie-menu`, `reviewer-select`, sculpted telemetry charts, two-tier `sidebar-01` application shell, and AI-native `inline-citations`.
- **Concentric Bevel Geometry** — Every nested frame follows `outerRadius - padding = innerRadius` with paired light & dark specular catchlights.
- **Own the Source Code** — Install components directly into your codebase with `compose-ui-cli`. Zero runtime wrapper lock-in.
- **AI-Agent Native (`MCP` + `llms.txt`)** — Ships an official zero-dependency Model Context Protocol server (`compose-ui-mcp`) plus `/llms.txt` and `/llms-full.txt` for Claude Code, Cursor, Codex, and Antigravity.

---

## Quick Start

### Install via CLI

```bash
# 1. Initialize ComposeUI bevel tokens & CSS utilities in your Next.js + Tailwind v4 app
npx compose-ui-cli@latest init

# 2. Add any component or block directly into your project
npx compose-ui-cli@latest add liquid-glass inline-citations genie-viewer genie-menu reviewer-select sidebar-01

# 3. Browse all available slugs
npx compose-ui-cli@latest list
```

### Connect via MCP (for AI Coding Agents)

Add `compose-ui-mcp` to your MCP client configuration (`claude_desktop_config.json`, `.cursor/mcp.json`, etc.):

```json
{
  "mcpServers": {
    "compose-ui": {
      "command": "npx",
      "args": ["-y", "compose-ui-mcp@latest"]
    }
  }
}
```

---

## Local Development

```bash
# Install dependencies
npm install

# Run the Next.js development server at http://localhost:3000
npm run dev

# Rebuild static CLI/MCP registries (public/r/* + llms.txt)
npm run build:registry

# Typecheck, lint, and build
npx tsc --noEmit
npm run lint
npm run build
```

---

## Self-Hosting & VPS Deployment

Push to `main` to build and publish the production container image to GHCR. GitHub Actions deploys the commit-tagged image and MongoDB under `/opt/apps/composeui`. See the [production deployment guide](./deploy/README.md) for setup, Dodo checkout, Nginx, backups, and rollback.

For migrating an existing JSON or Upstash sponsor store before cutover, export `data/sponsors.json` (or `composeui:sponsors:v1`) to `sponsors.json`, start Mongo with `docker compose up -d --wait mongo`, and import once:

```sh
jq -ce 'select((.ordersById | type) == "object" and (.processedWebhookEventIds | type) == "array") | {_id:"slots",revision:1,state:.}' sponsors.json > sponsor-import.json &&
docker compose exec -T mongo sh -c 'mongoimport --db compose --collection sponsors --username sponsors --password "$SPONSOR_DB_PASSWORD" --authenticationDatabase compose --stopOnError' < sponsor-import.json
```

---

## Contributing & Community

- [Contributing Guide](./CONTRIBUTING.md) — Architecture, bevel geometry rules, registry scripts, and PR workflow.
- [Code of Conduct](./CODE_OF_CONDUCT.md) — Community standards and enforcement.
- [Security Policy](./SECURITY.md) — Private vulnerability reporting guidelines.
- [Usage Guidelines](https://compose.subham12r.dev/usage-guidelines) — Commercial build freedoms and brand rules.

---

## License

Released under the [MIT License](./LICENSE). Copyright © 2026 [Subham Karmakar](https://subham12r.dev) & ComposeUI Contributors.
