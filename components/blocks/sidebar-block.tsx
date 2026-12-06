"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { SIDEBAR_AVATAR } from "./sidebar-avatar";
import { createIcon } from "@/components/ui/compose-icons";

const Box = createIcon("box", { strokeWidth: 2 });
const Boxes = createIcon("package", { strokeWidth: 2 });
const ChevronDown = createIcon("chevron-down", { strokeWidth: 2 });
const ChevronLeft = createIcon("chevron-left", { strokeWidth: 2 });
const ChevronRight = createIcon("chevron-right", { strokeWidth: 2 });
const Cloud = createIcon("cloud", { strokeWidth: 2 });
const Globe2 = createIcon("globe", { strokeWidth: 2 });
const Layers3 = createIcon("layers", { strokeWidth: 2 });
const LayoutGrid = createIcon("grid", { strokeWidth: 2 });
const Rocket = createIcon("rocket", { strokeWidth: 2 });
const Search = createIcon("search", { strokeWidth: 2 });
const Settings2 = createIcon("settings", { strokeWidth: 2 });
const Shapes = createIcon("shapes", { strokeWidth: 2 });
const X = createIcon("x", { strokeWidth: 2 });

const WORKSPACES = [
  { name: "Compose Inc", detail: "Design and engineering", icon: Box },
  { name: "Studio Lab", detail: "Design studio", icon: Shapes },
  { name: "Vertex Cloud", detail: "Infrastructure team", icon: Cloud },
] as const;

const GROUPS = [
  {
    label: "Workspace",
    routes: [
      { label: "Overview", icon: LayoutGrid, children: ["Projects", "Activity", "Insights"] },
      { label: "Deployments", icon: Rocket, children: ["Production", "Preview branches"] },
      { label: "Domains", icon: Globe2 },
    ],
  },
  {
    label: "Design system",
    routes: [
      { label: "Component registry", icon: Boxes, children: ["Bevel surfaces", "Motion & 3D"] },
      { label: "Tokens & geometry", icon: Layers3 },
      { label: "Settings", icon: Settings2 },
    ],
  },
] as const;

const ROUTES = GROUPS.flatMap((group) => [...group.routes]);
type Route = (typeof ROUTES)[number];

