"use client";

import { useEffect, useRef } from "react";

interface WheelScrollAreaProps {
  children: React.ReactNode;
  className?: string;
  viewportClassName?: string;
  wheel3d?: boolean;
  snap?: boolean;
  autoScrollKey?: number;
}

export default function WheelScrollArea({
  children,
  className = "",
  viewportClassName = "",
  wheel3d = true,
  snap = false,
  autoScrollKey,
}: WheelScrollAreaProps) {
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const topBlurRef = useRef<HTMLDivElement | null>(null);
  const bottomBlurRef = useRef<HTMLDivElement | null>(null);
  const thumbRef = useRef<HTMLSpanElement | null>(null);
  const hideThumbTimerRef = useRef<number | null>(null);
  const rafRef = useRef<number>(0);

  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const updateVisuals = () => {
      rafRef.current = 0;
      const el = viewportRef.current;
      if (!el) return;

      const { scrollTop, clientHeight, scrollHeight } = el;
      const maxScroll = Math.max(0, scrollHeight - clientHeight);
      const topProgress = maxScroll > 0 ? Math.min(1, scrollTop / 24) : 0;
      const bottomProgress =
        maxScroll > 0 ? Math.min(1, (maxScroll - scrollTop) / 24) : 0;

      if (topBlurRef.current) {
        topBlurRef.current.style.opacity = topProgress.toFixed(3);
      }
      if (bottomBlurRef.current) {
        bottomBlurRef.current.style.opacity = bottomProgress.toFixed(3);
      }

      // Dynamic edge mask feathering when scrollable in either direction
      if (maxScroll <= 2) {
        el.style.maskImage = "";
        el.style.webkitMaskImage = "";
      } else {
        const topStop = topProgress > 0.04 ? "22px" : "0px";
        const bottomStop =
          bottomProgress > 0.04 ? "calc(100% - 22px)" : "100%";
        const topAlpha = topProgress > 0.04 ? "rgba(0,0,0,0.08)" : "black";
        const bottomAlpha =
          bottomProgress > 0.04 ? "rgba(0,0,0,0.08)" : "black";
        const mask = `linear-gradient(to bottom, ${topAlpha} 0%, black ${topStop}, black ${bottomStop}, ${bottomAlpha} 100%)`;
        el.style.maskImage = mask;
        el.style.webkitMaskImage = mask;
      }

      // Update floating hairline thumb
      const thumb = thumbRef.current;
      if (thumb) {
        if (maxScroll <= 2) {
          thumb.style.opacity = "0";
          thumb.style.height = "0px";
        } else {
          const trackPad = 6;
          const trackHeight = Math.max(24, clientHeight - trackPad * 2);
          const thumbHeight = Math.max(
            20,
            Math.round((clientHeight / scrollHeight) * trackHeight)
          );
          const travel = Math.max(0, trackHeight - thumbHeight);
          const ratio = maxScroll > 0 ? scrollTop / maxScroll : 0;
          thumb.style.height = `${thumbHeight}px`;
          thumb.style.transform = `translate3d(0, ${(ratio * travel).toFixed(1)}px, 0)`;
        }
      }

      // Subtle 3D wheel curvature + blur outside center dead-zone
      const items = Array.from(el.children).filter(
        (node): node is HTMLElement => node instanceof HTMLElement
      );

      if (!wheel3d || prefersReduced) {
        for (const item of items) {
          item.style.transform = "";
          item.style.opacity = "";
          item.style.filter = "";
        }
        return;
      }

      if (maxScroll <= 2) {
        for (const item of items) {
          item.style.transform = "";
          item.style.opacity = "";
          item.style.filter = "";
        }
        return;
      }

      const halfHeight = Math.max(1, clientHeight / 2);
      const viewportCenter = scrollTop + halfHeight;

      for (const item of items) {
        const itemCenter = item.offsetTop + item.offsetHeight / 2;
        const normalized = Math.max(
          -1.25,
          Math.min(1.25, (itemCenter - viewportCenter) / halfHeight)
        );
        const absD = Math.abs(normalized);

        if (absD <= 0.38) {
          item.style.transform = "perspective(420px) rotateX(0deg) scale(1)";
          item.style.opacity = "1";
          item.style.filter = "blur(0px)";
        } else {
          const t = Math.min(1, (absD - 0.38) / 0.72);
          const scale = 1 - t * 0.055;
          const opacity = 1 - t * 0.56;
          const blur = t * 1.45;
          const rotateX = -normalized * t * 13;
          item.style.transform = `perspective(420px) rotateX(${rotateX.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
          item.style.opacity = opacity.toFixed(3);
          item.style.filter = `blur(${blur.toFixed(2)}px)`;
        }
      }
    };

    const scheduleUpdate = () => {
      if (!rafRef.current) {
        rafRef.current = window.requestAnimationFrame(updateVisuals);
      }
    };

    const showThumbBriefly = () => {
      const thumb = thumbRef.current;
      const el = viewportRef.current;
      if (!thumb || !el || el.scrollHeight <= el.clientHeight + 2) return;
      thumb.style.opacity = "1";
      if (hideThumbTimerRef.current !== null) {
        window.clearTimeout(hideThumbTimerRef.current);
      }
      hideThumbTimerRef.current = window.setTimeout(() => {
        if (thumbRef.current) {
          thumbRef.current.style.opacity = "0";
        }
      }, 650);
    };

    const onScroll = () => {
      scheduleUpdate();
      showThumbBriefly();
    };

    updateVisuals();
    viewport.addEventListener("scroll", onScroll, { passive: true });
    const ro = new ResizeObserver(scheduleUpdate);
    ro.observe(viewport);

    return () => {
      viewport.removeEventListener("scroll", onScroll);
      ro.disconnect();
      if (rafRef.current) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = 0;
      }
      if (hideThumbTimerRef.current !== null) {
        window.clearTimeout(hideThumbTimerRef.current);
      }
    };
  }, [children, wheel3d]);

  useEffect(() => {
    if (autoScrollKey === undefined || autoScrollKey <= 0) return;
    const viewport = viewportRef.current;
    if (!viewport) return;
    viewport.scrollTo({
      top: viewport.scrollHeight,
      behavior: "smooth",
    });
  }, [autoScrollKey]);

  return (
    <div
      className={`group/wheel relative overflow-hidden ${className}`}
      onMouseEnter={() => {
        const el = viewportRef.current;
        const thumb = thumbRef.current;
        if (thumb && el && el.scrollHeight > el.clientHeight + 2) {
          thumb.style.opacity = "0.75";
        }
      }}
      onMouseLeave={() => {
        if (thumbRef.current) {
          thumbRef.current.style.opacity = "0";
        }
      }}
    >
      <div
        ref={viewportRef}
        className={`wheel-scroll-viewport overflow-y-auto ${
          snap ? "snap-y snap-proximity" : ""
        } ${viewportClassName}`}
      >
        {children}
      </div>

      {/* Progressive wheel blur overlays */}
      <div
        ref={topBlurRef}
        aria-hidden="true"
        className="wheel-blur-top pointer-events-none absolute inset-x-0 top-0 z-10 h-6 opacity-0 transition-opacity duration-150"
      />
      <div
        ref={bottomBlurRef}
        aria-hidden="true"
        className="wheel-blur-bottom pointer-events-none absolute inset-x-0 bottom-0 z-10 h-7 opacity-0 transition-opacity duration-150"
      />

      {/* Minimalist floating scroll thumb */}
      <span
        ref={thumbRef}
        aria-hidden="true"
        className="pointer-events-none absolute top-1.5 right-1 z-20 w-[2.5px] rounded-full bg-zinc-500/45 opacity-0 transition-opacity duration-200 dark:bg-zinc-300/45"
      />
    </div>
  );
}
