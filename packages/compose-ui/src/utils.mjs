import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const useColor = Boolean(process.stdout.isTTY) && !process.env.NO_COLOR;
const wrap = (code, str) => (useColor ? `\x1b[${code}m${str}\x1b[0m` : str);

export const c = {
  bold: (s) => wrap("1", s),
  dim: (s) => wrap("2", s),
  green: (s) => wrap("32", s),
  yellow: (s) => wrap("33", s),
  red: (s) => wrap("31", s),
  cyan: (s) => wrap("36", s),
};

export function readJsonSafe(filePath) {
  try {
    return JSON.parse(fs.readFileSync(filePath, "utf8"));
  } catch {
    return null;
  }
}

export function detectPackageManager(cwd) {
  if (fs.existsSync(path.join(cwd, "bun.lockb")) || fs.existsSync(path.join(cwd, "bun.lock"))) {
    return "bun";
  }
  if (fs.existsSync(path.join(cwd, "pnpm-lock.yaml"))) {
    return "pnpm";
  }
  if (fs.existsSync(path.join(cwd, "yarn.lock"))) {
    return "yarn";
  }
  return "npm";
}

export function installPackages(pm, deps, cwd, versions = {}) {
  if (!deps || deps.length === 0) return;

  const pkg = readJsonSafe(path.join(cwd, "package.json"));
  const installed = new Set([
    ...Object.keys(pkg?.dependencies ?? {}),
    ...Object.keys(pkg?.devDependencies ?? {}),
  ]);
  const missing = deps.filter((d) => !installed.has(d));
  if (missing.length === 0) return;

  const specs = missing.map((name) => versions[name] ? `${name}@${versions[name]}` : name);
  const argsByPm = {
    bun: ["add", ...specs],
    pnpm: ["add", ...specs],
    yarn: ["add", ...specs],
    npm: ["install", ...specs],
  };

  console.log(c.dim(`  Installing dependencies with ${pm}: ${missing.join(", ")}...`));
  execFileSync(pm, argsByPm[pm] ?? ["install", ...specs], {
    cwd,
    stdio: "inherit",
  });
}

export function detectProjectStructure(cwd) {
  const composeConfig = readJsonSafe(path.join(cwd, "compose.json"));
  const shadcnConfig = readJsonSafe(path.join(cwd, "components.json"));

  const hasSrcDir =
    fs.existsSync(path.join(cwd, "src/app")) || fs.existsSync(path.join(cwd, "src/components"));

  const defaultCssCandidates = [
    shadcnConfig?.tailwind?.css,
    "src/app/globals.css",
    "app/globals.css",
    "src/index.css",
    "styles/globals.css",
  ].filter(Boolean);

  const cssPath =
    composeConfig?.css ||
    defaultCssCandidates.find((rel) => fs.existsSync(path.join(cwd, rel))) ||
    (hasSrcDir ? "src/app/globals.css" : "app/globals.css");

  const prefix = hasSrcDir ? "src/" : "";

  return {
    css: cssPath,
    hasSrcDir,
    aliases: {
      ui: composeConfig?.aliases?.ui || shadcnConfig?.aliases?.ui || "@/components/ui",
      blocks: composeConfig?.aliases?.blocks || "@/components/blocks",
      utils: composeConfig?.aliases?.utils || shadcnConfig?.aliases?.utils || "@/lib/utils",
      lib: composeConfig?.aliases?.lib || shadcnConfig?.aliases?.lib || "@/lib",
    },
    paths: {
      ui: `${prefix}components/ui`,
      blocks: `${prefix}components/blocks`,
      lib: `${prefix}lib`,
      utils: `${prefix}lib/utils.ts`,
    },
  };
}

export function resolveTargetPath(registryRelPath, structure) {
  if (registryRelPath.startsWith("components/ui/")) {
    return path.join(structure.paths.ui, registryRelPath.slice("components/ui/".length));
  }
  if (registryRelPath.startsWith("components/blocks/")) {
    return path.join(structure.paths.blocks, registryRelPath.slice("components/blocks/".length));
  }
  if (registryRelPath.startsWith("lib/")) {
    return path.join(structure.paths.lib, registryRelPath.slice("lib/".length));
  }
  // components/compose/, components/showcase/ and other component folders sit
  // beside components/ui, so they follow the same src/ prefix.
  if (registryRelPath.startsWith("components/") && structure.hasSrcDir) {
    return path.join("src", registryRelPath);
  }
  return registryRelPath;
}

export function transformSourceAliases(content, structure) {
  let out = content;
  if (structure.aliases.utils !== "@/lib/utils") {
    out = out.replaceAll("@/lib/utils", structure.aliases.utils);
  }
  if (structure.aliases.ui !== "@/components/ui") {
    out = out.replaceAll("@/components/ui/", `${structure.aliases.ui}/`);
  }
  if (structure.aliases.blocks !== "@/components/blocks") {
    out = out.replaceAll("@/components/blocks/", `${structure.aliases.blocks}/`);
  }
  if (structure.aliases.lib !== "@/lib") {
    out = out.replaceAll("@/lib/", `${structure.aliases.lib}/`);
  }
  return out;
}
