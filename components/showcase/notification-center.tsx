"use client";

import { useEffect, useRef, useState } from "react";
import { CheckCheck, CircleCheck, TriangleAlert, X } from "lucide-react";
import { Icon } from "@/components/ui/compose-icons";
import { appleButton, appleMuted } from "./apple-surface";

/* -------------------------------------------------------------------------- */
/*  Notification Center: opaque concentric-bevel popover with spring          */
/*  open/close reveal, sliding tab indicator, and flowy hover highlight pill. */
/* -------------------------------------------------------------------------- */

const SPRING = "cubic-bezier(0.34, 1.38, 0.64, 1)";
const FLOW = "cubic-bezier(0.22, 1, 0.36, 1)";

export interface Notice {
  id: string;
  title: string;
  body: string;
  time: string;
  read: boolean;
  tone: "blue" | "mint" | "amber" | "green";
}

const NOTICES: Notice[] = [
  { id: "review", title: "Review requested", body: "Emma shared the final interaction pass.", time: "2m", read: false, tone: "blue" },
  { id: "handoff", title: "Handoff ready", body: "Marcus published the component notes.", time: "18m", read: false, tone: "mint" },
  { id: "check", title: "A check needs attention", body: "The release checklist has one open item.", time: "42m", read: false, tone: "amber" },
  { id: "build", title: "Build published", body: "The latest preview is ready to share.", time: "1h", read: true, tone: "green" },
  { id: "comment", title: "Comment resolved", body: "Emma closed the note on button states.", time: "2h", read: true, tone: "mint" },
];

