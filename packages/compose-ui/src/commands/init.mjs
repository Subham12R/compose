import fs from "node:fs";
import path from "node:path";
import { fetchRegistryText } from "../registry.mjs";
import {
  c,
  detectPackageManager,
  detectProjectStructure,
  installPackages,
  readJsonSafe,
} from "../utils.mjs";

const TOKEN_START = "/* BEGIN:compose-ui-tokens */";
const TOKEN_END = "/* END:compose-ui-tokens */";

const UTILS_TEMPLATE = `import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
`;

const AGENT_MCP_PATHS = {
  claude: ".mcp.json",
  grok: ".grok/mcp.json",
  codex: ".codex/mcp.json",
  agy: ".gemini/mcp_config.json",
};

const SKILL_TEMPLATE = `# ComposeUI Design Taste Skill

Use these design rules when building or editing UI with ComposeUI components and blocks:

1. **Concentric Geometry**: Pair outer frames \`R 18\` or \`R 14\` with inner inset panels \`R 14\` / \`R 10\` and controls \`R 10\`. Keep \`4px\` rim spacing around grouped inner surfaces.
2. **Surface Hierarchy**: Use \`.bevel-surface\` for elevated cards, \`.bevel-well\` for recessed stages/inputs, \`.bevel-pill\` for tags/status pills, and \`.bevel-btn\` / \`.bevel-btn-primary\` for tactile controls.
3. **Motion & Restraint**: Prefer \`cubic-bezier(0.22, 1, 0.36, 1)\` for UI transitions and honor \`prefers-reduced-motion: reduce\`.
4. **Theme Fidelity**: Always include both Light and Dark mode color pairs so every surface remains legible in both themes.
5. **Installing Components**: Use the \`compose-ui\` MCP server tools (\`search_components\`, \`get_component\`, \`get_design_tokens\`) or run \`npx compose-ui-cli add <slug>\`.
`;

function normalizeAgentName(raw) {
  if (!raw) return null;
  const key = raw.trim().toLowerCase();
  if (key === "claude" || key === "claude-code") return "claude";
  if (key === "grok" || key === "grok-build" || key === "cursor") return "grok";
  if (key === "codex" || key === "openai") return "codex";
  if (key === "agy" || key === "antigravity") return "agy";
  throw new Error(
    `Unsupported agent "${raw}". Expected one of: claude, grok, codex, agy`
  );
}

