"use client";

import Link from "next/link";
import { useState } from "react";
import FigmaFrame from "@/components/ui/figma-frame";

const EMPTY_SLOTS = [
  { id: "slot-1", label: "Slot 01" },
  { id: "slot-2", label: "Slot 02" },
  { id: "slot-3", label: "Slot 03" },
  { id: "slot-4", label: "Slot 04" },
  { id: "slot-5", label: "Slot 05" },
  { id: "slot-6", label: "Add yours" },
] as const;

export default function Sponsors() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState<string>("slot-1");
  const [brandName, setBrandName] = useState("");
  const [claimedSlots, setClaimedSlots] = useState<Record<string, string>>({});
  const [justClaimed, setJustClaimed] = useState(false);

  const selectedLabel =
    EMPTY_SLOTS.find((s) => s.id === selectedSlot)?.label ?? "Slot";
  const claimedCount = Object.keys(claimedSlots).length;
  const remainingCount = EMPTY_SLOTS.length - claimedCount;

  function handleSelectSlot(slotId: string) {
    setSelectedSlot(slotId);
    setBrandName(claimedSlots[slotId] ?? "");
    setJustClaimed(false);
    setDrawerOpen(true);
  }

  function handleClaimSlot() {
    const trimmed = brandName.trim() || "Your Brand";
    setClaimedSlots((prev) => ({
      ...prev,
      [selectedSlot]: trimmed,
    }));
    setJustClaimed(true);
  }

  function handleClearSlot() {
    setClaimedSlots((prev) => {
      const next = { ...prev };
      delete next[selectedSlot];
      return next;
    });
    setBrandName("");
    setJustClaimed(false);
  }

  return (
    <section
      id="sponsors"
      className="mx-auto max-w-2xl scroll-mt-24 px-4 py-12"
    >
      <div>
        <h2 className="text-[28px] font-semibold tracking-[-0.03em] text-zinc-950 sm:text-[32px] dark:text-zinc-50">
          Sponsors.
        </h2>

        <p className="mt-2.5 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
          Get lifetime brand exposure for just{" "}
          <strong className="font-semibold text-zinc-950 dark:text-zinc-50">
            $49.99
          </strong>
          <br />
          Showcase your product on ComposeUI and get a dedicated{" "}
          <strong className="font-semibold text-zinc-950 dark:text-zinc-50">
            shoutout on X.
          </strong>
        </p>

        <p className="mt-5 text-xs text-zinc-500 dark:text-zinc-400">
          {claimedCount === 0
            ? "Slots are empty, click any slot to add your logo"
            : `${remainingCount} empty ${
                remainingCount === 1 ? "slot" : "slots"
              } remaining, click any slot to customize`}
        </p>

        {/* 6 Empty Interactive Dashed Squircle Slots */}
        <div className="mt-3.5 grid grid-cols-3 gap-3.5 sm:grid-cols-6">
          {EMPTY_SLOTS.map((slot) => {
            const claimedName = claimedSlots[slot.id];
            const isSelected = drawerOpen && selectedSlot === slot.id;

            return (
              <button
                key={slot.id}
                type="button"
                onClick={() => handleSelectSlot(slot.id)}
                className="group relative flex cursor-pointer flex-col items-center gap-2 text-center"
              >
                {claimedName ? (
                  <span
                    className={`bevel-frame-outer relative flex aspect-square w-full items-center justify-center rounded-[18px] p-1 transition-all duration-220 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-1 group-hover:scale-[1.03] group-active:scale-[0.97] ${
                      isSelected ? "ring-1 ring-zinc-500/40" : ""
                    }`}
                  >
                    <FigmaFrame compact />
                    <span className="bevel-frame-inner flex h-full w-full items-center justify-center rounded-[14px] font-mono text-sm font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
                      {claimedName.slice(0, 2).toUpperCase()}
                    </span>
                  </span>
                ) : (
                  <span
                    className={`relative flex aspect-square w-full items-center justify-center rounded-[18px] border-[1.5px] border-dashed transition-all duration-220 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-1 group-hover:border-zinc-500 group-hover:text-zinc-900 group-active:scale-[0.97] dark:group-hover:border-zinc-400 dark:group-hover:text-zinc-100 ${
                      isSelected
                        ? "border-zinc-500 bg-white/85 text-zinc-900 dark:border-zinc-400 dark:bg-zinc-900/75 dark:text-zinc-100"
                        : "border-zinc-300/90 bg-white/60 text-zinc-400 dark:border-zinc-700/90 dark:bg-zinc-900/45 dark:text-zinc-500"
                    }`}
                  >
                    <FigmaFrame compact />
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 16 16"
                      fill="none"
                      className="h-5 w-5 transition-transform duration-200 group-hover:rotate-90"
                    >
                      <path
                        d="M8 3.25v9.5M3.25 8h9.5"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                      />
                    </svg>
                  </span>
                )}

                <span className="max-w-full truncate text-[11px] font-medium text-zinc-500 transition-colors group-hover:text-zinc-950 dark:text-zinc-400 dark:group-hover:text-zinc-100">
                  {claimedName ?? slot.label}
                </span>
              </button>
            );
          })}
        </div>

        {/* Interactive Reserve a Slot Concentric Beveled Drawer */}
        <div
          className={`grid transition-[grid-template-rows,opacity,margin] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            drawerOpen
              ? "mt-5 grid-rows-[1fr] opacity-100"
              : "mt-0 grid-rows-[0fr] opacity-0"
          }`}
        >
          <div className="overflow-hidden">
            <div className="bevel-frame-outer rounded-[12px] p-1">
              <div className="bevel-frame-inner rounded-[8px] p-4">
                {justClaimed ? (
                  <div className="ai-fade-up flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-600 text-[10px] text-white">
                        ✓
                      </span>
                      <span className="text-xs font-medium text-zinc-950 dark:text-zinc-50">
                        {claimedSlots[selectedSlot]} previewed in {selectedLabel}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={handleClearSlot}
                        className="bevel-btn cursor-pointer rounded-[8px] px-2.5 py-1 text-[11px] font-medium text-zinc-600 dark:text-zinc-300"
                      >
                        Reset
                      </button>
                      <button
                        type="button"
                        onClick={() => setDrawerOpen(false)}
                        className="bevel-btn-primary cursor-pointer rounded-[8px] px-2.5 py-1 text-[11px] font-medium"
                      >
                        Done
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                    <div className="flex items-center gap-3">
                      <span className="bevel-btn flex h-10 w-10 shrink-0 items-center justify-center rounded-[11px] font-mono text-xs font-semibold text-zinc-800 dark:text-zinc-100">
                        {(brandName.trim() || "+").slice(0, 2).toUpperCase()}
                      </span>
                      <div>
                        <p className="text-xs font-medium text-zinc-950 dark:text-zinc-50">
                          Reserve {selectedLabel} ($49.99)
                        </p>
                        <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                          Lifetime homepage squircle + dedicated X shoutout
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        type="text"
                        value={brandName}
                        onChange={(e) => setBrandName(e.target.value)}
                        placeholder="Your product name..."
                        aria-label="Sponsor product name"
                        className="bevel-well w-40 rounded-[8px] px-2.5 py-1.5 text-xs text-zinc-900 placeholder:text-zinc-400 focus:outline-none dark:text-zinc-100 dark:placeholder:text-zinc-500"
                      />
                      <button
                        type="button"
                        onClick={handleClaimSlot}
                        className="bevel-btn-primary cursor-pointer rounded-[8px] px-3 py-1.5 text-xs font-medium"
                      >
                        Claim slot
                      </button>
                      {claimedSlots[selectedSlot] && (
                        <button
                          type="button"
                          onClick={handleClearSlot}
                          className="bevel-btn cursor-pointer rounded-[8px] px-2.5 py-1.5 text-[11px] font-medium text-zinc-600 dark:text-zinc-300"
                        >
                          Clear
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setDrawerOpen(false)}
                        aria-label="Close slot drawer"
                        className="cursor-pointer px-1.5 py-1 font-mono text-xs text-zinc-400 hover:text-zinc-800 dark:text-zinc-500 dark:hover:text-zinc-200"
                      >
                        ✕
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Have questions footer with tactile beveled pills */}
        <div className="mt-8">
          <h3 className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
            Have questions?
          </h3>
          <div className="mt-2.5 flex flex-wrap items-center gap-2.5">
            <Link
              href="mailto:hello@composeui.dev"
              className="bevel-btn group relative inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium text-zinc-700 dark:text-zinc-200"
            >
              <FigmaFrame compact />
              <svg
                aria-hidden="true"
                viewBox="0 0 16 16"
                fill="none"
                className="h-3.5 w-3.5 text-zinc-500 transition-colors group-hover:text-zinc-950 dark:text-zinc-400 dark:group-hover:text-zinc-50"
              >
                <rect
                  x="2"
                  y="3.5"
                  width="12"
                  height="9"
                  rx="1.5"
                  stroke="currentColor"
                  strokeWidth="1.25"
                />
                <path
                  d="m2.5 4.5 5.5 4 5.5-4"
                  stroke="currentColor"
                  strokeWidth="1.25"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <span>Email</span>
            </Link>

            <Link
              href="https://x.com"
              target="_blank"
              rel="noreferrer"
              className="bevel-btn group relative inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium text-zinc-700 dark:text-zinc-200"
            >
              <FigmaFrame compact />
              <svg
                aria-hidden="true"
                viewBox="0 0 16 16"
                fill="none"
                className="h-3.5 w-3.5 text-zinc-500 transition-colors group-hover:text-zinc-950 dark:text-zinc-400 dark:group-hover:text-zinc-50"
              >
                <path
                  d="M2.5 2.5 13.5 13.5M13.5 2.5 2.5 13.5"
                  stroke="currentColor"
                  strokeWidth="1.3"
                  strokeLinecap="round"
                />
              </svg>
              <span>X / Twitter</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
