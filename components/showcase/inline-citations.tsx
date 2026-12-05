"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ChevronRightIcon } from "@/components/ui/icons";
import { useInView } from "@/lib/use-in-view";
import { cn } from "@/lib/utils";

export type SourceBrand = "auth0" | "ietf" | "owasp" | "mdn";

export interface CitationSource {
  id: string;
  brand: SourceBrand;
  publisher: string;
  title: string;
  beforeHighlight: string;
  highlight: string;
  afterHighlight: string;
  displayUrl: string;
  url: string;
}

export interface CitedSegment {
  id: string;
  leadText: string;
  accentClause?: string;
  pillLabel: string;
  sources: readonly CitationSource[];
}

const ALL_SOURCES: Record<string, CitationSource> = {
  auth0: {
    id: "auth0",
    brand: "auth0",
    publisher: "Auth0",
    title: "Automatic reuse detection",
    beforeHighlight: "If a refresh token that was already used is sent again, ",
    highlight: "the whole family of tokens it belongs to is invalidated",
    afterHighlight: ", and the user has to sign in again.",
    displayUrl: "auth0.com/docs/secure/tokens/refresh-tokens/re...",
    url: "https://auth0.com/docs/secure/tokens/refresh-tokens/refresh-token-rotation",
  },
  owasp: {
    id: "owasp",
    brand: "owasp",
    publisher: "OWASP",
    title: "Session Management — Refresh Token Theft",
    beforeHighlight: "Servers tracking token lineage must ",
    highlight: "immediately revoke every descendant token in the active chain",
    afterHighlight: " whenever replay of a retired token is observed.",
    displayUrl: "cheatsheetseries.owasp.org/cheatsheets/OAuth2_...",
    url: "https://cheatsheetseries.owasp.org/cheatsheets/OAuth2_Cheat_Sheet.html",
  },
  ietf: {
    id: "ietf",
    brand: "ietf",
    publisher: "IETF",
    title: "OAuth 2.0 Security Best Current Practice (RFC 9700)",
    beforeHighlight: "Browser-based public clients MUST either ",
    highlight: "sender-constrain tokens via DPoP or enforce one-time rotation",
    afterHighlight: " on every refresh grant exchange.",
    displayUrl: "datatracker.ietf.org/doc/html/rfc9700#section-...",
    url: "https://datatracker.ietf.org/doc/html/rfc9700",
  },
  mdn: {
    id: "mdn",
    brand: "mdn",
    publisher: "MDN",
    title: "Using HTTP cookies — Restrict access with HttpOnly",
    beforeHighlight: "A cookie with the HttpOnly attribute is ",
    highlight: "inaccessible to the JavaScript Document.cookie API",
    afterHighlight: "; it is only sent to the server on matching requests.",
    displayUrl: "developer.mozilla.org/en-US/docs/Web/HTTP/Cook...",
    url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Cookies",
  },
};

export const DEFAULT_CITED_SEGMENTS: readonly CitedSegment[] = [
  {
    id: "seg-rotation",
    leadText:
      "Rotate refresh tokens on every exchange so each refresh returns a new one and retires the previous token; if a retired token comes back, ",
    accentClause: "treat it as stolen and revoke the whole chain.",
    pillLabel: "Auth0",
    sources: [ALL_SOURCES.auth0, ALL_SOURCES.owasp],
  },
  {
    id: "seg-browser",
    leadText:
      "For apps in the browser, OAuth's current best practice asks for exactly this, or for tokens bound to the client.",
    pillLabel: "IETF",
    sources: [ALL_SOURCES.ietf],
  },
  {
    id: "seg-cookie",
    leadText:
      "Keep the refresh token in an HttpOnly cookie, so no script on the page can read it.",
    pillLabel: "MDN",
    sources: [ALL_SOURCES.mdn],
  },
];

