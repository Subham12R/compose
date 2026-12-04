#!/usr/bin/env node

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { runInit } from "../src/commands/init.mjs";
import { runAdd } from "../src/commands/add.mjs";
import { runList } from "../src/commands/list.mjs";
import { runDiff } from "../src/commands/diff.mjs";
import { c } from "../src/utils.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const pkg = JSON.parse(
  fs.readFileSync(path.join(__dirname, "../package.json"), "utf8")
);

function parseArgs(argv) {
  const positionals = [];
  const flags = {
    agent: null,
    cwd: process.cwd(),
    overwrite: false,
    all: false,
    install: true,
    offline: false,
    yes: false,
    category: null,
    json: false,
    help: false,
    version: false,
  };

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--help" || arg === "-h") {
      flags.help = true;
    } else if (arg === "--version" || arg === "-v") {
      flags.version = true;
    } else if (arg === "--overwrite" || arg === "-f") {
      flags.overwrite = true;
    } else if (arg === "--all" || arg === "-a") {
      flags.all = true;
    } else if (arg === "--no-install") {
      flags.install = false;
    } else if (arg === "--offline") {
      flags.offline = true;
    } else if (arg === "--yes" || arg === "-y") {
      flags.yes = true;
    } else if (arg === "--json") {
      flags.json = true;
    } else if (arg === "--agent" && argv[i + 1]) {
      flags.agent = argv[++i];
    } else if (arg.startsWith("--agent=")) {
      flags.agent = arg.slice("--agent=".length);
    } else if (arg === "--cwd" && argv[i + 1]) {
      flags.cwd = path.resolve(argv[++i]);
    } else if (arg.startsWith("--cwd=")) {
      flags.cwd = path.resolve(arg.slice("--cwd=".length));
    } else if (arg === "--category" && argv[i + 1]) {
      flags.category = argv[++i];
    } else if (arg.startsWith("--category=")) {
      flags.category = arg.slice("--category=".length);
    } else if (!arg.startsWith("-")) {
      positionals.push(arg);
    } else {
      throw new Error(`Unknown option: ${arg}`);
    }
  }

  return { command: positionals[0] || "help", args: positionals.slice(1), flags };
}

function printHelp() {
  console.log(`
${c.bold("compose-ui-cli")} ${c.dim(`v${pkg.version}`)}
Sculpted React + Tailwind v4 UI primitives, charts, blocks, and agent skills.

${c.bold("Usage:")}
  npx compose-ui-cli <command> [options]

${c.bold("Commands:")}
  init                        Initialize tokens, utils, and compose.json
  add <slugs...>              Install components or blocks into your project
  list                        List all available components and blocks
  diff [slugs...]             Compare local files against the ComposeUI registry
  help                        Show this help message

${c.bold("Options:")}
  --agent <name>              Configure MCP + SKILL.md (claude | grok | codex | agy)
  --all, -a                   Install every component and block (with add)
  --overwrite, -f             Overwrite existing files
  --no-install                Skip installing npm dependencies
  --offline                   Use only the bundled offline registry
  --category <name>           Filter list output (composed | ai-native | primitives | charts | blocks)
  --json                      Output JSON (with list)
  --cwd <path>                Target workspace directory
  -y, --yes                   Skip interactive prompts
  -v, --version               Print CLI version
  -h, --help                  Show help

${c.bold("Examples:")}
  npx compose-ui-cli init
  npx compose-ui-cli init --agent claude
  npx compose-ui-cli add liquid-glass signature sidebar-01
  npx compose-ui-cli add button slider prompt-bar
`);
}

async function main() {
  const { command, args, flags } = parseArgs(process.argv.slice(2));

  if (flags.version) {
    console.log(pkg.version);
    return;
  }

  if (flags.help || command === "help") {
    printHelp();
    return;
  }

  if (command === "init") {
    await runInit(flags);
    return;
  }

  if (command === "add") {
    await runAdd(args, flags);
    return;
  }

  if (command === "list") {
    await runList(flags);
    return;
  }

  if (command === "diff") {
    await runDiff(args, flags);
    return;
  }

  console.error(c.red(`Unknown command "${command}". Run "npx compose-ui-cli --help" for usage.`));
  process.exitCode = 1;
}

main().catch((err) => {
  console.error(c.red(err instanceof Error ? err.message : String(err)));
  process.exitCode = 1;
});
