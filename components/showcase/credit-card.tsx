"use client";

import { useState } from "react";
import { tactile } from "@/lib/tactile-sound";

export type CreditCardBank = "mercury" | "chase" | "stripe" | "revolut" | "amex";
export type CreditCardNetwork = "visa" | "mastercard" | "amex";
export type CreditCardFinish = "obsidian" | "titanium" | "midnight" | "emerald" | "rosegold";

export interface CreditCardConfig {
  bank: CreditCardBank;
  network: CreditCardNetwork;
  finish: CreditCardFinish;
  holder: string;
  expiry: string;
  cvv: string;
  masked: boolean;
  flipped: boolean;
}

export const DEFAULT_CREDIT_CARD_CONFIG: CreditCardConfig = {
  bank: "mercury",
  network: "mastercard",
  finish: "obsidian",
  holder: "SUBHAM KARMAKAR",
  expiry: "09/29",
  cvv: "482",
  masked: false,
  flipped: false,
};

const FINISH_STYLES: Record<
  CreditCardFinish,
  { bg: string; text: string; muted: string; chip: string; border: string }
> = {
  obsidian: {
    bg: "linear-gradient(135deg, #1b1c20 0%, #0d0e11 52%, #18191e 100%)",
    text: "text-zinc-50",
    muted: "text-zinc-400",
    chip: "from-amber-200 via-yellow-300 to-amber-400",
    border: "border-white/[0.14]",
  },
  titanium: {
    bg: "linear-gradient(135deg, #f4f4f6 0%, #dcdde2 48%, #c9cbd2 100%)",
    text: "text-zinc-900",
    muted: "text-zinc-600",
    chip: "from-zinc-200 via-zinc-300 to-zinc-400",
    border: "border-black/[0.12]",
  },
  midnight: {
    bg: "linear-gradient(135deg, #1e293b 0%, #0f172a 52%, #1e1b4b 100%)",
    text: "text-slate-50",
    muted: "text-slate-300/75",
    chip: "from-amber-200 via-yellow-300 to-amber-400",
    border: "border-sky-300/20",
  },
  emerald: {
    bg: "linear-gradient(135deg, #064e3b 0%, #022c22 55%, #065f46 100%)",
    text: "text-emerald-50",
    muted: "text-emerald-200/75",
    chip: "from-amber-200 via-yellow-300 to-amber-400",
    border: "border-emerald-300/20",
  },
  rosegold: {
    bg: "linear-gradient(135deg, #e7c6b8 0%, #c99684 52%, #b57e6c 100%)",
    text: "text-zinc-950",
    muted: "text-zinc-900/70",
    chip: "from-amber-100 via-orange-200 to-amber-300",
    border: "border-white/30",
  },
};

const BANK_TIERS: Record<CreditCardBank, string> = {
  mercury: "IO World Elite",
  chase: "Sapphire Reserve",
  stripe: "Corporate Metal",
  revolut: "Ultra Metal",
  amex: "Platinum",
};

function BankLogo({ bank }: { bank: CreditCardBank }) {
  switch (bank) {
    case "mercury":
      return (
        <span className="inline-flex items-center gap-2">
          <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" aria-hidden="true">
            <circle cx="12" cy="12" r="8.5" stroke="currentColor" strokeWidth="1.6" />
            <ellipse cx="12" cy="12" rx="4" ry="8.5" stroke="currentColor" strokeWidth="1.4" />
            <path d="M4.2 12h15.6" stroke="currentColor" strokeWidth="1.4" />
          </svg>
          <span className="text-[14px] font-semibold tracking-[-0.02em]">Mercury</span>
        </span>
      );
    case "chase":
      return (
        <span className="inline-flex items-center gap-2">
          <span className="text-[14px] font-bold tracking-[0.06em]">CHASE</span>
          <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5" aria-hidden="true">
            <path d="M9.2 2.5h5.6l1.7 1.7v4.3H9.2V2.5Z" />
            <path d="M21.5 9.2v5.6l-1.7 1.7h-4.3V9.2h6Z" />
            <path d="M14.8 21.5H9.2l-1.7-1.7v-4.3h7.3v6Z" />
            <path d="M2.5 14.8V9.2l1.7-1.7h4.3v7.3h-6Z" />
          </svg>
        </span>
      );
    case "stripe":
      return (
        <span className="text-[18px] leading-none font-extrabold tracking-[-0.04em]">
          stripe
        </span>
      );
    case "revolut":
      return (
        <span className="text-[16px] leading-none font-bold tracking-[-0.03em]">
          Revolut
        </span>
      );
    case "amex":
      return (
        <span className="inline-flex flex-col leading-[0.95] font-extrabold tracking-[0.06em]">
          <span className="text-[10px]">AMERICAN</span>
          <span className="text-[10px]">EXPRESS</span>
        </span>
      );
  }
}

