"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { toggleThemeWithTransition, useTheme } from "@/lib/theme-store";
import ComposeWordmark from "./compose-wordmark";
import FigmaFrame from "./figma-frame";
import GeniePopover from "./genie-popover";
import { ThemeToggleIcon } from "./theme-toggle";

const links = [
  {
    label: "Components",
    href: "/components",
    matchPrefix: "/components",
    sectionId: "components",
    hint: "Primitives & AI",
  },
  {
    label: "Charts",
    href: "/charts",
    matchPrefix: "/charts",
    sectionId: "charts",
    hint: "8 interactive",
  },
  {
    label: "Mockups",
    href: "/components/showcase",
    matchPrefix: "/components/showcase",
    sectionId: "mockups",
    hint: "10 devices",
  },
  {
    label: "Blocks",
    href: "/blocks",
    matchPrefix: "/blocks",
    sectionId: "blocks",
    hint: "App shells",
  },
  {
    label: "Docs",
    href: "/docs",
    matchPrefix: "/docs",
    sectionId: "documentation",
    hint: "CLI & tokens",
  },
] as const;

const navIconPaths: Record<string, React.ReactNode> = {
  Components: (
    <>
      <rect x="2" y="2" width="5" height="5" rx="1.25" />
      <rect x="9" y="2" width="5" height="5" rx="1.25" />
      <rect x="2" y="9" width="5" height="5" rx="1.25" />
      <circle cx="11.5" cy="11.5" r="2.5" />
    </>
  ),
  Charts: (
    <>
      <path d="M2 13.5h12" />
      <path d="M4 11V8M8 11V3.5M12 11V6" />
    </>
  ),
  Mockups: (
    <>
      <rect x="4.5" y="1.75" width="7" height="12.5" rx="1.75" />
      <path d="M7 4h2" />
    </>
  ),
  Blocks: (
    <>
      <rect x="2" y="2" width="12" height="4.5" rx="1.25" />
      <rect x="2" y="9" width="5" height="5" rx="1.25" />
      <rect x="9" y="9" width="5" height="5" rx="1.25" />
    </>
  ),
  Docs: (
    <>
      <path d="M3.5 2.5h6l3 3v8h-9z" />
      <path d="M9.5 2.5v3h3M5.75 8.5h4.5M5.75 11h3" />
    </>
  ),
};

function NavIcon({ label, alwaysShow = false }: { label: string; alwaysShow?: boolean }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={
        alwaysShow
          ? "h-3.5 w-3.5 shrink-0 opacity-80"
          : "hidden h-3.5 w-3.5 shrink-0 opacity-70 transition-opacity duration-200 group-hover:opacity-100 md:block"
      }
    >
      {navIconPaths[label]}
    </svg>
  );
}

type SectionId = (typeof links)[number]["sectionId"] | "";

