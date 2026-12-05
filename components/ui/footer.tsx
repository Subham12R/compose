"use client";

import { getCalApi } from "@calcom/embed-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import BottomScrollGlow from "./bottom-scroll-glow";
import { ArrowUpRightIcon, CalendarIcon } from "./icons";
import { Signature } from "./signature";
import VisitorCounter from "./visitor-counter";

export default function Footer() {
  const engraveLightId = useId();
  const engraveDarkId = useId();
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [emailCopied, setEmailCopied] = useState(false);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const el = cardRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setRevealed(true);
          observer.disconnect();
        }
      },
      { threshold: 0.12 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    let mounted = true;
    (async function initCal() {
      try {
        const cal = await getCalApi({ namespace: "composeui" });
        if (!mounted) return;
        cal("ui", { hideEventTypeDetails: false, layout: "month_view" });
      } catch {
        // Ignore embed script errors if third-party host is unreachable.
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  async function handleCopyEmail() {
    try {
      await navigator.clipboard.writeText("hello@subham12r.dev");
      setEmailCopied(true);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => {
        setEmailCopied(false);
      }, 1600);
    } catch {
      setEmailCopied(false);
    }
  }

  return (
    <footer className="relative z-10 w-full overflow-hidden px-4 pt-12 pb-12 sm:px-0">
      <div className="relative z-10 mx-auto max-w-4xl px-0 sm:px-4">
        <h2 className="text-[26px] font-semibold tracking-[-0.03em] text-zinc-950 sm:text-[30px] dark:text-zinc-50">
          Let&apos;s have coffee?
        </h2>

        {/* Concentric Chat Card with Portfolio Invite (Matching Screenshot Layout) */}
        <div
          ref={cardRef}
          className="flat-card group relative mt-4 rounded-[16px]"
        >
          <div className="min-h-[176px] space-y-3 rounded-[16px] p-5 sm:p-6">
            {/* Message Bubble 1 */}
            <div
              style={{ animationDelay: "40ms" }}
              className={`flex items-center gap-2.5 ${
                revealed ? "ai-fade-up" : "opacity-0"
              }`}
            >
              <span className="bevel-btn flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full">
                <Image
                  src="/subham-avatar.png"
                  alt="Subham avatar"
                  width={32}
                  height={32}
                  className="h-full w-full object-cover"
                />
              </span>
              <div className="bevel-well rounded-[18px] px-3.5 py-2 text-xs text-zinc-800 sm:text-[13px] dark:text-zinc-200">
                Want to work together? Just want to chat?
              </div>
            </div>

            {/* Message Bubble 2 + Trailing Circular Link Button */}
            <div
              style={{ animationDelay: "130ms" }}
              className={`flex flex-wrap items-center gap-2 ${
                revealed ? "ai-fade-up" : "opacity-0"
              }`}
            >
              <span className="bevel-btn flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full">
                <Image
                  src="/subham-avatar.png"
                  alt="Subham avatar"
                  width={32}
                  height={32}
                  className="h-full w-full object-cover"
                />
              </span>

              <div className="bevel-well rounded-[18px] px-3.5 py-2 text-xs text-zinc-800 sm:text-[13px] dark:text-zinc-200">
                Check out my portfolio:{" "}
                <Link
                  href="https://subham12r.dev"
                  target="_blank"
                  rel="noreferrer"
                  className="font-medium text-zinc-950 underline decoration-zinc-400 decoration-dotted underline-offset-[4px] transition-colors hover:decoration-zinc-950 dark:text-zinc-50 dark:hover:decoration-zinc-50"
                >
                  subham12r.dev
                </Link>
              </div>

              <Link
                href="https://subham12r.dev"
                target="_blank"
                rel="noreferrer"
                aria-label="Open subham12r.dev portfolio"
                title="Visit subham12r.dev"
                className="bevel-btn flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-zinc-700 transition-transform duration-150 hover:scale-105 dark:text-zinc-200"
              >
                <ArrowUpRightIcon className="h-3.5 w-3.5" />
              </Link>
            </div>

            {/* Message Bubble 3: Cal.com Coffee Chat Embed Trigger */}
            <div
              style={{ animationDelay: "220ms" }}
              className={`flex flex-wrap items-center gap-2 ${
                revealed ? "ai-fade-up" : "opacity-0"
              }`}
            >
              <span className="bevel-btn flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full">
                <Image
                  src="/subham-avatar.png"
                  alt="Subham avatar"
                  width={32}
                  height={32}
                  className="h-full w-full object-cover"
                />
              </span>

              <div className="bevel-well rounded-[18px] px-3.5 py-2 text-xs text-zinc-800 sm:text-[13px] dark:text-zinc-200">
                Or grab 15 mins on my calendar:
              </div>

              <button
                type="button"
                data-cal-namespace="composeui"
                data-cal-link="subham12r/composeui"
                data-cal-config='{"layout":"month_view","useSlotsViewOnSmallScreen":"true"}'
                className="bevel-btn-primary inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium"
              >
                <CalendarIcon className="h-3.5 w-3.5" />
                <span>Book a coffee</span>
              </button>
            </div>
          </div>
        </div>

        {/* Clean Hairline Key-Value Rows */}
        <div className="mt-7 divide-y divide-black/[0.06] border-b border-black/[0.06] text-xs sm:text-[13px] dark:divide-white/[0.08] dark:border-white/[0.08]">
          <div className="flex items-center justify-between gap-4 py-3.5">
            <span className="text-zinc-500 dark:text-zinc-400">Coffee chat</span>
            <button
              type="button"
              data-cal-namespace="composeui"
              data-cal-link="subham12r/composeui"
              data-cal-config='{"layout":"month_view","useSlotsViewOnSmallScreen":"true"}'
              className="inline-flex cursor-pointer items-center gap-1.5 font-medium text-zinc-900 underline decoration-zinc-400/70 underline-offset-[4px] transition-colors hover:text-zinc-950 hover:decoration-zinc-950 dark:text-zinc-100 dark:hover:decoration-zinc-100"
            >
              <CalendarIcon className="h-3.5 w-3.5 text-zinc-500 dark:text-zinc-400" />
              <span>cal.com/subham12r/composeui</span>
            </button>
          </div>
          <div className="flex items-center justify-between gap-4 py-3.5">
            <span className="text-zinc-500 dark:text-zinc-400">Portfolio</span>
            <Link
              href="https://subham12r.dev"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 font-medium text-zinc-900 underline decoration-zinc-400/70 underline-offset-[4px] transition-colors hover:text-zinc-950 hover:decoration-zinc-950 dark:text-zinc-100 dark:hover:decoration-zinc-100"
            >
              <span>subham12r.dev</span>
              <ArrowUpRightIcon className="h-3.5 w-3.5 text-zinc-400 dark:text-zinc-500" />
            </Link>
          </div>

          <div className="flex items-center justify-between gap-4 py-3.5">
            <span className="text-zinc-500 dark:text-zinc-400">Mail</span>
            <div className="flex items-center gap-2">
              <Link
                href="mailto:hello@subham12r.dev"
                className="font-medium text-zinc-900 transition-colors hover:underline dark:text-zinc-100"
              >
                hello@subham12r.dev
              </Link>
              <button
                type="button"
                onClick={handleCopyEmail}
                aria-label={emailCopied ? "Email copied" : "Copy email address"}
                title="Copy email"
                className="bevel-btn flex h-6 w-6 cursor-pointer items-center justify-center rounded-md text-zinc-500 dark:text-zinc-400"
              >
                {emailCopied ? (
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 16 16"
                    fill="none"
                    className="micro-pop h-3 w-3 text-emerald-600 dark:text-emerald-400"
                  >
                    <path
                      d="M3.25 8.5 6.5 11.75 12.75 4.5"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                ) : (
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 16 16"
                    fill="none"
                    className="h-3 w-3"
                  >
                    <rect
                      x="5.5"
                      y="5.5"
                      width="7.5"
                      height="7.5"
                      rx="1.5"
                      stroke="currentColor"
                      strokeWidth="1.3"
                    />
                    <path
                      d="M10.5 3.5H4.5C3.67 3.5 3 4.17 3 5V11"
                      stroke="currentColor"
                      strokeWidth="1.3"
                      strokeLinecap="round"
                    />
                  </svg>
                )}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between gap-4 py-3.5">
            <span className="text-zinc-500 dark:text-zinc-400">Socials</span>
            <div className="flex items-center gap-2 font-medium text-zinc-900 dark:text-zinc-100">
              <Link
                href="https://x.com"
                target="_blank"
                rel="noreferrer"
                className="underline decoration-zinc-400/70 underline-offset-[4px] transition-colors hover:decoration-zinc-950 dark:hover:decoration-zinc-100"
              >
                X / Twitter
              </Link>
              <span aria-hidden="true" className="text-zinc-400">
                ·
              </span>
              <Link
                href="https://github.com/Subham12R/compose"
                target="_blank"
                rel="noreferrer"
                className="underline decoration-zinc-400/70 underline-offset-[4px] transition-colors hover:decoration-zinc-950 dark:hover:decoration-zinc-100"
              >
                GitHub
              </Link>
              <span aria-hidden="true" className="text-zinc-400">
                ·
              </span>
              <Link
                href="https://linkedin.com"
                target="_blank"
                rel="noreferrer"
                className="underline decoration-zinc-400/70 underline-offset-[4px] transition-colors hover:decoration-zinc-950 dark:hover:decoration-zinc-100"
              >
                LinkedIn
              </Link>
            </div>
          </div>

          <div className="flex items-center justify-between gap-4 py-3.5">
            <span className="text-zinc-500 dark:text-zinc-400">Explore</span>
            <div className="flex flex-wrap items-center justify-end gap-2 font-medium text-zinc-900 dark:text-zinc-100">
              <Link
                href="/components"
                className="underline decoration-zinc-400/70 underline-offset-[4px] transition-colors hover:decoration-zinc-950 dark:hover:decoration-zinc-100"
              >
                Components
              </Link>
              <span aria-hidden="true" className="text-zinc-400">
                ·
              </span>
              <Link
                href="/charts"
                className="underline decoration-zinc-400/70 underline-offset-[4px] transition-colors hover:decoration-zinc-950 dark:hover:decoration-zinc-100"
              >
                Charts
              </Link>
              <span aria-hidden="true" className="text-zinc-400">
                ·
              </span>
              <Link
                href="/blocks"
                className="underline decoration-zinc-400/70 underline-offset-[4px] transition-colors hover:decoration-zinc-950 dark:hover:decoration-zinc-100"
              >
                Blocks
              </Link>
              <span aria-hidden="true" className="text-zinc-400">
                ·
              </span>
              <Link
                href="/docs"
                className="underline decoration-zinc-400/70 underline-offset-[4px] transition-colors hover:decoration-zinc-950 dark:hover:decoration-zinc-100"
              >
                Docs
              </Link>
            </div>
          </div>
        </div>

        {/* Animated Calligraphy Signature */}
        <div className="mt-7 mb-1 flex justify-center text-zinc-800 dark:text-zinc-200">
          <Signature text="Subham" size="sm" duration={1.3} inView once />
        </div>

        {/* Centered Credit Line */}
        <p className="text-center text-xs text-zinc-500 dark:text-zinc-400">
          Designed and built by{" "}
          <Link
            href="https://subham12r.dev"
            target="_blank"
            rel="noreferrer"
            className="font-medium text-zinc-800 underline decoration-zinc-400/70 decoration-dotted underline-offset-[4px] transition-colors hover:text-zinc-950 dark:text-zinc-200 dark:hover:text-zinc-50"
          >
            Subham
          </Link>
        </p>

        {/* Live visitor counter (real, anonymous, /api/visit) */}
        <VisitorCounter className="mt-1.5" />

        {/* Non-Italic Engraved / Debossed ComposeUI Wordmark */}
        <div className="mt-10 border-t border-black/[0.05] pt-8 dark:border-white/[0.06]">
          <div className="flex flex-col items-center gap-2.5 text-center">
            {/* Light Mode Engraved SVG Wordmark */}
            <svg
              aria-hidden="true"
              viewBox="0 0 640 116"
              className="block w-full max-w-[540px] overflow-visible select-none dark:hidden"
            >
              <defs>
                <filter
                  id={engraveLightId}
                  x="-8%"
                  y="-12%"
                  width="116%"
                  height="128%"
                  colorInterpolationFilters="sRGB"
                >
                  {/* Crisp lower-lip catchlight beneath carved edge */}
                  <feOffset in="SourceAlpha" dx="0" dy="1.4" result="lipOffset" />
                  <feFlood floodColor="#ffffff" floodOpacity="0.95" result="lipColor" />
                  <feComposite
                    in="lipColor"
                    in2="lipOffset"
                    operator="in"
                    result="lowerCatchlight"
                  />

                  {/* Deep top inner bevel shadow carved inside glyph walls */}
                  <feOffset in="SourceAlpha" dx="0" dy="2.6" result="carveOffset" />
                  <feGaussianBlur
                    in="carveOffset"
                    stdDeviation="1.9"
                    result="carveBlur"
                  />
                  <feComposite
                    in="SourceAlpha"
                    in2="carveBlur"
                    operator="out"
                    result="innerMask"
                  />
                  <feFlood floodColor="#18181b" floodOpacity="0.44" result="shadowColor" />
                  <feComposite
                    in="shadowColor"
                    in2="innerMask"
                    operator="in"
                    result="innerShadow"
                  />

                  <feMerge>
                    <feMergeNode in="lowerCatchlight" />
                    <feMergeNode in="SourceGraphic" />
                    <feMergeNode in="innerShadow" />
                  </feMerge>
                </filter>
              </defs>

              <text
                x="320"
                y="86"
                textAnchor="middle"
                fill="#eaeaf0"
                filter={`url(#${engraveLightId})`}
                style={{
                  fontFamily: "var(--font-geist-sans), sans-serif",
                  fontSize: "88px",
                  fontWeight: 700,
                  letterSpacing: "-3.5px",
                }}
              >
                ComposeUI
              </text>
            </svg>

            {/* Dark Mode Engraved SVG Wordmark */}
            <svg
              aria-hidden="true"
              viewBox="0 0 640 116"
              className="hidden w-full max-w-[540px] overflow-visible select-none dark:block"
            >
              <defs>
                <filter
                  id={engraveDarkId}
                  x="-8%"
                  y="-12%"
                  width="116%"
                  height="128%"
                  colorInterpolationFilters="sRGB"
                >
                  {/* Subtle lower-lip rim light on dark obsidian cavity */}
                  <feOffset in="SourceAlpha" dx="0" dy="1.3" result="lipOffset" />
                  <feFlood floodColor="#ffffff" floodOpacity="0.14" result="lipColor" />
                  <feComposite
                    in="lipColor"
                    in2="lipOffset"
                    operator="in"
                    result="lowerCatchlight"
                  />

                  {/* Carved interior top depth shadow */}
                  <feOffset in="SourceAlpha" dx="0" dy="2.8" result="carveOffset" />
                  <feGaussianBlur
                    in="carveOffset"
                    stdDeviation="2.1"
                    result="carveBlur"
                  />
                  <feComposite
                    in="SourceAlpha"
                    in2="carveBlur"
                    operator="out"
                    result="innerMask"
                  />
                  <feFlood floodColor="#000000" floodOpacity="0.92" result="shadowColor" />
                  <feComposite
                    in="shadowColor"
                    in2="innerMask"
                    operator="in"
                    result="innerShadow"
                  />

                  <feMerge>
                    <feMergeNode in="lowerCatchlight" />
                    <feMergeNode in="SourceGraphic" />
                    <feMergeNode in="innerShadow" />
                  </feMerge>
                </filter>
              </defs>

              <text
                x="320"
                y="86"
                textAnchor="middle"
                fill="#09090c"
                filter={`url(#${engraveDarkId})`}
                style={{
                  fontFamily: "var(--font-geist-sans), sans-serif",
                  fontSize: "88px",
                  fontWeight: 700,
                  letterSpacing: "-3.5px",
                }}
              >
                ComposeUI
              </text>
            </svg>

            <div className="flex flex-wrap items-center justify-center gap-2 font-mono text-[10px] text-zinc-400 dark:text-zinc-500">
              <span>© 2026 ComposeUI</span>
              <span aria-hidden="true">·</span>
              <span>React + Tailwind v4</span>
            </div>
            <nav aria-label="Legal" className="mt-3 flex flex-wrap justify-center gap-x-4 gap-y-2 text-xs">
              <Link className="hover:underline" href="/privacy">Privacy policy</Link>
              <Link className="hover:underline" href="/refunds">Refund policy</Link>
              <Link className="hover:underline" href="/terms">Terms of service</Link>
              <Link className="hover:underline" href="/usage-guidelines">Usage guidelines</Link>
            </nav>
          </div>
        </div>
      </div>
      <BottomScrollGlow />
    </footer>
  );
}
