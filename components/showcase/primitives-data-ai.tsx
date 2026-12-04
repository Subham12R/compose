"use client";

import { useEffect, useRef, useState } from "react";
import CopyButton from "@/components/ui/copy-button";
import {
  ArrowUpRightIcon,
  CheckIcon,
  ChevronDownIcon,
} from "@/components/ui/icons";
import WheelScrollArea from "@/components/ui/wheel-scroll-area";

/* 1. Attachment */
export function AttachmentDemo() {
  const [files, setFiles] = useState([
    { name: "design-tokens.json", size: "14 KB", dot: "bg-amber-500" },
    { name: "hero-spec.png", size: "240 KB", dot: "bg-sky-500" },
  ]);

  return (
    <div className="w-full max-w-[300px] space-y-2">
      <div className="flex flex-wrap gap-1.5">
        {files.map((f, idx) => (
          <span
            key={f.name}
            style={{ animationDelay: `${idx * 40}ms` }}
            className="bevel-pill micro-pop inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px]"
          >
            <span className={`h-1.5 w-1.5 rounded-full ${f.dot}`} />
            <span className="font-medium text-zinc-900 dark:text-zinc-100">
              {f.name}
            </span>
            <span className="font-mono text-[10px] text-zinc-400">{f.size}</span>
            <button
              type="button"
              onClick={() =>
                setFiles((prev) => prev.filter((x) => x.name !== f.name))
              }
              aria-label={`Remove ${f.name}`}
              className="cursor-pointer font-mono text-zinc-400 transition-colors hover:text-zinc-900 dark:hover:text-zinc-100"
            >
              ×
            </button>
          </span>
        ))}
      </div>
      {files.length < 2 && (
        <button
          type="button"
          onClick={() =>
            setFiles([
              { name: "design-tokens.json", size: "14 KB", dot: "bg-amber-500" },
              { name: "hero-spec.png", size: "240 KB", dot: "bg-sky-500" },
            ])
          }
          className="bevel-btn motion-pop-in cursor-pointer rounded-full px-2.5 py-0.5 text-[10px] font-medium"
        >
          + Restore attachments
        </button>
      )}
    </div>
  );
}

/* 2. Bubble */
export function BubbleDemo() {
  const [replied, setReplied] = useState(false);

  return (
    <div className="w-full max-w-[300px] space-y-2 text-xs">
      <div className="ai-fade-up flex justify-end">
        <div className="bevel-btn-primary rounded-[16px] px-3.5 py-2 text-[11px]">
          Ship concentric bevels to /components?
        </div>
      </div>
      <div
        className="ai-fade-up flex justify-start"
        style={{ animationDelay: "70ms" }}
      >
        <div className="bevel-well rounded-[16px] px-3.5 py-2 text-[11px] text-zinc-800 dark:text-zinc-200">
          Already wired with live previews and clean flat charts.
        </div>
      </div>
      {replied ? (
        <div className="ai-fade-up flex justify-end">
          <div className="bevel-btn-primary rounded-[16px] px-3.5 py-2 text-[11px]">
            Looks crisp — deploy now!
          </div>
        </div>
      ) : (
        <div className="flex justify-end pt-0.5">
          <button
            type="button"
            onClick={() => setReplied(true)}
            className="bevel-pill cursor-pointer rounded-full px-2.5 py-0.5 font-mono text-[10px] text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
          >
            Quick reply
          </button>
        </div>
      )}
    </div>
  );
}

/* 3. Code Block (NEW) */
const SNIPPET = `import { Button } from "@/components/compose/button";

export function Demo() {
  return <Button variant="primary">Deploy</Button>;
}`;

const CODE_LINES = SNIPPET.split("\n");