function clamp01(v: number) {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function smoothstep(edge0: number, edge1: number, x: number) {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

export default function Navbar() {
  const pathname = usePathname();
  const [activeSection, setActiveSection] = useState<SectionId>("");
  const [mobileOpen, setMobileOpen] = useState(false);
  const { isDark } = useTheme();
  // Longest matching prefix wins, so /components/showcase lights up Mockups, not Components.
  const routeHref = links
    .filter((link) => pathname.startsWith(link.matchPrefix))
    .sort((a, b) => b.matchPrefix.length - a.matchPrefix.length)[0]?.href;

  const navRootRef = useRef<HTMLElement | null>(null);
  const outerRef = useRef<HTMLDivElement | null>(null);
  const innerRef = useRef<HTMLDivElement | null>(null);
  const outerSvgRef = useRef<SVGSVGElement | null>(null);
  const outerRectRef = useRef<SVGRectElement | null>(null);
  const innerSvgRef = useRef<SVGSVGElement | null>(null);
  const innerRectRef = useRef<SVGRectElement | null>(null);
  const dimLabelRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    const sectionIds = links.map((link) => link.sectionId);
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

        if (visible.length > 0) {
          setActiveSection(visible[0].target.id as SectionId);
        } else if (window.scrollY < 80) {
          setActiveSection("");
        }
      },
      {
        rootMargin: "-25% 0px -55% 0px",
        threshold: [0.1, 0.25, 0.5],
      }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const onPointerDown = (e: PointerEvent) => {
      if (navRootRef.current && !navRootRef.current.contains(e.target as Node)) {
        setMobileOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [mobileOpen]);

  useEffect(() => {
    const outer = outerRef.current;
    const inner = innerRef.current;
    if (!outer || !inner) return;

    const updateSizes = () => {
      const ow = Math.max(1, Math.round(outer.offsetWidth));
      const oh = Math.max(1, Math.round(outer.offsetHeight));
      if (outerSvgRef.current && outerRectRef.current) {
        outerSvgRef.current.setAttribute("viewBox", `0 0 ${ow} ${oh}`);
        outerRectRef.current.setAttribute("width", String(Math.max(0, ow - 1)));
        outerRectRef.current.setAttribute("height", String(Math.max(0, oh - 1)));
      }

      const iw = Math.max(1, Math.round(inner.offsetWidth));
      const ih = Math.max(1, Math.round(inner.offsetHeight));
      if (innerSvgRef.current && innerRectRef.current) {
        innerSvgRef.current.setAttribute("viewBox", `0 0 ${iw} ${ih}`);
        innerRectRef.current.setAttribute("width", String(Math.max(0, iw - 1)));
        innerRectRef.current.setAttribute("height", String(Math.max(0, ih - 1)));
      }

      if (dimLabelRef.current) {
        dimLabelRef.current.textContent = `${ow} × ${oh}`;
      }
    };

    updateSizes();
    const ro = new ResizeObserver(updateSizes);
    ro.observe(outer);
    ro.observe(inner);

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const applyProgress = (p: number) => {
      // Stage 1: Smooth float & concentric rim padding expansion
      const padP = smoothstep(0.0, 0.36, p);
      // Stage 2: Inner 8px ring traces animatedly, then inner bevel surface fades in
      const innerDraw = smoothstep(0.24, 0.66, p);
      const innerSurface = smoothstep(0.42, 0.72, p);
      const innerTraceOp = innerDraw * (1 - smoothstep(0.68, 0.86, p));
      // Stage 3: Outer 12px ring traces animatedly later, then outer bevel shell fades in
      const outerDraw = smoothstep(0.56, 0.96, p);
      const outerSurface = smoothstep(0.7, 1.0, p);
      const outerTraceOp = outerDraw * (1 - smoothstep(0.92, 1.0, p));
      // Stage 4: Figma corner & length measurement overlay disappears once fully animated
      const figmaOp = smoothstep(0.04, 0.18, p) * (1 - smoothstep(0.88, 0.99, p));
      const rulerScale = smoothstep(0.05, 0.32, p);
      const r8Op =
        smoothstep(0.22, 0.34, p) * (1 - smoothstep(0.54, 0.66, p));
      const r12Op =
        smoothstep(0.54, 0.68, p) * (1 - smoothstep(0.88, 0.98, p));
      const gapOp =
        smoothstep(0.16, 0.34, p) * (1 - smoothstep(0.84, 0.97, p));

      outer.style.setProperty("--pad-p", padP.toFixed(4));
      outer.style.setProperty("--inner-surface", innerSurface.toFixed(4));
      outer.style.setProperty("--outer-surface", outerSurface.toFixed(4));
      outer.style.setProperty("--figma-op", figmaOp.toFixed(4));
      outer.style.setProperty("--ruler-scale", rulerScale.toFixed(4));
      outer.style.setProperty("--r8-op", r8Op.toFixed(4));
      outer.style.setProperty("--r12-op", r12Op.toFixed(4));
      outer.style.setProperty("--gap-op", gapOp.toFixed(4));

      if (innerRectRef.current) {
        innerRectRef.current.style.strokeDashoffset = (1 - innerDraw).toFixed(4);
        innerRectRef.current.style.opacity = innerTraceOp.toFixed(4);
      }
      if (outerRectRef.current) {
        outerRectRef.current.style.strokeDashoffset = (1 - outerDraw).toFixed(4);
        outerRectRef.current.style.opacity = outerTraceOp.toFixed(4);
      }
    };

    const SCROLL_SPAN = 220;
    let currentP = clamp01(window.scrollY / SCROLL_SPAN);
    let targetP = currentP;
    let lastY = window.scrollY;
    let lastEventTime = performance.now();
    let scrollVelocity = 0;
    let rafId = 0;
    let lastFrameTime = performance.now();

    applyProgress(currentP);

    const tick = (now: number) => {
      const dt = Math.min((now - lastFrameTime) / 1000, 0.05);
      lastFrameTime = now;

      scrollVelocity *= Math.exp(-dt * 8);
      const diff = targetP - currentP;

      if (Math.abs(diff) < 0.0008) {
        currentP = targetP;
        applyProgress(currentP);
        rafId = 0;
        return;
      }

      // Speed-responsive damping: slow scroll lets you watch every stage, fast scroll sweeps crisply
      const speedFactor = 5.5 + Math.min(scrollVelocity / 180, 14);
      currentP += diff * (1 - Math.exp(-speedFactor * dt));
      applyProgress(currentP);
      rafId = requestAnimationFrame(tick);
    };

    const onScroll = () => {
      const now = performance.now();
      const y = window.scrollY;
      const dt = Math.max(now - lastEventTime, 8) / 1000;
      const instantVelocity = Math.abs(y - lastY) / dt;
      scrollVelocity = scrollVelocity * 0.45 + instantVelocity * 0.55;
      lastY = y;
      lastEventTime = now;

      targetP = clamp01(y / SCROLL_SPAN);

      if (prefersReducedMotion) {
        currentP = targetP >= 0.5 ? 1 : 0;
        applyProgress(currentP);
        return;
      }

      if (!rafId) {
        lastFrameTime = now;
        rafId = requestAnimationFrame(tick);
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      ro.disconnect();
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <nav
      ref={navRootRef}
      aria-label="Primary"
      className="sticky top-0 z-50 w-full px-4 sm:px-0"
    >
      <div
        ref={outerRef}
        className="relative mx-auto max-w-4xl rounded-[12px]"
        style={{
          transform: "translate3d(0, calc(var(--pad-p, 0) * 12px), 0)",
          padding: "calc(var(--pad-p, 0) * 4px)",
        }}
      >
        {/* Outer translucent beveled shell (fades in after outer ring traces) */}
        <div
          aria-hidden="true"
          className="bevel-nav-outer-surface pointer-events-none absolute inset-0 rounded-[12px]"
        />

        {/* Animated outer 12px ring tracer */}
        <svg
          ref={outerSvgRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
        >
          <rect
            ref={outerRectRef}
            x="0.5"
            y="0.5"
            width="100"
            height="48"
            rx="11.5"
            fill="none"
            pathLength={1}
            strokeDasharray="1"
            strokeDashoffset="1"
            strokeWidth="1.25"
            className="stroke-zinc-900/55 dark:stroke-zinc-100/60"
            style={{ opacity: 0 }}
          />
        </svg>

        {/* Figma-style corner & length measurement overlay (fades out once complete) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{ opacity: "var(--figma-op, 0)" }}
        >
          {/* Bounding box guide */}
          <div className="absolute inset-0 border border-zinc-500/45 dark:border-zinc-400/45" />

          {/* Corner extension crosshairs */}
          <span className="absolute -top-1.5 left-0 h-1.5 w-px bg-zinc-500/40 dark:bg-zinc-400/40" />
          <span className="absolute top-0 -left-1.5 h-px w-1.5 bg-zinc-500/40 dark:bg-zinc-400/40" />
          <span className="absolute -top-1.5 right-0 h-1.5 w-px bg-zinc-500/40 dark:bg-zinc-400/40" />
          <span className="absolute top-0 -right-1.5 h-px w-1.5 bg-zinc-500/40 dark:bg-zinc-400/40" />
          <span className="absolute -bottom-1.5 left-0 h-1.5 w-px bg-zinc-500/40 dark:bg-zinc-400/40" />
          <span className="absolute bottom-0 -left-1.5 h-px w-1.5 bg-zinc-500/40 dark:bg-zinc-400/40" />
          <span className="absolute right-0 -bottom-1.5 h-1.5 w-px bg-zinc-500/40 dark:bg-zinc-400/40" />
          <span className="absolute -right-1.5 bottom-0 h-px w-1.5 bg-zinc-500/40 dark:bg-zinc-400/40" />

          {/* 4 corner handles */}
          <span className="absolute -top-[2.5px] -left-[2.5px] h-[5px] w-[5px] border border-zinc-600 bg-white dark:border-zinc-300 dark:bg-zinc-950" />
          <span className="absolute -top-[2.5px] -right-[2.5px] h-[5px] w-[5px] border border-zinc-600 bg-white dark:border-zinc-300 dark:bg-zinc-950" />
          <span className="absolute -bottom-[2.5px] -left-[2.5px] h-[5px] w-[5px] border border-zinc-600 bg-white dark:border-zinc-300 dark:bg-zinc-950" />
          <span className="absolute -right-[2.5px] -bottom-[2.5px] h-[5px] w-[5px] border border-zinc-600 bg-white dark:border-zinc-300 dark:bg-zinc-950" />

          {/* Dynamic corner-radius callouts (positioned below frame so never clipped at top) */}
          <span
            className="absolute top-full left-2 mt-1 rounded-[3px] bg-zinc-800 px-1 py-[1px] font-mono text-[9px] leading-none font-medium text-zinc-50 shadow-xs dark:bg-zinc-200 dark:text-zinc-950"
            style={{ opacity: "var(--r8-op, 0)" }}
          >
            R 8
          </span>
          <span
            className="absolute top-full right-2 mt-1 rounded-[3px] bg-zinc-800 px-1 py-[1px] font-mono text-[9px] leading-none font-medium text-zinc-50 shadow-xs dark:bg-zinc-200 dark:text-zinc-950"
            style={{ opacity: "var(--r12-op, 0)" }}
          >
            R 12
          </span>

          {/* Concentric 4px rim spacing callout */}
          <div
            className="absolute top-1/2 -right-6 hidden -translate-y-1/2 items-center gap-1 sm:flex"
            style={{ opacity: "var(--gap-op, 0)" }}
          >
            <span className="h-px w-2 bg-zinc-600 dark:bg-zinc-400" />
            <span className="rounded-[2px] bg-zinc-800 px-1 py-[1px] font-mono text-[8px] leading-none font-medium text-zinc-50 dark:bg-zinc-200 dark:text-zinc-950">
              4
            </span>
          </div>

          {/* Bottom width × height measurement ruler */}
          <div
            className="absolute right-0 -bottom-[22px] left-0 flex items-center justify-center"
            style={{
              transform: "scaleX(var(--ruler-scale, 0))",
              transformOrigin: "center",
            }}
          >
            <div className="relative h-px w-full bg-zinc-500/75 dark:bg-zinc-400/75">
              <span className="absolute -top-[2.5px] left-0 h-1.5 w-px bg-zinc-600 dark:bg-zinc-300" />
              <span className="absolute -top-[2.5px] right-0 h-1.5 w-px bg-zinc-600 dark:bg-zinc-300" />
            </div>
            <span
              ref={dimLabelRef}
              className="absolute rounded-[3px] bg-zinc-800 px-1.5 py-[1.5px] font-mono text-[9px] leading-none font-medium whitespace-nowrap text-zinc-50 shadow-xs dark:bg-zinc-200 dark:text-zinc-950"
            >
              896 × 54
            </span>
          </div>
        </div>

        <div
          ref={innerRef}
          className="relative rounded-[8px]"
          style={{
            paddingInline: "calc(16px - var(--pad-p, 0) * 4px)",
            paddingBlock: "calc(16px - var(--pad-p, 0) * 6px)",
          }}
        >
          {/* Inner translucent beveled surface (fades in as inner ring draws) */}
          <div
            aria-hidden="true"
            className="bevel-nav-inner-surface pointer-events-none absolute inset-0 rounded-[8px]"
          />

          {/* Animated inner 8px ring tracer */}
          <svg
            ref={innerSvgRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
          >
            <rect
              ref={innerRectRef}
              x="0.5"
              y="0.5"
              width="100"
              height="40"
              rx="7.5"
              fill="none"
              pathLength={1}
              strokeDasharray="1"
              strokeDashoffset="1"
              strokeWidth="1.25"
              className="stroke-zinc-900/65 dark:stroke-zinc-100/70"
              style={{ opacity: 0 }}
            />
          </svg>

          <div className="relative z-10 flex items-center justify-between gap-2 sm:gap-4">
            <Link
              href="/"
              onClick={() => setMobileOpen(false)}
              className="group flex shrink-0 cursor-pointer items-center gap-2 text-sm font-semibold tracking-tight text-zinc-950 transition-opacity duration-200 hover:opacity-80 dark:text-zinc-50"
            >
              <ComposeWordmark title="ComposeUI home" className="h-[17px] w-auto transition-transform duration-300 group-hover:-translate-y-px sm:h-[19px]" />
            </Link>

            <div className="flex items-center gap-1.5">
              {/* Desktop Horizontal Navigation Links */}
              <div className="hidden items-center gap-1.5 sm:flex">
                {links.map((link) => {
                  const isActive =
                    routeHref === link.href ||
                    (pathname === "/" && activeSection === link.sectionId);
                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      className={
                        isActive
                          ? "bevel-btn group relative inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-zinc-950 dark:text-zinc-50"
                          : "group relative inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-zinc-600 transition-all duration-200 ease-out hover:-translate-y-[0.5px] hover:bg-black/[0.05] hover:text-zinc-950 active:translate-y-0 dark:text-zinc-400 dark:hover:bg-white/[0.08] dark:hover:text-zinc-50"
                      }
                    >
                      <FigmaFrame compact />
                      <NavIcon label={link.label} />
                      {link.label}
                    </Link>
                  );
                })}
              </div>

              {/* Theme Switcher */}
              <button
                type="button"
                onClick={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  toggleThemeWithTransition(
                    {
                      x: Math.round(rect.left + rect.width / 2),
                      y: Math.round(rect.top + rect.height / 2),
                    },
                    "noisy-blur"
                  );
                }}
                aria-label={
                  isDark ? "Switch to light mode" : "Switch to dark mode"
                }
                aria-pressed={isDark}
                className="bevel-btn group relative flex h-8 w-8 cursor-pointer items-center justify-center rounded-[10px]"
              >
                <FigmaFrame compact />
                <ThemeToggleIcon isDark={isDark} />
              </button>

              {/* Mobile Genie Menu Trigger (< sm) */}
              <button
                type="button"
                onClick={() => setMobileOpen((prev) => !prev)}
                aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
                aria-expanded={mobileOpen}
                aria-controls="mobile-genie-nav"
                className="bevel-btn group relative flex h-8 w-8 cursor-pointer items-center justify-center rounded-[10px] sm:hidden"
              >
                <FigmaFrame compact />
                {mobileOpen ? (
                  <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className="h-3.5 w-3.5">
                    <path d="M4.25 4.25 11.75 11.75M11.75 4.25 4.25 11.75" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                  </svg>
                ) : (
                  <svg aria-hidden="true" viewBox="0 0 16 16" fill="currentColor" className="h-3.5 w-3.5">
                    <circle cx="3.5" cy="8" r="1.35" />
                    <circle cx="8" cy="8" r="1.35" />
                    <circle cx="12.5" cy="8" r="1.35" />
                  </svg>
                )}
              </button>
            </div>

            {/* Mobile Genie Dropdown Menu (< sm) */}
            <GeniePopover
              id="mobile-genie-nav"
              open={mobileOpen}
              direction="down"
              anchorAlign="right"
              neckWidth={34}
              durationMs={410}
              ariaLabel="Mobile navigation"
              className="bevel-frame-outer absolute top-full right-0 z-50 mt-3 w-60 rounded-[14px] p-1 shadow-xl sm:hidden"
              innerClassName="bevel-surface rounded-[10px] bg-white/97 p-1.5 backdrop-blur-xl dark:bg-[#161616]/97"
            >
              <div className="space-y-0.5">
                {links.map((link) => {
                  const isActive =
                    routeHref === link.href ||
                    (pathname === "/" && activeSection === link.sectionId);
                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={() => setMobileOpen(false)}
                      className={
                        isActive
                          ? "bevel-tab-thumb flex items-center justify-between rounded-[8px] px-2.5 py-2 text-xs font-semibold text-zinc-950 dark:text-zinc-50"
                          : "flex items-center justify-between rounded-[8px] px-2.5 py-2 text-xs font-medium text-zinc-700 transition-colors hover:bg-black/[0.045] hover:text-zinc-950 dark:text-zinc-200 dark:hover:bg-white/[0.06] dark:hover:text-white"
                      }
                    >
                      <span className="flex items-center gap-2.5">
                        <NavIcon label={link.label} alwaysShow />
                        <span>{link.label}</span>
                      </span>
                      <span className="font-mono text-[10px] text-zinc-400 dark:text-zinc-500">
                        {link.hint}
                      </span>
                    </Link>
                  );
                })}
              </div>
              <div className="mt-1.5 border-t border-black/[0.06] px-2.5 pt-2 pb-1 font-mono text-[10px] text-zinc-500 dark:border-white/[0.08] dark:text-zinc-400">
                npx compose-ui-cli init
              </div>
            </GeniePopover>
          </div>
        </div>
      </div>
    </nav>
  );
}