export function NotificationCenter({ initialNotices = NOTICES }: { initialNotices?: readonly Notice[] }) {
  const [notices, setNotices] = useState(initialNotices);
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [open, setOpen] = useState(false);
  const [hoverRect, setHoverRect] = useState<{ top: number; height: number } | null>(null);

  const rootRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  const unread = notices.filter((notice) => !notice.read).length;
  const shown = unreadOnly ? notices.filter((notice) => !notice.read) : notices;

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const moveHighlight = (el: HTMLElement | null) => {
    const container = listRef.current;
    if (!el || !container) return;
    setHoverRect({ top: el.offsetTop, height: el.offsetHeight });
  };

  return (
    <div ref={rootRef} className="relative flex w-full justify-center py-2">
      {/* Bell trigger */}
      <button
        type="button"
        aria-label={`Notifications, ${unread} unread`}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => {
          setOpen((o) => !o);
          setHoverRect(null);
        }}
        className={`relative grid size-10 place-items-center px-0 active:scale-[0.94] ${appleButton}`}
        style={{ transition: `transform 260ms ${SPRING}` }}
      >
        <Icon name="bell" size={20} variant="outline" animate="hover" />
        {unread > 0 && (
          <span
            aria-hidden="true"
            className="absolute -top-1 -right-1 grid min-w-4 place-items-center rounded-full bg-rose-500 px-1 text-[10px] font-semibold tabular-nums text-white shadow-sm"
          >
            {unread}
          </span>
        )}
      </button>

      {/* Opaque concentric-bevel popover with spring open/close reveal */}
      <div
        role="dialog"
        aria-label="Notifications"
        aria-hidden={!open}
        className="bevel-frame-outer absolute top-full left-1/2 z-40 mt-2.5 w-[374px] max-w-[calc(100vw-2rem)] origin-top -translate-x-1/2 rounded-[22px] p-1 shadow-2xl"
        style={{
          opacity: open ? 1 : 0,
          transform: open ? "translateY(0px) scale(1)" : "translateY(-10px) scale(0.94)",
          filter: open ? "blur(0px)" : "blur(4px)",
          pointerEvents: open ? "auto" : "none",
          transition: open
            ? `transform 380ms ${SPRING}, opacity 200ms ease, filter 220ms ease`
            : `transform 190ms ${FLOW}, opacity 150ms ease, filter 160ms ease`,
        }}
      >
        {/* Solid opaque surface so page content behind never bleeds through */}
        <div className="overflow-hidden rounded-[18px] border border-black/[0.07] bg-white text-zinc-900 dark:border-white/[0.09] dark:bg-[#161618] dark:text-zinc-100">
          <header className="flex items-start justify-between px-4 pt-4">
            <div>
              <h3 className="text-[15px] font-semibold tracking-[-0.02em]">Notifications</h3>
              <p role="status" className={`mt-0.5 text-[11.5px] ${appleMuted}`}>
                {unread ? `${unread} unread` : "You're all caught up"}
              </p>
            </div>
            <button
              type="button"
              aria-label="Close notifications"
              tabIndex={open ? 0 : -1}
              onClick={() => setOpen(false)}
              className={`grid size-7 place-items-center px-0 ${appleButton}`}
            >
              <X size={15} />
            </button>
          </header>

          {/* Sliding segmented filter + Mark all read */}
          <div className="flex items-center justify-between gap-2 px-4 py-3">
            <div role="group" aria-label="Filter notifications" className="bevel-well relative inline-grid grid-cols-2 rounded-[10px] p-0.5">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0.5 left-0.5 w-[calc(50%-2px)] rounded-[8px] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.08)] dark:bg-zinc-800"
                style={{
                  transform: unreadOnly ? "translateX(100%)" : "translateX(0%)",
                  transition: `transform 320ms ${SPRING}`,
                }}
              />
              <button
                type="button"
                tabIndex={open ? 0 : -1}
                aria-pressed={!unreadOnly}
                onClick={() => {
                  setUnreadOnly(false);
                  setHoverRect(null);
                }}
                className={`relative z-10 cursor-pointer px-3 py-1 text-[11.5px] font-medium transition-colors ${!unreadOnly ? "text-zinc-950 dark:text-zinc-50" : appleMuted}`}
              >
                All
              </button>
              <button
                type="button"
                tabIndex={open ? 0 : -1}
                aria-pressed={unreadOnly}
                onClick={() => {
                  setUnreadOnly(true);
                  setHoverRect(null);
                }}
                className={`relative z-10 cursor-pointer px-3 py-1 text-[11.5px] font-medium transition-colors ${unreadOnly ? "text-zinc-950 dark:text-zinc-50" : appleMuted}`}
              >
                Unread
              </button>
            </div>

            <button
              type="button"
              disabled={!unread}
              tabIndex={open ? 0 : -1}
              className={`inline-flex cursor-pointer items-center gap-1 text-[11.5px] font-medium transition-colors hover:text-zinc-900 disabled:cursor-default disabled:opacity-40 dark:hover:text-zinc-100 ${appleMuted}`}
              onClick={() => setNotices((items) => items.map((notice) => ({ ...notice, read: true })))}
            >
              <CheckCheck size={16} /> Mark all read
            </button>
          </div>

          {/* Notification list with flowy sliding hover highlight */}
          <ul
            ref={listRef}
            onPointerLeave={() => setHoverRect(null)}
            className="relative max-h-[268px] min-h-16 overflow-y-auto border-y border-black/[0.06] p-1.5 dark:border-white/[0.08]"
          >
            {hoverRect && shown.length > 0 && (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-1.5 top-0 rounded-[11px] bg-black/[0.045] dark:bg-white/[0.07]"
                style={{
                  transform: `translate3d(0, ${hoverRect.top}px, 0)`,
                  height: hoverRect.height,
                  transition: `transform 220ms ${FLOW}, height 220ms ${FLOW}`,
                }}
              />
            )}

            {shown.map((notice) => (
              <li key={notice.id} className="relative z-10">
                <button
                  type="button"
                  tabIndex={open ? 0 : -1}
                  onPointerEnter={(e) => moveHighlight(e.currentTarget)}
                  onFocus={(e) => moveHighlight(e.currentTarget)}
                  onClick={() =>
                    setNotices((items) =>
                      items.map((item) => (item.id === notice.id ? { ...item, read: true } : item)),
                    )
                  }
                  className="flex w-full cursor-pointer items-center gap-2.5 rounded-[11px] px-2.5 py-2.5 text-left outline-none"
                >
                  <span
                    aria-hidden="true"
                    className={`grid size-8 shrink-0 place-items-center rounded-full ${
                      {
                        blue: "bg-[conic-gradient(from_45deg,#8a87ee,#67c8f9,#b296ea,#8a87ee)]",
                        mint: "bg-[conic-gradient(from_45deg,#8dd8c0,#65a6ea,#efb296,#8dd8c0)]",
                        amber: "bg-amber-400/15 text-amber-600 dark:text-amber-400",
                        green: "bg-emerald-400/15 text-emerald-600 dark:text-emerald-400",
                      }[notice.tone]
                    }`}
                  >
                    {notice.tone === "amber" && <TriangleAlert size={18} />}
                    {notice.tone === "green" && <CircleCheck size={18} />}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-1.5 text-[12.5px] font-semibold text-zinc-900 dark:text-zinc-50">
                      <span className="truncate">{notice.title}</span>
                      {!notice.read && (
                        <span className="size-1.5 shrink-0 rounded-full bg-blue-500">
                          <span className="sr-only">Unread</span>
                        </span>
                      )}
                    </span>
                    <span className={`block truncate text-[11px] ${appleMuted}`}>{notice.body}</span>
                  </span>
                  <span className={`self-start font-mono text-[10px] tabular-nums ${appleMuted}`}>{notice.time}</span>
                </button>
              </li>
            ))}

            {shown.length === 0 && (
              <li className={`px-4 py-8 text-center text-xs ${appleMuted}`}>
                No {unreadOnly ? "unread " : ""}notifications.
              </li>
            )}
          </ul>

          <footer className={`flex items-center justify-between bg-black/[0.015] px-4 py-2.5 text-[11.5px] dark:bg-white/[0.02] ${appleMuted}`}>
            <span className="tabular-nums">{notices.length - unread} read</span>
            <button
              type="button"
              tabIndex={open ? 0 : -1}
              disabled={notices.length === unread}
              className="cursor-pointer font-medium transition-colors hover:text-zinc-900 disabled:cursor-default disabled:opacity-40 dark:hover:text-zinc-100"
              onClick={() => {
                setNotices((items) => items.filter((notice) => !notice.read));
                setHoverRect(null);
              }}
            >
              Clear read
            </button>
          </footer>
        </div>
      </div>
    </div>
  );
}
