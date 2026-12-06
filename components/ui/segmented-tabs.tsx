"use client";

import { useEffect, useRef } from "react";

export interface TabOption<T extends string> {
  id: T;
  label: string;
}

interface SegmentedTabsProps<T extends string> {
  options: readonly TabOption<T>[];
  value: T;
  onChange: (value: T) => void;
  ariaLabel: string;
  className?: string;
}

export default function SegmentedTabs<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
  className = "",
}: SegmentedTabsProps<T>) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const activePillRef = useRef<HTMLSpanElement | null>(null);
  const hoverPillRef = useRef<HTMLSpanElement | null>(null);
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const hasInitializedRef = useRef(false);

  useEffect(() => {
    const syncActivePill = (animate: boolean) => {
      const btn = tabRefs.current[value];
      const pill = activePillRef.current;
      if (!btn || !pill) return;

      if (!animate) {
        pill.style.transition = "none";
      } else {
        pill.style.transition =
          "transform 320ms cubic-bezier(0.34, 1.38, 0.64, 1), width 280ms cubic-bezier(0.22, 1, 0.36, 1)";
      }

      pill.style.width = `${btn.offsetWidth}px`;
      pill.style.transform = `translate3d(${btn.offsetLeft}px, 0, 0)`;

      if (!animate) {
        // Force reflow before future animated transitions
        void pill.offsetWidth;
        hasInitializedRef.current = true;
      }
    };

    syncActivePill(hasInitializedRef.current);

    const container = containerRef.current;
    if (!container) return;

    const ro = new ResizeObserver(() => {
      syncActivePill(false);
    });
    ro.observe(container);
    return () => ro.disconnect();
  }, [value, options]);

  function handleHoverEnter(id: T) {
    const hoverPill = hoverPillRef.current;
    if (!hoverPill) return;

    if (id === value) {
      hoverPill.style.opacity = "0";
      return;
    }

    const btn = tabRefs.current[id];
    if (!btn) return;

    hoverPill.style.width = `${btn.offsetWidth}px`;
    hoverPill.style.transform = `translate3d(${btn.offsetLeft}px, 0, 0)`;
    hoverPill.style.opacity = "1";
  }

  function handleHoverLeave() {
    const hoverPill = hoverPillRef.current;
    if (!hoverPill) return;
    hoverPill.style.opacity = "0";
  }

  return (
    <div
      ref={containerRef}
      role="tablist"
      aria-label={ariaLabel}
      onMouseLeave={handleHoverLeave}
      className={`bevel-well relative inline-flex max-w-full items-center gap-1 overflow-x-auto rounded-[10px] p-1 ${className}`}
    >
      {/* Sliding soft shadow hover pill */}
      <span
        ref={hoverPillRef}
        aria-hidden="true"
        className="bevel-tab-hover pointer-events-none absolute top-1 bottom-1 left-0 z-0 rounded-[7px] opacity-0 transition-[transform,width,opacity] duration-160 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
      />

      {/* Sliding active beveled thumb */}
      <span
        ref={activePillRef}
        aria-hidden="true"
        className="bevel-tab-thumb pointer-events-none absolute top-1 bottom-1 left-0 z-10 rounded-[7px] motion-reduce:!transition-none"
      />

      {options.map((opt) => {
        const active = value === opt.id;
        return (
          <button
            key={opt.id}
            ref={(el) => {
              tabRefs.current[opt.id] = el;
            }}
            type="button"
            role="tab"
            aria-selected={active}
            onMouseEnter={() => handleHoverEnter(opt.id)}
            onClick={() => {
              if (hoverPillRef.current) {
                hoverPillRef.current.style.opacity = "0";
              }
              onChange(opt.id);
            }}
            className={`relative z-20 shrink-0 cursor-pointer rounded-[7px] px-2.5 py-1 text-[11px] font-medium whitespace-nowrap transition-[color,transform] duration-220 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.96] motion-reduce:active:scale-100 ${
              active
                ? "text-zinc-950 dark:text-zinc-50"
                : "text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
