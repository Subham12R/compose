"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  CheckIcon,
  ChevronDownIcon,
  ChevronRightIcon,
} from "@/components/ui/icons";
import { cn } from "@/lib/utils";

type ModuleId = "platform" | "design" | "agents" | "settings";
type PopoverId = "workspace" | "apps" | "notifications" | "user" | null;
type EnvFilter = "all" | "production" | "preview";

interface WorkspaceOption {
  id: string;
  name: string;
  mark: string;
  plan: string;
  region: string;
  accent: string;
}

interface NavSubItem {
  id: string;
  label: string;
  badge?: string;
  soon?: boolean;
}

interface NavRoute {
  id: string;
  label: string;
  group: string;
  module: ModuleId;
  badge?: string;
  live?: boolean;
  soon?: boolean;
  summary: string;
  ctaLabel: string;
  metrics: readonly { label: string; value: string; delta: string; positive?: boolean }[];
  rows: readonly {
    id: string;
    title: string;
    meta: string;
    env: "production" | "preview";
    status: "Ready" | "Building" | "Synced";
    time: string;
  }[];
  children?: readonly NavSubItem[];
}

const WORKSPACES: readonly WorkspaceOption[] = [
  {
    id: "compose",
    name: "Compose Inc",
    mark: "C",
    plan: "Pro · 14 seats",
    region: "iad1 · us-east",
    accent: "from-zinc-900 to-zinc-700 text-white dark:from-zinc-100 dark:to-zinc-300 dark:text-zinc-950",
  },
  {
    id: "studio",
    name: "Studio Lab",
    mark: "S",
    plan: "Enterprise",
    region: "fra1 · eu-central",
    accent: "from-emerald-600 to-teal-700 text-white",
  },
  {
    id: "vertex",
    name: "Vertex Cloud",
    mark: "V",
    plan: "Team · 6 seats",
    region: "hnd1 · ap-northeast",
    accent: "from-blue-600 to-indigo-700 text-white",
  },
];

const MODULES: readonly { id: ModuleId; label: string; shortcut: string }[] = [
  { id: "platform", label: "Platform", shortcut: "1" },
  { id: "design", label: "Design System", shortcut: "2" },
  { id: "agents", label: "Agent Studio", shortcut: "3" },
  { id: "settings", label: "Workspace", shortcut: "4" },
];

const QUICK_APPS = [
  { id: "registry", name: "Registry", desc: "88 packages", tag: "CLI" },
  { id: "mcp", name: "MCP Server", desc: "Agent tools", tag: "Live" },
  { id: "tokens", name: "Bevel Tokens", desc: "CSS variables", tag: "v4" },
  { id: "charts", name: "Telemetry", desc: "6 chart specs", tag: "SVG" },
  { id: "docs", name: "Docs Hub", desc: "Guides & API", tag: "MDX" },
  { id: "status", name: "Edge Health", desc: "99.98% SLA", tag: "OK" },
] as const;

interface NotificationItem {
  id: string;
  title: string;
  detail: string;
  time: string;
  unread: boolean;
}

const INITIAL_NOTIFICATIONS: readonly NotificationItem[] = [
  {
    id: "n1",
    title: "Production rollout succeeded",
    detail: "compose-web@7ae36e3 promoted in 18s",
    time: "2m ago",
    unread: true,
  },
  {
    id: "n2",
    title: "Registry bundle synced",
    detail: "88 entries published to compose-ui-mcp",
    time: "19m ago",
    unread: true,
  },
  {
    id: "n3",
    title: "TLS certificate renewed",
    detail: "compose.subham12r.dev · Let's Encrypt R11",
    time: "3h ago",
    unread: false,
  },
];

