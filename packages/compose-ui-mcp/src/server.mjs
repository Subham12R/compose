import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const pkg = JSON.parse(
  fs.readFileSync(path.join(__dirname, "../package.json"), "utf8")
);
const BUNDLED_REGISTRY_DIR = path.resolve(__dirname, "../registry");
const DEFAULT_REGISTRY_URL = "https://compose.subham12r.dev/r";

function getRegistryBaseUrl() {
  return (process.env.COMPOSE_UI_REGISTRY_URL || DEFAULT_REGISTRY_URL).replace(/\/$/, "");
}

async function fetchRemoteText(url, timeoutMs = 3000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) return null;
    return await res.text();
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

function readBundled(relPath) {
  const abs = path.join(BUNDLED_REGISTRY_DIR, relPath);
  if (!fs.existsSync(abs)) return null;
  return fs.readFileSync(abs, "utf8");
}

async function loadRegistryJson(relPath) {
  const localRaw = readBundled(relPath);
  if (localRaw) {
    return JSON.parse(localRaw);
  }
  const remoteRaw = await fetchRemoteText(`${getRegistryBaseUrl()}/${relPath}`);
  return remoteRaw ? JSON.parse(remoteRaw) : null;
}

async function loadRegistryText(relPath) {
  const localRaw = readBundled(relPath);
  if (localRaw !== null) return localRaw;
  return fetchRemoteText(`${getRegistryBaseUrl()}/${relPath}`);
}

const TOOLS = [
  {
    name: "list_components",
    description:
      "List all ComposeUI components, charts, and full-page blocks available in the registry. Optionally filter by category.",
    inputSchema: {
      type: "object",
      properties: {
        category: {
          type: "string",
          enum: ["composed", "ai-native", "primitives", "charts", "blocks"],
          description: "Optional category filter.",
        },
      },
      additionalProperties: false,
    },
  },
  {
    name: "search_components",
    description:
      "Search ComposeUI components and blocks by keyword across slug, name, category, and description.",
    inputSchema: {
      type: "object",
      properties: {
        query: {
          type: "string",
          description: 'Search query (e.g. "glass", "heatmap", "sidebar", "otp", "chart").',
        },
      },
      required: ["query"],
      additionalProperties: false,
    },
  },
  {
    name: "get_component",
    description:
      "Fetch the full source code, file paths, npm dependencies, prop docs, and install command for a ComposeUI component or block.",
    inputSchema: {
      type: "object",
      properties: {
        slug: {
          type: "string",
          description: 'Component or block slug (e.g. "liquid-glass", "signature", "sidebar-01").',
        },
      },
      required: ["slug"],
      additionalProperties: false,
    },
  },
  {
    name: "get_design_tokens",
    description:
      "Return the ComposeUI CSS design tokens (.bevel-surface, .bevel-well, .bevel-btn, keyframes, dark mode variables) and SKILL.md rules.",
    inputSchema: {
      type: "object",
      properties: {},
      additionalProperties: false,
    },
  },
];

const RESOURCES = [
  {
    uri: "compose-ui://catalog",
    name: "ComposeUI Registry Catalog",
    description: "Complete JSON index of ComposeUI components, charts, and blocks.",
    mimeType: "application/json",
  },
  {
    uri: "compose-ui://tokens",
    name: "ComposeUI Design Tokens CSS",
    description: "Concentric bevel utilities, color variables, and keyframe animations for Tailwind v4.",
    mimeType: "text/css",
  },
];

async function handleToolCall(name, args = {}) {
  if (name === "list_components") {
    const index = (await loadRegistryJson("index.json")) ?? [];
    const filtered = args.category
      ? index.filter((entry) => entry.category === args.category)
      : index;
    return {
      content: [
        {
          type: "text",
          text: JSON.stringify(
            {
              count: filtered.length,
              installHint: "Run `npx compose-ui-cli add <slug>` or copy files directly.",
              items: filtered,
            },
            null,
            2
          ),
        },
      ],
    };
  }

  if (name === "search_components") {
    const q = String(args.query || "").trim().toLowerCase();
    const index = (await loadRegistryJson("index.json")) ?? [];
    const matches = index.filter((entry) => {
      const hay = `${entry.slug} ${entry.cliSlug} ${entry.name} ${entry.category} ${entry.subCategory} ${entry.description}`.toLowerCase();
      return hay.includes(q);
    });
    return {
      content: [
        {
          type: "text",
          text: JSON.stringify({ query: q, count: matches.length, matches }, null, 2),
        },
      ],
    };
  }

  if (name === "get_component") {
    const rawSlug = String(args.slug || "").trim().toLowerCase();
    let item = await loadRegistryJson(`${rawSlug}.json`);
    if (!item) {
      const index = (await loadRegistryJson("index.json")) ?? [];
      const found = index.find((e) => e.slug === rawSlug || e.cliSlug === rawSlug);
      if (found) {
        item = await loadRegistryJson(`${found.slug}.json`);
      }
    }
    if (!item) {
      return {
        isError: true,
        content: [
          {
            type: "text",
            text: `Component or block "${rawSlug}" not found. Call list_components to inspect valid slugs.`,
          },
        ],
      };
    }
    return {
      content: [
        {
          type: "text",
          text: JSON.stringify(
            {
              ...item,
              installCommand: `npx compose-ui-cli add ${item.cliSlug || item.slug}`,
            },
            null,
            2
          ),
        },
      ],
    };
  }

  if (name === "get_design_tokens") {
    const css = (await loadRegistryText("tokens.css")) ?? "";
    return {
      content: [
        {
          type: "text",
          text: `Init command: npx compose-ui-cli init\n\nCSS tokens:\n\n${css}`,
        },
      ],
    };
  }

  return {
    isError: true,
    content: [{ type: "text", text: `Unknown tool: ${name}` }],
  };
}