export function CodeBlockDemo() {
  return (
    <div className="bevel-frame-outer w-full max-w-[320px] rounded-[12px] p-1">
      <div className="bevel-frame-inner rounded-[8px] p-2.5">
        <div className="mb-2 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <span
              className="h-2 w-2 rounded-full"
              style={{ background: "var(--chart-2)" }}
            />
            <span className="font-mono text-[10px] text-zinc-500 dark:text-zinc-400">
              demo.tsx
            </span>
          </div>
          <CopyButton text={SNIPPET} label="Copy" compact />
        </div>
        <div className="bevel-well relative overflow-hidden rounded-[7px]">
          <pre className="code-scroll overflow-x-auto px-3 py-2.5 font-mono text-[10.5px] leading-[1.65] text-zinc-800 dark:text-zinc-200">
            <code>
              {CODE_LINES.map((line, i) => (
                <span key={i} className="flex gap-3 whitespace-pre">
                  <span className="w-3 shrink-0 text-right text-zinc-400/70 select-none dark:text-zinc-600">
                    {i + 1}
                  </span>
                  <span>{line || " "}</span>
                </span>
              ))}
            </code>
          </pre>
        </div>
      </div>
    </div>
  );
}

/* 4. Data Table */
const INVOICES = [
  { id: "INV001", status: "Paid", amount: 250 },
  { id: "INV002", status: "Pending", amount: 150 },
  { id: "INV003", status: "Paid", amount: 350 },
] as const;