const ROUTES: readonly NavRoute[] = [
  {
    id: "overview",
    label: "Overview",
    group: "Core Infrastructure",
    module: "platform",
    live: true,
    summary: "Real-time edge traffic, concentric deployment velocity, and active regional health.",
    ctaLabel: "Promote build",
    metrics: [
      { label: "Edge Requests", value: "2.84M", delta: "+14.2%", positive: true },
      { label: "P95 Latency", value: "18 ms", delta: "-4 ms", positive: true },
      { label: "Cache Hit Ratio", value: "98.4%", delta: "+1.1%", positive: true },
    ],
    rows: [
      { id: "dpl_9f41", title: "feat: concentric shell & inline citations", meta: "main · 7ae36e3", env: "production", status: "Ready", time: "2m ago" },
      { id: "dpl_9f38", title: "perf: precompile WebGL genie strips", meta: "pr/142 · 4b19c02", env: "preview", status: "Building", time: "6m ago" },
      { id: "dpl_9f29", title: "fix: dark bevel specular catchlight", meta: "main · e916966", env: "production", status: "Ready", time: "41m ago" },
      { id: "dpl_9f14", title: "chore: sync compose-ui-mcp schema", meta: "pr/139 · 1a801ea", env: "preview", status: "Ready", time: "2h ago" },
    ],
  },
  {
    id: "deployments",
    label: "Deployments",
    group: "Core Infrastructure",
    module: "platform",
    badge: "3",
    summary: "Zero-downtime container rollouts, preview branch URLs, and instant atomic rollbacks.",
    ctaLabel: "Trigger deploy",
    children: [
      { id: "deployments-prod", label: "Production", badge: "Live" },
      { id: "deployments-prev", label: "Preview Branches", badge: "2" },
      { id: "deployments-cron", label: "Edge Cron Jobs", soon: true },
    ],
    metrics: [
      { label: "Builds Today", value: "28", delta: "96.4% pass", positive: true },
      { label: "Median Build", value: "21.4s", delta: "-3.2s", positive: true },
      { label: "Active Previews", value: "6", delta: "3 PRs open", positive: true },
    ],
    rows: [
      { id: "dpl_882", title: "compose.subham12r.dev — GHCR image rollout", meta: "production · iad1 + fra1", env: "production", status: "Ready", time: "Just now" },
      { id: "dpl_881", title: "preview-sidebar-shell.compose.dev", meta: "branch/shell-12 · #148", env: "preview", status: "Building", time: "1m ago" },
      { id: "dpl_879", title: "preview-citations.compose.dev", meta: "branch/citations · #147", env: "preview", status: "Ready", time: "18m ago" },
    ],
  },
  {
    id: "domains",
    label: "Domains & TLS",
    group: "Networking",
    module: "platform",
    summary: "Apex routing, wildcard SSL certificates, and Nginx reverse-proxy headers.",
    ctaLabel: "Add domain",
    metrics: [
      { label: "Verified Domains", value: "4", delta: "TLS 1.3", positive: true },
      { label: "Cert Renewal", value: "82d", delta: "Auto-renew", positive: true },
      { label: "HSTS Preload", value: "Active", delta: "A+ rating", positive: true },
    ],
    rows: [
      { id: "dom_1", title: "compose.subham12r.dev", meta: "Primary apex · Nginx + Cloudflare", env: "production", status: "Synced", time: "Verified" },
      { id: "dom_2", title: "r.compose.subham12r.dev", meta: "Static CLI registry CDN", env: "production", status: "Synced", time: "Verified" },
      { id: "dom_3", title: "staging.compose.subham12r.dev", meta: "Preview wildcard alias", env: "preview", status: "Ready", time: "Verified" },
    ],
  },
  {
    id: "firewall",
    label: "WAF & Rate Limits",
    group: "Networking",
    module: "platform",
    soon: true,
    summary: "Sliding-window IP throttling and automated bot mitigation rules.",
    ctaLabel: "Configure rule",
    metrics: [
      { label: "Blocked Bursts", value: "1,420", delta: "Last 24h" },
      { label: "Checkout Guard", value: "10/min", delta: "Strict" },
      { label: "Rule Latency", value: "0.3 ms", delta: "Edge" },
    ],
    rows: [],
  },
  {
    id: "primitives",
    label: "UI Primitives",
    group: "Component Registry",
    module: "design",
    badge: "88",
    live: true,
    summary: "Tactile beveled controls, motion primitives, and optical glass surfaces synced to CLI.",
    ctaLabel: "Build registry",
    children: [
      { id: "prim-surfaces", label: "Bevel Surfaces", badge: "14" },
      { id: "prim-motion", label: "Motion & 3D", badge: "26" },
      { id: "prim-figma", label: "Figma Variables", soon: true },
    ],
    metrics: [
      { label: "Published Items", value: "88", delta: "+2 today", positive: true },
      { label: "CLI Installs", value: "14.8k", delta: "+22% wk", positive: true },
      { label: "Bundle Overhead", value: "0 KB", delta: "Copy-paste", positive: true },
    ],
    rows: [
      { id: "reg_1", title: "genie-viewer — 4:3 macOS dock warp stage", meta: "components/showcase/genie-viewer.tsx", env: "production", status: "Synced", time: "New" },
      { id: "reg_2", title: "inline-citations — streaming hover sources", meta: "components/showcase/inline-citations.tsx", env: "production", status: "Synced", time: "New" },
      { id: "reg_3", title: "sidebar-01 — two-tier application shell", meta: "components/blocks/sidebar-block.tsx", env: "production", status: "Synced", time: "Updated" },
    ],
  },
  {
    id: "tokens",
    label: "Tokens & Geometry",
    group: "Component Registry",
    module: "design",
    summary: "Concentric corner radii (outerRadius - padding = innerRadius) and dual-theme specular shadows.",
    ctaLabel: "Export tokens.css",
    metrics: [
      { label: "Contrast Floor", value: "4.8:1", delta: "WCAG AA+", positive: true },
      { label: "Spring Curve", value: "0.22, 1", delta: "0.36, 1" },
      { label: "Theme Scopes", value: "Light/Dark", delta: "ViewTrans", positive: true },
    ],
    rows: [
      { id: "tok_1", title: "--bevel-glow & specular inset rings", meta: "public/r/tokens.css · 18.4 KB", env: "production", status: "Synced", time: "Synced" },
      { id: "tok_2", title: "Concentric R14 -> R10 stage pairings", meta: "app/globals.css · @layer components", env: "production", status: "Ready", time: "Verified" },
    ],
  },
  {
    id: "traces",
    label: "Citation Traces",
    group: "Agent Runtime",
    module: "agents",
    badge: "Live",
    live: true,
    summary: "Token-stream grounding verification, source attribution spans, and human-in-the-loop gates.",
    ctaLabel: "Run evaluation",
    metrics: [
      { label: "Grounded Claims", value: "99.1%", delta: "+2.4%", positive: true },
      { label: "First Token", value: "142 ms", delta: "-19 ms", positive: true },
      { label: "Source Verify", value: "4 / 4", delta: "100% cited", positive: true },
    ],
    rows: [
      { id: "tr_1", title: "OAuth refresh-token rotation & reuse family revoke", meta: "4 sources · Auth0, IETF, OWASP, MDN", env: "production", status: "Ready", time: "1m ago" },
      { id: "tr_2", title: "MCP registry lookup: sidebar-01 + liquid-glass", meta: "compose-ui-mcp · 38ms tool call", env: "production", status: "Synced", time: "9m ago" },
      { id: "tr_3", title: "Diff review gate on button.tsx", meta: "branch/agent-pr · awaiting human", env: "preview", status: "Building", time: "14m ago" },
    ],
  },
  {
    id: "prompts",
    label: "Prompt Evals",
    group: "Agent Runtime",
    module: "agents",
    badge: "12",
    summary: "Automated regression suites scoring latency, citation accuracy, and structured tool calls.",
    ctaLabel: "New suite",
    metrics: [
      { label: "Pass Rate", value: "97.5%", delta: "117 / 120", positive: true },
      { label: "Avg Tokens", value: "418", delta: "-11%", positive: true },
      { label: "Active Models", value: "3", delta: "Compose Pro" },
    ],
    rows: [
      { id: "ev_1", title: "security-bcp-grounding-v3", meta: "Compose Pro · 40 test prompts", env: "production", status: "Ready", time: "12m ago" },
      { id: "ev_2", title: "ui-registry-prop-synthesis", meta: "Compose Fast · 80 test prompts", env: "preview", status: "Ready", time: "1h ago" },
    ],
  },
  {
    id: "team",
    label: "Team & Access",
    group: "Organization",
    module: "settings",
    badge: "14",
    summary: "Role-based deployment approvals, SSO enforcement, and scoped registry publish tokens.",
    ctaLabel: "Invite member",
    metrics: [
      { label: "Active Seats", value: "14 / 20", delta: "6 available" },
      { label: "2FA Enforced", value: "100%", delta: "Passkeys", positive: true },
      { label: "API Tokens", value: "5", delta: "90d rotation", positive: true },
    ],
    rows: [
      { id: "tm_1", title: "Subham Karmakar · Owner", meta: "subham@compose.dev · Hardware passkey", env: "production", status: "Synced", time: "Online" },
      { id: "tm_2", title: "Lena Fischer · Design Systems", meta: "lena@compose.dev · Registry maintainer", env: "production", status: "Ready", time: "8m ago" },
      { id: "tm_3", title: "Aarav Mehta · Platform Infra", meta: "aarav@compose.dev · Deploy approver", env: "production", status: "Ready", time: "34m ago" },
    ],
  },
  {
    id: "billing",
    label: "Usage & Billing",
    group: "Organization",
    module: "settings",
    summary: "Real-time edge bandwidth, registry egress, and monthly invoice history.",
    ctaLabel: "Manage plan",
    metrics: [
      { label: "Current Cycle", value: "$148.00", delta: "Pro base + usage" },
      { label: "Edge Egress", value: "682 GB", delta: "68% of 1 TB" },
      { label: "Next Invoice", value: "Jan 01", delta: "Auto-pay", positive: true },
    ],
    rows: [
      { id: "bl_1", title: "December 2026 — Pro Workspace", meta: "Visa •••• 4242 · Paid", env: "production", status: "Synced", time: "Dec 01" },
      { id: "bl_2", title: "November 2026 — Pro Workspace", meta: "Visa •••• 4242 · Paid", env: "production", status: "Synced", time: "Nov 01" },
    ],
  },
];

