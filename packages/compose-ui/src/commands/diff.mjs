import fs from "node:fs";
import path from "node:path";
import { fetchComponentItem, fetchIndex } from "../registry.mjs";
import {
  c,
  detectProjectStructure,
  readJsonSafe,
  resolveTargetPath,
  transformSourceAliases,
} from "../utils.mjs";

export async function runDiff(slugs, flags) {
  const cwd = flags.cwd;
  const config = readJsonSafe(path.join(cwd, "compose.json"));
  const structure = detectProjectStructure(cwd);
  const registryOpts = { offline: flags.offline, config };

  let candidates = slugs;
  if (!candidates || candidates.length === 0) {
    const index = await fetchIndex(registryOpts);
    candidates = index.map((entry) => entry.slug);
  }

  let changes = 0;

  for (const rawSlug of candidates) {
    const item = await fetchComponentItem(rawSlug.trim().toLowerCase(), registryOpts);
    if (!item) {
      console.error(c.yellow(`Unknown slug "${rawSlug}", skipping.`));
      continue;
    }

    for (const file of item.files ?? []) {
      const targetRel = resolveTargetPath(file.path, structure);
      const targetAbs = path.join(cwd, targetRel);
      if (!fs.existsSync(targetAbs)) {
        if (slugs.length > 0) {
          console.log(`  ${c.yellow("missing")}   ${targetRel}`);
          changes++;
        }
        continue;
      }

      const local = fs.readFileSync(targetAbs, "utf8");
      const remote = transformSourceAliases(file.content, structure);
      if (local === remote) {
        if (slugs.length > 0) {
          console.log(`  ${c.green("unchanged")} ${targetRel}`);
        }
      } else {
        console.log(`  ${c.yellow("modified")}  ${targetRel}`);
        changes++;
      }
    }
  }

  if (slugs.length === 0 && changes === 0) {
    console.log(c.green("All installed ComposeUI files match the registry."));
  }
}
