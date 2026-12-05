import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const BUNDLED_REGISTRY_DIR = path.resolve(__dirname, "../registry");
const DEFAULT_REGISTRY_URL = "https://compose.subham12r.dev/r";

function getRegistryBaseUrl(config) {
  return (
    process.env.COMPOSE_UI_REGISTRY_URL ||
    config?.registryUrl ||
    DEFAULT_REGISTRY_URL
  ).replace(/\/$/, "");
}

async function fetchRemoteText(url, timeoutMs = 3500) {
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

function readBundledFile(relPath) {
  const absPath = path.join(BUNDLED_REGISTRY_DIR, relPath);
  if (!fs.existsSync(absPath)) return null;
  return fs.readFileSync(absPath, "utf8");
}

export async function fetchRegistryJson(relPath, options = {}) {
  const { offline = false, config = null } = options;
  if (!offline) {
    const raw = await fetchRemoteText(`${getRegistryBaseUrl(config)}/${relPath}`);
    if (raw) {
      try {
        return JSON.parse(raw);
      } catch {
        // Fall through to bundled offline registry if remote returned non-JSON
      }
    }
  }

  const localRaw = readBundledFile(relPath);
  if (!localRaw) return null;
  return JSON.parse(localRaw);
}

export async function fetchRegistryText(relPath, options = {}) {
  const { offline = false, config = null } = options;
  if (!offline) {
    const raw = await fetchRemoteText(`${getRegistryBaseUrl(config)}/${relPath}`);
    if (raw !== null) return raw;
  }
  return readBundledFile(relPath);
}

export async function fetchIndex(options = {}) {
  const items = await fetchRegistryJson("index.json", options);
  if (!items) {
    throw new Error("Could not load ComposeUI registry index.");
  }
  return items;
}

export async function fetchComponentItem(slug, options = {}) {
  const direct = await fetchRegistryJson(`${slug}.json`, options);
  if (direct) return direct;

  // Fallback lookup by matching cliSlug in index.json
  const index = await fetchIndex(options);
  const match = index.find((item) => item.slug === slug || item.cliSlug === slug);
  if (!match) return null;
  return fetchRegistryJson(`${match.slug}.json`, options);
}
