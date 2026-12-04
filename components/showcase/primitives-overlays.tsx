"use client";

import { useState } from "react";
import { CheckIcon, ChevronDownIcon } from "@/components/ui/icons";
import WheelScrollArea from "@/components/ui/wheel-scroll-area";

/* 1. Alert */
export function AlertDemo() {
  const [tone, setTone] = useState<"default" | "success" | "danger">("default");

  const styles = {
    default: "border-black/[0.08] bg-white/95 dark:border-white/[0.1] dark:bg-zinc-900/75",
    success:
      "border-emerald-500/25 bg-emerald-500/[0.06] dark:border-emerald-400/25 dark:bg-emerald-500/10",
    danger:
      "border-rose-500/25 bg-rose-500/[0.06] dark:border-rose-400/25 dark:bg-rose-500/10",
  }[tone];

  return (
    <div className="w-full max-w-[300px] space-y-2.5">
      <div className={`rounded-[12px] border p-3.5 text-left transition-colors duration-250 ${styles}`}>
        <div key={tone} className="micro-pop flex items-start gap-2.5">
          <span
            className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${
              tone === "danger"
                ? "bg-rose-500/15 text-rose-600 dark:text-rose-400"
                : tone === "success"
                  ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                  : "bg-zinc-900/10 text-zinc-700 dark:bg-white/10 dark:text-zinc-200"
            }`}
          >
            {tone === "success" ? (
              <CheckIcon className="h-2.5 w-2.5" drawn />
            ) : tone === "danger" ? (
              "!"
            ) : (
              "i"
            )}
          </span>
          <div>
            <p className="text-xs font-semibold text-zinc-950 dark:text-zinc-50">
              {tone === "danger"
                ? "Token mismatch detected"
                : tone === "success"
                  ? "Styles published"
                  : "Heads up!"}
            </p>
            <p className="mt-0.5 text-[11px] text-zinc-600 dark:text-zinc-400">
              {tone === "danger"
                ? "Dark mode contrast fell below 4.5:1 threshold."
                : "Update Tailwind v4 tokens directly inside app/globals.css."}
            </p>
          </div>
        </div>
      </div>
      <div className="flex justify-center gap-1.5">
        {(["default", "success", "danger"] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTone(t)}
            className={`cursor-pointer rounded-full px-2.5 py-0.5 font-mono text-[10px] capitalize transition-all duration-150 ${
              tone === t ? "bevel-btn-primary" : "bevel-btn"
            }`}
          >
            {t}
          </button>
        ))}
      </div>
    </div>
  );
}

/* 2. Alert Dialog */
export function AlertDialogDemo() {
  const [open, setOpen] = useState(false);
  const [confirmed, setConfirmed] = useState(false);

  return (
    <div className="w-full max-w-[290px]">
      {!open ? (
        <div className="flex flex-col items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setConfirmed(false);
              setOpen(true);
            }}
            className="bevel-btn cursor-pointer rounded-[9px] px-3.5 py-1.5 text-xs font-medium text-rose-600 dark:text-rose-400"
          >
            Delete workspace
          </button>
          {confirmed && (
            <span className="micro-pop inline-flex items-center gap-1 font-mono text-[10px] text-emerald-600 dark:text-emerald-400">
              <CheckIcon className="h-3 w-3" drawn />
              <span>Action confirmed</span>
            </span>
          )}
        </div>
      ) : (
        <div className="bevel-frame-outer motion-pop-in rounded-[12px] p-1">
          <div className="bevel-frame-inner rounded-[8px] p-3.5 text-left">
            <p className="text-xs font-semibold text-zinc-950 dark:text-zinc-50">
              Delete this token pack?
            </p>
            <p className="mt-1 text-[11px] text-zinc-500 dark:text-zinc-400">
              This action cannot be undone cleanly once purged.
            </p>
            <div className="mt-3 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="bevel-btn cursor-pointer rounded-[8px] px-2.5 py-1 text-[11px] font-medium"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirmed(true);
                  setOpen(false);
                }}
                className="bevel-btn-primary cursor-pointer rounded-[8px] px-2.5 py-1 text-[11px] font-medium"
              >
                Continue
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* 3. Command */
const COMMANDS = [
  { label: "Open Workbench", shortcut: "⌘O" },
  { label: "Copy CLI Install", shortcut: "⌘C" },
  { label: "Toggle Dark Mode", shortcut: "⌘D" },
  { label: "Switch to Flat Stroke", shortcut: "⌘F" },
  { label: "Replay Spring Motion", shortcut: "⌘R" },
  { label: "Export Token JSON", shortcut: "⌘E" },
] as const;

export function CommandDemo() {
  const [query, setQuery] = useState("");
  const [ran, setRan] = useState<string | null>(null);

  const filtered = COMMANDS.filter((c) =>
    c.label.toLowerCase().includes(query.trim().toLowerCase())
  );

  return (
    <div className="bevel-frame-outer w-full max-w-[290px] rounded-[12px] p-1">
      <div className="bevel-frame-inner rounded-[8px] p-2">
        <div className="bevel-well flex items-center gap-2 rounded-[7px] px-2.5 py-1.5">
          <svg
            aria-hidden="true"
            viewBox="0 0 16 16"
            fill="none"
            className="h-3 w-3 shrink-0 text-zinc-400"
          >
            <circle cx="7" cy="7" r="4.5" stroke="currentColor" strokeWidth="1.35" />
            <path d="m10.5 10.5 3 3" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" />
          </svg>
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Type a command..."
            className="w-full bg-transparent text-xs focus:outline-none"
          />
        </div>

        <WheelScrollArea wheel3d viewportClassName="mt-1.5 max-h-28 space-y-0.5 py-1">
          {filtered.length > 0 ? (
            filtered.map((cmd) => {
              const isRan = ran === cmd.label;
              return (
                <button
                  key={cmd.label}
                  type="button"
                  onClick={() => setRan(cmd.label)}
                  className={`flex w-full cursor-pointer items-center justify-between rounded-md px-2 py-1.5 text-left text-[11px] transition-[transform,opacity,filter,background-color] duration-150 ${
                    isRan
                      ? "bg-black/[0.06] font-medium dark:bg-white/[0.08]"
                      : "hover:bg-black/[0.04] dark:hover:bg-white/[0.06]"
                  }`}
                >
                  <span>{cmd.label}</span>
                  <kbd className="bevel-pill rounded-[5px] px-1.5 py-0.5 font-mono text-[9px] text-zinc-600 dark:text-zinc-300">
                    {cmd.shortcut}
                  </kbd>
                </button>
              );
            })
          ) : (
            <p className="py-3 text-center font-mono text-[10px] text-zinc-400">
              No matching commands
            </p>
          )}
        </WheelScrollArea>

        {ran && (
          <p
            key={ran}
            className="micro-pop mt-1.5 flex items-center gap-1.5 border-t border-black/[0.06] px-2 pt-1.5 font-mono text-[10px] text-zinc-500 dark:border-white/[0.08] dark:text-zinc-400"
          >
            <CheckIcon className="h-2.5 w-2.5 text-emerald-500" drawn />
            <span>ran: {ran}</span>
          </p>
        )}
      </div>
    </div>
  );
}

/* 4. Context Menu */
export function ContextMenuDemo() {
  const [open, setOpen] = useState(true);
  const [lastAction, setLastAction] = useState<string | null>(null);

  return (
    <div className="relative w-full max-w-[260px]">
      <div
        onContextMenu={(e) => {
          e.preventDefault();
          setOpen(true);
        }}
        onClick={() => setOpen((o) => !o)}
        className="bevel-well flex h-24 cursor-pointer flex-col items-center justify-center rounded-[10px] border border-dashed border-zinc-300 text-center transition-colors hover:border-zinc-400 dark:border-zinc-700 dark:hover:border-zinc-600"
      >
        <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
          Right-click or tap zone
        </span>
        {lastAction && (
          <span
            key={lastAction}
            className="micro-pop mt-0.5 font-mono text-[10px] text-zinc-500"
          >
            selected: {lastAction}
          </span>
        )}
      </div>

      {open && (
        <div className="bevel-frame-outer motion-pop-in relative z-30 mt-1.5 rounded-[10px] p-1">
          <div className="bevel-menu-panel grid grid-cols-2 gap-1 rounded-[7px] p-1">
            {["Copy", "Duplicate", "Inspect", "Delete"].map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => {
                  setLastAction(item);
                  setOpen(false);
                }}
                className={`cursor-pointer rounded-md px-2 py-1 text-left text-[11px] transition-colors ${
                  item === "Delete"
                    ? "text-rose-600 hover:bg-rose-500/10 dark:text-rose-400"
                    : "hover:bg-black/[0.04] dark:hover:bg-white/[0.06]"
                }`}
              >
                {item}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/* 5. Dialog */
export function DialogDemo() {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("Subham");

  return (
    <div className="w-full max-w-[280px]">
      {!open ? (
        <div className="flex justify-center">
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="bevel-btn cursor-pointer rounded-[9px] px-3.5 py-1.5 text-xs font-medium"
          >
            Edit Profile · {name || "User"}
          </button>
        </div>
      ) : (
        <div className="bevel-frame-outer motion-pop-in rounded-[12px] p-1">
          <div className="bevel-frame-inner rounded-[8px] p-3.5 text-left">
            <p className="text-xs font-semibold text-zinc-950 dark:text-zinc-50">
              Edit profile
            </p>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              aria-label="Profile name"
              className="bevel-well mt-2 w-full rounded-[7px] px-2.5 py-1.5 text-xs focus:ring-2 focus:ring-zinc-900/15 focus:outline-none dark:focus:ring-white/20"
            />
            <div className="mt-3 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="bevel-btn cursor-pointer rounded-[8px] px-2.5 py-1 text-[11px] font-medium"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="bevel-btn-primary cursor-pointer rounded-[8px] px-3 py-1 text-[11px] font-medium"
              >
                Save changes
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* 6. Drawer */
export function DrawerDemo() {
  const [open, setOpen] = useState(true);
  const [goal, setGoal] = useState(420);

  return (
    <div className="bevel-well relative flex h-36 w-full max-w-[270px] flex-col justify-between overflow-hidden rounded-[12px] p-3">
      <div className="flex items-center justify-between">
        <span className="font-mono text-[10px] text-zinc-500">Viewport</span>
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          className="bevel-btn cursor-pointer rounded-full px-2.5 py-0.5 text-[10px] font-medium"
        >
          {open ? "Close" : "Open drawer"}
        </button>
      </div>

      <div
        className={`bevel-frame-outer rounded-[12px] p-1 transition-all duration-350 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          open ? "translate-y-0 opacity-100" : "translate-y-16 opacity-0"
        }`}
      >
        <div className="bevel-frame-inner rounded-[8px] p-2.5 text-center">
          <span className="mx-auto mb-1.5 block h-1 w-8 rounded-full bg-zinc-300 dark:bg-zinc-700" />
          <div className="flex items-center justify-between gap-2 px-1">
            <button
              type="button"
              onClick={() => setGoal((g) => Math.max(200, g - 20))}
              aria-label="Decrease goal"
              className="bevel-btn flex h-5 w-5 cursor-pointer items-center justify-center rounded-full font-mono text-[11px]"
            >
              -
            </button>
            <p className="text-xs font-medium text-zinc-950 tabular-nums dark:text-zinc-50">
              Move goal: {goal} kcal
            </p>
            <button
              type="button"
              onClick={() => setGoal((g) => Math.min(900, g + 20))}
              aria-label="Increase goal"
              className="bevel-btn flex h-5 w-5 cursor-pointer items-center justify-center rounded-full font-mono text-[11px]"
            >
              +
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* 7. Dropdown Menu */
export function DropdownMenuDemo() {
  const [open, setOpen] = useState(false);
  const [picked, setPicked] = useState<string>("Profile");

  return (
    <div className="relative w-full max-w-[210px]">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="bevel-btn flex w-full cursor-pointer items-center justify-between rounded-[9px] px-3 py-1.5 text-xs font-medium"
      >
        <span key={picked} className="micro-pop">
          Account ({picked})
        </span>
        <ChevronDownIcon
          className={`h-3 w-3 transition-transform duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>
      {open && (
        <div className="bevel-frame-outer motion-pop-in relative z-30 mt-1.5 rounded-[10px] p-1">
          <div className="bevel-menu-panel space-y-0.5 rounded-[7px] p-1">
            {["Profile", "Billing", "Shortcuts", "Sign out"].map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => {
                  setPicked(opt);
                  setOpen(false);
                }}
                className={`flex w-full cursor-pointer items-center justify-between rounded-md px-2.5 py-1 text-left text-[11px] transition-colors ${
                  opt === "Sign out"
                    ? "text-rose-600 hover:bg-rose-500/10 dark:text-rose-400"
                    : "hover:bg-black/[0.04] dark:hover:bg-white/[0.06]"
                }`}
              >
                <span>{opt}</span>
                {picked === opt && <CheckIcon className="h-3 w-3" drawn />}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/* 8. Hover Card */
export function HoverCardDemo() {
  const [hovered, setHovered] = useState(false);

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="flex flex-col items-center gap-2"
    >
      <button
        type="button"
        onClick={() => setHovered((h) => !h)}
        className="cursor-pointer text-xs font-medium text-zinc-950 underline decoration-zinc-400 decoration-dotted underline-offset-[4px] transition-colors hover:decoration-zinc-900 dark:text-zinc-50"
      >
        @composeui
      </button>
      {hovered ? (
        <div className="bevel-frame-outer motion-pop-in w-56 rounded-[12px] p-1">
          <div className="bevel-frame-inner flex items-start gap-2.5 rounded-[8px] p-3 text-left">
            <span className="bevel-btn flex h-7 w-7 shrink-0 items-center justify-center rounded-full font-mono text-[10px] font-semibold">
              CU
            </span>
            <div>
              <p className="text-xs font-semibold text-zinc-950 dark:text-zinc-50">
                ComposeUI
              </p>
              <p className="mt-0.5 text-[11px] text-zinc-500 dark:text-zinc-400">
                Tactile components sculpted for Next.js & Tailwind v4.
              </p>
            </div>
          </div>
        </div>
      ) : (
        <span className="font-mono text-[10px] text-zinc-400">
          hover or click handle
        </span>
      )}
    </div>
  );
}

/* 9. Menubar */
const MENUS = {
  File: ["New Tab", "Save", "Export"],
  Edit: ["Undo", "Redo", "Find"],
  View: ["Zoom In", "Toggle Dark", "Reset"],
} as const;

export function MenubarDemo() {
  const [activeMenu, setActiveMenu] = useState<keyof typeof MENUS | null>("File");
  const [lastCmd, setLastCmd] = useState<string | null>(null);

  return (
    <div className="w-full max-w-[270px] space-y-1.5">
      <div className="bevel-well inline-flex w-full gap-1 rounded-[10px] p-1">
        {(Object.keys(MENUS) as Array<keyof typeof MENUS>).map((menu) => (
          <button
            key={menu}
            type="button"
            onClick={() => setActiveMenu((m) => (m === menu ? null : menu))}
            className={`relative flex-1 cursor-pointer overflow-hidden rounded-[7px] px-2.5 py-1 text-xs font-medium transition-all duration-150 ${
              activeMenu === menu
                ? "bevel-tab-thumb text-zinc-950 dark:text-zinc-50"
                : "text-zinc-500 hover:text-zinc-900 dark:text-zinc-400"
            }`}
          >
            {menu}
          </button>
        ))}
      </div>
      {activeMenu && (
        <div
          key={activeMenu}
          className="bevel-surface motion-pop-in flex items-center justify-between rounded-[9px] px-3 py-1.5 text-[11px] text-zinc-600 dark:text-zinc-300"
        >
          {MENUS[activeMenu].map((sub) => (
            <button
              key={sub}
              type="button"
              onClick={() => setLastCmd(sub)}
              className={`cursor-pointer rounded px-1.5 py-0.5 transition-colors ${
                lastCmd === sub
                  ? "font-medium text-zinc-950 dark:text-white"
                  : "hover:text-zinc-950 dark:hover:text-white"
              }`}
            >
              {sub}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/* 10. Navigation Menu */
export function NavigationMenuDemo() {
  const [tab, setTab] = useState<"getting-started" | "components">("getting-started");

  return (
    <div className="w-full max-w-[300px] space-y-2">
      <div className="bevel-surface inline-flex gap-1 rounded-[10px] p-1">
        <button
          type="button"
          onClick={() => setTab("getting-started")}
          className={`relative inline-flex cursor-pointer items-center gap-1 overflow-hidden rounded-[7px] px-2.5 py-1 text-xs font-medium transition-all duration-150 ${
            tab === "getting-started" ? "bevel-tab-thumb" : "text-zinc-500"
          }`}
        >
          <span>Guide</span>
          <ChevronDownIcon
            className={`h-3 w-3 transition-transform duration-200 ${
              tab === "getting-started" ? "rotate-180" : ""
            }`}
          />
        </button>
        <button
          type="button"
          onClick={() => setTab("components")}
          className={`relative inline-flex cursor-pointer items-center gap-1 overflow-hidden rounded-[7px] px-2.5 py-1 text-xs font-medium transition-all duration-150 ${
            tab === "components" ? "bevel-tab-thumb" : "text-zinc-500"
          }`}
        >
          <span>Primitives</span>
          <ChevronDownIcon
            className={`h-3 w-3 transition-transform duration-200 ${
              tab === "components" ? "rotate-180" : ""
            }`}
          />
        </button>
      </div>
      <div
        key={tab}
        className="bevel-well motion-pop-in rounded-[10px] p-3 text-left text-[11px] text-zinc-600 dark:text-zinc-300"
      >
        {tab === "getting-started"
          ? "Copy CSS tokens into globals.css and compose freely."
          : "Explore 60+ beveled UI controls, inputs, overlays, and charts."}
      </div>
    </div>
  );
}

/* 11. Popover */
export function PopoverDemo() {
  const [open, setOpen] = useState(true);
  const [width, setWidth] = useState("100%");
  const [radius, setRadius] = useState("12px");

  return (
    <div className="w-full max-w-[230px]">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="bevel-btn w-full cursor-pointer rounded-[9px] px-3 py-1.5 text-xs font-medium"
      >
        {open ? "Close dimensions" : "Open dimensions"}
      </button>
      {open && (
        <div className="bevel-frame-outer motion-pop-in mt-2 rounded-[12px] p-1">
          <div className="bevel-frame-inner space-y-2 rounded-[8px] p-2.5 text-xs">
            <div className="flex items-center justify-between gap-2">
              <span className="text-zinc-500">Width</span>
              <input
                type="text"
                value={width}
                onChange={(e) => setWidth(e.target.value)}
                aria-label="Width value"
                className="bevel-well w-20 rounded px-2 py-1 font-mono text-[11px] focus:outline-none"
              />
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-zinc-500">Radius</span>
              <input
                type="text"
                value={radius}
                onChange={(e) => setRadius(e.target.value)}
                aria-label="Radius value"
                className="bevel-well w-20 rounded px-2 py-1 font-mono text-[11px] focus:outline-none"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* 12. Progress */
export function ProgressDemo() {
  const [value, setValue] = useState(64);

  return (
    <div className="w-full max-w-[260px] space-y-2.5">
      <div className="flex justify-between font-mono text-[11px] text-zinc-500 tabular-nums">
        <span>{value === 100 ? "Bundle ready" : "Bundle build"}</span>
        <span key={value} className="micro-pop">
          {value}%
        </span>
      </div>
      <div className="bevel-well h-3 w-full overflow-hidden rounded-full p-0.5">
        <div
          className="relative h-full overflow-hidden rounded-full transition-[width,background-color] duration-350 ease-[cubic-bezier(0.22,1,0.36,1)]"
          style={{ width: `${value}%`, background: "var(--chart-1)" }}
        >
          {value < 100 && (
            <span className="motion-shimmer-bar absolute inset-0 opacity-45 mix-blend-overlay" />
          )}
        </div>
      </div>
      <div className="flex justify-center gap-1.5">
        {[25, 64, 100].map((v) => (
          <button
            key={v}
            type="button"
            onClick={() => setValue(v)}
            className={`cursor-pointer rounded-full px-2.5 py-0.5 font-mono text-[10px] transition-all duration-150 ${
              value === v ? "bevel-btn-primary" : "bevel-btn"
            }`}
          >
            {v}%
          </button>
        ))}
      </div>
    </div>
  );
}

/* 13. Sheet */
export function SheetDemo() {
  const [open, setOpen] = useState(true);

  return (
    <div className="bevel-well relative flex h-36 w-full max-w-[290px] items-center justify-between overflow-hidden rounded-[12px] p-3">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="bevel-btn cursor-pointer rounded-[8px] px-2.5 py-1 text-[11px] font-medium"
      >
        {open ? "Hide sheet" : "Open sheet"}
      </button>

      <div
        className={`bevel-frame-outer h-full w-36 rounded-[10px] p-1 transition-all duration-350 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          open ? "translate-x-0 opacity-100" : "translate-x-12 opacity-0"
        }`}
      >
        <div className="bevel-frame-inner flex h-full flex-col justify-between rounded-[7px] p-2.5">
          <div>
            <p className="text-[11px] font-semibold text-zinc-950 dark:text-zinc-50">
              Inspector
            </p>
            <p className="mt-0.5 text-[10px] text-zinc-500">Edit properties</p>
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="bevel-btn-primary cursor-pointer rounded-md py-1 text-[10px] font-medium"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}

/* 14. Sidebar */
export function SidebarDemo() {
  const [collapsed, setCollapsed] = useState(false);
  const [activeNav, setActiveNav] = useState("Overview");

  return (
    <div className="bevel-frame-outer w-full max-w-[290px] rounded-[12px] p-1">
      <div className="bevel-frame-inner flex h-32 overflow-hidden rounded-[8px]">
        <div
          className={`border-r border-black/[0.06] bg-zinc-50/70 p-2 transition-[width] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] dark:border-white/[0.08] dark:bg-zinc-900/50 ${
            collapsed ? "w-11" : "w-32"
          }`}
        >
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            aria-label={collapsed ? "Expand sidebar rail" : "Collapse sidebar rail"}
            className="bevel-btn mb-2 flex w-full cursor-pointer items-center justify-center gap-1 rounded px-1.5 py-0.5 font-mono text-[10px]"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 16 16"
              fill="none"
              className="h-3 w-3 shrink-0"
            >
              <rect x="2" y="2.5" width="12" height="11" rx="2" stroke="currentColor" strokeWidth="1.3" />
              <path d="M6 2.5v11" stroke="currentColor" strokeWidth="1.3" />
            </svg>
            {!collapsed && <span>Rail</span>}
          </button>
          <div className="space-y-1">
            {["Overview", "Tokens", "Charts"].map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setActiveNav(item)}
                className={`relative block w-full cursor-pointer truncate overflow-hidden rounded px-2 py-1 text-left text-[11px] transition-colors ${
                  activeNav === item
                    ? "bevel-tab-thumb font-medium text-zinc-950 dark:text-zinc-50"
                    : "text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200"
                }`}
              >
                {collapsed ? item[0] : item}
              </button>
            ))}
          </div>
        </div>
        <div className="flex flex-1 items-center justify-center p-3 font-mono text-[11px] text-zinc-500">
          <span key={activeNav} className="micro-pop">
            {activeNav}
          </span>
        </div>
      </div>
    </div>
  );
}

/* 15. Skeleton */
export function SkeletonDemo() {
  const [loading, setLoading] = useState(true);

  return (
    <div className="w-full max-w-[270px] space-y-3">
      <div className="bevel-surface flex items-center gap-3 rounded-[12px] p-3">
        {loading ? (
          <>
            <span className="motion-shimmer-bar h-9 w-9 shrink-0 rounded-full" />
            <div className="flex-1 space-y-2">
              <span className="motion-shimmer-bar block h-2.5 w-3/4 rounded" />
              <span className="motion-shimmer-bar block h-2 w-1/2 rounded" />
            </div>
          </>
        ) : (
          <div className="ai-fade-up flex items-center gap-3">
            <span className="bevel-btn flex h-9 w-9 shrink-0 items-center justify-center rounded-full font-mono text-xs font-semibold">
              UI
            </span>
            <div>
              <p className="text-xs font-semibold text-zinc-950 dark:text-zinc-50">
                ComposeUI Ready
              </p>
              <p className="text-[11px] text-zinc-500">All presets hydrated</p>
            </div>
          </div>
        )}
      </div>
      <div className="flex justify-center">
        <button
          type="button"
          onClick={() => setLoading((l) => !l)}
          className="bevel-btn cursor-pointer rounded-full px-3 py-1 text-[11px] font-medium"
        >
          {loading ? "Show loaded" : "Show skeleton"}
        </button>
      </div>
    </div>
  );
}

/* 16. Spinner */
export function SpinnerDemo() {
  const [size, setSize] = useState<"sm" | "md" | "lg">("md");
  const sizeCls = size === "sm" ? "h-4 w-4" : size === "lg" ? "h-7 w-7" : "h-5 w-5";

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="bevel-surface flex h-12 w-12 items-center justify-center rounded-[12px]">
        <svg
          viewBox="0 0 24 24"
          className={`ai-ring-spin text-zinc-900 transition-all duration-200 dark:text-zinc-100 ${sizeCls}`}
        >
          <circle
            cx="12"
            cy="12"
            r="9"
            fill="none"
            stroke="currentColor"
            strokeOpacity="0.18"
            strokeWidth="2.4"
          />
          <path
            d="M12 3a9 9 0 0 1 9 9"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        </svg>
      </div>
      <div className="flex gap-1.5">
        {(["sm", "md", "lg"] as const).map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setSize(s)}
            className={`cursor-pointer rounded-full px-2.5 py-0.5 font-mono text-[10px] transition-all duration-150 ${
              size === s ? "bevel-btn-primary" : "bevel-btn"
            }`}
          >
            {s}
          </button>
        ))}
      </div>
    </div>
  );
}

/* 17. Toast */
export function ToastDemo() {
  const [visible, setVisible] = useState(true);

  return (
    <div className="flex w-full max-w-[290px] flex-col items-center gap-2.5">
      <button
        type="button"
        onClick={() => setVisible(true)}
        className="bevel-btn cursor-pointer rounded-[9px] px-3.5 py-1.5 text-xs font-medium"
      >
        Show toast
      </button>

      {visible && (
        <div className="bevel-frame-outer motion-pop-in w-full rounded-[12px] p-1">
          <div className="bevel-frame-inner flex items-center justify-between gap-2 rounded-[8px] px-3 py-2.5">
            <div className="text-left">
              <p className="text-xs font-medium text-zinc-950 dark:text-zinc-50">
                Event scheduled
              </p>
              <p className="text-[10px] text-zinc-500">Friday, Dec 4 at 4:30 PM</p>
            </div>
            <button
              type="button"
              onClick={() => setVisible(false)}
              className="bevel-btn cursor-pointer rounded-md px-2 py-1 text-[10px] font-medium"
            >
              Undo
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/* 18. Tooltip */
export function TooltipDemo() {
  const [tip, setTip] = useState<string | null>("Copy bevel token");

  return (
    <div className="flex flex-col items-center gap-2.5">
      {tip && (
        <div
          key={tip}
          className="motion-pop-in relative rounded-md bg-zinc-950 px-2.5 py-1 text-[11px] font-medium text-white shadow-md dark:bg-zinc-100 dark:text-zinc-950"
        >
          <span>{tip}</span>
          <span
            aria-hidden="true"
            className="absolute -bottom-1 left-1/2 h-2 w-2 -translate-x-1/2 rotate-45 bg-zinc-950 dark:bg-zinc-100"
          />
        </div>
      )}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onMouseEnter={() => setTip("Copy bevel token")}
          onClick={() => setTip("Copy bevel token")}
          className="bevel-btn cursor-pointer rounded-[8px] px-3 py-1.5 text-xs font-medium"
        >
          Hover me
        </button>
        <button
          type="button"
          onMouseEnter={() => setTip("Inspect R 12 bounds")}
          onClick={() => setTip("Inspect R 12 bounds")}
          className="bevel-btn cursor-pointer rounded-[8px] px-3 py-1.5 text-xs font-medium"
        >
          Or me
        </button>
      </div>
    </div>
  );
}