function NetworkLogo({ network }: { network: CreditCardNetwork }) {
  switch (network) {
    case "mastercard":
      return (
        <svg viewBox="0 0 42 26" className="h-6 w-auto" aria-label="Mastercard">
          <circle cx="15" cy="13" r="10" fill="#EB001B" />
          <circle cx="27" cy="13" r="10" fill="#F79E1B" />
          <path
            d="M21 5.13a10 10 0 0 0 0 15.74 10 10 0 0 0 0-15.74Z"
            fill="#FF5F00"
          />
        </svg>
      );
    case "visa":
      return (
        <span className="font-sans text-[18px] leading-none font-black italic tracking-[-0.04em]">
          VISA
        </span>
      );
    case "amex":
      return (
        <span className="rounded-[4px] border border-current/35 px-1.5 py-0.5 text-[10px] leading-none font-extrabold tracking-[0.08em]">
          AMEX
        </span>
      );
  }
}

export function CreditCard({
  config,
  compact = false,
  onToggleFlip,
}: {
  config?: Partial<CreditCardConfig>;
  compact?: boolean;
  onToggleFlip?: (flipped: boolean) => void;
}) {
  const merged: CreditCardConfig = { ...DEFAULT_CREDIT_CARD_CONFIG, ...config };
  const [innerFlipped, setInnerFlipped] = useState(merged.flipped);
  const [copiedNum, setCopiedNum] = useState(false);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50 });

  const isControlledFlip = config?.flipped !== undefined && onToggleFlip !== undefined;
  const flipped = isControlledFlip ? merged.flipped : innerFlipped;

  const style = FINISH_STYLES[merged.finish];
  const numberDisplay = merged.masked
    ? "••••  ••••  ••••  8804"
    : merged.network === "amex"
      ? "3782  822463  10005"
      : "4532  8910  4421  8804";

  const handleFlip = () => {
    const next = !flipped;
    if (next) tactile.pop();
    else tactile.off();
    setInnerFlipped(next);
    onToggleFlip?.(next);
  };

  return (
    <div className="flex w-full max-w-[360px] flex-col items-center gap-3 select-none">
      <div
        role="button"
        tabIndex={0}
        aria-pressed={flipped}
        aria-label={flipped ? "Flip card to front" : "Flip card to back"}
        onClick={handleFlip}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            handleFlip();
          }
        }}
        onPointerMove={(e) => {
          if (compact) return;
          const r = e.currentTarget.getBoundingClientRect();
          const px = (e.clientX - r.left) / r.width;
          const py = (e.clientY - r.top) / r.height;
          setTilt({
            rx: (0.5 - py) * 12,
            ry: (px - 0.5) * 14,
            gx: px * 100,
            gy: py * 100,
          });
        }}
        onPointerLeave={() => setTilt({ rx: 0, ry: 0, gx: 50, gy: 50 })}
        className="w-full cursor-pointer [perspective:1100px] outline-none"
      >
        <div
          className="relative aspect-[1.586/1] w-full [transform-style:preserve-3d] transition-transform duration-600 ease-[cubic-bezier(0.22,1,0.36,1)]"
          style={{
            transform: `rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${(flipped ? 180 : 0) + tilt.ry}deg)`,
          }}
        >
          {/* FRONT FACE */}
          <div
            className={`absolute inset-0 flex flex-col justify-between overflow-hidden rounded-[18px] border p-5 shadow-[0_22px_44px_-18px_rgba(0,0,0,0.45)] [backface-visibility:hidden] ${style.border} ${style.text}`}
            style={{ background: style.bg }}
          >
            {/* Dynamic specular sheen + subtle iridescent holographic foil + brushed metal lines */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-50 transition-opacity duration-300"
              style={{
                background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(255,255,255,0.34), transparent 56%)`,
              }}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-20 mix-blend-overlay"
              style={{
                background: `conic-gradient(from ${(tilt.gx * 2.2).toFixed(0)}deg at ${tilt.gx}% ${tilt.gy}%, #38bdf8, #a78bfa, #f472b6, #fbbf24, #34d399, #38bdf8)`,
              }}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-[0.07]"
              style={{
                backgroundImage:
                  "repeating-linear-gradient(108deg, rgba(255,255,255,0.6) 0px, transparent 1px, transparent 3px)",
              }}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-[18px] shadow-[inset_0_1px_0_rgba(255,255,255,0.32),inset_0_-1px_0_rgba(0,0,0,0.35)]"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-20"
              style={{ backgroundImage: "var(--bevel-noise)" }}
            />

            {/* Top row: Bank logo + tier + NFC icon */}
            <div className="relative z-10 flex items-start justify-between">
              <div className="flex flex-col gap-0.5">
                <BankLogo bank={merged.bank} />
                <span className={`text-[9.5px] font-medium tracking-[0.04em] ${style.muted}`}>
                  {BANK_TIERS[merged.bank]}
                </span>
              </div>
              <svg viewBox="0 0 24 24" fill="none" className={`h-5 w-5 ${style.muted}`} aria-hidden="true">
                <path d="M8.5 9.2a4.2 4.2 0 0 1 0 5.6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                <path d="M11.8 6.8a7.6 7.6 0 0 1 0 10.4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                <path d="M15.1 4.5a11 11 0 0 1 0 15" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
            </div>

            {/* Middle: Metallic EMV Chip */}
            <div className="relative z-10 flex items-center gap-3">
              <div
                aria-hidden="true"
                className={`relative h-8 w-11 overflow-hidden rounded-[6px] border border-black/20 bg-gradient-to-br shadow-inner ${style.chip}`}
              >
                <span className="absolute inset-x-0 top-1/2 h-px bg-black/25" />
                <span className="absolute inset-y-0 left-1/3 w-px bg-black/25" />
                <span className="absolute inset-y-0 right-1/3 w-px bg-black/25" />
                <span className="absolute top-1.5 bottom-1.5 left-1/3 right-1/3 rounded-[2px] border border-black/25" />
              </div>
            </div>

            {/* Bottom: Card number (click to copy) + Holder + Expiry + Network */}
            <div className="relative z-10 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <p className="font-mono text-[15px] font-medium tracking-[0.12em] tabular-nums drop-shadow-[0_1px_1px_rgba(0,0,0,0.35)] sm:text-[16px]">
                  {numberDisplay}
                </p>
                {!compact && (
                  <button
                    type="button"
                    aria-label="Copy card number"
                    onClick={(e) => {
                      e.stopPropagation();
                      navigator.clipboard
                        ?.writeText(numberDisplay.replace(/\s+/g, " "))
                        .catch(() => {});
                      tactile.chime();
                      setCopiedNum(true);
                      window.setTimeout(() => setCopiedNum(false), 1400);
                    }}
                    className="cursor-pointer rounded-full bg-white/12 px-2 py-0.5 text-[10px] font-medium backdrop-blur-sm transition-all duration-160 hover:bg-white/22 active:scale-95"
                  >
                    {copiedNum ? "Copied" : "Copy"}
                  </button>
                )}
              </div>

              <div className="flex items-end justify-between gap-2">
                <div className="min-w-0">
                  <p className={`text-[9px] tracking-[0.08em] ${style.muted}`}>Cardholder</p>
                  <p className="truncate text-[11.5px] font-medium tracking-[0.06em]">
                    {(merged.holder || "SUBHAM KARMAKAR").toUpperCase()}
                  </p>
                </div>
                <div className="shrink-0">
                  <p className={`text-[9px] tracking-[0.08em] ${style.muted}`}>Expires</p>
                  <p className="font-mono text-[11.5px] font-medium tabular-nums">
                    {merged.expiry}
                  </p>
                </div>
                <div className="shrink-0">
                  <NetworkLogo network={merged.network} />
                </div>
              </div>
            </div>
          </div>

          {/* BACK FACE */}
          <div
            className={`absolute inset-0 flex flex-col justify-between overflow-hidden rounded-[18px] border py-5 shadow-[0_22px_44px_-18px_rgba(0,0,0,0.45)] [backface-visibility:hidden] [transform:rotateY(180deg)] ${style.border} ${style.text}`}
            style={{ background: style.bg }}
          >
            {/* Magnetic stripe */}
            <div className="h-10 w-full bg-zinc-950/95 shadow-inner" />

            {/* Signature strip + CVV */}
            <div className="px-5">
              <div className="flex items-center overflow-hidden rounded-[6px] bg-white/90 text-zinc-900 shadow-inner">
                <div className="h-8 flex-1 bg-[repeating-linear-gradient(-45deg,rgba(0,0,0,0.05)_0_4px,transparent_4px_8px)] px-3 py-2 font-serif text-xs italic text-zinc-500">
                  {merged.holder || "Subham Karmakar"}
                </div>
                <div className="flex h-8 items-center border-l border-zinc-300 bg-zinc-100 px-3 font-mono text-xs font-semibold tracking-[0.12em] text-zinc-950 tabular-nums">
                  {merged.cvv}
                </div>
              </div>
              <p className={`mt-2 text-[9.5px] leading-relaxed ${style.muted}`}>
                Authorized signature · Not valid unless signed. Security code on right.
              </p>
            </div>

            {/* Footer with metallic holographic seal */}
            <div className="flex items-center justify-between px-5">
              <div className="flex items-center gap-2.5">
                <span
                  aria-hidden="true"
                  className="h-6 w-8 rounded-[5px] border border-white/30 shadow-inner"
                  style={{
                    background:
                      "linear-gradient(135deg, #cbd5e1 0%, #93c5fd 30%, #f0abfc 60%, #fde68a 100%)",
                  }}
                />
                <BankLogo bank={merged.bank} />
              </div>
              <NetworkLogo network={merged.network} />
            </div>
          </div>
        </div>
      </div>

      {!compact && (
        <span className="text-[11px] text-zinc-500 dark:text-zinc-400">
          Click card to flip · Customize bank, network &amp; finish in inspector
        </span>
      )}
    </div>
  );
}
