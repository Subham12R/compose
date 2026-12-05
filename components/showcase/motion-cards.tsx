"use client";

import { useEffect, useRef, useState } from "react";
import { Avatar, BACKDROPS, Backdrop, CheckGlyph, EASE_OUT, PORTRAITS, RollingNumber, SPRING } from "./motion-kit";

/* -------------------------------------------------------------------------- */
/* Profile card                                                                */
/* -------------------------------------------------------------------------- */

export type ProfileTone = "light" | "dark";

const PROFILES: Record<ProfileTone, { name: string; role: string; src: readonly string[]; stats: [string, string][] }> = {
  light: { name: "Sophie Wilder", role: "Senior product designer", src: PORTRAITS.iris, stats: [["4.9", "rating"], ["$53K", "earned"], ["$50/hr", "rate"]] },
  dark: { name: "Lia Hartwell", role: "Graphic designer", src: PORTRAITS.lia, stats: [["4.8", "rating"], ["$12K", "earned"], ["$35/hr", "rate"]] },
};

export function ProfileCard({ tone = "light" }: { tone?: ProfileTone }) {
  const p = PROFILES[tone];
  const [mounted, setMounted] = useState(false);
  const [sent, setSent] = useState(false);

  useEffect(() => {
    const id = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(id);
  }, []);

  const shown = (v: string) => (mounted ? v : v.replace(/[0-9]/g, "0"));

  return (
    <article
      data-theme-scope={tone}
      className="profile-card group w-full max-w-[280px] rounded-[26px] border border-black/[0.06] bg-white p-2 text-zinc-900 shadow-[0_24px_48px_-28px_rgba(0,0,0,0.35)] transition-transform duration-500 hover:-translate-y-1 dark:border-white/[0.08] dark:bg-[#111111] dark:text-zinc-50"
      style={{ transitionTimingFunction: SPRING }}
    >
      {/* Banner has its own tones (not bevel-well): in dark the well colour matched the
          card, so the banner vanished and the avatar cut-out looked like a floating disc. */}
      <div className="relative h-[104px] overflow-hidden rounded-[20px] bg-zinc-100 shadow-[inset_0_1px_2px_rgba(0,0,0,0.06),inset_0_0_0_1px_rgba(0,0,0,0.04)] dark:bg-[#1d1d1d] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.05),inset_0_0_0_1px_rgba(255,255,255,0.06)]">
        <span
          aria-hidden="true"
          className="profile-grid absolute inset-0 opacity-70 [background-image:radial-gradient(rgba(113,113,122,0.35)_1px,transparent_1px)] [background-size:10px_10px] [mask-image:radial-gradient(120%_100%_at_70%_0%,black,transparent_75%)]"
        />
        <span aria-hidden="true" className="absolute -top-12 right-4 h-28 w-28 rounded-full bg-white/70 blur-2xl dark:bg-white/[0.06]" />
      </div>
      <div className="px-3 pb-3">
        {/* Avatar (76px + 4px ring each side = 84px) sits exactly half over the banner edge.
            The ring is the card colour with no shadow, so it only reads as a cut-out in the
            banner and leaves no halo on the card below. */}
        <div className="relative z-10 -mt-[42px] flex items-end justify-between">
          <span className="profile-avatar relative z-10 rounded-full bg-white p-1 dark:bg-[#111111]">
            <Avatar src={p.src} name={p.name} className="h-[76px] w-[76px] text-lg" />
          </span>
          <span className="mb-2 inline-flex items-center gap-1.5 text-[12px] text-zinc-500 dark:text-zinc-400">
            <span className="relative flex h-2 w-2">
              <span className="absolute inset-0 animate-ping rounded-full bg-emerald-400/70" />
              <span className="relative h-2 w-2 rounded-full bg-emerald-500" />
            </span>
            Online
          </span>
        </div>
        <h3 className="profile-rise mt-2.5 flex items-center gap-1.5 text-[19px] font-semibold tracking-tight" style={{ animationDelay: "80ms" }}>
          {p.name}
          <svg viewBox="0 0 16 16" className="verified-spin h-4 w-4 text-violet-500" aria-label="Verified">
            <path fill="currentColor" d="M8 .8l1.7 1.3 2.1-.2.7 2 1.9 1-.5 2.1.9 1.9-1.6 1.4-.2 2.1-2.1.4L9.6 15 8 13.8 6.4 15l-1.3-1.7-2.1-.4-.2-2.1L1.2 9.4l.9-1.9-.5-2.1 1.9-1 .7-2 2.1.2z" />
            <path d="M5.3 8.2l1.8 1.8 3.6-3.8" fill="none" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </h3>
        <p className="profile-rise text-[13px] text-zinc-500 dark:text-zinc-400" style={{ animationDelay: "140ms" }}>
          {p.role}
        </p>
        <dl className="profile-rise mt-4 grid grid-cols-3 rounded-[14px] bg-zinc-50 py-2.5 text-center dark:bg-white/[0.05]" style={{ animationDelay: "200ms" }}>
          {p.stats.map(([v, l], i) => (
            <div key={l} className={i > 0 ? "border-l border-black/[0.07] dark:border-white/[0.08]" : ""}>
              <dd className="text-[15px] font-semibold">
                <RollingNumber value={shown(v)} />
              </dd>
              <dt className="text-[11.5px] text-zinc-500 dark:text-zinc-400">{l}</dt>
            </div>
          ))}
        </dl>
        <button
          type="button"
          onClick={() => setSent((s) => !s)}
          className="profile-rise relative mt-3 flex h-11 w-full cursor-pointer items-center justify-center overflow-hidden rounded-[14px] bg-zinc-950 text-[14px] font-medium text-white active:scale-[0.97] dark:bg-white dark:text-zinc-950"
          style={{ animationDelay: "260ms", transition: `transform 200ms ${SPRING}` }}
        >
          <span
            className="absolute inset-0 flex items-center justify-center"
            style={{ transform: `translateY(${sent ? -100 : 0}%)`, transition: `transform 480ms ${SPRING}` }}
          >
            Get in touch
          </span>
          <span
            className="absolute inset-0 flex items-center justify-center gap-1.5"
            style={{ transform: `translateY(${sent ? 0 : 100}%)`, transition: `transform 480ms ${SPRING}` }}
          >
            {sent && <CheckGlyph />}
            Request sent
          </span>
        </button>
      </div>
    </article>
  );
}

