"use client";

import { useState } from "react";

export type BadgeStatus = "operational" | "syncing" | "idle";

const STATUS_MAP = {
  operational: { label: "Operational", dot: "bg-emerald-500 shadow-[0_0_6px_rgba(16,185,129,0.55)]" },
  syncing: { label: "Syncing", dot: "bg-amber-500 shadow-[0_0_6px_rgba(245,158,11,0.55)]" },
  idle: { label: "Idle", dot: "bg-zinc-400" },
} as const;

export function StatusBadge({
  status,
  interactive = true,
  onCycle,
  onClick,
}: {
  status?: BadgeStatus;
  interactive?: boolean;
  onCycle?: (next: BadgeStatus) => void;
  onClick?: () => void;
}) {
  const [localStatus, setLocalStatus] = useState<BadgeStatus>("operational");
  const current = status ?? localStatus;
  const item = STATUS_MAP[current];
  return (
    <button
      type="button"
      disabled={!interactive}
      onClick={() => {
        const next = current === "operational" ? "syncing" : current === "syncing" ? "idle" : "operational";
        setLocalStatus(next);
        onCycle?.(next);
        onClick?.();
      }}
      className="bevel-pill inline-flex cursor-pointer items-center gap-2 rounded-full px-3 py-1.5"
    >
      <span className={`h-2 w-2 rounded-full ${item.dot}`} />
      <span className="font-mono text-[11px] font-medium">{item.label}</span>
    </button>
  );
}

export { StatusBadgeDemo } from "@/components/showcase/explore-demos";
