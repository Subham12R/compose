"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  Check,
  Clipboard,
  Copy,
  CornerDownLeft,
  FilePlus2,
  FolderPlus,
  GitBranch,
  Search,
  Settings2,
  Share2,
  Sparkles,
  Terminal,
  UserPlus,
} from "lucide-react";
import { Kbd } from "@/components/compose/kbd";
import { appleMuted, appleOuter } from "./apple-surface";

/* -------------------------------------------------------------------------- */
/*  Spotlight Command Palette: button-first trigger with ⌘K shortcut that     */
/*  springs open a portal-mounted command palette with zero-lag search,       */
/*  flowy sliding active highlight pill, keyboard navigation, and crisp Kbd.  */
/* -------------------------------------------------------------------------- */

const SPRING = "cubic-bezier(0.34, 1.32, 0.64, 1)";
const FLOW = "cubic-bezier(0.22, 1, 0.36, 1)";

interface CommandEntry {
  id: string;
  group: string;
  name: string;
  description: string;
  keys: readonly string[];
  icon: typeof FolderPlus;
}

const COMMANDS: readonly CommandEntry[] = [
  { id: "new-project", group: "Create", name: "New project", description: "Start from a blank workspace", keys: ["⌘", "N"], icon: FolderPlus },
  { id: "new-doc", group: "Create", name: "New document", description: "Write a brief or technical spec", keys: ["⌘", "⇧", "N"], icon: FilePlus2 },
  { id: "invite", group: "Create", name: "Invite teammate", description: "Send an invite by email", keys: ["⌘", "I"], icon: UserPlus },
  { id: "branch", group: "Project", name: "Switch branch", description: "Checkout or create a git branch", keys: ["⌘", "B"], icon: GitBranch },
  { id: "ai", group: "Project", name: "Ask AI assistant", description: "Explain code or draft a change", keys: ["⌘", "J"], icon: Sparkles },
  { id: "terminal", group: "Project", name: "Open terminal", description: "Toggle integrated shell pane", keys: ["⌘", "T"], icon: Terminal },
  { id: "edit", group: "Project", name: "Edit project", description: "Update name, slug & settings", keys: ["⌘", "E"], icon: Settings2 },
  { id: "duplicate", group: "Project", name: "Duplicate project", description: "Clone with the same setup", keys: ["⌘", "D"], icon: Copy },
  { id: "share", group: "Project", name: "Share project", description: "Manage collaborator access", keys: ["⌘", "S"], icon: Share2 },
  { id: "copy-link", group: "Project", name: "Copy share link", description: "Copy URL to clipboard", keys: ["⌘", "C"], icon: Clipboard },
];