function ModuleGlyph({ id, className = "h-4 w-4" }: { id: ModuleId; className?: string }) {
  if (id === "platform") {
    return (
      <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className={className}>
        <rect x="2" y="2" width="5" height="5" rx="1.3" stroke="currentColor" strokeWidth="1.35" />
        <rect x="9" y="2" width="5" height="5" rx="1.3" stroke="currentColor" strokeWidth="1.35" />
        <rect x="2" y="9" width="5" height="5" rx="1.3" stroke="currentColor" strokeWidth="1.35" />
        <rect x="9" y="9" width="5" height="5" rx="1.3" stroke="currentColor" strokeWidth="1.35" />
      </svg>
    );
  }
  if (id === "design") {
    return (
      <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className={className}>
        <path d="M8 1.8 13.5 5v6L8 14.2 2.5 11V5L8 1.8Z" stroke="currentColor" strokeWidth="1.35" strokeLinejoin="round" />
        <path d="M8 8v6.2M8 8l5.5-3M8 8 2.5 5" stroke="currentColor" strokeWidth="1.2" />
      </svg>
    );
  }
  if (id === "agents") {
    return (
      <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className={className}>
        <path
          d="M8 1.75 9.6 6.4 14.25 8 9.6 9.6 8 14.25 6.4 9.6 1.75 8 6.4 6.4 8 1.75Z"
          stroke="currentColor"
          strokeWidth="1.35"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className={className}>
      <circle cx="8" cy="8" r="2.2" stroke="currentColor" strokeWidth="1.35" />
      <path
        d="M8 2v1.6M8 12.4V14M2 8h1.6M12.4 8H14M3.8 3.8l1.1 1.1M11.1 11.1l1.1 1.1M12.2 3.8l-1.1 1.1M4.9 11.1 3.8 12.2"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function SidebarBlock() {
  const [wsId, setWsId] = useState<string>("compose");
  const [activeModule, setActiveModule] = useState<ModuleId>("platform");
  const [activeRouteId, setActiveRouteId] = useState<string>("deployments");
  const [activeSubId, setActiveSubId] = useState<string | null>("deployments-prod");
  const [panelCollapsed, setPanelCollapsed] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [collapsedGroups, setCollapsedGroups] = useState<Record<string, boolean>>({});
  const [openPopover, setOpenPopover] = useState<PopoverId>(null);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [cmdQuery, setCmdQuery] = useState("");
  const [envFilter, setEnvFilter] = useState<EnvFilter>("all");
  const [notifications, setNotifications] = useState([...INITIAL_NOTIFICATIONS]);
  const [userOnline, setUserOnline] = useState(true);
  const [actionPulse, setActionPulse] = useState<string | null>(null);

  const shellRef = useRef<HTMLDivElement | null>(null);
  const cmdInputRef = useRef<HTMLInputElement | null>(null);
  const pulseTimerRef = useRef<number | null>(null);

  const workspace =
    WORKSPACES.find((w) => w.id === wsId) ?? WORKSPACES[0];
  const moduleMeta =
    MODULES.find((m) => m.id === activeModule) ?? MODULES[0];
  const moduleRoutes = useMemo(
    () => ROUTES.filter((r) => r.module === activeModule),
    [activeModule]
  );
  const activeRoute =
    ROUTES.find((r) => r.id === activeRouteId) ?? moduleRoutes[0] ?? ROUTES[0];

  const groupedRoutes = useMemo(() => {
    const groups: { name: string; items: NavRoute[] }[] = [];
    for (const route of moduleRoutes) {
      const existing = groups.find((g) => g.name === route.group);
      if (existing) existing.items.push(route);
      else groups.push({ name: route.group, items: [route] });
    }
    return groups;
  }, [moduleRoutes]);

  const cmdResults = useMemo(() => {
    const q = cmdQuery.trim().toLowerCase();
    return ROUTES.filter(
      (r) =>
        !r.soon &&
        (!q ||
          r.label.toLowerCase().includes(q) ||
          r.group.toLowerCase().includes(q) ||
          r.summary.toLowerCase().includes(q))
    );
  }, [cmdQuery]);

  const unreadCount = notifications.filter((n) => n.unread).length;

  useEffect(() => {
    return () => {
      if (pulseTimerRef.current !== null) {
        window.clearTimeout(pulseTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (cmdOpen) {
      window.requestAnimationFrame(() => {
        cmdInputRef.current?.focus({ preventScroll: true });
      });
    }
  }, [cmdOpen]);

  function handleSelectModule(modId: ModuleId) {
    setActiveModule(modId);
    setOpenPopover(null);
    if (panelCollapsed) setPanelCollapsed(false);
    const firstValid = ROUTES.find((r) => r.module === modId && !r.soon);
    if (firstValid) {
      setActiveRouteId(firstValid.id);
      setActiveSubId(firstValid.children?.[0]?.id ?? null);
    }
  }

  function handleSelectRoute(route: NavRoute) {
    if (route.soon) return;
    setActiveModule(route.module);
    setActiveRouteId(route.id);
    setActiveSubId(route.children?.[0]?.id ?? null);
    setEnvFilter("all");
    setMobileDrawerOpen(false);
    setCmdOpen(false);
    setOpenPopover(null);
  }

  function triggerPrimaryAction(label: string) {
    setActionPulse(label);
    if (pulseTimerRef.current !== null) {
      window.clearTimeout(pulseTimerRef.current);
    }
    pulseTimerRef.current = window.setTimeout(() => setActionPulse(null), 1800);
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLDivElement>) {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      setOpenPopover(null);
      setCmdOpen((prev) => !prev);
      return;
    }
    if (e.key === "Escape") {
      if (cmdOpen) {
        e.stopPropagation();
        setCmdOpen(false);
      } else if (openPopover) {
        e.stopPropagation();
        setOpenPopover(null);
      } else if (mobileDrawerOpen) {
        e.stopPropagation();
        setMobileDrawerOpen(false);
      }
    }
  }

  const filteredRows = activeRoute.rows.filter(
    (row) => envFilter === "all" || row.env === envFilter
  );

  /* Shared Two-Tier Navigation Chrome (rendered inline on >= @2xl, or inside drawer on compact widths) */
  const renderNavigationChrome = (inDrawer: boolean) => {
    const showSecondary = inDrawer || !panelCollapsed;

    return (
      <div className="flex h-full shrink-0 select-none">
        {/* Tier 1: Primary Icon Rail (z-40 so switching between rail popovers works in a single click) */}
        <div className="relative z-40 flex w-12 shrink-0 flex-col items-center justify-between py-2">
          <div className="flex flex-col items-center gap-2.5">
            {/* Brand / Workspace Switcher Trigger */}
            <button
              type="button"
              onClick={() =>
                setOpenPopover((p) => (p === "workspace" ? null : "workspace"))
              }
              aria-label={`Switch workspace (${workspace.name})`}
              aria-expanded={openPopover === "workspace"}
              title={`${workspace.name} — Switch workspace`}
              className="group/ws relative flex h-8 w-8 cursor-pointer items-center justify-center rounded-[9px] p-[1px] shadow-[0_1px_2px_rgba(0,0,0,0.12),inset_0_1px_0_rgba(255,255,255,0.35)] transition-transform duration-200 active:scale-95"
            >
              <span
                className={cn(
                  "flex h-full w-full items-center justify-center rounded-[8px] bg-gradient-to-b font-mono text-xs font-bold tracking-tight",
                  workspace.accent
                )}
              >
                {workspace.mark}
              </span>
              <span className="absolute -right-0.5 -bottom-0.5 flex h-3 w-3 items-center justify-center rounded-full bg-white shadow-xs ring-1 ring-black/10 dark:bg-zinc-900 dark:ring-white/15">
                <ChevronDownIcon className="h-2 w-2 text-zinc-600 dark:text-zinc-300" />
              </span>
            </button>

            <span className="h-px w-5 bg-black/[0.07] dark:bg-white/[0.08]" />

            {/* Module Icons */}
            <div className="flex flex-col items-center gap-1" role="tablist" aria-label="Workspace modules">
              {MODULES.map((mod) => {
                const active = activeModule === mod.id;
                return (
                  <button
                    key={mod.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    aria-label={mod.label}
                    title={`${mod.label} (${mod.shortcut})`}
                    onClick={() => handleSelectModule(mod.id)}
                    className={cn(
                      "group/rail relative flex h-8 w-8 cursor-pointer items-center justify-center rounded-[8px] transition-all duration-200",
                      active
                        ? "bevel-tab-thumb text-zinc-950 dark:text-zinc-50"
                        : "text-zinc-500 hover:bg-black/[0.045] hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-white/[0.06] dark:hover:text-zinc-100"
                    )}
                  >
                    {active && (
                      <span
                        aria-hidden="true"
                        className="absolute -left-1.5 h-3.5 w-[3px] rounded-r-full bg-zinc-900 dark:bg-zinc-100"
                      />
                    )}
                    <ModuleGlyph id={mod.id} className="h-[15px] w-[15px]" />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Rail Bottom Utilities: Quick Apps, Notifications, User Profile */}
          <div className="flex flex-col items-center gap-1.5">
            <button
              type="button"
              onClick={() => setOpenPopover((p) => (p === "apps" ? null : "apps"))}
              aria-label="Quick app launcher"
              aria-expanded={openPopover === "apps"}
              title="Compose ecosystem apps"
              className={cn(
                "flex h-8 w-8 cursor-pointer items-center justify-center rounded-[8px] transition-colors",
                openPopover === "apps"
                  ? "bevel-tab-thumb text-zinc-950 dark:text-zinc-50"
                  : "text-zinc-500 hover:bg-black/[0.045] hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-white/[0.06] dark:hover:text-zinc-100"
              )}
            >
              <svg aria-hidden="true" viewBox="0 0 16 16" fill="currentColor" className="h-3.5 w-3.5">
                <circle cx="4" cy="4" r="1.25" />
                <circle cx="8" cy="4" r="1.25" />
                <circle cx="12" cy="4" r="1.25" />
                <circle cx="4" cy="8" r="1.25" />
                <circle cx="8" cy="8" r="1.25" />
                <circle cx="12" cy="8" r="1.25" />
                <circle cx="4" cy="12" r="1.25" />
                <circle cx="8" cy="12" r="1.25" />
                <circle cx="12" cy="12" r="1.25" />
              </svg>
            </button>

            <button
              type="button"
              onClick={() =>
                setOpenPopover((p) =>
                  p === "notifications" ? null : "notifications"
                )
              }
              aria-label={`Notifications (${unreadCount} unread)`}
              aria-expanded={openPopover === "notifications"}
              title="Notifications"
              className={cn(
                "relative flex h-8 w-8 cursor-pointer items-center justify-center rounded-[8px] transition-colors",
                openPopover === "notifications"
                  ? "bevel-tab-thumb text-zinc-950 dark:text-zinc-50"
                  : "text-zinc-500 hover:bg-black/[0.045] hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-white/[0.06] dark:hover:text-zinc-100"
              )}
            >
              <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className="h-[15px] w-[15px]">
                <path
                  d="M8 2.25a3.75 3.75 0 0 0-3.75 3.75v2.1c0 .55-.22 1.08-.6 1.47L2.75 10.5h10.5l-.9-.93a2.1 2.1 0 0 1-.6-1.47V6A3.75 3.75 0 0 0 8 2.25Z"
                  stroke="currentColor"
                  strokeWidth="1.3"
                  strokeLinejoin="round"
                />
                <path d="M6.5 12.25a1.5 1.5 0 0 0 3 0" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
              </svg>
              {unreadCount > 0 && (
                <span className="absolute top-1.5 right-1.5 h-1.5 w-1.5 rounded-full bg-emerald-500 ring-2 ring-[#efeff3] dark:ring-[#0d0d10]" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setOpenPopover((p) => (p === "user" ? null : "user"))}
              aria-label="Account settings"
              aria-expanded={openPopover === "user"}
              title="Subham (subham@compose.dev)"
              className="relative mt-0.5 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-gradient-to-b from-zinc-200 to-zinc-300 font-mono text-[10px] font-semibold text-zinc-800 shadow-xs ring-1 ring-black/10 transition-transform active:scale-95 dark:from-zinc-700 dark:to-zinc-800 dark:text-zinc-100 dark:ring-white/15"
            >
              SK
              <span
                className={cn(
                  "absolute right-0 bottom-0 h-2 w-2 rounded-full ring-2 ring-[#efeff3] dark:ring-[#0d0d10]",
                  userOnline ? "bg-emerald-500" : "bg-amber-500"
                )}
              />
            </button>
          </div>
        </div>

        {/* Tier 2: Collapsible Contextual Navigation Panel */}
        <div
          className={cn(
            "overflow-hidden transition-[width,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
            showSecondary
              ? inDrawer
                ? "w-[210px] opacity-100"
                : "w-[180px] opacity-100 @2xl:w-[210px]"
              : "w-0 opacity-0"
          )}
        >
          <div
            className={cn(
              "flex h-full flex-col justify-between border-l border-black/[0.06] px-2.5 py-2.5 dark:border-white/[0.07]",
              inDrawer ? "w-[210px]" : "w-[180px] @2xl:w-[210px]"
            )}
          >
            <div className="min-h-0 flex-1 overflow-y-auto pr-0.5">
              {/* Module Header */}
              <div className="flex items-center justify-between gap-2 px-1">
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
                    {moduleMeta.label}
                  </p>
                  <p className="truncate font-mono text-[10px] text-zinc-500 dark:text-zinc-400">
                    {workspace.name} · {workspace.region.split(" · ")[0]}
                  </p>
                </div>
                {inDrawer && (
                  <button
                    type="button"
                    onClick={() => setMobileDrawerOpen(false)}
                    aria-label="Close navigation drawer"
                    className="bevel-btn flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-zinc-600 dark:text-zinc-300"
                  >
                    <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className="h-3 w-3">
                      <path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                    </svg>
                  </button>
                )}
              </div>

              {/* Inline Cmd+K Trigger */}
              <button
                type="button"
                onClick={() => {
                  setOpenPopover(null);
                  setCmdOpen(true);
                }}
                className="mt-2.5 flex w-full cursor-pointer items-center justify-between rounded-[8px] border border-black/[0.06] bg-white/80 px-2.5 py-1.5 text-left text-[11px] text-zinc-500 shadow-[inset_0_1px_0_rgba(255,255,255,0.9)] transition-colors hover:border-black/[0.12] hover:text-zinc-800 dark:border-white/[0.07] dark:bg-zinc-900/75 dark:text-zinc-400 dark:shadow-none dark:hover:border-white/[0.14] dark:hover:text-zinc-200"
              >
                <span className="flex items-center gap-1.5 truncate">
                  <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className="h-3 w-3 shrink-0 opacity-75">
                    <circle cx="7" cy="7" r="4.25" stroke="currentColor" strokeWidth="1.35" />
                    <path d="m10.25 10.25 3 3" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" />
                  </svg>
                  <span className="truncate">Jump to route...</span>
                </span>
                <kbd className="bevel-pill shrink-0 rounded px-1 py-0.2 font-mono text-[9px] text-zinc-500 dark:text-zinc-400">
                  ⌘K
                </kbd>
              </button>

              {/* Collapsible Nested Groups */}
              <nav aria-label={`${moduleMeta.label} navigation`} className="mt-3.5 space-y-3">
                {groupedRoutes.map((group) => {
                  const isClosed = Boolean(collapsedGroups[group.name]);
                  return (
                    <div key={group.name}>
                      <button
                        type="button"
                        onClick={() =>
                          setCollapsedGroups((prev) => ({
                            ...prev,
                            [group.name]: !prev[group.name],
                          }))
                        }
                        aria-expanded={!isClosed}
                        className="flex w-full cursor-pointer items-center justify-between px-1.5 py-0.5 font-mono text-[9.5px] font-medium tracking-wider text-zinc-400 uppercase transition-colors hover:text-zinc-700 dark:text-zinc-500 dark:hover:text-zinc-300"
                      >
                        <span>{group.name}</span>
                        <ChevronDownIcon
                          className={cn(
                            "h-2.5 w-2.5 transition-transform duration-200 motion-reduce:transition-none",
                            isClosed && "-rotate-90"
                          )}
                        />
                      </button>

                      <div
                        className={cn(
                          "grid transition-[grid-template-rows,opacity] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
                          isClosed
                            ? "grid-rows-[0fr] opacity-0"
                            : "mt-1 grid-rows-[1fr] opacity-100"
                        )}
                      >
                        <div className="overflow-hidden">
                          <ul className="space-y-0.5">
                            {group.items.map((item) => {
                              const active = item.id === activeRoute.id;
                              return (
                                <li key={item.id}>
                                  <button
                                    type="button"
                                    disabled={item.soon}
                                    onClick={() => handleSelectRoute(item)}
                                    className={cn(
                                      "flex w-full items-center justify-between gap-2 rounded-[8px] px-2 py-1.5 text-left text-xs font-medium transition-colors",
                                      item.soon
                                        ? "cursor-not-allowed opacity-55"
                                        : "cursor-pointer",
                                      active
                                        ? "bevel-tab-thumb text-zinc-950 dark:text-zinc-50"
                                        : "text-zinc-600 hover:bg-black/[0.04] hover:text-zinc-950 dark:text-zinc-400 dark:hover:bg-white/[0.05] dark:hover:text-zinc-100"
                                    )}
                                  >
                                    <span className="flex min-w-0 items-center gap-2">
                                      <span
                                        className={cn(
                                          "h-1.5 w-1.5 shrink-0 rounded-full",
                                          item.live
                                            ? "bg-emerald-500"
                                            : active
                                              ? "bg-zinc-900 dark:bg-zinc-100"
                                              : "bg-zinc-300 dark:bg-zinc-700"
                                        )}
                                      />
                                      <span className="truncate">{item.label}</span>
                                    </span>

                                    {item.soon ? (
                                      <span className="rounded bg-black/[0.05] px-1.5 py-0.5 font-mono text-[9px] text-zinc-500 dark:bg-white/[0.07] dark:text-zinc-400">
                                        Soon
                                      </span>
                                    ) : item.badge ? (
                                      <span className="bevel-pill rounded px-1.5 py-0.5 font-mono text-[9px] text-zinc-600 dark:text-zinc-300">
                                        {item.badge}
                                      </span>
                                    ) : null}
                                  </button>

                                  {/* Nested Sub-Items */}
                                  {active && item.children && (
                                    <ul className="mt-1 ml-3.5 space-y-0.5 border-l border-black/[0.08] pl-2.5 dark:border-white/[0.1]">
                                      {item.children.map((sub) => {
                                        const subActive = activeSubId === sub.id;
                                        return (
                                          <li key={sub.id}>
                                            <button
                                              type="button"
                                              disabled={sub.soon}
                                              onClick={() => {
                                                if (!sub.soon) {
                                                  setActiveSubId(sub.id);
                                                  setMobileDrawerOpen(false);
                                                }
                                              }}
                                              className={cn(
                                                "flex w-full items-center justify-between rounded-[6px] px-2 py-1 text-[11px] transition-colors",
                                                sub.soon
                                                  ? "cursor-not-allowed text-zinc-400 dark:text-zinc-600"
                                                  : subActive
                                                    ? "bg-black/[0.055] font-medium text-zinc-950 dark:bg-white/[0.08] dark:text-zinc-100"
                                                    : "cursor-pointer text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200"
                                              )}
                                            >
                                              <span className="truncate">{sub.label}</span>
                                              {sub.soon ? (
                                                <span className="font-mono text-[8.5px] tracking-wide uppercase opacity-75">
                                                  Soon
                                                </span>
                                              ) : sub.badge ? (
                                                <span className="font-mono text-[9px] text-zinc-500 dark:text-zinc-400">
                                                  {sub.badge}
                                                </span>
                                              ) : null}
                                            </button>
                                          </li>
                                        );
                                      })}
                                    </ul>
                                  )}
                                </li>
                              );
                            })}
                          </ul>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </nav>
            </div>

            {/* Bottom Compact Telemetry Quota Card */}
            <div className="bevel-surface mt-2.5 rounded-[9px] p-2.5">
              <div className="flex items-center justify-between text-[10.5px]">
                <span className="font-medium text-zinc-800 dark:text-zinc-200">
                  Edge Quota
                </span>
                <span className="font-mono text-[10px] text-zinc-500 tabular-nums dark:text-zinc-400">
                  68%
                </span>
              </div>
              <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-black/[0.07] dark:bg-white/[0.09]">
                <div className="h-full w-[68%] rounded-full bg-zinc-900 dark:bg-zinc-100" />
              </div>
              <div className="mt-1.5 flex items-center justify-between font-mono text-[9.5px] text-zinc-500 dark:text-zinc-400">
                <span>682 GB / 1 TB</span>
                <span className="text-emerald-600 dark:text-emerald-400">Healthy</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div
      ref={shellRef}
      onKeyDown={handleKeyDown}
      className="@container relative flex min-h-[520px] w-full overflow-hidden rounded-[14px] p-1.5 bevel-well"
    >
      {/* Desktop / Tablet (>= 576px container width): Inline Two-Tier Sidebar */}
      <aside
        aria-label="Workspace navigation"
        className="hidden @xl:flex"
      >
        {renderNavigationChrome(false)}
      </aside>

      {/* Mobile / Narrow Container (< 576px): Scoped Slide-Over Drawer */}
      {mobileDrawerOpen && (
        <div className="absolute inset-0 z-30 flex @xl:hidden">
          <div
            aria-hidden="true"
            onClick={() => setMobileDrawerOpen(false)}
            className="absolute inset-0 bg-black/35 backdrop-blur-[1px]"
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Workspace navigation drawer"
            className="motion-slide-right relative z-10 m-1.5 flex h-[calc(100%-12px)] overflow-hidden rounded-[11px] border border-black/[0.08] bg-[#efeff3] shadow-xl dark:border-white/[0.1] dark:bg-[#121216]"
          >
            {renderNavigationChrome(true)}
          </div>
        </div>
      )}

      {/* Rail Popovers (Workspace Switcher, Quick Apps, Notifications, User Profile) */}
      {openPopover && (
        <>
          <div
            aria-hidden="true"
            onClick={() => setOpenPopover(null)}
            className="absolute inset-0 z-30"
          />
          <div
            role="dialog"
            aria-label={`${openPopover} menu`}
            className={cn(
              "motion-pop-in bevel-surface absolute left-14 z-40 w-64 rounded-[12px] p-2.5 shadow-xl",
              openPopover === "workspace" ? "top-3" : "bottom-3"
            )}
          >
            {openPopover === "workspace" && (
              <div className="space-y-1">
                <p className="px-2 py-1 font-mono text-[9.5px] tracking-wider text-zinc-400 uppercase dark:text-zinc-500">
                  Switch Workspace
                </p>
                {WORKSPACES.map((ws) => {
                  const selected = ws.id === workspace.id;
                  return (
                    <button
                      key={ws.id}
                      type="button"
                      onClick={() => {
                        setWsId(ws.id);
                        setOpenPopover(null);
                      }}
                      className={cn(
                        "flex w-full cursor-pointer items-center gap-2.5 rounded-[8px] px-2 py-1.5 text-left transition-colors",
                        selected
                          ? "bevel-tab-thumb text-zinc-950 dark:text-zinc-50"
                          : "hover:bg-black/[0.04] dark:hover:bg-white/[0.06]"
                      )}
                    >
                      <span
                        className={cn(
                          "flex h-7 w-7 shrink-0 items-center justify-center rounded-[7px] bg-gradient-to-b font-mono text-[11px] font-bold",
                          ws.accent
                        )}
                      >
                        {ws.mark}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-xs font-medium text-zinc-900 dark:text-zinc-100">
                          {ws.name}
                        </span>
                        <span className="block truncate font-mono text-[10px] text-zinc-500 dark:text-zinc-400">
                          {ws.plan} · {ws.region.split(" · ")[0]}
                        </span>
                      </span>
                      {selected && (
                        <CheckIcon className="h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                      )}
                    </button>
                  );
                })}
              </div>
            )}

            {openPopover === "apps" && (
              <div>
                <div className="mb-1.5 flex items-center justify-between px-1.5">
                  <span className="font-mono text-[9.5px] tracking-wider text-zinc-400 uppercase dark:text-zinc-500">
                    Quick Launcher
                  </span>
                  <span className="font-mono text-[9.5px] text-zinc-400">6 apps</span>
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {QUICK_APPS.map((app) => (
                    <button
                      key={app.id}
                      type="button"
                      onClick={() => {
                        setOpenPopover(null);
                        triggerPrimaryAction(`Opened ${app.name}`);
                      }}
                      className="bevel-well flex cursor-pointer flex-col rounded-[8px] p-2 text-left transition-transform hover:-translate-y-0.5"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-semibold text-zinc-900 dark:text-zinc-100">
                          {app.name}
                        </span>
                        <span className="font-mono text-[8.5px] text-zinc-500 dark:text-zinc-400">
                          {app.tag}
                        </span>
                      </div>
                      <span className="mt-0.5 truncate text-[10px] text-zinc-500 dark:text-zinc-400">
                        {app.desc}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {openPopover === "notifications" && (
              <div className="space-y-2">
                <div className="flex items-center justify-between px-1">
                  <span className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                    Activity Feed
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setNotifications((prev) =>
                        prev.map((n) => ({ ...n, unread: false }))
                      )
                    }
                    className="cursor-pointer font-mono text-[10px] text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
                  >
                    Mark all read
                  </button>
                </div>
                <ul className="space-y-1">
                  {notifications.map((n) => (
                    <li
                      key={n.id}
                      className="rounded-[8px] bg-black/[0.03] px-2.5 py-2 dark:bg-white/[0.04]"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate text-[11px] font-medium text-zinc-900 dark:text-zinc-100">
                          {n.title}
                        </span>
                        {n.unread && (
                          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" />
                        )}
                      </div>
                      <p className="mt-0.5 truncate font-mono text-[9.5px] text-zinc-500 dark:text-zinc-400">
                        {n.detail}
                      </p>
                      <span className="mt-0.5 block font-mono text-[9px] text-zinc-400">
                        {n.time}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {openPopover === "user" && (
              <div className="space-y-2">
                <div className="flex items-center gap-2.5 px-1 py-0.5">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-zinc-900 font-mono text-[10px] font-bold text-white dark:bg-zinc-100 dark:text-zinc-950">
                    SK
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                      Subham
                    </p>
                    <p className="truncate font-mono text-[10px] text-zinc-500 dark:text-zinc-400">
                      subham@compose.dev
                    </p>
                  </div>
                </div>
                <div className="border-t border-black/[0.06] pt-1.5 dark:border-white/[0.08]">
                  <button
                    type="button"
                    onClick={() => setUserOnline((v) => !v)}
                    className="flex w-full cursor-pointer items-center justify-between rounded-[7px] px-2 py-1.5 text-xs text-zinc-700 hover:bg-black/[0.04] dark:text-zinc-300 dark:hover:bg-white/[0.06]"
                  >
                    <span>Presence</span>
                    <span className="inline-flex items-center gap-1.5 font-mono text-[10px]">
                      <span
                        className={cn(
                          "h-1.5 w-1.5 rounded-full",
                          userOnline ? "bg-emerald-500" : "bg-amber-500"
                        )}
                      />
                      {userOnline ? "Available" : "Focus mode"}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setOpenPopover(null);
                      setCmdOpen(true);
                    }}
                    className="flex w-full cursor-pointer items-center justify-between rounded-[7px] px-2 py-1.5 text-xs text-zinc-700 hover:bg-black/[0.04] dark:text-zinc-300 dark:hover:bg-white/[0.06]"
                  >
                    <span>Command menu</span>
                    <kbd className="font-mono text-[10px] text-zinc-400">⌘K</kbd>
                  </button>
                </div>
              </div>
            )}
          </div>
        </>
      )}

      {/* Scoped In-Shell Command Palette (Cmd+K) */}
      {cmdOpen && (
        <div className="absolute inset-0 z-50 flex items-start justify-center bg-black/30 p-4 pt-12 backdrop-blur-[2px]">
          <div
            aria-hidden="true"
            onClick={() => setCmdOpen(false)}
            className="absolute inset-0"
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Jump to workspace route"
            className="motion-pop-in bevel-surface relative z-10 w-full max-w-md overflow-hidden rounded-[12px] shadow-2xl"
          >
            <div className="flex items-center gap-2 border-b border-black/[0.06] px-3 py-2.5 dark:border-white/[0.08]">
              <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className="h-3.5 w-3.5 shrink-0 text-zinc-400">
                <circle cx="7" cy="7" r="4.5" stroke="currentColor" strokeWidth="1.4" />
                <path d="m10.5 10.5 3 3" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
              </svg>
              <input
                ref={cmdInputRef}
                value={cmdQuery}
                onChange={(e) => setCmdQuery(e.target.value)}
                placeholder="Search modules, deployments, tokens..."
                className="min-w-0 flex-1 bg-transparent text-xs text-zinc-950 outline-none placeholder:text-zinc-400 dark:text-zinc-50"
              />
              <button
                type="button"
                onClick={() => setCmdOpen(false)}
                className="bevel-pill cursor-pointer rounded px-1.5 py-0.5 font-mono text-[9.5px] text-zinc-500"
              >
                ESC
              </button>
            </div>
            <ul className="max-h-56 overflow-y-auto p-1.5">
              {cmdResults.map((route) => {
                const mod = MODULES.find((m) => m.id === route.module);
                return (
                  <li key={route.id}>
                    <button
                      type="button"
                      onClick={() => handleSelectRoute(route)}
                      className="flex w-full cursor-pointer items-center justify-between gap-2 rounded-[8px] px-2.5 py-2 text-left text-xs transition-colors hover:bg-black/[0.045] dark:hover:bg-white/[0.06]"
                    >
                      <span className="flex min-w-0 items-center gap-2">
                        <ModuleGlyph
                          id={route.module}
                          className="h-3.5 w-3.5 shrink-0 text-zinc-400"
                        />
                        <span className="truncate font-medium text-zinc-900 dark:text-zinc-100">
                          {route.label}
                        </span>
                      </span>
                      <span className="shrink-0 font-mono text-[10px] text-zinc-400">
                        {mod?.label}
                      </span>
                    </button>
                  </li>
                );
              })}
              {cmdResults.length === 0 && (
                <li className="py-6 text-center text-xs text-zinc-500">
                  No matching workspace routes
                </li>
              )}
            </ul>
          </div>
        </div>
      )}

      {/* Concentric Inset Main Content Stage */}
      <div className="@container/stage flex min-w-0 flex-1 flex-col overflow-hidden rounded-[10px] border border-black/[0.07] bg-white shadow-[0_1px_3px_rgba(0,0,0,0.04),inset_0_1px_0_rgba(255,255,255,0.9)] dark:border-white/[0.08] dark:bg-[#121216] dark:shadow-[0_2px_8px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.06)]">
        {/* Stage Top Header */}
        <header className="flex h-12 shrink-0 items-center justify-between gap-3 border-b border-black/[0.06] px-3.5 @lg:px-4 dark:border-white/[0.07]">
          <div className="flex min-w-0 items-center gap-2.5">
            {/* Mobile Drawer Trigger (< @xl) */}
            <button
              type="button"
              onClick={() => setMobileDrawerOpen((o) => !o)}
              aria-label="Open navigation menu"
              aria-expanded={mobileDrawerOpen}
              className="bevel-btn flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-[7px] text-zinc-600 @xl:hidden dark:text-zinc-300"
            >
              <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className="h-3.5 w-3.5">
                <path d="M2.5 4.5h11M2.5 8h11M2.5 11.5h7.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
              </svg>
            </button>

            {/* Desktop/Tablet Panel Collapse Trigger (>= @xl) */}
            <button
              type="button"
              onClick={() => setPanelCollapsed((c) => !c)}
              aria-label={
                panelCollapsed ? "Expand secondary sidebar" : "Collapse secondary sidebar"
              }
              title={panelCollapsed ? "Expand panel" : "Collapse panel"}
              className="bevel-btn hidden h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-[7px] text-zinc-600 @xl:flex dark:text-zinc-300"
            >
              <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className="h-3.5 w-3.5">
                <rect x="2" y="2.5" width="12" height="11" rx="2" stroke="currentColor" strokeWidth="1.3" />
                <path d="M6.25 2.5v11" stroke="currentColor" strokeWidth="1.3" />
              </svg>
            </button>

            <span className="h-3.5 w-px bg-black/[0.08] dark:bg-white/[0.1]" />

            {/* Breadcrumbs */}
            <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-1.5 text-xs">
              <span className="hidden truncate text-zinc-500 @md:inline dark:text-zinc-400">
                {workspace.name}
              </span>
              <ChevronRightIcon className="hidden h-3 w-3 shrink-0 text-zinc-400 @md:inline" />
              <span className="hidden truncate text-zinc-500 @xl:inline dark:text-zinc-400">
                {moduleMeta.label}
              </span>
              <ChevronRightIcon className="hidden h-3 w-3 shrink-0 text-zinc-400 @xl:inline" />
              <span className="truncate font-semibold text-zinc-950 dark:text-zinc-50">
                {activeRoute.label}
              </span>
            </nav>
          </div>

          {/* Right Header Controls */}
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => setCmdOpen(true)}
              aria-label="Open command search"
              className="bevel-pill hidden cursor-pointer items-center gap-1.5 rounded-full px-2.5 py-1 font-mono text-[10px] text-zinc-600 transition-colors hover:text-zinc-950 @lg:inline-flex dark:text-zinc-300 dark:hover:text-white"
            >
              <span>Search</span>
              <kbd className="opacity-65">⌘K</kbd>
            </button>

            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-2.5 py-0.5 font-mono text-[10px] font-medium text-emerald-700 dark:text-emerald-400">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              <span>99.98%</span>
            </span>
          </div>
        </header>

        {/* Contextual Workspace Stage */}
        <div className="flex flex-1 flex-col justify-between gap-4 p-4 @lg:p-5">
          <div className="space-y-4">
            {/* Page Toolbar */}
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
                    {activeRoute.label}
                  </h3>
                  {activeSubId && activeRoute.children && (
                    <span className="bevel-pill rounded-md px-1.5 py-0.5 font-mono text-[9.5px] text-zinc-600 dark:text-zinc-300">
                      {activeRoute.children.find((c) => c.id === activeSubId)?.label}
                    </span>
                  )}
                </div>
                <p className="mt-0.5 max-w-xl text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
                  {activeRoute.summary}
                </p>
              </div>

              <button
                type="button"
                onClick={() => triggerPrimaryAction(activeRoute.ctaLabel)}
                className="bevel-btn-primary inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-[8px] px-3 py-1.5 text-xs font-medium"
              >
                {actionPulse ? (
                  <>
                    <CheckIcon className="h-3.5 w-3.5 text-emerald-400 dark:text-emerald-600" />
                    <span>{actionPulse}</span>
                  </>
                ) : (
                  <span>{activeRoute.ctaLabel}</span>
                )}
              </button>
            </div>

            {/* 3 Contextual Tactile Metric Cards (adapts to stage width, including when sidebar collapses) */}
            <div className="grid grid-cols-1 gap-2.5 @md/stage:grid-cols-3">
              {activeRoute.metrics.map((metric) => (
                <div
                  key={metric.label}
                  className="bevel-well flex flex-col justify-between rounded-[10px] p-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[10px] text-zinc-500 uppercase dark:text-zinc-400">
                      {metric.label}
                    </span>
                    <span
                      className={cn(
                        "shrink-0 rounded-full px-1.5 py-0.5 font-mono text-[9.5px] whitespace-nowrap",
                        metric.positive
                          ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                          : "bg-black/[0.05] text-zinc-600 dark:bg-white/[0.07] dark:text-zinc-300"
                      )}
                    >
                      {metric.delta}
                    </span>
                  </div>
                  <p className="mt-2 font-mono text-lg font-semibold tracking-tight text-zinc-950 tabular-nums dark:text-zinc-50">
                    {metric.value}
                  </p>
                </div>
              ))}
            </div>

            {/* Live Contextual Activity / Resource Feed */}
            <div className="overflow-hidden rounded-[10px] border border-black/[0.06] bg-zinc-50/60 dark:border-white/[0.07] dark:bg-zinc-900/40">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-black/[0.05] px-3.5 py-2 dark:border-white/[0.06]">
                <span className="font-mono text-[10px] font-medium tracking-wider text-zinc-500 uppercase dark:text-zinc-400">
                  Recent Activity
                </span>
                <div className="bevel-well inline-flex items-center gap-0.5 rounded-full p-0.5">
                  {(["all", "production", "preview"] as const).map((env) => (
                    <button
                      key={env}
                      type="button"
                      onClick={() => setEnvFilter(env)}
                      className={cn(
                        "cursor-pointer rounded-full px-2 py-0.5 font-mono text-[9.5px] capitalize transition-colors",
                        envFilter === env
                          ? "bevel-tab-thumb text-zinc-950 dark:text-zinc-50"
                          : "text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200"
                      )}
                    >
                      {env}
                    </button>
                  ))}
                </div>
              </div>

              <ul className="divide-y divide-black/[0.05] dark:divide-white/[0.06]">
                {filteredRows.map((row) => (
                  <li
                    key={row.id}
                    className="flex items-center justify-between gap-3 px-3.5 py-2.5 text-xs transition-colors hover:bg-black/[0.02] dark:hover:bg-white/[0.025]"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span
                        className={cn(
                          "h-2 w-2 shrink-0 rounded-full",
                          row.status === "Building"
                            ? "animate-pulse bg-amber-500"
                            : "bg-emerald-500"
                        )}
                      />
                      <div className="min-w-0">
                        <p className="truncate font-medium text-zinc-900 dark:text-zinc-100">
                          {row.title}
                        </p>
                        <p className="truncate font-mono text-[10px] text-zinc-500 dark:text-zinc-400">
                          {row.meta}
                        </p>
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <span className="bevel-pill hidden rounded px-1.5 py-0.5 font-mono text-[9.5px] text-zinc-600 @md:inline-block dark:text-zinc-300">
                        {row.status}
                      </span>
                      <span className="font-mono text-[10px] text-zinc-400 tabular-nums">
                        {row.time}
                      </span>
                    </div>
                  </li>
                ))}
                {filteredRows.length === 0 && (
                  <li className="px-3.5 py-6 text-center text-xs text-zinc-500">
                    No {envFilter} records in this view.
                  </li>
                )}
              </ul>
            </div>
          </div>

          {/* Lightweight Shell Footer */}
          <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-black/[0.05] pt-2.5 font-mono text-[10px] text-zinc-400 dark:border-white/[0.06] dark:text-zinc-500">
            <span>
              {workspace.name} · {workspace.region}
            </span>
            <span>Press ⌘K to jump anywhere</span>
          </footer>
        </div>
      </div>
    </div>
  );
}

export default SidebarBlock;