function BrandBadge({
  brand,
  size = "sm",
  className,
}: {
  brand: SourceBrand;
  size?: "xs" | "sm" | "md";
  className?: string;
}) {
  const dims =
    size === "xs"
      ? "h-3.5 w-3.5 rounded-[4px]"
      : size === "md"
        ? "h-5 w-5 rounded-[6px]"
        : "h-4 w-4 rounded-[4.5px]";

  if (brand === "auth0") {
    return (
      <span
        className={cn(
          "inline-flex shrink-0 items-center justify-center bg-zinc-950 text-white dark:bg-zinc-100 dark:text-zinc-950",
          dims,
          className
        )}
      >
        <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className="h-[72%] w-[72%]">
          <path
            d="M8 2.2 12.6 4v4.2c0 2.7-1.95 4.85-4.6 5.6-2.65-.75-4.6-2.9-4.6-5.6V4L8 2.2Z"
            stroke="currentColor"
            strokeWidth="1.45"
            strokeLinejoin="round"
          />
          <path
            d="M8 5.1 9 7l1.9 1L9 9l-1 1.9L7 9 5.1 8 7 7l1-1.9Z"
            fill="currentColor"
          />
        </svg>
      </span>
    );
  }

  if (brand === "owasp") {
    return (
      <span
        className={cn(
          "inline-flex shrink-0 items-center justify-center bg-zinc-900 text-white dark:bg-zinc-200 dark:text-zinc-950",
          dims,
          className
        )}
      >
        <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className="h-[72%] w-[72%]">
          <circle cx="8" cy="8" r="4.8" stroke="currentColor" strokeWidth="1.5" />
          <circle cx="8" cy="8" r="1.7" fill="currentColor" />
        </svg>
      </span>
    );
  }

  if (brand === "ietf") {
    return (
      <span
        className={cn(
          "inline-flex shrink-0 items-center justify-center border border-black/10 bg-white text-zinc-800 dark:border-white/15 dark:bg-zinc-800 dark:text-zinc-100",
          dims,
          className
        )}
      >
        <svg aria-hidden="true" viewBox="0 0 16 16" fill="currentColor" className="h-[76%] w-[76%]">
          <circle cx="4" cy="5.5" r="1" />
          <circle cx="8" cy="5.5" r="1" />
          <circle cx="12" cy="5.5" r="1" />
          <rect x="3" y="7.4" width="10" height="1.2" rx="0.6" />
          <circle cx="5.5" cy="10.5" r="1" />
          <circle cx="10.5" cy="10.5" r="1" />
        </svg>
      </span>
    );
  }

  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center justify-center bg-zinc-950 font-serif text-[10px] leading-none font-bold italic text-white dark:bg-zinc-100 dark:text-zinc-950",
        dims,
        className
      )}
    >
      M
    </span>
  );
}

export interface InlineCitationsProps {
  segments?: readonly CitedSegment[];
  tokenIntervalMs?: number;
  autoPlayOnMount?: boolean;
  compact?: boolean;
}