export function SpotlightCommand({ onAction }: { onAction?: (command: string) => void }) {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const [lastAction, setLastAction] = useState("");
  const [pillRect, setPillRect] = useState<{ top: number; height: number } | null>(null);

  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const rowRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return COMMANDS;
    return COMMANDS.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q) ||
        c.group.toLowerCase().includes(q),
    );
  }, [query]);

  const safeIndex = Math.min(activeIndex, Math.max(0, filtered.length - 1));

  // Keep modal mounted long enough for spring close animation to play cleanly
  useEffect(() => {
    if (open) {
      const id = requestAnimationFrame(() => {
        setMounted(true);
        requestAnimationFrame(() => inputRef.current?.focus());
      });
      return () => cancelAnimationFrame(id);
    }
    const t = window.setTimeout(() => {
      setMounted(false);
      setQuery("");
      setActiveIndex(0);
    }, 220);
    return () => window.clearTimeout(t);
  }, [open]);

  // Global ⌘K / Ctrl+K shortcut
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((prev) => !prev);
      } else if (e.key === "Escape" && open) {
        e.preventDefault();
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  // Update flowy sliding highlight pill whenever activeIndex or filtered list changes
  useEffect(() => {
    if (!open || !mounted) return;
    const container = listRef.current;
    const row = rowRefs.current[safeIndex];
    if (!container || !row) {
      const id = requestAnimationFrame(() => setPillRect(null));
      return () => cancelAnimationFrame(id);
    }
    const id = requestAnimationFrame(() => {
      setPillRect({ top: row.offsetTop, height: row.offsetHeight });
      row.scrollIntoView({ block: "nearest" });
    });
    return () => cancelAnimationFrame(id);
  }, [open, mounted, safeIndex, filtered.length]);

  const runCommand = (cmd: CommandEntry) => {
    setLastAction(cmd.name);
    onAction?.(cmd.name);
    setOpen(false);
  };

  // Group filtered commands while preserving flat indices
  const grouped = useMemo(() => {
    const map = new Map<string, { item: CommandEntry; flatIndex: number }[]>();
    filtered.forEach((item, flatIndex) => {
      const list = map.get(item.group) ?? [];
      list.push({ item, flatIndex });
      map.set(item.group, list);
    });
    return Array.from(map.entries());
  }, [filtered]);

  const modal = mounted ? (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Command palette"
      className="fixed inset-0 z-[100] flex items-start justify-center px-4 pt-[13vh]"
      style={{
        backgroundColor: open ? "rgba(0,0,0,0.4)" : "rgba(0,0,0,0)",
        backdropFilter: open ? "blur(4px)" : "blur(0px)",
        pointerEvents: open ? "auto" : "none",
        transition: `background-color 220ms ${FLOW}, backdrop-filter 220ms ${FLOW}`,
      }}
      onPointerDown={(e) => {
        if (e.target === e.currentTarget) setOpen(false);
      }}
    >
      <div
        className={`w-full max-w-[520px] shadow-2xl ${appleOuter}`}
        style={{
          opacity: open ? 1 : 0,
          transform: open ? "translateY(0px) scale(1)" : "translateY(-12px) scale(0.94)",
          filter: open ? "blur(0px)" : "blur(4px)",
          transition: open
            ? `transform 360ms ${SPRING}, opacity 200ms ease, filter 220ms ease`
            : `transform 190ms ${FLOW}, opacity 160ms ease, filter 160ms ease`,
        }}
      >
        <div className="w-full overflow-hidden rounded-[18px] border border-black/[0.07] bg-white text-zinc-900 dark:border-white/[0.09] dark:bg-[#161618] dark:text-zinc-100">
          {/* Search header */}
          <div className="flex w-full items-center gap-2.5 border-b border-black/[0.06] bg-black/[0.015] px-4 py-3 dark:border-white/[0.08] dark:bg-white/[0.025]">
            <Search className={`shrink-0 ${appleMuted}`} size={18} aria-hidden="true" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setActiveIndex(0);
              }}
              onKeyDown={(e) => {
                if (e.key === "ArrowDown") {
                  e.preventDefault();
                  setActiveIndex((i) => (filtered.length ? (i + 1) % filtered.length : 0));
                } else if (e.key === "ArrowUp") {
                  e.preventDefault();
                  setActiveIndex((i) => (filtered.length ? (i - 1 + filtered.length) % filtered.length : 0));
                } else if (e.key === "Enter" && filtered[safeIndex]) {
                  e.preventDefault();
                  runCommand(filtered[safeIndex]);
                }
              }}
              aria-label="Search commands"
              placeholder="Type a command or search…"
              className="w-full min-w-0 flex-1 bg-transparent text-[13.5px] font-medium text-zinc-900 outline-none placeholder:font-normal placeholder:text-zinc-400 dark:text-zinc-50 dark:placeholder:text-zinc-500"
            />
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close command palette"
              className="shrink-0 cursor-pointer outline-none"
            >
              <Kbd>Esc</Kbd>
            </button>
          </div>

          {/* Command list with flowy sliding highlight pill */}
          <div ref={listRef} className="relative max-h-[320px] w-full overflow-y-auto p-2">
            {pillRect && filtered.length > 0 && (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-2 top-0 rounded-[11px] bg-black/[0.05] dark:bg-white/[0.08]"
                style={{
                  transform: `translate3d(0, ${pillRect.top}px, 0)`,
                  height: pillRect.height,
                  transition: `transform 220ms ${FLOW}, height 220ms ${FLOW}`,
                }}
              />
            )}

            {filtered.length === 0 ? (
              <div className={`flex flex-col items-center justify-center gap-1 py-10 text-center text-xs ${appleMuted}`}>
                <span className="font-medium text-zinc-700 dark:text-zinc-300">No matching commands</span>
                <span>Try searching for project, git, or AI actions.</span>
              </div>
            ) : (
              grouped.map(([group, entries], gi) => (
                <div key={group} className={gi > 0 ? "mt-2" : undefined}>
                  <p className={`px-2.5 py-1 font-mono text-[10px] font-semibold tracking-[0.06em] uppercase ${appleMuted}`}>
                    {group}
                  </p>
                  {entries.map(({ item, flatIndex }) => {
                    const ItemIcon = item.icon;
                    const isActive = flatIndex === safeIndex;
                    return (
                      <button
                        key={item.id}
                        ref={(el) => {
                          rowRefs.current[flatIndex] = el;
                        }}
                        type="button"
                        onPointerEnter={() => setActiveIndex(flatIndex)}
                        onClick={() => runCommand(item)}
                        className="relative z-10 flex w-full cursor-pointer items-center gap-3 rounded-[11px] px-2.5 py-2 text-left outline-none"
                      >
                        <span
                          className={`bevel-well grid size-8 shrink-0 place-items-center rounded-[9px] transition-colors duration-150 ${
                            isActive ? "text-zinc-950 dark:text-zinc-50" : "text-zinc-500 dark:text-zinc-400"
                          }`}
                        >
                          <ItemIcon size={17} aria-hidden="true" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[12.5px] font-medium text-zinc-900 dark:text-zinc-50">
                            {item.name}
                          </span>
                          <span className={`block truncate text-[11px] ${appleMuted}`}>
                            {item.description}
                          </span>
                        </span>
                        <span className="inline-flex shrink-0 items-center gap-1">
                          {item.keys.map((k) => (
                            <Kbd key={k}>{k}</Kbd>
                          ))}
                        </span>
                      </button>
                    );
                  })}
                </div>
              ))
            )}
          </div>

          {/* Keyboard legend footer */}
          <footer className="flex w-full items-center justify-between gap-2 border-t border-black/[0.06] bg-black/[0.015] px-4 py-2.5 text-[11px] dark:border-white/[0.08] dark:bg-white/[0.025]">
            <div className={`flex items-center gap-3.5 ${appleMuted}`}>
              <span className="inline-flex items-center gap-1.5">
                <span className="inline-flex items-center gap-0.5">
                  <Kbd>↑</Kbd>
                  <Kbd>↓</Kbd>
                </span>
                <span>Navigate</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Kbd>
                  <CornerDownLeft size={10} />
                </Kbd>
                <span>Select</span>
              </span>
            </div>
            <span className={`font-mono text-[10px] ${appleMuted}`}>
              {filtered.length} {filtered.length === 1 ? "command" : "commands"}
            </span>
          </footer>
        </div>
      </div>
    </div>
  ) : null;

  return (
    <div className="flex w-full flex-col items-center justify-center gap-3 py-6">
      {/* Button-first trigger */}
      <div className="bevel-frame-outer inline-flex rounded-[14px] p-1">
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-haspopup="dialog"
          aria-expanded={open}
          className="bevel-btn flex h-10 w-[272px] cursor-pointer items-center justify-between gap-3 rounded-[10px] px-3 text-left text-[12.5px] text-zinc-500 outline-none active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-zinc-900/20 dark:text-zinc-400 dark:focus-visible:ring-white/25"
          style={{ transition: `transform 260ms ${SPRING}` }}
        >
          <span className="inline-flex items-center gap-2">
            <Search size={16} aria-hidden="true" />
            <span>Search commands…</span>
          </span>
          <span className="inline-flex items-center gap-1">
            <Kbd>⌘</Kbd>
            <Kbd>K</Kbd>
          </span>
        </button>
      </div>

      {lastAction ? (
        <p role="status" className="inline-flex items-center gap-1.5 text-[11.5px] font-medium text-emerald-600 dark:text-emerald-400">
          <Check size={13} />
          <span>Ran: {lastAction}</span>
        </p>
      ) : (
        <p className={`text-[11.5px] ${appleMuted}`}>
          Click the bar or press ⌘K to open
        </p>
      )}

      {typeof document !== "undefined" && modal ? createPortal(modal, document.body) : null}
    </div>
  );
}
