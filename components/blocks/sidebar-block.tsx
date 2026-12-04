"use client";

import { useState } from "react";
import { ChevronDownIcon, ChevronRightIcon } from "@/components/ui/icons";
import { cn } from "@/lib/utils";

type NavId =
  | "overview"
  | "deployments"
  | "analytics"
  | "domains"
  | "components"
  | "team"
  | "settings";

interface NavItem {
  id: NavId;
  label: string;
  group: "Platform" | "Workspace";
  badge?: string;
  summary: string;
  icon: React.ReactNode;
}

const WORKSPACES = [
  { id: "compose", name: "Compose Inc", plan: "Pro plan" },
  { id: "studio", name: "Studio Lab", plan: "Enterprise" },
] as const;

const NAV_ITEMS: readonly NavItem[] = [
  {
    id: "overview",
    label: "Overview",
    group: "Platform",
    summary: "Workspace health, active regions, and recent deployment summary.",
    icon: (
      <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className="h-3.5 w-3.5">
        <rect x="2.25" y="2.25" width="4.75" height="4.75" rx="1.2" stroke="currentColor" strokeWidth="1.35" />
        <rect x="9" y="2.25" width="4.75" height="4.75" rx="1.2" stroke="currentColor" strokeWidth="1.35" />
        <rect x="2.25" y="9" width="4.75" height="4.75" rx="1.2" stroke="currentColor" strokeWidth="1.35" />
        <rect x="9" y="9" width="4.75" height="4.75" rx="1.2" stroke="currentColor" strokeWidth="1.35" />
      </svg>
    ),
  },
  {
    id: "deployments",
    label: "Deployments",
    group: "Platform",
    badge: "3",
    summary: "Production builds, preview branches, and edge rollout history.",
    icon: (
      <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className="h-3.5 w-3.5">
        <path d="M8 2.25 13 5.25v5.5L8 13.75 3 10.75v-5.5L8 2.25Z" stroke="currentColor" strokeWidth="1.35" strokeLinejoin="round" />
        <path d="M8 8v5.75M8 8l5-2.75M8 8 3 5.25" stroke="currentColor" strokeWidth="1.25" />
      </svg>
    ),
  },
  {
    id: "analytics",
    label: "Analytics",
    group: "Platform",
    summary: "Edge requests, core web vitals, and cache hit distribution.",
    icon: (
      <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className="h-3.5 w-3.5">
        <path d="M2.5 12.25h11M4.25 10V7.25M8 10V4.5M11.75 10V6" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: "domains",
    label: "Domains",
    group: "Platform",
    summary: "Custom apex domains, TLS certificates, and DNS routing rules.",
    icon: (
      <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className="h-3.5 w-3.5">
        <circle cx="8" cy="8" r="5.5" stroke="currentColor" strokeWidth="1.35" />
        <ellipse cx="8" cy="8" rx="2.4" ry="5.5" stroke="currentColor" strokeWidth="1.2" />
        <path d="M2.75 8h10.5" stroke="currentColor" strokeWidth="1.2" />
      </svg>
    ),
  },
  {
    id: "components",
    label: "Components",
    group: "Workspace",
    badge: "86",
    summary: "Installed UI primitives, chart modules, and synced design tokens.",
    icon: (
      <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className="h-3.5 w-3.5">
        <path d="M5.5 4 2 8l3.5 4M10.5 4 14 8l-3.5 4" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    id: "team",
    label: "Team",
    group: "Workspace",
    summary: "Members, invitations, and role-based environment approvals.",
    icon: (
      <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className="h-3.5 w-3.5">
        <circle cx="6" cy="5.5" r="2.1" stroke="currentColor" strokeWidth="1.35" />
        <path d="M2.25 13c.4-2 1.85-3.25 3.75-3.25s3.35 1.25 3.75 3.25" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" />
        <circle cx="11.25" cy="6.25" r="1.6" stroke="currentColor" strokeWidth="1.25" />
        <path d="M11 9.8c1.35.15 2.4 1.15 2.75 2.95" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: "settings",
    label: "Settings",
    group: "Workspace",
    summary: "Project configuration, billing limits, and webhook secrets.",
    icon: (
      <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className="h-3.5 w-3.5">
        <circle cx="8" cy="8" r="2.2" stroke="currentColor" strokeWidth="1.35" />
        <path d="M8 2.25v1.5M8 12.25v1.5M2.25 8h1.5M12.25 8h1.5M3.9 3.9l1.1 1.1M11 11l1.1 1.1M12.1 3.9 11 5M5 11l-1.1 1.1" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
      </svg>
    ),
  },
];

export function SidebarBlock() {
  const [collapsed, setCollapsed] = useState(false);
  const [activeNav, setActiveNav] = useState<NavId>("overview");
  const [wsIdx, setWsIdx] = useState(0);

  const activeItem =
    NAV_ITEMS.find((item) => item.id === activeNav) ?? NAV_ITEMS[0];
  const workspace = WORKSPACES[wsIdx];

  return (
    <div className="flex min-h-[460px] w-full overflow-hidden rounded-[12px] border border-black/[0.08] bg-white shadow-sm dark:border-white/[0.08] dark:bg-[#111114]">
      {/* Collapsible Application Sidebar */}
      <aside
        aria-label="Workspace navigation"
        className={cn(
          "flex shrink-0 flex-col justify-between border-r border-black/[0.06] bg-zinc-50/90 transition-[width] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] dark:border-white/[0.08] dark:bg-[#16161a]",
          collapsed ? "w-14" : "w-52 sm:w-56"
        )}
      >
        {/* Top Workspace Switcher + Nav Groups */}
        <div className="p-2.5">
          <button
            type="button"
            onClick={() => setWsIdx((prev) => (prev + 1) % WORKSPACES.length)}
            title="Switch workspace"
            className={cn(
              "bevel-surface flex w-full cursor-pointer items-center gap-2.5 rounded-[9px] p-1.5 text-left transition-colors hover:bg-white dark:hover:bg-zinc-900",
              collapsed && "justify-center"
            )}
          >
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[7px] bg-zinc-950 font-mono text-[11px] font-bold text-white dark:bg-zinc-100 dark:text-zinc-950">
              {workspace.name.charAt(0)}
            </span>
            {!collapsed && (
              <>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-xs font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
                    {workspace.name}
                  </span>
                  <span className="block truncate font-mono text-[10px] text-zinc-500 dark:text-zinc-400">
                    {workspace.plan}
                  </span>
                </span>
                <ChevronDownIcon className="h-3 w-3 shrink-0 text-zinc-400" />
              </>
            )}
          </button>

          <nav className="mt-4 space-y-4">
            {(["Platform", "Workspace"] as const).map((group) => (
              <div key={group}>
                {!collapsed && (
                  <p className="mb-1.5 px-2 font-mono text-[10px] font-medium tracking-wider text-zinc-400 uppercase dark:text-zinc-500">
                    {group}
                  </p>
                )}
                <ul className="space-y-0.5">
                  {NAV_ITEMS.filter((item) => item.group === group).map(
                    (item) => {
                      const active = item.id === activeNav;
                      return (
                        <li key={item.id}>
                          <button
                            type="button"
                            onClick={() => setActiveNav(item.id)}
                            title={collapsed ? item.label : undefined}
                            className={cn(
                              "flex w-full cursor-pointer items-center gap-2.5 rounded-[8px] px-2 py-1.5 text-xs font-medium transition-colors",
                              collapsed && "justify-center px-0",
                              active
                                ? "bevel-tab-thumb text-zinc-950 dark:text-zinc-50"
                                : "text-zinc-600 hover:bg-black/[0.04] hover:text-zinc-950 dark:text-zinc-400 dark:hover:bg-white/[0.05] dark:hover:text-zinc-100"
                            )}
                          >
                            <span className="shrink-0">{item.icon}</span>
                            {!collapsed && (
                              <>
                                <span className="flex-1 truncate text-left">
                                  {item.label}
                                </span>
                                {item.badge && (
                                  <span className="rounded bg-black/[0.06] px-1.5 py-0.5 font-mono text-[9px] text-zinc-600 dark:bg-white/[0.08] dark:text-zinc-300">
                                    {item.badge}
                                  </span>
                                )}
                              </>
                            )}
                          </button>
                        </li>
                      );
                    }
                  )}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        {/* Sidebar User Footer */}
        <div className="border-t border-black/[0.06] p-2.5 dark:border-white/[0.08]">
          <div
            className={cn(
              "flex items-center gap-2.5 rounded-[8px] px-1.5 py-1",
              collapsed && "justify-center px-0"
            )}
          >
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-zinc-200 font-mono text-[10px] font-semibold text-zinc-800 dark:bg-zinc-800 dark:text-zinc-200">
              SK
            </span>
            {!collapsed && (
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-medium text-zinc-900 dark:text-zinc-100">
                  Subham
                </p>
                <p className="truncate font-mono text-[10px] text-zinc-500 dark:text-zinc-400">
                  subham@compose.dev
                </p>
              </div>
            )}
          </div>
        </div>
      </aside>

      {/* Main Content Shell */}
      <div className="flex min-w-0 flex-1 flex-col bg-white dark:bg-[#111114]">
        <header className="flex h-12 shrink-0 items-center justify-between border-b border-black/[0.06] px-4 dark:border-white/[0.08]">
          <div className="flex min-w-0 items-center gap-2.5">
            <button
              type="button"
              onClick={() => setCollapsed((c) => !c)}
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              className="bevel-btn flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-md text-zinc-600 dark:text-zinc-300"
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 16 16"
                fill="none"
                className="h-3.5 w-3.5"
              >
                <rect
                  x="2"
                  y="2.5"
                  width="12"
                  height="11"
                  rx="2"
                  stroke="currentColor"
                  strokeWidth="1.3"
                />
                <path
                  d="M6.25 2.5v11"
                  stroke="currentColor"
                  strokeWidth="1.3"
                />
              </svg>
            </button>

            <span className="h-3.5 w-px bg-black/[0.08] dark:bg-white/[0.1]" />

            <div className="flex min-w-0 items-center gap-1.5 text-xs">
              <span className="hidden text-zinc-500 sm:inline dark:text-zinc-400">
                {workspace.name}
              </span>
              <ChevronRightIcon className="hidden h-3 w-3 text-zinc-400 sm:inline" />
              <span className="truncate font-medium text-zinc-950 dark:text-zinc-50">
                {activeItem.label}
              </span>
            </div>
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-2 py-0.5 font-mono text-[10px] text-emerald-700 dark:text-emerald-400">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            <span>Healthy</span>
          </span>
        </header>

        <div className="flex flex-1 flex-col gap-4 p-5">
          <div>
            <h3 className="text-base font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
              {activeItem.label}
            </h3>
            <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
              {activeItem.summary}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {[1, 2, 3].map((slot) => (
              <div
                key={slot}
                className="bevel-well flex h-24 flex-col justify-between rounded-[10px] p-3.5"
              >
                <span className="h-2 w-16 rounded-full bg-black/[0.08] dark:bg-white/[0.1]" />
                <span className="h-3.5 w-24 rounded-md bg-black/[0.05] dark:bg-white/[0.07]" />
              </div>
            ))}
          </div>

          <div className="bevel-well flex-1 rounded-[10px] p-4">
            <div className="space-y-2.5">
              <div className="h-2.5 w-1/3 rounded-full bg-black/[0.08] dark:bg-white/[0.1]" />
              <div className="h-2.5 w-2/3 rounded-full bg-black/[0.05] dark:bg-white/[0.07]" />
              <div className="h-2.5 w-1/2 rounded-full bg-black/[0.05] dark:bg-white/[0.07]" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default SidebarBlock;
