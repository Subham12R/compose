"use client";

import { useSyncExternalStore } from "react";
import type { SiteStats } from "./visitors-store";

export type { SiteStats };

let current: SiteStats | null = null;
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function publish(next: SiteStats | null) {
  if (!next) return;
  current = next;
  listeners.forEach((listener) => listener());
}

export async function sendVisit(kind: "pageview" | "heartbeat") {
  try {
    const res = await fetch("/api/visit", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ kind }),
      cache: "no-store",
      keepalive: true,
    });
    if (!res.ok) return;
    const data = (await res.json()) as { stats: SiteStats | null };
    publish(data.stats);
  } catch {
    // Offline or blocked: keep the last known numbers.
  }
}

/** Live site stats shared by every counter on the page (null until loaded). */
export function useVisitorStats(): SiteStats | null {
  return useSyncExternalStore(
    subscribe,
    () => current,
    () => null
  );
}
