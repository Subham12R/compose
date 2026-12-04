import path from "node:path";
import { fetchIndex } from "../registry.mjs";
import { c, readJsonSafe } from "../utils.mjs";

export async function runList(flags) {
  const config = readJsonSafe(path.join(flags.cwd, "compose.json"));
  const index = await fetchIndex({ offline: flags.offline, config });

  const filtered = flags.category
    ? index.filter((item) => item.category.toLowerCase() === flags.category.toLowerCase())
    : index;

  if (flags.json) {
    console.log(JSON.stringify(filtered, null, 2));
    return;
  }

  const byCategory = new Map();
  for (const item of filtered) {
    const group = byCategory.get(item.category) ?? [];
    group.push(item);
    byCategory.set(item.category, group);
  }

  console.log(c.bold(`\nComposeUI Registry (${filtered.length} entries)\n`));

  for (const [category, items] of byCategory.entries()) {
    console.log(c.cyan(`${category.toUpperCase()} (${items.length})`));
    for (const item of items) {
      const aliasNote =
        item.cliSlug && item.cliSlug !== item.slug ? c.dim(` (alias: ${item.cliSlug})`) : "";
      console.log(`  ${c.bold(item.slug.padEnd(24))}${c.dim(item.name)}${aliasNote}`);
    }
    console.log("");
  }
}