export function DataTableDemo() {
  const [filter, setFilter] = useState("");
  const [desc, setDesc] = useState(true);

  const rows = INVOICES.filter(
    (r) =>
      r.id.toLowerCase().includes(filter.trim().toLowerCase()) ||
      r.status.toLowerCase().includes(filter.trim().toLowerCase())
  ).sort((a, b) => (desc ? b.amount - a.amount : a.amount - b.amount));

  return (
    <div className="w-full max-w-[300px] space-y-2">
      <div className="flex items-center gap-2">
        <input
          type="text"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          placeholder="Filter invoices..."
          className="bevel-surface flex-1 rounded-[8px] px-2.5 py-1 text-[11px] focus:ring-2 focus:ring-zinc-900/15 focus:outline-none dark:focus:ring-white/20"
        />
        <button
          type="button"
          onClick={() => setDesc((d) => !d)}
          className="bevel-btn inline-flex cursor-pointer items-center gap-1 rounded-[8px] px-2 py-1 font-mono text-[10px]"
        >
          <span>{desc ? "Desc" : "Asc"}</span>
          <ChevronDownIcon
            className={`h-2.5 w-2.5 transition-transform duration-200 ${
              desc ? "" : "rotate-180"
            }`}
          />
        </button>
      </div>
      <div className="bevel-frame-outer rounded-[10px] p-1">
        <div className="bevel-frame-inner divide-y divide-black/[0.06] rounded-[7px] text-[11px] dark:divide-white/[0.08]">
          {rows.map((r) => (
            <div
              key={r.id}
              className="flex items-center justify-between px-3 py-1.5 transition-colors hover:bg-black/[0.025] dark:hover:bg-white/[0.03]"
            >
              <span className="font-mono font-medium">{r.id}</span>
              <span className="inline-flex items-center gap-1.5 text-zinc-500 dark:text-zinc-400">
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    r.status === "Paid" ? "bg-emerald-500" : "bg-amber-500"
                  }`}
                />
                <span>{r.status}</span>
              </span>
              <span className="font-mono font-semibold tabular-nums">
                ${r.amount}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* 5. Marker */
const CITATIONS = [
  { id: 1, title: "ComposeUI Tokens Guide", host: "composeui.dev" },
  { id: 2, title: "Tailwind v4 Color Mix", host: "tailwindcss.com" },
] as const;

export function MarkerDemo() {
  const [active, setActive] = useState(1);
  const current = CITATIONS.find((c) => c.id === active) ?? CITATIONS[0];

  return (
    <div className="w-full max-w-[300px] space-y-2.5 text-left">
      <p className="text-xs leading-relaxed text-zinc-800 dark:text-zinc-200">
        Concentric corners align smoothly{" "}
        {CITATIONS.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => setActive(c.id)}
            className={`mx-0.5 inline-flex h-4 w-4 cursor-pointer items-center justify-center rounded font-mono text-[10px] transition-all duration-150 ${
              active === c.id ? "bevel-btn-primary micro-pop" : "bevel-pill"
            }`}
          >
            {c.id}
          </button>
        ))}{" "}
        without optical distortion.
      </p>
      <div
        key={current.id}
        className="bevel-surface motion-pop-in flex items-center justify-between rounded-[9px] px-3 py-1.5 text-[11px]"
      >
        <div className="min-w-0 truncate">
          <span className="font-medium text-zinc-900 dark:text-zinc-100">
            [{current.id}] {current.title}
          </span>
          <span className="ml-2 font-mono text-[10px] text-zinc-400">
            {current.host}
          </span>
        </div>
        <ArrowUpRightIcon className="h-3 w-3 shrink-0 text-zinc-400" />
      </div>
    </div>
  );
}

/* 6. Message */
export function MessageDemo() {
  const [liked, setLiked] = useState(false);

  return (
    <div className="bevel-frame-outer w-full max-w-[300px] rounded-[12px] p-1">
      <div className="bevel-frame-inner rounded-[8px] p-3 text-left">
        <div className="flex items-center justify-between">
          <span className="font-mono text-[10px] font-medium text-zinc-500">
            Assistant
          </span>
          <button
            type="button"
            onClick={() => setLiked((l) => !l)}
            className={`bevel-btn inline-flex cursor-pointer items-center gap-1 rounded-full px-2 py-0.5 text-[10px] transition-colors ${
              liked ? "text-emerald-600 dark:text-emerald-400" : ""
            }`}
          >
            <span>Helpful</span>
            {liked && <CheckIcon className="h-2.5 w-2.5" drawn />}
          </button>
        </div>
        <p className="mt-1.5 text-xs leading-relaxed text-zinc-800 dark:text-zinc-200">
          Generated flat chart surfaces with tabular metrics and zero overflow.
        </p>
      </div>
    </div>
  );
}

/* 7. Message Scroller */
export function MessageScrollerDemo() {
  const [messages, setMessages] = useState([
    "Analyzing layout geometry...",
    "Matched 12px outer frame with 8px inner bevel.",
    "Verified dark theme contrast tokens.",
    "Calibrated hairline specular borders.",
  ]);

  return (
    <div className="w-full max-w-[300px] space-y-2">
      <div className="bevel-well overflow-hidden rounded-[10px]">
        <WheelScrollArea
          wheel3d
          autoScrollKey={messages.length}
          viewportClassName="h-32 space-y-1.5 p-2.5 text-left"
        >
          {messages.map((m, i) => (
            <div
              key={`${i}-${m}`}
              className="bevel-surface ai-fade-up rounded-[8px] px-2.5 py-1.5 text-[11px] text-zinc-800 transition-[transform,opacity,filter] duration-150 dark:text-zinc-200"
            >
              {m}
            </div>
          ))}
        </WheelScrollArea>
      </div>
      <div className="flex justify-end">
        <button
          type="button"
          onClick={() =>
            setMessages((prev) => [
              ...prev,
              `Event #${prev.length + 1}: synced`,
            ])
          }
          className="bevel-btn cursor-pointer rounded-full px-2.5 py-1 text-[10px] font-medium"
        >
          Append message
        </button>
      </div>
    </div>
  );
}