function injectTokensIntoCss(cssPath, tokensCss) {
  fs.mkdirSync(path.dirname(cssPath), { recursive: true });
  const sdkCss = '@import "@ui-sdk/core/web.css" layer(components);';
  const layerCss = '@import "@ui-sdk/core/layer.css";';
  tokensCss = tokensCss.replace(sdkCss, "");
  const wrapped = `${TOKEN_START}\n${tokensCss.trim()}\n${TOKEN_END}\n`;

  if (!fs.existsSync(cssPath)) {
    fs.writeFileSync(cssPath, `${layerCss}\n@import "tailwindcss";\n${sdkCss}\n\n${wrapped}`, "utf8");
    return "created";
  }

  let existing = fs.readFileSync(cssPath, "utf8");
  const startIdx = existing.indexOf(TOKEN_START);
  const endIdx = existing.indexOf(TOKEN_END);

  if (startIdx !== -1 && endIdx !== -1 && endIdx > startIdx) {
    existing =
      existing.slice(0, startIdx) +
      wrapped +
      existing.slice(endIdx + TOKEN_END.length).replace(/^\n*/, "\n");
  } else {
    const separator = existing.endsWith("\n") ? "\n" : "\n\n";
    existing = `${existing}${separator}${wrapped}`;
  }
  existing = existing.replaceAll(layerCss, "").replaceAll(sdkCss, "").trimStart();
  const tailwind = /@import\s+["']tailwindcss["'];/;
  existing = tailwind.test(existing) ? existing.replace(tailwind, `$&\n${sdkCss}`) : `${sdkCss}\n${existing}`;
  fs.writeFileSync(cssPath, `${layerCss}\n${existing}`, "utf8");
  return startIdx !== -1 && endIdx !== -1 ? "updated" : "appended";
}

function configureAgent(cwd, agentKey) {
  const relMcpPath = AGENT_MCP_PATHS[agentKey];
  const mcpAbsPath = path.join(cwd, relMcpPath);
  fs.mkdirSync(path.dirname(mcpAbsPath), { recursive: true });

  const current = readJsonSafe(mcpAbsPath) ?? {};
  const next = {
    ...current,
    mcpServers: {
      ...(current.mcpServers ?? {}),
      composeui: {
        command: "npx",
        args: ["-y", "compose-ui-mcp"],
      },
    },
  };
  fs.writeFileSync(mcpAbsPath, JSON.stringify(next, null, 2) + "\n", "utf8");

  const skillRelPath = ".compose-ui/SKILL.md";
  const skillAbsPath = path.join(cwd, skillRelPath);
  fs.mkdirSync(path.dirname(skillAbsPath), { recursive: true });
  fs.writeFileSync(skillAbsPath, SKILL_TEMPLATE, "utf8");

  return { relMcpPath, skillRelPath };
}

export async function runInit(flags) {
  const cwd = flags.cwd;
  const structure = detectProjectStructure(cwd);
  const pm = detectPackageManager(cwd);
  const agentKey = normalizeAgentName(flags.agent);

  console.log(c.bold("\nInitializing ComposeUI...\n"));

  const composeJsonPath = path.join(cwd, "compose.json");
  const existingConfig = readJsonSafe(composeJsonPath) ?? {};
  const config = {
    $schema: "https://compose.subham12r.dev/schema.json",
    style: "bevel-v1",
    css: structure.css,
    registryUrl: existingConfig.registryUrl || "https://compose.subham12r.dev/r",
    aliases: structure.aliases,
  };
  fs.writeFileSync(composeJsonPath, JSON.stringify(config, null, 2) + "\n", "utf8");
  console.log(`  ${c.green("✓")} Wrote compose.json`);

  const utilsAbsPath = path.join(cwd, structure.paths.utils);
  if (!fs.existsSync(utilsAbsPath) || flags.overwrite) {
    fs.mkdirSync(path.dirname(utilsAbsPath), { recursive: true });
    fs.writeFileSync(utilsAbsPath, UTILS_TEMPLATE, "utf8");
    console.log(`  ${c.green("✓")} Wrote ${structure.paths.utils}`);
  } else {
    console.log(`  ${c.dim("•")} Kept existing ${structure.paths.utils}`);
  }

  const tokensCss = await fetchRegistryText("tokens.css", {
    offline: flags.offline,
    config,
  });
  if (!tokensCss) {
    throw new Error("Could not load ComposeUI design tokens from registry.");
  }

  const cssAbsPath = path.join(cwd, structure.css);
  const cssStatus = injectTokensIntoCss(cssAbsPath, tokensCss);
  console.log(`  ${c.green("✓")} Tokens ${cssStatus} in ${structure.css}`);

  if (flags.install) {
    installPackages(pm, ["clsx", "tailwind-merge", "@ui-sdk/core"], cwd, { "@ui-sdk/core": "^0.1.0-beta.24" });
  } else {
    console.log(c.dim("  • Skipped package install (--no-install)"));
  }

  if (agentKey) {
    const { relMcpPath, skillRelPath } = configureAgent(cwd, agentKey);
    console.log(
      `  ${c.green("✓")} Configured MCP for ${c.bold(agentKey)} in ${relMcpPath}`
    );
    console.log(`  ${c.green("✓")} Added ${skillRelPath}`);
  }

  console.log(`
${c.green("Done!")} Next steps:
  ${c.cyan("npx compose-ui-cli add liquid-glass signature button")}
  ${c.cyan("npx compose-ui-cli list")}
`);
}
