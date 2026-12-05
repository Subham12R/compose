# Security Policy

## Supported Versions

Security fixes are applied to the latest release line on the `main` branch and published npm packages (`compose-ui-cli` and `compose-ui-mcp`):

| Version | Supported |
| ------- | --------- |
| `0.4.x` | Yes       |
| `< 0.4` | No        |

## Scope

We welcome security reports covering:

- **`compose-ui-cli`** (`packages/compose-ui`) — path traversal, command injection, or unsafe file writes during `init` / `add` / `diff`.
- **`compose-ui-mcp`** (`packages/compose-ui-mcp`) — MCP server input validation or registry fetch handling.
- **Web application & API routes** (`compose.subham12r.dev`) — sponsor upload validation, webhook signature verification, XSS, SSRF, or rate-limit bypasses.

## Reporting a Vulnerability

**Please do not open a public GitHub issue for security vulnerabilities.**

Instead, report vulnerabilities privately via one of the following channels:

1. **GitHub Private Vulnerability Reporting**: Use the **Report a vulnerability** button under the [Security tab](https://github.com/Subham12R/compose/security) of this repository.
2. **Email**: Send details to **[hello@subham12r.dev](mailto:hello@subham12r.dev)** with the subject line `[SECURITY] ComposeUI: <brief summary>`.

### What to Include
- Affected package or URL (`compose-ui-cli`, `compose-ui-mcp`, or web route)
- Minimal reproduction steps or proof-of-concept
- Potential impact and any suggested remediation

### Response Timeline
- **Initial acknowledgment**: within **48 hours**
- **Triage & status update**: within **5 business days**
- **Coordinated fix & advisory**: credited to the reporter upon release (unless anonymity is requested)
