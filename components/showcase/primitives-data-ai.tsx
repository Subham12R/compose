"use client";

import { useState } from "react";
import CopyButton from "@/components/ui/copy-button";

/* 1. Attachment */
export function AttachmentDemo() {
  const [files, setFiles] = useState([
    { name: "design-tokens.json", size: "14 KB" },
    { name: "hero-spec.png", size: "240 KB" },
  ]);

  return (
    <div className="w-full max-w-[300px] space-y-2">
      <div className="flex flex-wrap gap-1.5">
        {files.map((f) => (
          <span
            key={f.name}
            className="bevel-pill inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px]"
          >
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
              className="cursor-pointer font-mono text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100"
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
              { name: "design-tokens.json", size: "14 KB" },
              { name: "hero-spec.png", size: "240 KB" },
            ])
          }
          className="bevel-btn cursor-pointer rounded-full px-2.5 py-0.5 text-[10px] font-medium"
        >
          + Restore attachments
        </button>
      )}
    </div>
  );
}

/* 2. Bubble */
export function BubbleDemo() {
  return (
    <div className="w-full max-w-[300px] space-y-2 text-xs">
      <div className="flex justify-end">
        <div className="bevel-btn-primary rounded-[16px] px-3.5 py-2 text-[11px]">
          Ship concentric bevels to /components?
        </div>
      </div>
      <div className="flex justify-start">
        <div className="bevel-well rounded-[16px] px-3.5 py-2 text-[11px] text-zinc-800 dark:text-zinc-200">
          Already wired with live previews and clean flat charts.
        </div>
      </div>
    </div>
  );
}

/* 3. Code Block (NEW) */
const SNIPPET = `import { Button } from "@/components/compose/button";

export function Demo() {
  return <Button variant="primary">Deploy</Button>;
}`;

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
            <span className="font-mono text-[10px] text-zinc-500">demo.tsx</span>
          </div>
          <CopyButton text={SNIPPET} label="Copy" compact />
        </div>
        <pre className="bevel-well overflow-x-auto rounded-[7px] p-2.5 font-mono text-[10.5px] leading-relaxed text-zinc-800 dark:text-zinc-200">
          <code>{SNIPPET}</code>
        </pre>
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

  const rows = INVOICES.filter((r) =>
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
          className="bevel-surface flex-1 rounded-[8px] px-2.5 py-1 text-[11px] focus:outline-none"
        />
        <button
          type="button"
          onClick={() => setDesc((d) => !d)}
          className="bevel-btn cursor-pointer rounded-[8px] px-2 py-1 font-mono text-[10px]"
        >
          {desc ? "Desc" : "Asc"}
        </button>
      </div>
      <div className="bevel-frame-outer rounded-[10px] p-1">
        <div className="bevel-frame-inner divide-y divide-black/[0.06] rounded-[7px] text-[11px] dark:divide-white/[0.08]">
          {rows.map((r) => (
            <div key={r.id} className="flex items-center justify-between px-3 py-1.5">
              <span className="font-mono font-medium">{r.id}</span>
              <span className="text-zinc-500">{r.status}</span>
              <span className="font-mono font-semibold tabular-nums">${r.amount}</span>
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
            className={`mx-0.5 inline-flex h-4 w-4 cursor-pointer items-center justify-center rounded font-mono text-[10px] ${
              active === c.id ? "bevel-btn-primary" : "bevel-pill"
            }`}
          >
            {c.id}
          </button>
        ))}{" "}
        without optical distortion.
      </p>
      <div className="bevel-surface rounded-[9px] px-3 py-1.5 text-[11px]">
        <span className="font-medium text-zinc-900 dark:text-zinc-100">
          [{current.id}] {current.title}
        </span>
        <span className="ml-2 font-mono text-[10px] text-zinc-400">
          {current.host}
        </span>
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
            className="bevel-btn cursor-pointer rounded-full px-2 py-0.5 text-[10px]"
          >
            {liked ? "Helpful ✓" : "Helpful"}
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
  ]);

  return (
    <div className="w-full max-w-[300px] space-y-2">
      <div className="bevel-well h-28 space-y-1.5 overflow-y-auto rounded-[10px] p-2.5 text-left">
        {messages.map((m, i) => (
          <div
            key={`${i}-${m}`}
            className="bevel-surface ai-fade-up rounded-[8px] px-2.5 py-1.5 text-[11px] text-zinc-800 dark:text-zinc-200"
          >
            {m}
          </div>
        ))}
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
            (opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => {
                  setChoice(opt);
                  setSubmitted(false);
                }}
                className={`block w-full cursor-pointer rounded-[7px] px-2.5 py-1 text-left text-[11px] ${
                  choice === opt ? "bevel-btn-primary" : "bevel-btn"
                }`}
              >
                {opt}
              </button>
            )
          )}
        </div>
        <div className="mt-2.5 flex items-center justify-between">
          <span className="font-mono text-[10px] text-zinc-500">
            {submitted ? "Saved ✓" : "1 of 1"}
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
  const rows = [
    { name: "Button", status: "Stable", size: "1.2 KB" },
    { name: "Switch", status: "Stable", size: "0.9 KB" },
    { name: "Trace", status: "New", size: "2.1 KB" },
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
            <div key={r.name} className="grid grid-cols-3 px-3 py-1.5">
              <span className="font-medium text-zinc-900 dark:text-zinc-100">
                {r.name}
              </span>
              <span className="text-zinc-500">{r.status}</span>
              <span className="text-right font-mono text-zinc-500">{r.size}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* 10. Tabs */
export function TabsDemo() {
  const [tab, setTab] = useState<"account" | "tokens">("account");

  return (
    <div className="w-full max-w-[280px] space-y-2.5">
      <div className="bevel-well inline-flex w-full rounded-[10px] p-1">
        <button
          type="button"
          onClick={() => setTab("account")}
          className={`flex-1 cursor-pointer rounded-[7px] py-1 text-xs font-medium ${
            tab === "account" ? "bevel-tab-thumb" : "text-zinc-500"
          }`}
        >
          Account
        </button>
        <button
          type="button"
          onClick={() => setTab("tokens")}
          className={`flex-1 cursor-pointer rounded-[7px] py-1 text-xs font-medium ${
            tab === "tokens" ? "bevel-tab-thumb" : "text-zinc-500"
          }`}
        >
          Tokens
        </button>
      </div>
      <div className="bevel-surface rounded-[10px] p-3 text-left text-[11px] text-zinc-600 dark:text-zinc-300">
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
          <div className="flex items-center gap-1.5">
            <span
              className="h-2 w-2 rounded-full"
              style={{ background: "var(--chart-2)" }}
            />
            <span className="text-xs font-semibold text-zinc-950 dark:text-zinc-50">
              Execution Trace
            </span>
          </div>
          <button
            type="button"
            onClick={() => setExpanded((e) => !e)}
            className="font-mono text-[10px] text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100"
          >
            61ms total
          </button>
        </div>

        {expanded && (
          <div className="mt-2.5 space-y-2">
            {SPANS.map((span) => (
              <div key={span.name} className="space-y-1">
                <div className="flex justify-between font-mono text-[10px] text-zinc-600 dark:text-zinc-300">
                  <span>{span.name}</span>
                  <span>{span.ms}</span>
                </div>
                <div className="bevel-well h-1.5 w-full overflow-hidden rounded-full">
                  <div
                    className="h-full rounded-full"
                    style={{ width: span.width, background: span.color }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