async function handleRequest(msg) {
  const { id, method, params } = msg;

  // Notifications without an id do not expect a JSON-RPC response
  if (id === undefined || id === null) {
    return null;
  }

  try {
    if (method === "initialize") {
      return {
        jsonrpc: "2.0",
        id,
        result: {
          protocolVersion: params?.protocolVersion || "2024-11-05",
          capabilities: {
            tools: { listChanged: false },
            resources: { subscribe: false, listChanged: false },
          },
          serverInfo: {
            name: "compose-ui-mcp",
            version: pkg.version,
          },
        },
      };
    }

    if (method === "ping") {
      return { jsonrpc: "2.0", id, result: {} };
    }

    if (method === "tools/list") {
      return { jsonrpc: "2.0", id, result: { tools: TOOLS } };
    }

    if (method === "tools/call") {
      const result = await handleToolCall(params?.name, params?.arguments);
      return { jsonrpc: "2.0", id, result };
    }

    if (method === "resources/list") {
      return { jsonrpc: "2.0", id, result: { resources: RESOURCES } };
    }

    if (method === "resources/read") {
      const uri = params?.uri;
      if (uri === "compose-ui://catalog") {
        const index = (await loadRegistryJson("index.json")) ?? [];
        return {
          jsonrpc: "2.0",
          id,
          result: {
            contents: [
              {
                uri,
                mimeType: "application/json",
                text: JSON.stringify(index, null, 2),
              },
            ],
          },
        };
      }
      if (uri === "compose-ui://tokens") {
        const css = (await loadRegistryText("tokens.css")) ?? "";
        return {
          jsonrpc: "2.0",
          id,
          result: {
            contents: [
              {
                uri,
                mimeType: "text/css",
                text: css,
              },
            ],
          },
        };
      }
      return {
        jsonrpc: "2.0",
        id,
        error: { code: -32602, message: `Unknown resource URI: ${uri}` },
      };
    }

    return {
      jsonrpc: "2.0",
      id,
      error: { code: -32601, message: `Method not found: ${method}` },
    };
  } catch (err) {
    return {
      jsonrpc: "2.0",
      id,
      error: {
        code: -32603,
        message: err instanceof Error ? err.message : String(err),
      },
    };
  }
}

export function startServer() {
  let buffer = Buffer.alloc(0);
  let framingMode = null; // "lsp" (Content-Length) | "ndjson"
  let messageQueue = Promise.resolve();

  function enqueueMessage(rawJson, mode) {
    messageQueue = messageQueue.then(() => processMessage(rawJson, mode));
  }

  function sendResponse(payload, mode) {
    if (!payload) return;
    const json = JSON.stringify(payload);
    if (mode === "lsp") {
      const len = Buffer.byteLength(json, "utf8");
      process.stdout.write(`Content-Length: ${len}\r\n\r\n${json}`);
    } else {
      process.stdout.write(`${json}\n`);
    }
  }

  async function processMessage(rawJson, mode) {
    let parsed;
    try {
      parsed = JSON.parse(rawJson);
    } catch (err) {
      process.stderr.write(
        `[compose-ui-mcp] Invalid JSON message: ${err instanceof Error ? err.message : String(err)}\n`
      );
      return;
    }

    const res = await handleRequest(parsed);
    if (res) {
      sendResponse(res, mode);
    }
  }

  process.stdin.on("data", (chunk) => {
    buffer = Buffer.concat([buffer, chunk]);

    while (buffer.length > 0) {
      if (framingMode === null) {
        const head = buffer.toString("utf8", 0, Math.min(buffer.length, 32));
        framingMode = /^Content-Length:/i.test(head) ? "lsp" : "ndjson";
      }

      if (framingMode === "lsp") {
        const headerEnd = buffer.indexOf("\r\n\r\n");
        if (headerEnd === -1) break;
        const header = buffer.toString("utf8", 0, headerEnd);
        const match = header.match(/Content-Length:\s*(\d+)/i);
        if (!match) {
          buffer = buffer.subarray(headerEnd + 4);
          continue;
        }
        const length = Number(match[1]);
        const total = headerEnd + 4 + length;
        if (buffer.length < total) break;
        const body = buffer.toString("utf8", headerEnd + 4, total);
        buffer = buffer.subarray(total);
        enqueueMessage(body, "lsp");
      } else {
        const nl = buffer.indexOf("\n");
        if (nl === -1) break;
        const line = buffer.toString("utf8", 0, nl).trim();
        buffer = buffer.subarray(nl + 1);
        if (!line) continue;
        enqueueMessage(line, "ndjson");
      }
    }
  });

  process.stdin.on("end", () => {
    // Allow in-flight async handlers to flush naturally before exiting
  });
}
