"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import GeniePopover from "@/components/ui/genie-popover";
import SegmentedTabs from "@/components/ui/segmented-tabs";
import { cn } from "@/lib/utils";

export type GenieMenuPlacement = "up" | "down";

export interface GenieMenuItem {
  id: string;
  label: string;
  shortcut?: string;
  destructive?: boolean;
  checkable?: boolean;
  separatorBefore?: boolean;
  icon: React.ReactNode;
}

const DEFAULT_MENU_ITEMS: readonly GenieMenuItem[] = [
  {
    id: "duplicate",
    label: "Duplicate frame",
    shortcut: "⌘D",
    icon: (
      <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className="h-3.5 w-3.5">
        <rect x="5.25" y="5.25" width="8" height="8" rx="1.6" stroke="currentColor" strokeWidth="1.35" />
        <path d="M10.5 3.25H4.25a1.5 1.5 0 0 0-1.5 1.5v6.25" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: "share",
    label: "Copy share link",
    shortcut: "⌘⇧C",
    icon: (
      <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className="h-3.5 w-3.5">
        <path d="M6.6 9.4 9.4 6.6M5.5 7.2 4.1 8.6a2.3 2.3 0 1 0 3.25 3.25l1.4-1.4M10.5 8.8l1.4-1.4A2.3 2.3 0 0 0 8.65 4.15l-1.4 1.4" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: "pin",
    label: "Pin to workspace",
    checkable: true,
    shortcut: "⌘P",
    icon: (
      <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className="h-3.5 w-3.5">
        <path d="m9.8 2.6 3.6 3.6-1.5 1.5-.8-.2-2.2 2.2.3 2.1-1.1 1.1-2.5-2.5L3 13l-.4-.4 2.6-2.6-2.5-2.5L3.8 6.4l2.1.3 2.2-2.2-.2-.8 1.9-1.1Z" stroke="currentColor" strokeWidth="1.25" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    id: "export",
    label: "Export SVG tokens",
    shortcut: "⌘E",
    icon: (
      <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className="h-3.5 w-3.5">
        <path d="M8 2.5v7.25M5.25 7 8 9.75 10.75 7M3 12.75h10" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    id: "delete",
    label: "Delete artifact",
    shortcut: "⌫",
    destructive: true,
    separatorBefore: true,
    icon: (
      <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className="h-3.5 w-3.5">
        <path d="M3.25 4.5h9.5M6.25 4.5V3.25a.75.75 0 0 1 .75-.75h2a.75.75 0 0 1 .75.75V4.5m-5.25 0 .55 8a1.25 1.25 0 0 0 1.25 1.15h3.4a1.25 1.25 0 0 0 1.25-1.15l.55-8" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
];

const PLACEMENT_OPTIONS: readonly { id: GenieMenuPlacement; label: string }[] = [
  { id: "up", label: "Dock Up" },
  { id: "down", label: "Drop Down" },
];

export interface GenieMenuProps {
  items?: readonly GenieMenuItem[];
  placement?: GenieMenuPlacement;
  defaultOpen?: boolean;
  onSelect?: (id: string) => void;
}

export function GenieMenu({
  items = DEFAULT_MENU_ITEMS,
  placement = "up",
  defaultOpen = true,
  onSelect,
}: GenieMenuProps) {
  const [open, setOpen] = useState(defaultOpen);
  const [pinned, setPinned] = useState(true);
  const [lastAction, setLastAction] = useState<string>("Ready");

  const rootRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const highlightRef = useRef<HTMLSpanElement | null>(null);
  const feedbackTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (feedbackTimerRef.current !== null) {
        window.clearTimeout(feedbackTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus({ preventScroll: true });
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const moveHighlight = useCallback((el: HTMLElement | null) => {
    const hl = highlightRef.current;
    if (!hl) return;
    if (!el) {
      hl.style.opacity = "0";
      return;
    }
    hl.style.opacity = "1";
    hl.style.height = `${el.offsetHeight}px`;
    hl.style.transform = `translate3d(0, ${el.offsetTop}px, 0)`;
  }, []);

  function handleActivate(item: GenieMenuItem) {
    if (item.checkable) {
      setPinned((p) => !p);
      setLastAction(!pinned ? "Pinned to workspace" : "Unpinned");
    } else {
      setLastAction(item.label);
    }
    onSelect?.(item.id);
    if (feedbackTimerRef.current !== null) {
      window.clearTimeout(feedbackTimerRef.current);
    }
    feedbackTimerRef.current = window.setTimeout(() => {
      setOpen(false);
    }, item.checkable ? 240 : 110);
  }

  function handleMenuKeyDown(e: React.KeyboardEvent<HTMLDivElement>) {
    if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(e.key)) return;
    e.preventDefault();
    const valid = itemRefs.current.filter(
      (b): b is HTMLButtonElement => b !== null
    );
    if (valid.length === 0) return;
    const idx = valid.indexOf(document.activeElement as HTMLButtonElement);
    const nextIdx =
      e.key === "Home"
        ? 0
        : e.key === "End"
          ? valid.length - 1
          : idx < 0
            ? 0
            : (idx + (e.key === "ArrowUp" ? -1 : 1) + valid.length) %
              valid.length;
    valid[nextIdx]?.focus({ preventScroll: true });
  }

  return (
    <div
      ref={rootRef}
      className={cn(
        "relative flex w-full max-w-[290px] flex-col justify-center",
        placement === "up" ? "min-h-[275px] justify-end" : "min-h-[275px] justify-start"
      )}
    >
      {/* Floating Bar with 3-Dot Trigger Button */}
      <div
        className={cn(
          "bevel-frame-outer relative z-20 w-full rounded-[14px] p-1",
          placement === "up" ? "order-2" : "order-1"
        )}
      >
        <div className="bevel-frame-inner flex items-center justify-between gap-2.5 rounded-[10px] px-3 py-2">
          <div className="flex min-w-0 items-center gap-2">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-[7px] bg-zinc-900 font-mono text-[10px] font-bold text-white dark:bg-zinc-100 dark:text-zinc-950">
              C
            </span>
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
                Design Spec v4
              </p>
              <p className="truncate font-mono text-[10px] text-zinc-500 dark:text-zinc-400">
                {lastAction}
              </p>
            </div>
          </div>

          {/* 3-Dot Menu Button */}
          <button
            ref={triggerRef}
            type="button"
            onClick={() => setOpen((o) => !o)}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown" || e.key === "ArrowUp") {
                e.preventDefault();
                setOpen(true);
                window.requestAnimationFrame(() => {
                  itemRefs.current[0]?.focus({ preventScroll: true });
                });
              }
            }}
            aria-label="More actions"
            aria-haspopup="menu"
            aria-expanded={open}
            className={cn(
              "flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-[9px] transition-all",
              open
                ? "bevel-btn-primary"
                : "bevel-btn text-zinc-700 dark:text-zinc-200"
            )}
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 16 16"
              fill="currentColor"
              className={cn(
                "h-4 w-4 transition-transform duration-300",
                open && "rotate-90"
              )}
            >
              <circle cx="3.25" cy="8" r="1.3" />
              <circle cx="8" cy="8" r="1.3" />
              <circle cx="12.75" cy="8" r="1.3" />
            </svg>
          </button>
        </div>
      </div>

      {/* Genie S-Curve Floating Menu */}
      <GeniePopover
        open={open}
        direction={placement}
        anchorAlign="right"
        neckWidth={34}
        durationMs={430}
        role="menu"
        ariaLabel="Document actions"
        className={cn(
          "bevel-frame-outer absolute right-0 z-30 w-56 rounded-[14px] p-1 shadow-xl",
          placement === "up" ? "bottom-[58px]" : "top-[58px]"
        )}
        innerClassName="bevel-surface rounded-[10px] p-1"
      >
        <div
          onKeyDown={handleMenuKeyDown}
          onPointerLeave={() => moveHighlight(null)}
          className="relative"
        >
          {/* Gliding Bevel Highlight */}
          <span
            ref={highlightRef}
            aria-hidden="true"
            className="bevel-tab-thumb pointer-events-none absolute inset-x-0 top-0 rounded-[8px] opacity-0 transition-[transform,height,opacity] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]"
          />

          {items.map((item, idx) => {
            const isChecked = item.checkable ? pinned : undefined;
            return (
              <div key={item.id}>
                {item.separatorBefore && (
                  <hr className="my-1 border-black/[0.06] dark:border-white/[0.08]" />
                )}
                <button
                  ref={(el) => {
                    itemRefs.current[idx] = el;
                  }}
                  type="button"
                  role={item.checkable ? "menuitemcheckbox" : "menuitem"}
                  aria-checked={isChecked}
                  onPointerEnter={(e) => moveHighlight(e.currentTarget)}
                  onFocus={(e) => moveHighlight(e.currentTarget)}
                  onClick={() => handleActivate(item)}
                  className={cn(
                    "relative z-10 flex w-full cursor-pointer items-center justify-between gap-2.5 rounded-[8px] px-2.5 py-1.5 text-left text-xs font-medium outline-none transition-colors",
                    item.destructive
                      ? "text-rose-600 dark:text-rose-400"
                      : "text-zinc-800 dark:text-zinc-100"
                  )}
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <span className="shrink-0 opacity-80">{item.icon}</span>
                    <span className="truncate">{item.label}</span>
                  </span>

                  <span className="flex shrink-0 items-center gap-1.5">
                    {item.checkable && pinned && (
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 16 16"
                        fill="none"
                        className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400"
                      >
                        <path
                          d="M3.5 8.5 6.5 11.5 12.5 5"
                          stroke="currentColor"
                          strokeWidth="1.6"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    )}
                    {item.shortcut && (
                      <span
                        aria-hidden="true"
                        className="font-mono text-[10px] text-zinc-400 dark:text-zinc-500"
                      >
                        {item.shortcut}
                      </span>
                    )}
                  </span>
                </button>
              </div>
            );
          })}
        </div>
      </GeniePopover>
    </div>
  );
}

export function GenieMenuDemo({
  compact = false,
  switcher = true,
}: {
  compact?: boolean;
  switcher?: boolean;
}) {
  const [placement, setPlacement] = useState<GenieMenuPlacement>("up");

  return (
    <div className="flex w-full flex-col items-center gap-3">
      {switcher && !compact && (
        <SegmentedTabs
          options={PLACEMENT_OPTIONS}
          value={placement}
          onChange={setPlacement}
          ariaLabel="Genie menu direction"
        />
      )}
      <GenieMenu key={placement} placement={placement} defaultOpen />
    </div>
  );
}

export default GenieMenu;