export function ProfileCardsDemo() {
  return (
    <div className="flex w-full flex-wrap items-start justify-center gap-4 sm:flex-nowrap">
      <ProfileCard tone="light" />
      <ProfileCard tone="dark" />
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Balance card                                                                */
/* -------------------------------------------------------------------------- */

export function BalanceCard() {
  const [balance, setBalance] = useState(64434);
  const [delta, setDelta] = useState<{ id: number; v: number } | null>(null);
  const [eur, setEur] = useState(false);

  const shown = eur ? Math.round(balance * 0.92) : balance;
  const change = (v: number) => {
    setBalance((b) => Math.max(0, b + v));
    setDelta((d) => ({ id: (d?.id ?? 0) + 1, v }));
  };

  const actions = [
    { label: "Top up", icon: "M8 3v10M3 8h10", on: () => change(500) },
    { label: "Transfer", icon: "M2.5 7.5l11-5-4.5 11-1.8-4.4z", on: () => change(-1250) },
    { label: "Exchange", icon: "M3 5.5h9.5L10 3M13 10.5H3.5L6 13", on: () => setEur((e) => !e) },
  ];

  return (
    <div data-theme-scope="dark" className="w-full max-w-[340px]">
      <div className="balance-card relative overflow-hidden rounded-[26px] border border-white/[0.08] bg-gradient-to-b from-[#26262a] to-[#141416] p-5 text-white shadow-[0_30px_60px_-30px_rgba(0,0,0,0.8),inset_0_1px_0_rgba(255,255,255,0.08)]">
        <Backdrop src={BACKDROPS.mountain} className="balance-drift opacity-60" />
        <span aria-hidden="true" className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/10 via-black/40 to-black/70" />
        <span className="balance-sheen pointer-events-none absolute inset-y-0 left-0" aria-hidden="true" />
        <div className="relative flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Avatar src={PORTRAITS.noah} name="Noah Kim" className="h-9 w-9" />
            <span className="text-[17px] font-semibold">Noah&apos;s account</span>
          </div>
          <button type="button" aria-label="More" className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-white/[0.07] text-white/80 transition-transform hover:rotate-90 active:scale-90" style={{ transitionTimingFunction: SPRING, transitionDuration: "400ms" }}>
            ···
          </button>
        </div>
        <p className="relative mt-5 text-[13px] text-white/50">Available balance</p>
        <div className="relative flex items-baseline gap-2">
          <p className="text-[38px] leading-tight font-semibold tracking-tight">
            <span className="mr-0.5 inline-block" key={eur ? "e" : "d"} style={{ animation: `mp-pop 420ms ${SPRING}` }}>
              {eur ? "€" : "$"}
            </span>
            <RollingNumber value={shown.toLocaleString("en-US")} />
          </p>
          {delta && (
            <span
              key={delta.id}
              className={`balance-delta rounded-full px-2 py-0.5 font-mono text-[11px] ${delta.v > 0 ? "bg-emerald-400/15 text-emerald-300" : "bg-rose-400/15 text-rose-300"}`}
            >
              {delta.v > 0 ? "+" : "−"}${Math.abs(delta.v).toLocaleString("en-US")}
            </span>
          )}
        </div>
        <div className="relative mt-5 grid grid-cols-3 gap-2">
          {actions.map((a, i) => (
            <button
              key={a.label}
              type="button"
              onClick={a.on}
              className="balance-action flex h-11 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-white/[0.07] text-[13px] font-medium text-white/90 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] hover:bg-white/[0.12] active:scale-95"
              style={{ animationDelay: `${120 + i * 70}ms`, transition: `transform 220ms ${SPRING}, background-color 200ms` }}
            >
              <svg viewBox="0 0 16 16" fill="none" className="h-3.5 w-3.5" aria-hidden="true">
                <path d={a.icon} stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              {a.label}
            </button>
          ))}
        </div>
      </div>
      <p className="mt-3 text-center font-mono text-[10.5px] tracking-[0.18em] text-zinc-500 uppercase">Dec 05, 2026 · refreshed every 6 hrs</p>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Swap widget                                                                 */
/* -------------------------------------------------------------------------- */

const TOKENS = {
  ETH: { name: "Ethereum", price: 3840.92, balance: 52.32 },
  USDC: { name: "USD Coin", price: 1, balance: 12480.5 },
  USDT: { name: "Tether", price: 0.9998, balance: 3200 },
  DAI: { name: "Dai", price: 1.0002, balance: 940.12 },
  WBTC: { name: "Wrapped Bitcoin", price: 97250.4, balance: 0.4821 },
} as const;
type Token = keyof typeof TOKENS;

/** Ether: the four-facet diamond on its brand blue. */
function EthLogo({ className = "h-6 w-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <circle cx="16" cy="16" r="16" fill="#627EEA" />
      <path fill="#fff" fillOpacity=".6" d="M16.5 4v8.87l7.5 3.35z" />
      <path fill="#fff" d="M16.5 4L9 16.22l7.5-3.35z" />
      <path fill="#fff" fillOpacity=".6" d="M16.5 21.97V28L24 17.62z" />
      <path fill="#fff" d="M16.5 28v-6.03L9 17.62z" />
      <path fill="#fff" fillOpacity=".2" d="M16.5 20.57l7.5-4.35-7.5-3.35z" />
      <path fill="#fff" fillOpacity=".6" d="M9 16.22l7.5 4.35v-7.7z" />
    </svg>
  );
}

/** USD Coin: dollar mark inside parenthesis arcs on its brand blue. */
function UsdcLogo({ className = "h-6 w-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <circle cx="16" cy="16" r="16" fill="#2775CA" />
      <path
        fill="#fff"
        d="M20.02 18.12c0-2.13-1.28-2.86-3.84-3.17-1.83-.24-2.2-.73-2.2-1.58s.61-1.4 1.83-1.4c1.1 0 1.71.37 2.01 1.29.06.18.24.3.43.3h.97a.42.42 0 00.42-.43v-.06a3.03 3.03 0 00-2.74-2.49V9.12c0-.25-.18-.43-.49-.49h-.91c-.25 0-.43.18-.49.49v1.4c-1.83.24-2.99 1.46-2.99 2.98 0 2.01 1.22 2.8 3.78 3.11 1.71.3 2.26.67 2.26 1.64s-.85 1.64-2.01 1.64c-1.58 0-2.13-.67-2.32-1.58-.06-.24-.24-.37-.43-.37h-1.04a.42.42 0 00-.42.43v.06c.24 1.52 1.22 2.62 3.23 2.92v1.46c0 .25.18.43.49.49h.91c.25 0 .43-.18.49-.49v-1.46c1.83-.3 3.05-1.58 3.05-3.23z"
      />
      <path
        fill="#fff"
        d="M12.89 24.51a7.6 7.6 0 01-4.57-9.77 7.53 7.53 0 014.57-4.57c.24-.12.37-.3.37-.61v-.85c0-.25-.12-.43-.37-.49-.06 0-.18 0-.24.06a9.1 9.1 0 000 17.35c.24.12.49 0 .55-.24.06-.06.06-.12.06-.24v-.85c0-.18-.18-.43-.37-.55zm6.46-18.99c-.24-.12-.49 0-.55.24-.06.06-.06.12-.06.24v.85c0 .25.18.49.37.61a7.6 7.6 0 014.57 9.77 7.53 7.53 0 01-4.57 4.57c-.24.12-.37.3-.37.61v.85c0 .25.12.43.37.49.06 0 .18 0 .24-.06a9.1 9.1 0 000-17.35z"
      />
    </svg>
  );
}

/** Tether: the T mark with its ring on Tether green. */
function UsdtLogo({ className = "h-6 w-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <circle cx="16" cy="16" r="16" fill="#26A17B" />
      <path fill="#fff" d="M9 8.5h14v3.6h-5.2v2.2c3.6.2 6.3 1 6.3 2s-2.7 1.8-6.3 2v6.2h-3.6v-6.2c-3.6-.2-6.3-1-6.3-2s2.7-1.8 6.3-2v-2.2H9z" />
      <ellipse cx="16" cy="16.3" rx="5.4" ry="1.15" fill="#26A17B" />
    </svg>
  );
}

/** Dai: the struck-through D on Dai gold. */
function DaiLogo({ className = "h-6 w-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <circle cx="16" cy="16" r="16" fill="#F5AC37" />
      <path fill="#fff" d="M10.5 8.5h5.8c4.1 0 6.6 2.6 7.3 5.6H25v1.4h-1.2v1h1.2v1.4h-1.4c-.8 3-3.2 5.6-7.3 5.6h-5.8v-5.6H9v-1.4h1.5v-1H9v-1.4h1.5zm2.2 2v3.6h8.6c-.6-2.1-2.3-3.6-5-3.6zm0 5v1h9c.1-.3.1-.7 0-1zm0 2.4v3.6h3.6c2.7 0 4.4-1.5 5-3.6z" />
    </svg>
  );
}

/** Wrapped Bitcoin: the bitcoin mark on bitcoin orange. */
function WbtcLogo({ className = "h-6 w-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <circle cx="16" cy="16" r="16" fill="#F7931A" />
      <path
        fill="#fff"
        d="M22.6 14c.3-2-1.2-3.1-3.3-3.8l.7-2.7-1.6-.4-.7 2.6-1.3-.3.7-2.6-1.6-.4-.7 2.7-1-.2-2.2-.6-.4 1.7s1.2.3 1.2.3c.7.2.8.6.8 1l-.8 3.1.2.1-.2-.1-1.1 4.4c-.1.2-.3.5-.8.4 0 0-1.2-.3-1.2-.3l-.8 1.9 2.1.5 1.1.3-.7 2.8 1.6.4.7-2.7 1.3.3-.7 2.7 1.6.4.7-2.8c2.8.5 4.9.3 5.8-2.2.7-2-.03-3.2-1.5-3.9 1.1-.3 1.9-1 2.1-2.4zm-3.7 5.2c-.5 2-3.9.9-5 .6l.9-3.5c1.1.3 4.6.8 4.1 2.9zm.5-5.3c-.5 1.8-3.3.9-4.2.7l.8-3.2c.9.2 3.9.6 3.4 2.5z"
      />
    </svg>
  );
}

const TOKEN_LOGO: Record<Token, (p: { className?: string }) => React.ReactElement> = {
  ETH: EthLogo,
  USDC: UsdcLogo,
  USDT: UsdtLogo,
  DAI: DaiLogo,
  WBTC: WbtcLogo,
};
const TOKEN_LIST = Object.keys(TOKENS) as Token[];

/** Token button with a springy picker menu. */
function TokenSelect({
  token,
  open,
  onOpen,
  onPick,
  label,
}: {
  token: Token;
  open: boolean;
  onOpen: (open: boolean) => void;
  onPick: (t: Token) => void;
  label: string;
}) {
  const Logo = TOKEN_LOGO[token];
  return (
    <div className="relative shrink-0">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`${label}: ${token}. Change token`}
        onClick={() => onOpen(!open)}
        className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-white py-1.5 pr-3 pl-1.5 text-[14px] font-semibold shadow-[0_1px_2px_rgba(0,0,0,0.08),inset_0_0_0_1px_rgba(0,0,0,0.06)] hover:bg-zinc-50 active:scale-95 dark:bg-black/60 dark:shadow-[inset_0_0_0_1px_rgba(255,255,255,0.06)] dark:hover:bg-black/80"
        style={{ transition: `transform 220ms ${SPRING}, background-color 200ms` }}
      >
        <span key={token} className="token-pop inline-flex items-center gap-2">
          <Logo className="h-6 w-6" />
          {token}
        </span>
        <svg
          viewBox="0 0 12 12"
          className="h-3 w-3 opacity-60"
          style={{ transform: `rotate(${open ? 180 : 0}deg)`, transition: `transform 320ms ${SPRING}` }}
          aria-hidden="true"
        >
          <path d="M3 4.5l3 3 3-3" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      </button>
      {open && (
        <div
          role="listbox"
          aria-label={`${label} token`}
          className="motion-pop-in absolute top-[calc(100%+6px)] right-0 z-30 w-[208px] origin-top-right rounded-[16px] border border-black/[0.06] bg-white p-1.5 shadow-[0_18px_40px_-16px_rgba(0,0,0,0.35)] dark:border-white/[0.08] dark:bg-zinc-900"
        >
          {TOKEN_LIST.map((t, i) => {
            const L = TOKEN_LOGO[t];
            const on = t === token;
            return (
              <button
                key={t}
                type="button"
                role="option"
                aria-selected={on}
                onClick={() => onPick(t)}
                className={`swap-word flex w-full cursor-pointer items-center gap-2.5 rounded-[11px] px-2 py-1.5 text-left transition-colors ${
                  on ? "bg-black/[0.05] dark:bg-white/[0.07]" : "hover:bg-black/[0.04] dark:hover:bg-white/[0.05]"
                }`}
                style={{ animationDelay: `${i * 35}ms` }}
              >
                <L className="h-7 w-7 shrink-0" />
                <span className="min-w-0 flex-1">
                  <span className="block text-[13px] font-semibold text-zinc-950 dark:text-zinc-50">{t}</span>
                  <span className="block truncate text-[11px] text-zinc-500">{TOKENS[t].name}</span>
                </span>
                <span className="text-[11px] text-zinc-500 tabular-nums">{TOKENS[t].balance.toLocaleString("en-US")}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

const SWAP_TABS = ["Swap", "Send", "Buy"] as const;

export function SwapWidget() {
  const [tab, setTab] = useState(0);
  const [sell, setSell] = useState("10");
  const [pair, setPair] = useState<[Token, Token]>(["ETH", "USDC"]);
  const [flips, setFlips] = useState(0);
  const [status, setStatus] = useState<"idle" | "busy" | "done">("idle");
  const [menu, setMenu] = useState<0 | 1 | null>(null);

  const pick = (side: 0 | 1, t: Token) => {
    setMenu(null);
    setPair(([a, b]) => {
      const next: [Token, Token] = side === 0 ? [t, b] : [a, t];
      // Picking the token already on the other side swaps the pair.
      if (next[0] === next[1]) return side === 0 ? [t, a] : [b, t];
      return next;
    });
  };

  const amount = Number(sell) || 0;
  const usd = amount * TOKENS[pair[0]].price;
  const buy = usd / TOKENS[pair[1]].price;
  const fmt = (n: number, d = 2) => n.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });

  useEffect(() => {
    if (status === "idle") return;
    const id = window.setTimeout(() => setStatus(status === "busy" ? "done" : "idle"), status === "busy" ? 1400 : 1800);
    return () => window.clearTimeout(id);
  }, [status]);

  const flip = () => {
    setMenu(null);
    setFlips((f) => f + 1);
    setSell(buy ? String(Number(buy.toFixed(4))) : "0");
    setPair(([a, b]) => [b, a]);
  };

  const panel = "rounded-[20px] bg-zinc-100 p-4 dark:bg-zinc-900";

  return (
    <div className="relative w-full max-w-[380px]">
      {menu !== null && (
        <button type="button" aria-label="Close token menu" tabIndex={-1} className="fixed inset-0 z-20 cursor-default" onClick={() => setMenu(null)} />
      )}
      <div className="mb-4 flex justify-center">
        <div className="relative flex rounded-full p-1">
          <span
            aria-hidden="true"
            className="bevel-tab-thumb absolute top-1 h-8 w-[68px] rounded-full"
            style={{ transform: `translateX(${tab * 68}px)`, transition: `transform 460ms ${SPRING}` }}
          />
          {SWAP_TABS.map((t, i) => (
            <button
              key={t}
              type="button"
              onClick={() => setTab(i)}
              className={`relative h-8 w-[68px] cursor-pointer text-[13px] font-semibold transition-colors ${i === tab ? "text-zinc-950 dark:text-zinc-50" : "text-zinc-400"}`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      <div className="relative">
        <div className={`${panel} swap-panel relative ${menu === 0 ? "z-30" : ""}`} key={`s${flips}`}>
          <p className="text-[13px] text-zinc-500">{SWAP_TABS[tab] === "Buy" ? "Pay" : "Sell"}</p>
          <div className="mt-1 flex items-center justify-between gap-3">
            <input
              value={sell}
              onChange={(e) => setSell(e.target.value.replace(/[^0-9.]/g, ""))}
              inputMode="decimal"
              aria-label="Amount to sell"
              className="w-full min-w-0 bg-transparent text-[34px] font-medium text-zinc-950 outline-none dark:text-zinc-50"
            />
            <TokenSelect token={pair[0]} label="Sell" open={menu === 0} onOpen={(o) => setMenu(o ? 0 : null)} onPick={(t) => pick(0, t)} />
          </div>
          <div className="mt-1 flex justify-between text-[12px] text-zinc-500">
            <span>${fmt(usd)}</span>
            <span className="tabular-nums">
              {TOKENS[pair[0]].balance.toLocaleString("en-US")} {pair[0]}{" "}
              <button type="button" onClick={() => setSell(String(TOKENS[pair[0]].balance))} className="ml-1 cursor-pointer rounded-md bg-black/[0.06] px-1.5 py-0.5 text-[10.5px] active:scale-90 dark:bg-white/[0.08]">
                Max
              </button>
            </span>
          </div>
        </div>

        <button
          type="button"
          aria-label="Flip tokens"
          onClick={flip}
          className="absolute top-1/2 left-1/2 z-10 flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border-4 border-white bg-zinc-100 text-zinc-600 hover:text-zinc-950 dark:border-[#0a0a0a] dark:bg-zinc-900 dark:text-zinc-300 dark:hover:text-white"
          style={{ rotate: `${flips * 360}deg`, transition: `rotate 520ms ${SPRING}` }}
        >
          <svg viewBox="0 0 16 16" className="h-4 w-4" aria-hidden="true">
            <path d="M4 6l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>

        <div className={`${panel} swap-panel-b relative mt-1.5 ${menu === 1 ? "z-30" : ""}`} key={`b${flips}`}>
          <p className="text-[13px] text-zinc-500">{SWAP_TABS[tab] === "Send" ? "Recipient gets" : "Buy"}</p>
          <div className="mt-1 flex items-center justify-between gap-3">
            <p
              className="min-w-0 truncate font-medium text-zinc-950 dark:text-zinc-50"
              style={{ fontSize: fmt(buy, buy >= 100 ? 2 : buy >= 1 ? 3 : 5).length > 9 ? 26 : 34, transition: "font-size 300ms ease" }}
            >
              <RollingNumber value={fmt(buy, buy >= 100 ? 2 : buy >= 1 ? 3 : 5)} stagger={18} />
            </p>
            <TokenSelect token={pair[1]} label="Buy" open={menu === 1} onOpen={(o) => setMenu(o ? 1 : null)} onPick={(t) => pick(1, t)} />
          </div>
          <p className="mt-1 text-[12px] text-zinc-500">${fmt(usd * 0.996)}</p>
        </div>
      </div>

      <button
        type="button"
        disabled={status !== "idle" || amount === 0}
        onClick={() => setStatus("busy")}
        className={`relative mt-3 flex h-[52px] w-full cursor-pointer items-center justify-center overflow-hidden rounded-full text-[15px] font-semibold active:scale-[0.98] disabled:cursor-default ${
          status === "done" ? "bg-emerald-500 text-white" : "bevel-btn-primary"
        }`}
        style={{ transition: `transform 200ms ${SPRING}, background-color 300ms` }}
      >
        <span key={status} className="swap-word inline-flex items-center gap-2">
          {status === "busy" && <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-r-transparent" />}
          {status === "done" && <CheckGlyph />}
          {status === "idle" ? SWAP_TABS[tab] : status === "busy" ? "Confirming…" : "Done"}
        </span>
      </button>
      <p className="mt-3 text-center text-[11.5px] text-zinc-500">
        <span key={pair.join()} className="swap-word inline-block tabular-nums">
          1 {pair[0]} = {fmt(TOKENS[pair[0]].price / TOKENS[pair[1]].price, TOKENS[pair[0]].price / TOKENS[pair[1]].price < 1 ? 6 : 2)} {pair[1]} · fee ${fmt(Math.max(0.5, usd * 0.0003))}
        </span>
      </p>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Delivery tracker                                                            */
/* -------------------------------------------------------------------------- */

const DELIVERY_STEPS = [
  { title: "Driver heading to pickup", icon: "M3 5.5L8 3l5 2.5v5L8 13l-5-2.5zM3 5.5L8 8l5-2.5M8 8v5" },
  { title: "Order picked up", icon: "M3 6h10l-1 7H4zM6 6V4.5a2 2 0 014 0V6" },
  { title: "Washing in progress", icon: "M3.5 2.5h9v11h-9zM3.5 5h9M8 10.5m-2 0a2 2 0 104 0 2 2 0 10-4 0" },
  { title: "Out for delivery", icon: "M1.5 4.5h8v6h-8zM9.5 7h3l2 2v1.5h-5M4 12.5a1 1 0 100-.01M12 12.5a1 1 0 100-.01" },
  { title: "Delivered", icon: "M2.5 7.5L8 3l5.5 4.5V13h-11zM6.5 13V9.5h3V13" },
];

export function DeliveryTracker({ stepMs = 2400 }: { stepMs?: number }) {
  const [step, setStep] = useState(0);
  const [pressed, setPressed] = useState<string | null>(null);
  const last = DELIVERY_STEPS.length - 1;

  useEffect(() => {
    const id = window.setTimeout(() => setStep((s) => (s >= last ? 0 : s + 1)), step >= last ? stepMs * 1.6 : stepMs);
    return () => window.clearTimeout(id);
  }, [step, stepMs, last]);

  const eta = Math.max(0, (last - step) * 3);
  const pct = (step / last) * 100;

  return (
    <div className="bevel-frame-outer w-full max-w-[440px] rounded-[26px] p-1">
      <div className="bevel-frame-inner relative overflow-hidden rounded-[22px] p-5 text-zinc-950 dark:text-zinc-50">
        <span className="delivery-aurora pointer-events-none absolute -top-24 left-1/4 h-48 w-64 rounded-full bg-white/60 blur-3xl dark:bg-white/[0.04]" aria-hidden="true" />
        <div className="relative flex items-baseline justify-between gap-3">
          <h3 key={step} className="swap-word text-[19px] font-semibold tracking-tight">
            {DELIVERY_STEPS[step].title}
          </h3>
          <span className="shrink-0 text-[12.5px] text-zinc-500 tabular-nums dark:text-zinc-400">
            {eta ? (
              <>
                ETA: <RollingNumber value={String(eta)} /> min
              </>
            ) : (
              "Arrived"
            )}
          </span>
        </div>

        <div className="relative mt-6 flex items-center justify-between">
          <div className="bevel-well absolute inset-x-4 top-1/2 h-2 -translate-y-1/2 rounded-full" />
          <div
            className="absolute top-1/2 left-4 h-1.5 -translate-y-1/2 rounded-full bg-gradient-to-r from-zinc-700 to-zinc-950 dark:from-zinc-400 dark:to-zinc-50"
            style={{ width: `calc((100% - 32px) * ${pct / 100})`, transition: `width 900ms ${EASE_OUT}` }}
          >
            <span className="absolute top-1/2 right-0 h-3 w-3 translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-zinc-950 bg-white shadow-[0_2px_6px_rgba(0,0,0,0.3)] dark:border-zinc-50 dark:bg-zinc-900" />
          </div>
          {DELIVERY_STEPS.map((s, i) => {
            const reached = i <= step;
            return (
              <span
                key={s.title}
                className={`relative flex h-9 w-9 items-center justify-center rounded-full border ${
                  reached
                    ? "border-black/80 bg-gradient-to-b from-zinc-700 to-zinc-950 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.25),0_4px_10px_-4px_rgba(0,0,0,0.5)] dark:border-white/70 dark:from-white dark:to-zinc-300 dark:text-zinc-950"
                    : "bevel-btn border-transparent text-zinc-400 dark:text-zinc-500"
                }`}
                style={{ transform: `scale(${i === step ? 1.15 : 1})`, transition: `transform 520ms ${SPRING}, background-color 300ms, color 300ms` }}
              >
                {i === step && <span className="absolute inset-0 animate-ping rounded-full bg-zinc-500/25" />}
                <svg viewBox="0 0 16 16" fill="none" className="relative h-4 w-4" aria-hidden="true">
                  <path d={s.icon} stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
            );
          })}
        </div>

        <div className="relative mt-6 flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <Avatar src={PORTRAITS.arjun} name="Steve Cook" className="h-11 w-11 rounded-[12px]" />
            <div className="min-w-0">
              <p className="text-[15px] font-semibold">Steve Cook</p>
              <p className="truncate text-[12px] text-zinc-500 dark:text-zinc-400">Suzuki Wagon R · CAK 3816</p>
            </div>
          </div>
          <div className="flex gap-2">
            {[
              { id: "call", label: "Call driver", d: "M5 2.5l2 3-1.3 1.3a7 7 0 003.5 3.5L10.5 9l3 2-1 2.5c-5 0-10-5-10-10z" },
              { id: "msg", label: "Message driver", d: "M2.5 3.5h11v7.5H7l-3 2.5V11H2.5z" },
            ].map((b) => (
              <button
                key={b.id}
                type="button"
                aria-label={b.label}
                onPointerDown={() => setPressed(b.id)}
                onPointerUp={() => setPressed(null)}
                onPointerLeave={() => setPressed(null)}
                className="bevel-btn flex h-10 w-14 cursor-pointer items-center justify-center rounded-full text-zinc-800 dark:text-zinc-100"
                style={{ transform: `scale(${pressed === b.id ? 0.88 : 1})`, transition: `transform 300ms ${SPRING}, background-color 200ms` }}
              >
                <svg viewBox="0 0 16 16" className="h-4 w-4" aria-hidden="true">
                  <path d={b.d} fill="currentColor" />
                </svg>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Signature pad                                                               */
/* -------------------------------------------------------------------------- */

const DEMO_SIGNATURE =
  "M18 66c10-22 22-40 30-42 7-2 4 16-4 30-6 12-12 26-6 26 8 0 14-24 22-34 4-5 6 2 3 9-3 8 1 9 6 3 6-8 10-20 16-22 5-2 2 10-1 16-3 7 0 8 5 3 8-8 16-22 24-22 6 0 2 12-4 18 10-4 30-8 52-4";

export function SignaturePad() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawing = useRef(false);
  const last = useRef<{ x: number; y: number } | null>(null);
  const [hasInk, setHasInk] = useState(false);
  const [demo, setDemo] = useState(0);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const c = canvasRef.current;
    if (!c) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    c.width = c.clientWidth * dpr;
    c.height = c.clientHeight * dpr;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    ctx.scale(dpr, dpr);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = "#c4c4c8";
  }, []);

  const pos = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };

  const clear = () => {
    const c = canvasRef.current;
    c?.getContext("2d")?.clearRect(0, 0, c.width, c.height);
    setHasInk(false);
    setDemo(0);
    setDone(false);
  };

  const signed = hasInk || demo > 0;

  return (
    <div data-theme-scope="dark" className="w-full max-w-[440px]">
      <div className="relative rounded-[30px] border border-white/[0.08] bg-gradient-to-b from-[#2a2a2d] to-[#1c1c1f] p-1.5 shadow-[0_30px_60px_-30px_rgba(0,0,0,0.9),inset_0_1px_0_rgba(255,255,255,0.08)]">
        <div className="relative h-[150px] overflow-hidden rounded-[24px] bg-gradient-to-b from-white/[0.035] to-transparent">
          <span className="absolute top-6 left-6 text-[13px] text-white/40">Sign here:</span>
          <span className="absolute inset-x-6 bottom-6 h-px bg-white/[0.08]" />
          {demo > 0 && (
            <svg key={demo} viewBox="0 0 240 100" className="pointer-events-none absolute top-3 left-[110px] h-[120px] w-[260px]" aria-hidden="true">
              <path d={DEMO_SIGNATURE} fill="none" stroke="#c4c4c8" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" pathLength={1} className="sig-draw" />
            </svg>
          )}
          <canvas
            ref={canvasRef}
            aria-label="Signature area. Draw with your pointer."
            className="absolute inset-0 h-full w-full cursor-crosshair touch-none"
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              drawing.current = true;
              last.current = pos(e);
            }}
            onPointerMove={(e) => {
              if (!drawing.current || !last.current) return;
              const ctx = e.currentTarget.getContext("2d");
              const p = pos(e);
              const l = last.current;
              const speed = Math.hypot(p.x - l.x, p.y - l.y);
              if (ctx) {
                ctx.lineWidth = Math.max(1.4, 3.2 - speed * 0.08);
                ctx.beginPath();
                ctx.moveTo(l.x, l.y);
                ctx.quadraticCurveTo(l.x, l.y, (l.x + p.x) / 2, (l.y + p.y) / 2);
                ctx.lineTo(p.x, p.y);
                ctx.stroke();
              }
              last.current = p;
              if (!hasInk) setHasInk(true);
            }}
            onPointerUp={() => {
              drawing.current = false;
              last.current = null;
            }}
          />
        </div>
        <div className="flex items-center justify-between gap-3 px-3 py-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/80 text-zinc-800">
              <svg viewBox="0 0 16 16" fill="none" className="h-4 w-4" aria-hidden="true">
                <path d="M11 2.5l2.5 2.5L6 12.5H3.5V10z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
              </svg>
            </span>
            <span key={done ? "d" : signed ? "s" : "e"} className="swap-word truncate text-[13px] text-white/45">
              {done ? "Signature saved." : signed ? "Looks good. Continue when ready." : "Draw, or let us write it."}
            </span>
          </div>
          <div className="flex shrink-0 gap-2">
            <button
              type="button"
              onClick={() => (signed ? clear() : setDemo((d) => d + 1))}
              className="h-10 cursor-pointer rounded-full bg-zinc-200 px-5 text-[14px] font-medium text-zinc-900 shadow-[inset_0_-2px_0_rgba(0,0,0,0.12)] active:scale-95"
              style={{ transition: `transform 220ms ${SPRING}` }}
            >
              <span key={signed ? "c" : "w"} className="swap-word inline-block">
                {signed ? "Clear" : "Write"}
              </span>
            </button>
            <button
              type="button"
              disabled={!signed}
              onClick={() => setDone(true)}
              className="h-10 cursor-pointer rounded-full bg-white/[0.08] px-5 text-[14px] font-medium text-white/90 active:scale-95 disabled:cursor-not-allowed disabled:text-white/35"
              style={{
                transform: signed && !done ? "scale(1.04)" : undefined,
                boxShadow: signed && !done ? "0 0 0 1px rgba(255,255,255,0.15), 0 8px 20px -8px rgba(255,255,255,0.25)" : undefined,
                transition: `transform 420ms ${SPRING}, box-shadow 300ms, color 200ms`,
              }}
            >
              {done ? <CheckGlyph /> : "Continue"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