/* 8. Questionnaire */
export function QuestionnaireDemo() {
  const [choice, setChoice] = useState("Flat + subtle border");
  const [submitted, setSubmitted] = useState(false);

  return (
    <div className="bevel-frame-outer w-full max-w-[290px] rounded-[12px] p-1">
      <div className="bevel-frame-inner rounded-[8px] p-3 text-left">
        <p className="text-xs font-semibold text-zinc-950 dark:text-zinc-50">
          Preferred chart aesthetic?
        </p>
        <div className="mt-2 space-y-1">
          {["Flat + subtle border", "Concentric bevel", "Minimal hairline"].map(
            (opt) => {
              const active = choice === opt;
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => {
                    setChoice(opt);
                    setSubmitted(false);
                  }}
                  className={`flex w-full cursor-pointer items-center justify-between rounded-[7px] px-2.5 py-1 text-left text-[11px] transition-all duration-150 ${
                    active ? "bevel-btn-primary" : "bevel-btn"
                  }`}
                >
                  <span>{opt}</span>
                  {active && <CheckIcon className="h-3 w-3" drawn />}
                </button>
              );
            }
          )}
        </div>
        <div className="mt-2.5 flex items-center justify-between">
          <span
            key={String(submitted)}
            className={`micro-pop inline-flex items-center gap-1 font-mono text-[10px] ${
              submitted
                ? "text-emerald-600 dark:text-emerald-400"
                : "text-zinc-500"
            }`}
          >
            {submitted && <CheckIcon className="h-2.5 w-2.5" drawn />}
            <span>{submitted ? "Saved" : "1 of 1"}</span>
          </span>
          <button
            type="button"
            onClick={() => setSubmitted(true)}
            className="bevel-btn cursor-pointer rounded-full px-2.5 py-0.5 text-[10px] font-medium"
          >
            Submit
          </button>
        </div>
      </div>
    </div>
  );
}

