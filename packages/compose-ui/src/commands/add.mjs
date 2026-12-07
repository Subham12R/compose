import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fetchComponentItem, fetchIndex, fetchRegistryJson } from "../registry.mjs";
import {
  c,
  detectPackageManager,
  detectProjectStructure,
  installPackages,
  readJsonSafe,
  resolveTargetPath,
  transformSourceAliases,
} from "../utils.mjs";

export async function runAdd(slugs, flags) {
  const cwd = flags.cwd;
  const config = readJsonSafe(path.join(cwd, "compose.json"));
  const structure = detectProjectStructure(cwd);
  const pm = detectPackageManager(cwd);
  const registryOpts = { offline: flags.offline, config };

  let targetSlugs = slugs;
  if (flags.all) {
    const index = await fetchIndex(registryOpts);
    targetSlugs = index.map((entry) => entry.slug);
  }

  if (!targetSlugs || targetSlugs.length === 0) {
    throw new Error(
      'Please specify one or more slugs (e.g. "npx compose-ui-cli add liquid-glass") or pass --all.'
    );
  }

  const allDeps = new Set();
  const versions = {};
  const written = [];
  const skipped = [];
  const missing = [];

  for (const rawSlug of targetSlugs) {
    const slug = rawSlug.trim().toLowerCase();
    const item = await fetchComponentItem(slug, registryOpts);
    if (!item) {
      missing.push(rawSlug);
      continue;
    }

    for (const dep of item.dependencies ?? []) {
      allDeps.add(dep);
      if (item.dependencyVersions?.[dep]) versions[dep] = item.dependencyVersions[dep];
    }

    for (const file of item.files ?? []) {
      const targetRel = resolveTargetPath(file.path, structure);
      const targetAbs = path.join(cwd, targetRel);
      const transformed = transformSourceAliases(file.content, structure);

      if (fs.existsSync(targetAbs) && !flags.overwrite) {
        const current = fs.readFileSync(targetAbs, "utf8");
        if (current === transformed) {
          skipped.push(`${targetRel} (unchanged)`);
        } else {
          skipped.push(`${targetRel} (exists, use --overwrite to replace)`);
        }
        continue;
      }

      fs.mkdirSync(path.dirname(targetAbs), { recursive: true });
      fs.writeFileSync(targetAbs, transformed, "utf8");
      written.push(targetRel);
    }

    for (const asset of item.assets ?? []) {
      if (!/^public\/(?:[\w-]+\/)*[\w.-]+\.(?:webp|png|jpe?g|gif|svg|avif|wav|mp3|mp4|woff2?)$/i.test(asset.path) ||
          !/^[a-f0-9]{64}$/.test(asset.sha256)) {
        throw new Error(`Invalid asset in ${slug}`);
      }
      const target = path.join(cwd, asset.path);
      if (fs.existsSync(target)) {
        const hash = createHash("sha256").update(fs.readFileSync(target)).digest("hex");
        if (hash === asset.sha256) continue;
        if (!flags.overwrite) {
          skipped.push(`${asset.path} (exists, use --overwrite to replace)`);
          continue;
        }
      }
      const encoded = await fetchRegistryJson(`assets/${asset.sha256}.json`, registryOpts);
      const bytes = typeof encoded === "string" ? Buffer.from(encoded, "base64") : null;
      if (!bytes || createHash("sha256").update(bytes).digest("hex") !== asset.sha256) {
        throw new Error(`Missing or corrupt asset: ${asset.path}`);
      }
      fs.mkdirSync(path.dirname(target), { recursive: true });
      fs.writeFileSync(target, bytes);
      written.push(asset.path);
    }
  }

  if (written.length > 0) {
    console.log(c.bold("\nAdded files:"));
    for (const rel of written) {
      console.log(`  ${c.green("+")} ${rel}`);
    }
  }

  if (skipped.length > 0) {
    console.log(c.dim("\nSkipped files:"));
    for (const rel of skipped) {
      console.log(`  ${c.dim("•")} ${rel}`);
    }
  }

  if (flags.install && allDeps.size > 0) {
    installPackages(pm, Array.from(allDeps), cwd, versions);
  } else if (!flags.install && allDeps.size > 0) {
    console.log(
      c.dim(`\nDependencies needed (skipped with --no-install): ${Array.from(allDeps).join(", ")}`)
    );
  }

  if (allDeps.has("@ui-sdk/core")) {
    ensureBaseLayerImport(cwd, structure.css);
  }

  if (missing.length > 0) {
    throw new Error(`Component/block not found in registry: ${missing.join(", ")}`);
  }

  console.log(c.green("\nComposeUI components installed cleanly."));
}

// Interactive primitives need a small base stylesheet (hidden closed popups,
// top-layer resets). Its cascade layer must be declared before Tailwind, so
// the import goes at the very top of the project's global CSS.
const BASE_LAYER_IMPORT = '@import "@ui-sdk/core/layer.css";';

function ensureBaseLayerImport(cwd, cssRel) {
  const cssAbs = path.join(cwd, cssRel);
  if (!fs.existsSync(cssAbs)) {
    console.log(c.dim(`\n  Add this line to the top of your global CSS: ${BASE_LAYER_IMPORT}`));
    return;
  }
  const css = fs.readFileSync(cssAbs, "utf8");
  if (css.includes("@ui-sdk/core/layer.css")) return;
  fs.writeFileSync(cssAbs, `${BASE_LAYER_IMPORT}\n${css}`, "utf8");
  console.log(`  ${c.green("+")} ${cssRel} (base layer import)`);
}