export function SidebarBlock() {
  const [workspaceIndex, setWorkspaceIndex] = useState(0);
  const [workspaceOpen, setWorkspaceOpen] = useState(false);
  const [compact, setCompact] = useState(false);
  const [active, setActive] = useState<string>("Insights");
  const [expanded, setExpanded] = useState<string | null>("Overview");
  const [flyout, setFlyout] = useState<string | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const searchRef = useRef<HTMLInputElement>(null);
  const workspace = WORKSPACES[workspaceIndex];
  const needle = query.trim().toLowerCase();
  const matches = ROUTES.flatMap((route) =>
    [route.label, ...("children" in route ? route.children : [])]
      .filter((label) => label.toLowerCase().includes(needle))
      .map((label) => ({ route, label }))
  );

  function selectRoute(route: Route, label = route.label as string) {
    setActive(label);
    setExpanded("children" in route ? route.label : null);
    setFlyout(null);
    setSearchOpen(false);
    setQuery("");
  }

  function openSearch() {
    setCompact(false);
    setWorkspaceOpen(false);
    setFlyout(null);
    setSearchOpen(true);
    requestAnimationFrame(() => searchRef.current?.focus());
  }

  return (
    <div
      className="bevel-well @container mx-auto w-full max-w-[920px] rounded-[26px] p-2"
      onKeyDown={(event) => {
        if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
          event.preventDefault();
          openSearch();
        }
        if (event.key === "Escape") {
          setWorkspaceOpen(false);
          setFlyout(null);
          setSearchOpen(false);
          setQuery("");
        }
      }}
    >
      <div className={cn("flex min-w-0 gap-2 @lg:flex-row", compact ? "flex-row" : "flex-col")}>
        <aside
          aria-label="Workspace navigation"
          className={cn(
            "relative z-10 flex min-h-[510px] max-w-full shrink-0 flex-col rounded-[20px] border border-black/[0.07] bg-[#fafafa] px-2.5 py-3 text-zinc-800 shadow-[0_10px_30px_rgba(0,0,0,0.075)] transition-[width] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none dark:border-white/[0.09] dark:bg-[#171717] dark:text-zinc-100 dark:shadow-[0_10px_30px_rgba(0,0,0,0.25)]",
            compact ? "w-[66px]" : "w-[248px]"
          )}
        >
          <button
            type="button"
            onClick={() => {
              setCompact((value) => !value);
              setFlyout(null);
              setSearchOpen(false);
              setWorkspaceOpen(false);
            }}
            aria-label={compact ? "Expand sidebar" : "Collapse sidebar"}
            aria-expanded={!compact}
            className="bevel-btn absolute top-[19px] -right-3 z-10 grid size-6 cursor-pointer place-items-center rounded-full text-zinc-600 dark:text-zinc-300"
          >
            {compact ? <ChevronRight aria-hidden="true" className="size-3.5" /> : <ChevronLeft aria-hidden="true" className="size-3.5" />}
          </button>

          <div className="relative">
            <button
              type="button"
              aria-label={`Switch workspace, current: ${workspace.name}`}
              aria-expanded={workspaceOpen}
              onClick={() => {
                setWorkspaceOpen((open) => !open);
                setSearchOpen(false);
                setFlyout(null);
              }}
              className="flex h-12 w-full cursor-pointer items-center gap-2.5 overflow-hidden rounded-xl px-1.5 text-left hover:bg-black/[0.04] dark:hover:bg-white/[0.06]"
            >
              <span className="bevel-btn grid size-8 shrink-0 place-items-center rounded-[10px] text-indigo-700 dark:text-indigo-200">
                <workspace.icon aria-hidden="true" className="size-[17px]" strokeWidth={1.7} />
              </span>
              {!compact && (
                <>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-xs font-semibold">{workspace.name}</span>
                    <span className="block truncate text-[10px] text-zinc-500 dark:text-zinc-400">{workspace.detail}</span>
                  </span>
                  <ChevronDown aria-hidden="true" className="size-3.5 shrink-0 text-zinc-500" />
                </>
              )}
            </button>
            {workspaceOpen && (
              <div className={cn("motion-pop-in absolute z-20 w-[194px] rounded-[14px] border border-black/[0.09] bg-white p-1.5 shadow-xl dark:border-white/[0.1] dark:bg-[#222222]", compact ? "top-0 left-full ml-2 max-w-[calc(100cqw_-_5.5rem)]" : "top-full left-0 mt-1 w-full")}>
                {WORKSPACES.map((option, index) => (
                  <button key={option.name} type="button" aria-pressed={index === workspaceIndex} onClick={() => {
                    setWorkspaceIndex(index);
                    setWorkspaceOpen(false);
                  }} className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2 py-2 text-left text-xs hover:bg-black/[0.05] aria-pressed:bg-black/[0.06] dark:hover:bg-white/[0.07] dark:aria-pressed:bg-white/[0.09]">
                    <span className="bevel-pill grid size-6 shrink-0 place-items-center rounded-md text-zinc-600 dark:text-zinc-300"><option.icon aria-hidden="true" className="size-3.5" /></span>
                    {option.name}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="relative mt-3">
            {searchOpen ? (
              <div className="bevel-well flex min-w-0 items-center gap-2 rounded-[10px] px-2.5 py-2">
                <Search aria-hidden="true" className="size-3.5 shrink-0 text-zinc-500" />
                <input ref={searchRef} aria-label="Search routes" placeholder="Search routes" value={query} onChange={(event) => setQuery(event.target.value)} className="w-full min-w-0 bg-transparent text-xs outline-none placeholder:text-zinc-500" />
                <button type="button" aria-label="Close route search" onClick={() => { setSearchOpen(false); setQuery(""); }} className="cursor-pointer p-0.5 text-zinc-500 hover:text-current">
                  <X aria-hidden="true" className="size-3" />
                </button>
              </div>
            ) : (
              <button type="button" onClick={openSearch} aria-label="Open route search" className={cn("bevel-well flex h-8 w-full cursor-pointer items-center gap-2 overflow-hidden rounded-[10px] px-2 text-xs text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100", compact && "justify-center")}>
                <Search aria-hidden="true" className="size-3.5 shrink-0" />
                {!compact && <><span className="flex-1 text-left">Search routes</span><kbd className="bevel-pill rounded px-1 text-[10px]">⌘ K</kbd></>}
              </button>
            )}
            {searchOpen && (
              <div className="motion-pop-in absolute inset-x-0 top-full z-20 mt-1 max-h-52 overflow-y-auto rounded-[13px] border border-black/[0.09] bg-white p-1.5 shadow-lg dark:border-white/[0.1] dark:bg-[#222222]">
                {matches.map(({ route, label }) => (
                  <button key={label} type="button" onClick={() => selectRoute(route, label)} className="block w-full cursor-pointer rounded-lg px-2.5 py-1.5 text-left text-xs hover:bg-black/[0.05] dark:hover:bg-white/[0.07]">{label}</button>
                ))}
                {matches.length === 0 && <p className="px-2.5 py-2 text-xs text-zinc-500 dark:text-zinc-400">No matching routes</p>}
              </div>
            )}
          </div>

          <nav aria-label="Routes" className="mt-4 space-y-4">
            {GROUPS.map((group) => (
              <div key={group.label}>
                <p className={cn("mb-1.5 text-[10px] font-medium text-zinc-500 dark:text-zinc-400", compact ? "text-center" : "px-2")}>{compact ? (group.label === "Workspace" ? "Main" : "Design") : group.label}</p>
                <ul className="space-y-0.5">
                  {group.routes.map((route) => {
                    const children = "children" in route ? route.children : null;
                    const selected = active === route.label || children?.some((child) => child === active);
                    const open = (compact ? flyout : expanded) === route.label;
                    return (
                      <li key={route.label} className="relative">
                        <button
                          type="button"
                          aria-label={route.label}
                          title={compact ? route.label : undefined}
                          aria-current={active === route.label ? "page" : undefined}
                          aria-expanded={children ? open : undefined}
                          onClick={() => {
                            setWorkspaceOpen(false);
                            setSearchOpen(false);
                            if (!children) selectRoute(route);
                            else if (compact) setFlyout(open ? null : route.label);
                            else setExpanded(open ? null : route.label);
                          }}
                          className={cn(
                            "relative flex h-8 w-full cursor-pointer items-center gap-2.5 overflow-hidden rounded-[9px] px-2.5 text-left text-xs transition-[background-color,color,box-shadow,transform] motion-safe:active:scale-[0.98] motion-reduce:transition-none",
                            compact && "justify-center",
                            selected
                              ? "bg-indigo-500/10 font-medium text-indigo-800 ring-1 ring-indigo-500/15 ring-inset before:absolute before:inset-y-2 before:left-0 before:w-0.5 before:rounded-full before:bg-indigo-500 dark:bg-indigo-400/[0.13] dark:text-indigo-100 dark:before:bg-indigo-300"
                              : open
                                ? "bg-black/[0.04] text-zinc-900 dark:bg-white/[0.06] dark:text-zinc-100"
                                : "text-zinc-600 hover:bg-black/[0.04] dark:text-zinc-300 dark:hover:bg-white/[0.055]"
                          )}
                        >
                          <route.icon aria-hidden="true" className="size-4 shrink-0" strokeWidth={1.7} />
                          {!compact && <span className="min-w-0 flex-1 truncate">{route.label}</span>}
                          {!compact && children && <ChevronDown aria-hidden="true" className={cn("size-3 shrink-0 text-zinc-500 transition-transform motion-reduce:transition-none", open && "rotate-180")} />}
                        </button>

                        {children && (!compact || open) && (
                          <div
                            inert={!open}
                            className={cn(
                              compact
                                ? "motion-pop-in absolute top-0 left-full z-10 ml-2.5 w-40 max-w-[calc(100cqw_-_5.5rem)] rounded-[13px] before:pointer-events-none before:absolute before:top-4 before:-left-3 before:w-3 before:border-t before:border-zinc-300 dark:before:border-zinc-700 border border-black/[0.09] bg-white p-1.5 shadow-xl dark:border-white/[0.1] dark:bg-[#222222]"
                                : "grid overflow-hidden transition-[grid-template-rows,opacity] duration-200 ease-out motion-reduce:transition-none",
                              !compact && (open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0")
                            )}
                          >
                            <ul className={cn("min-h-0", !compact && "ml-[17px] overflow-hidden pb-0.5")}>
                              {children.map((child) => (
                                <li key={child} className={cn("relative", !compact && "pt-0.5 pl-4 before:absolute before:inset-y-0 before:left-0 before:border-l before:border-zinc-300 last:before:hidden after:absolute after:top-0 after:left-0 after:h-[calc(50%_+_1px)] after:w-3 after:rounded-bl-[7px] after:border-b after:border-l after:border-zinc-300 dark:before:border-zinc-700 dark:after:border-zinc-700")}>
                                  <button type="button" aria-current={active === child ? "page" : undefined} onClick={() => selectRoute(route, child)} className="block min-h-7 w-full cursor-pointer rounded-[7px] px-2 text-left text-[11px] text-zinc-600 transition-colors hover:bg-black/[0.04] aria-current:bg-indigo-500/[0.1] aria-current:font-medium aria-current:text-indigo-800 motion-reduce:transition-none dark:text-zinc-300 dark:hover:bg-white/[0.06] dark:aria-current:bg-indigo-400/[0.13] dark:aria-current:text-indigo-100">
                                    {child}
                                  </button>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </nav>

          <div className="mt-auto pt-5">
            <div className="flex items-center gap-2.5 overflow-hidden rounded-[12px] border border-black/[0.07] px-1.5 py-1.5 dark:border-white/[0.075]">
              <Image
                src={SIDEBAR_AVATAR}
                alt={compact ? "Subham" : ""}
                width={28}
                height={28}
                unoptimized
                className="size-7 shrink-0 rounded-[9px] bg-zinc-200 object-cover dark:bg-zinc-800"
              />
              {!compact && (
                <span className="min-w-0">
                  <span className="block truncate text-xs font-medium">Subham</span>
                  <span className="block truncate text-[10px] text-zinc-500 dark:text-zinc-400">Workspace member</span>
                </span>
              )}
            </div>
          </div>
        </aside>
        <div aria-hidden="true" className={cn("min-w-0 flex-1 rounded-[20px] border border-black/[0.06] bg-white @lg:p-8 dark:border-white/[0.07] dark:bg-[#1b1b1b]", compact ? "p-3" : "p-5")}>
          <div key={`${workspaceIndex}:${active}`} className="motion-pop-in grid gap-5">
            <div className="space-y-2">
              <div className="h-4 w-2/5 max-w-40 rounded-full bg-black/[0.06] dark:bg-white/[0.075]" />
              <div className="h-2 w-3/4 max-w-72 rounded-full bg-black/[0.04] dark:bg-white/[0.05]" />
              <div className="h-2 w-3/5 max-w-56 rounded-full bg-black/[0.04] dark:bg-white/[0.05]" />
            </div>
            <div className="h-28 rounded-[16px] bg-black/[0.035] @lg:h-48 dark:bg-white/[0.045]" />
            <div className="grid grid-cols-2 gap-3">
              <div className="h-12 rounded-[12px] bg-black/[0.035] @lg:h-20 dark:bg-white/[0.045]" />
              <div className="h-12 rounded-[12px] bg-black/[0.035] @lg:h-20 dark:bg-white/[0.045]" />
            </div>
            <div className="h-2 w-2/3 max-w-64 rounded-full bg-black/[0.04] dark:bg-white/[0.05]" />
          </div>
        </div>
      </div>
    </div>
  );
}

export default SidebarBlock;