/* 9. Table */
export function TableDemo() {
  const [activeRow, setActiveRow] = useState("Trace");
  const rows = [
    { name: "Button", status: "Stable", size: "1.2 KB", dot: "bg-emerald-500" },
    { name: "Switch", status: "Stable", size: "0.9 KB", dot: "bg-emerald-500" },
    { name: "Trace", status: "New", size: "2.1 KB", dot: "bg-[#2874ff]" },
  ] as const;

  return (
    <div className="bevel-frame-outer w-full max-w-[290px] rounded-[12px] p-1">
      <div className="bevel-frame-inner overflow-hidden rounded-[8px] text-[11px]">
        <div className="bevel-well grid grid-cols-3 px-3 py-1.5 font-medium text-zinc-500">
          <span>Component</span>
          <span>Status</span>
          <span className="text-right">Size</span>
        </div>
        <div className="divide-y divide-black/[0.06] dark:divide-white/[0.08]">
          {rows.map((r) => (
            <button
              key={r.name}
              type="button"
              onClick={() => setActiveRow(r.name)}
              className={`grid w-full cursor-pointer grid-cols-3 px-3 py-1.5 text-left transition-colors ${
                activeRow === r.name
                  ? "bg-black/[0.045] dark:bg-white/[0.06]"
                  : "hover:bg-black/[0.025] dark:hover:bg-white/[0.03]"
              }`}
            >
              <span className="font-medium text-zinc-900 dark:text-zinc-100">
                {r.name}
              </span>
              <span className="inline-flex items-center gap-1.5 text-zinc-500 dark:text-zinc-400">
                <span className={`h-1.5 w-1.5 rounded-full ${r.dot}`} />
                <span>{r.status}</span>
              </span>
              <span className="text-right font-mono text-zinc-500">{r.size}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

/* 10. Tabs */
export function TabsDemo() {
  const [tab, setTab] = useState<"account" | "tokens">("account");
  const listRef = useRef<HTMLDivElement | null>(null);
  const pillRef = useRef<HTMLSpanElement | null>(null);
  const accountRef = useRef<HTMLButtonElement | null>(null);
  const tokensRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    const btn = tab === "account" ? accountRef.current : tokensRef.current;
    const pill = pillRef.current;
    if (!btn || !pill) return;
    pill.style.width = `${btn.offsetWidth}px`;
    pill.style.transform = `translate3d(${btn.offsetLeft}px, 0, 0)`;
  }, [tab]);

  return (
    <div className="w-full max-w-[280px] space-y-2.5">
      <div
        ref={listRef}
        className="bevel-well relative inline-flex w-full rounded-[10px] p-1"
      >
        <span
          ref={pillRef}
          aria-hidden="true"
          className="bevel-tab-thumb pointer-events-none absolute top-1 bottom-1 left-0 z-0 rounded-[7px] transition-[transform,width] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
        />
        <button
          ref={accountRef}
          type="button"
          onClick={() => setTab("account")}
          className={`relative z-10 flex-1 cursor-pointer rounded-[7px] py-1 text-xs font-medium transition-colors duration-200 ${
            tab === "account"
              ? "text-zinc-950 dark:text-zinc-50"
              : "text-zinc-500 hover:text-zinc-900 dark:text-zinc-400"
          }`}
        >
          Account
        </button>
        <button
          ref={tokensRef}
          type="button"
          onClick={() => setTab("tokens")}
          className={`relative z-10 flex-1 cursor-pointer rounded-[7px] py-1 text-xs font-medium transition-colors duration-200 ${
            tab === "tokens"
              ? "text-zinc-950 dark:text-zinc-50"
              : "text-zinc-500 hover:text-zinc-900 dark:text-zinc-400"
          }`}
        >
          Tokens
        </button>
      </div>
      <div
        key={tab}
        className="bevel-surface ai-fade-up rounded-[10px] p-3 text-left text-[11px] text-zinc-600 dark:text-zinc-300"
      >
        {tab === "account"
          ? "Manage display handle and linked GitHub identity."
          : "Customize outer R 12 / inner R 8 radii and contrast curves."}
      </div>
    </div>
  );
}

/* 11. Trace (NEW) */
const SPANS = [
  { name: "parse.ast", ms: "14ms", width: "36%", color: "var(--chart-2)" },
  { name: "resolve.tokens", ms: "28ms", width: "68%", color: "var(--chart-1)" },
  { name: "render.tree", ms: "19ms", width: "48%", color: "var(--chart-3)" },
] as const;

export function TraceDemo() {
  const [expanded, setExpanded] = useState(true);

  return (
    <div className="bevel-frame-outer w-full max-w-[310px] rounded-[12px] p-1">
      <div className="bevel-frame-inner rounded-[8px] p-3 text-left">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="relative flex h-2 w-2 items-center justify-center">
              <span
                className="micro-pulse-ring absolute inset-0 rounded-full opacity-60"
                style={{ background: "var(--chart-2)" }}
              />
              <span
                className="relative h-2 w-2 rounded-full"
                style={{ background: "var(--chart-2)" }}
              />
            </span>
            <span className="text-xs font-semibold text-zinc-950 dark:text-zinc-50">
              Execution Trace
            </span>
          </div>
          <button
            type="button"
            onClick={() => setExpanded((e) => !e)}
            className="inline-flex cursor-pointer items-center gap-1 font-mono text-[10px] text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100"
          >
            <span>61ms total</span>
            <ChevronDownIcon
              className={`h-2.5 w-2.5 transition-transform duration-200 ${
                expanded ? "rotate-180" : ""
              }`}
            />
          </button>
        </div>

        <div
          className={`grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            expanded
              ? "mt-2.5 grid-rows-[1fr] opacity-100"
              : "mt-0 grid-rows-[0fr] opacity-0"
          }`}
        >
          <div className="overflow-hidden">
            <div className="space-y-2">
              {SPANS.map((span, idx) => (
                <div key={span.name} className="space-y-1">
                  <div className="flex justify-between font-mono text-[10px] text-zinc-600 dark:text-zinc-300">
                    <span>{span.name}</span>
                    <span>{span.ms}</span>
                  </div>
                  <div className="bevel-well h-1.5 w-full overflow-hidden rounded-full">
                    <div
                      className="motion-span-grow h-full rounded-full"
                      style={{
                        width: span.width,
                        background: span.color,
                        animationDelay: `${idx * 70}ms`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
