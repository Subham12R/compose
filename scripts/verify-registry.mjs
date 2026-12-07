import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const root = fileURLToPath(new URL("../", import.meta.url));
const fixture = fs.mkdtempSync(path.join(os.tmpdir(), "compose-consumer-"));
const read = (file) => JSON.parse(fs.readFileSync(file, "utf8"));
const registry = path.join(root, "public/r");
// Files the registry installs at a different path than they live at in the repo.
const REMAPPED = { "components/ui/visitor-area.tsx": "app/sections/visitor-area.tsx" };

try {
  for (const pkg of ["compose-ui", "compose-ui-mcp"]) {
    const archive = execFileSync("npm", ["pack", "--silent", "--cache", path.join(fixture, "cache"), "--pack-destination", fixture], {
      cwd: path.join(root, "packages", pkg), encoding: "utf8",
      // Under `npm publish --dry-run` this env flag would stop `npm pack` writing the tarball.
      env: { ...process.env, npm_config_dry_run: "false" },
    }).trim();
    const dest = path.join(fixture, pkg);
    fs.mkdirSync(dest);
    execFileSync("tar", ["-xzf", path.join(fixture, archive), "-C", dest, "--strip-components=1"]);
    execFileSync("diff", ["-qr", registry, path.join(dest, "registry")]);
  }

  const cli = path.join(fixture, "compose-ui/bin/compose-ui.mjs");
  const combined = path.join(fixture, "combined");
  fs.mkdirSync(combined);
  fs.symlinkSync(path.join(root, "node_modules"), path.join(combined, "node_modules"), "dir");
  const roots = [];
  const index = read(path.join(registry, "index.json"));
  assert.equal(new Set(index.map((item) => item.slug)).size, index.length);
  for (const { slug, cliSlug } of index) {
    const record = read(path.join(registry, slug + ".json"));
    assert.deepEqual(record, read(path.join(registry, cliSlug + ".json")));
    const cwd = path.join(fixture, "cases", slug);
    fs.mkdirSync(path.join(cwd, "src/app"), { recursive: true });
    for (const args of [["init"], ["add", cliSlug]]) {
      execFileSync(process.execPath, [cli, ...args, "--offline", "--no-install"], { cwd });
    }
    assert.ok(record.usageCode.trim(), `Missing example for ${slug}`);
    assert.ok(record.files[0]?.content.trim(), `Missing source for ${slug}`);
    assert.doesNotMatch(record.files[0].content, /const surface = variant === "bevel"/);
    // Release gate: every file must be the real repo source, never a generated placeholder.
    for (const file of record.files) {
      const repoFile = path.join(root, REMAPPED[file.path] ?? file.path);
      assert.ok(fs.existsSync(repoFile), `${slug}: ships ${file.path}, which is not a real file in the repo`);
      assert.equal(file.content, fs.readFileSync(repoFile, "utf8"), `${slug}: ${file.path} differs from the repo source`);
    }
    for (const asset of record.assets ?? []) {
      assert.deepEqual(fs.readFileSync(path.join(cwd, asset.path)), fs.readFileSync(path.join(root, asset.path)));
    }
    const dependencies = new Set(["next", "react", "react-dom", ...record.dependencies]);
    const files = [...record.files, { path: `examples/${slug}.tsx`, content: record.usageCode }];
    for (const file of files) {
      const src = path.join(cwd, "src", file.path);
      if (file !== files.at(-1)) assert.equal(fs.readFileSync(src, "utf8"), file.content, src);
      for (const { fileName: spec } of ts.preProcessFile(file.content, true, true).importedFiles) {
        if (spec.startsWith("@/") || spec.startsWith(".")) {
          const base = spec.startsWith("@/") ? path.join(cwd, "src", spec.slice(2)) : path.resolve(path.dirname(src), spec);
          assert.ok(["", ".ts", ".tsx", "/index.ts", "/index.tsx"].some(ext => fs.existsSync(base + ext)), `${slug}: missing ${spec}`);
        } else {
          const pkg = spec.split("/").slice(0, spec.startsWith("@") ? 2 : 1).join("/");
          assert.ok(dependencies.has(pkg), `${slug}: undeclared dependency ${pkg}`);
        }
      }
      const dest = path.join(combined, file.path);
      fs.mkdirSync(path.dirname(dest), { recursive: true });
      if (fs.existsSync(dest)) assert.equal(fs.readFileSync(dest, "utf8"), file.content, dest);
      else fs.writeFileSync(dest, file.content);
      roots.push(dest);
    }
    fs.mkdirSync(path.join(combined, "lib"), { recursive: true });
    fs.copyFileSync(path.join(cwd, "src/lib/utils.ts"), path.join(combined, "lib/utils.ts"));
  }
  const program = ts.createProgram([...new Set(roots)], {
    strict: true, skipLibCheck: true, noEmit: true, esModuleInterop: true,
    target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext,
    moduleResolution: ts.ModuleResolutionKind.Bundler, jsx: ts.JsxEmit.ReactJSX,
    paths: { "@/*": [path.join(combined, "*")] },
  });
  const errors = ts.getPreEmitDiagnostics(program);
  if (errors.length) throw new Error(ts.formatDiagnosticsWithColorAndContext(errors, { ...ts.sys, getCanonicalFileName: (file) => file }));
  console.log(`Verified isolated CLI installs, assets, imports and typed examples for ${index.length} registry entries.`);
} finally {
  fs.rmSync(fixture, { recursive: true, force: true });
}
