# `compose-ui-mcp`

Zero-dependency Model Context Protocol (MCP) server for **ComposeUI**. Connects **Claude Code**, **Grok Build**, **Codex**, and **Antigravity** directly to ComposeUI's component, chart, block, and design-token registry over stdio.

## Setup

For Codex, register the server with:

```bash
codex mcp add composeui -- npx -y compose-ui-mcp
```

For Claude Code, ComposeUI can initialize your project and write its MCP config:

```bash
npx compose-ui-cli init --agent claude   # or grok, agy
```

For clients that use JSON with `mcpServers`, merge this entry into your MCP config:

```json
{
  "mcpServers": {
    "composeui": {
      "command": "npx",
      "args": ["-y", "compose-ui-mcp"]
    }
  }
}
```

Start a new client session after registering the server. For setup checks and an example workflow, see the [ComposeUI MCP guide](https://compose.subham12r.dev/docs#mcp).

## Available Tools

- `list_components` — List all components, charts, and blocks (filterable by category)
- `search_components` — Search registry entries by keyword
- `get_component` — Retrieve full TypeScript/React source files, npm dependencies, prop docs, and install command
- `get_design_tokens` — Retrieve ComposeUI Tailwind v4 bevel utilities and animation keyframes

## Available Resources

- `compose-ui://catalog` — Full JSON registry index
- `compose-ui://tokens` — Concentric bevel CSS tokens

## License

The tool code is MIT licensed. Component and block content supplied through the registry follows the [ComposeUI usage guidelines](https://compose.subham12r.dev/usage-guidelines). Previously granted licenses remain effective for those copies.