export function InlineCitations({
  segments = DEFAULT_CITED_SEGMENTS,
  tokenIntervalMs = 30,
  autoPlayOnMount = true,
  compact = false,
}: InlineCitationsProps) {
  const tokenized = useMemo(() => {
    type TokenizedSegment = CitedSegment & {
      leadWords: string[];
      accentWords: string[];
      start: number;
      accentStart: number;
      end: number;
    };
    return segments.reduce<{ list: TokenizedSegment[]; cursor: number }>(
      (acc, seg) => {
        const leadWords = seg.leadText.trim().split(/\s+/).filter(Boolean);
        const accentWords = seg.accentClause
          ? seg.accentClause.trim().split(/\s+/).filter(Boolean)
          : [];
        const start = acc.cursor;
        const accentStart = start + leadWords.length;
        const end = accentStart + accentWords.length;
        return {
          cursor: end,
          list: [
            ...acc.list,
            { ...seg, leadWords, accentWords, start, accentStart, end },
          ],
        };
      },
      { list: [], cursor: 0 }
    ).list;
  }, [segments]);

  const totalWords = tokenized.at(-1)?.end ?? 0;

  const uniqueSources = useMemo(() => {
    const map = new Map<string, CitationSource>();
    for (const seg of segments) {
      for (const src of seg.sources) {
        if (!map.has(src.id)) map.set(src.id, src);
      }
    }
    return Array.from(map.values());
  }, [segments]);

  const [runId, setRunId] = useState(0);
  const [visibleWords, setVisibleWords] = useState<number>(() =>
    autoPlayOnMount && !compact ? 1 : totalWords
  );
  const [activeSegId, setActiveSegId] = useState<string | null>(null);
  const [sourcePageIdx, setSourcePageIdx] = useState(0);
  const [sourcesDrawerOpen, setSourcesDrawerOpen] = useState(false);
  const [cardCoords, setCardCoords] = useState<{ left: number; top: number } | null>(null);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const pillRefs = useRef<Map<string, HTMLButtonElement>>(new Map());
  const closeTimerRef = useRef<number | null>(null);

  const effectiveVisible =
    compact || (runId === 0 && !autoPlayOnMount) ? totalWords : visibleWords;
  const isStreaming = effectiveVisible < totalWords;

  /* Measure pill coordinates inside event/resize callbacks */
  const measureCardCoords = useCallback((segId: string | null) => {
    if (!segId) {
      setCardCoords(null);
      return;
    }
    const stage = stageRef.current;
    const pill = pillRefs.current.get(segId);
    if (!stage || !pill) return;

    const stageRect = stage.getBoundingClientRect();
    const pillRect = pill.getBoundingClientRect();
    const cardWidth = Math.min(340, stageRect.width - 16);

    const desiredLeft =
      pillRect.left - stageRect.left + pillRect.width / 2 - cardWidth / 2;
    const clampedLeft = Math.max(
      8,
      Math.min(desiredLeft, stageRect.width - cardWidth - 8)
    );
    const pillTopRel = pillRect.top - stageRect.top;

    setCardCoords({ left: clampedLeft, top: pillTopRel });
  }, []);

  /* Stream tokens smoothly, only while the answer is on screen (so it is actually seen) */
  const inView = useInView(stageRef);
  useEffect(() => {
    if (compact || !inView || (runId === 0 && !autoPlayOnMount)) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      const raf = window.requestAnimationFrame(() => setVisibleWords(totalWords));
      return () => window.cancelAnimationFrame(raf);
    }

    const timer = window.setInterval(() => {
      setVisibleWords((prev) => {
        if (prev >= totalWords) {
          window.clearInterval(timer);
          return prev;
        }
        return prev + 1;
      });
    }, tokenIntervalMs);

    return () => window.clearInterval(timer);
  }, [runId, autoPlayOnMount, compact, inView, tokenIntervalMs, totalWords]);

  useEffect(() => {
    return () => {
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
      }
    };
  }, []);

  const clearCloseTimer = useCallback(() => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  const scheduleClose = useCallback(() => {
    clearCloseTimer();
    closeTimerRef.current = window.setTimeout(() => {
      setActiveSegId(null);
      setCardCoords(null);
    }, 140);
  }, [clearCloseTimer]);

  const openSegmentCard = useCallback(
    (segId: string) => {
      clearCloseTimer();
      measureCardCoords(segId);
      setActiveSegId((prev) => {
        if (prev !== segId) setSourcePageIdx(0);
        return segId;
      });
    },
    [clearCloseTimer, measureCardCoords]
  );

  useEffect(() => {
    if (!activeSegId) return;
    const onResize = () => measureCardCoords(activeSegId);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [activeSegId, measureCardCoords]);

  function handleReplay() {
    clearCloseTimer();
    setActiveSegId(null);
    setCardCoords(null);
    setSourcesDrawerOpen(false);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setVisibleWords(reduced ? totalWords : 1);
    setRunId((r) => r + 1);
  }

  const activeSegment =
    tokenized.find((s) => s.id === activeSegId) ?? null;
  const activeSource =
    activeSegment?.sources[
      Math.min(sourcePageIdx, (activeSegment?.sources.length ?? 1) - 1)
    ] ?? null;

  return (
    <div
      ref={stageRef}
      onKeyDown={(e) => {
        if (e.key === "Escape" && activeSegId) {
          e.stopPropagation();
          setActiveSegId(null);
        }
      }}
      className="relative mx-auto w-full max-w-[540px] pt-2 pb-1"
    >
      {/* Floating Citation Preview Popover Card */}
      {!compact && activeSegment && activeSource && cardCoords && (
        <div
          style={{
            left: `${cardCoords.left}px`,
            top: `${cardCoords.top}px`,
            transform: "translateY(calc(-100% - 8px))",
          }}
          className="absolute z-40 w-[min(340px,calc(100%-16px))]"
        >
          <div
            role="dialog"
            aria-label={`${activeSource.publisher} citation preview`}
            onMouseEnter={clearCloseTimer}
            onMouseLeave={scheduleClose}
            className="motion-pop-in relative rounded-[14px] border border-black/[0.08] bg-white/98 p-3.5 shadow-[0_18px_40px_-12px_rgba(0,0,0,0.18),0_2px_6px_rgba(0,0,0,0.06),inset_0_1px_0_rgba(255,255,255,1)] backdrop-blur-xl dark:border-white/[0.11] dark:bg-[#17171c]/98 dark:shadow-[0_22px_46px_-10px_rgba(0,0,0,0.75),0_2px_8px_rgba(0,0,0,0.5),inset_0_1px_0_rgba(255,255,255,0.1)]"
          >
            {/* Invisible bottom bridge so pointer travel from chip -> card never drops hover */}
            <div aria-hidden="true" className="absolute inset-x-0 -bottom-3 h-3" />

            {/* Publisher Row */}
            <div className="flex items-center gap-2">
              <BrandBadge brand={activeSource.brand} size="sm" />
              <span className="text-xs font-medium text-zinc-600 dark:text-zinc-300">
                {activeSource.publisher}
              </span>
            </div>

            {/* Document Title */}
            <h4 className="mt-2 text-[13.5px] leading-snug font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
              {activeSource.title}
            </h4>

            {/* Supporting Excerpt with Highlighted Passage */}
            <p className="mt-1.5 text-[12px] leading-[1.55] text-zinc-500 dark:text-zinc-400">
              {activeSource.beforeHighlight}
              <mark className="rounded-[4px] bg-amber-200/55 px-1 py-[0.5px] font-medium text-zinc-900 dark:bg-amber-400/20 dark:text-amber-100">
                {activeSource.highlight}
              </mark>
              {activeSource.afterHighlight}
            </p>

            {/* Monospace Source URL Pill */}
            <a
              href={activeSource.url}
              target="_blank"
              rel="noreferrer"
              className="mt-2.5 block truncate rounded-[7px] bg-zinc-100 px-2.5 py-1.5 font-mono text-[10.5px] text-zinc-500 transition-colors hover:bg-zinc-200/75 hover:text-zinc-900 dark:bg-zinc-800/85 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
            >
              {activeSource.displayUrl}
            </a>

            {/* Multi-Source Pager (< 1/2 >) */}
            {activeSegment.sources.length > 1 && (
              <div className="mt-2.5 flex items-center justify-between">
                <div className="inline-flex items-center gap-1.5 font-mono text-[11px] text-zinc-500 tabular-nums dark:text-zinc-400">
                  <button
                    type="button"
                    aria-label="Previous source"
                    onClick={() =>
                      setSourcePageIdx(
                        (i) =>
                          (i - 1 + activeSegment.sources.length) %
                          activeSegment.sources.length
                      )
                    }
                    className="flex h-5 w-5 cursor-pointer items-center justify-center rounded-md text-zinc-400 transition-colors hover:bg-black/[0.05] hover:text-zinc-900 dark:hover:bg-white/[0.08] dark:hover:text-zinc-100"
                  >
                    <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className="h-3 w-3">
                      <path d="M10 4 6 8l4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </button>
                  <span>
                    <strong className="font-semibold text-zinc-900 dark:text-zinc-100">
                      {sourcePageIdx + 1}
                    </strong>
                    /{activeSegment.sources.length}
                  </span>
                  <button
                    type="button"
                    aria-label="Next source"
                    onClick={() =>
                      setSourcePageIdx(
                        (i) => (i + 1) % activeSegment.sources.length
                      )
                    }
                    className="flex h-5 w-5 cursor-pointer items-center justify-center rounded-md text-zinc-400 transition-colors hover:bg-black/[0.05] hover:text-zinc-900 dark:hover:bg-white/[0.08] dark:hover:text-zinc-100"
                  >
                    <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className="h-3 w-3">
                      <path d="m6 4 4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </button>
                </div>
                <span className="font-mono text-[10px] text-zinc-400">
                  Verified quote
                </span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Streamed Grounded Paragraph */}
      <p className="text-[14px] leading-[1.78] tracking-[-0.006em]">
        {tokenized.map((seg) => {
          if (effectiveVisible <= seg.start) return null;

          const visibleLeadCount = Math.max(
            0,
            Math.min(seg.leadWords.length, effectiveVisible - seg.start)
          );
          const visibleAccentCount = Math.max(
            0,
            Math.min(seg.accentWords.length, effectiveVisible - seg.accentStart)
          );
          const segmentDone = effectiveVisible >= seg.end;

          const hasSpotlight = activeSegId !== null;
          const isSpotlighted = activeSegId === seg.id;
          const extraCount = seg.sources.length - 1;

          return (
            <span
              key={seg.id}
              className={cn(
                "transition-colors duration-200",
                hasSpotlight
                  ? isSpotlighted
                    ? "text-zinc-950 dark:text-zinc-50"
                    : "text-zinc-400/80 dark:text-zinc-500/75"
                  : "text-zinc-800 dark:text-zinc-200"
              )}
            >
              {seg.leadWords.slice(0, visibleLeadCount).map((word, wIdx) => (
                <span
                  key={`${runId}-${seg.id}-l-${wIdx}`}
                  className={runId > 0 || autoPlayOnMount ? "ai-token-in inline" : "inline"}
                >
                  {word}{" "}
                </span>
              ))}

              {seg.accentWords.slice(0, visibleAccentCount).map((word, wIdx) => (
                <span
                  key={`${runId}-${seg.id}-a-${wIdx}`}
                  className={cn(
                    runId > 0 || autoPlayOnMount ? "ai-token-in inline" : "inline",
                    isSpotlighted &&
                      "font-medium text-amber-950 decoration-amber-400/70 underline decoration-2 underline-offset-[3px] dark:text-amber-100 dark:decoration-amber-400/50"
                  )}
                >
                  {word}{" "}
                </span>
              ))}

              {segmentDone && (
                <>
                  <button
                    ref={(el) => {
                      if (el) pillRefs.current.set(seg.id, el);
                      else pillRefs.current.delete(seg.id);
                    }}
                    type="button"
                    onMouseEnter={() => openSegmentCard(seg.id)}
                    onMouseLeave={scheduleClose}
                    onFocus={() => openSegmentCard(seg.id)}
                    onBlur={scheduleClose}
                    onClick={() => {
                      if (activeSegId === seg.id) {
                        setActiveSegId(null);
                        setCardCoords(null);
                      } else {
                        openSegmentCard(seg.id);
                      }
                    }}
                    aria-expanded={isSpotlighted}
                    className={cn(
                      "micro-pop inline-flex -translate-y-[1px] cursor-pointer items-center gap-1.5 rounded-[7px] px-1.5 py-[1.5px] align-baseline text-[11.5px] leading-tight font-medium transition-all",
                      isSpotlighted
                        ? "bg-zinc-900/10 text-zinc-950 ring-1 ring-black/15 dark:bg-white/15 dark:text-white dark:ring-white/25"
                        : "bg-zinc-100/95 text-zinc-700 ring-1 ring-black/[0.06] hover:bg-zinc-200/80 hover:text-zinc-950 dark:bg-zinc-800/90 dark:text-zinc-200 dark:ring-white/[0.09] dark:hover:bg-zinc-700/90 dark:hover:text-white"
                    )}
                  >
                    <span className="inline-flex items-center -space-x-1">
                      {seg.sources.slice(0, 2).map((src) => (
                        <BrandBadge
                          key={src.id}
                          brand={src.brand}
                          size="xs"
                          className="ring-1 ring-white dark:ring-zinc-900"
                        />
                      ))}
                    </span>
                    <span>{seg.pillLabel}</span>
                    {extraCount > 0 && (
                      <span className="font-mono text-[10.5px] text-zinc-400 dark:text-zinc-400">
                        +{extraCount}
                      </span>
                    )}
                  </button>{" "}
                </>
              )}
            </span>
          );
        })}

        {isStreaming && (
          <span
            aria-hidden="true"
            className="ml-0.5 inline-block h-3.5 w-[2px] translate-y-[2px] animate-pulse rounded-full bg-zinc-900 dark:bg-zinc-100"
          />
        )}
      </p>

      {/* Footer Strip: Stacked Source Icons ("4 sources >") + Replay Action */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 pt-1">
        <button
          type="button"
          onClick={() => setSourcesDrawerOpen((o) => !o)}
          aria-expanded={sourcesDrawerOpen}
          className="group/src inline-flex cursor-pointer items-center gap-2 rounded-full py-1 pr-2.5 pl-1 transition-colors hover:bg-black/[0.04] dark:hover:bg-white/[0.06]"
        >
          <span className="flex items-center -space-x-1.5">
            {uniqueSources.map((src) => (
              <BrandBadge
                key={src.id}
                brand={src.brand}
                size="sm"
                className="ring-2 ring-[#f4f4f7] dark:ring-[#111115]"
              />
            ))}
          </span>
          <span className="text-xs font-medium text-zinc-500 transition-colors group-hover/src:text-zinc-900 dark:text-zinc-400 dark:group-hover/src:text-zinc-100">
            {uniqueSources.length} sources
          </span>
          <ChevronRightIcon
            className={cn(
              "h-3 w-3 text-zinc-400 transition-transform duration-200",
              sourcesDrawerOpen && "rotate-90"
            )}
          />
        </button>

        <button
          type="button"
          onClick={handleReplay}
          className="group/replay inline-flex cursor-pointer items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium text-zinc-500 transition-colors hover:bg-black/[0.04] hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-white/[0.06] dark:hover:text-zinc-100"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 16 16"
            fill="none"
            className="h-3.5 w-3.5 transition-transform duration-300 group-hover/replay:-rotate-45"
          >
            <path
              d="M3.2 8a4.8 4.8 0 1 0 1.35-3.35L3 6.2M3 2.8v3.4h3.4"
              stroke="currentColor"
              strokeWidth="1.35"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span>{isStreaming ? "Streaming..." : "Replay"}</span>
        </button>
      </div>

      {/* Expandable All-Sources List (omitted in compact Link cards to prevent nested <a> hydration errors) */}
      {!compact && (
        <div
          className={cn(
            "grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
            sourcesDrawerOpen
              ? "mt-2.5 grid-rows-[1fr] opacity-100"
              : "mt-0 grid-rows-[0fr] opacity-0"
          )}
        >
          <div className="overflow-hidden">
            <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
              {uniqueSources.map((src) => {
                const ownerSeg = tokenized.find((seg) =>
                  seg.sources.some((s) => s.id === src.id)
                );
                return (
                  <a
                    key={src.id}
                    href={src.url}
                    target="_blank"
                    rel="noreferrer"
                    onMouseEnter={() => {
                      if (ownerSeg) {
                        clearCloseTimer();
                        setActiveSegId(ownerSeg.id);
                      }
                    }}
                    onMouseLeave={scheduleClose}
                    className="ai-card flex items-center gap-2.5 rounded-[10px] px-3 py-2 transition-transform hover:-translate-y-0.5"
                  >
                    <BrandBadge brand={src.brand} size="md" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-medium text-zinc-900 dark:text-zinc-100">
                        {src.title}
                      </p>
                      <p className="truncate font-mono text-[10px] text-zinc-500 dark:text-zinc-400">
                        {src.displayUrl}
                      </p>
                    </div>
                  </a>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function InlineCitationsDemo({ compact = false }: { compact?: boolean }) {
  return <InlineCitations compact={compact} autoPlayOnMount={!compact} />;
}

export default InlineCitations;
