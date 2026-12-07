"use client";

import { useState } from "react";
import { CheckIcon } from "@/components/ui/icons";
import { Attachment, AttachmentList } from "@/components/compose/attachment";
import { Bubble } from "@/components/compose/bubble";
import { CodeBlock } from "@/components/compose/code-block";
import { DataTable, type DataTableColumn } from "@/components/compose/data-table";
import { Marker, MarkerSource } from "@/components/compose/marker";
import { Message, MessageActions, MessageContent } from "@/components/compose/message";
import { MessageScroller, MessageScrollerItem } from "@/components/compose/message-scroller";
import { Questionnaire } from "@/components/compose/questionnaire";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/compose/table";
import { Tabs, TabsList, TabsPanel, TabsTab } from "@/components/compose/tabs";
import { Trace } from "@/components/compose/trace";

/* 1. Attachment */
export function AttachmentDemo() {
  const [files, setFiles] = useState([
    { name: "design-tokens.json", size: "14 KB", dot: "bg-amber-500" },
    { name: "hero-spec.png", size: "240 KB", dot: "bg-sky-500" },
  ]);

  return (
    <div className="w-full max-w-[300px] space-y-2">
      <AttachmentList>
        {files.map((f, idx) => (
          <Attachment
            key={f.name}
            name={f.name}
            size={f.size}
            dotClassName={f.dot}
            style={{ animationDelay: `${idx * 40}ms` }}
            onRemove={() => setFiles((prev) => prev.filter((x) => x.name !== f.name))}
          />
        ))}
      </AttachmentList>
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
      <Bubble side="right">Ship the new surfaces to /components?</Bubble>
      <Bubble side="left" style={{ animationDelay: "70ms" }}>
        Already wired with live previews and clean flat charts.
      </Bubble>
      {replied ? (
        <Bubble side="right">Looks crisp — deploy now!</Bubble>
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

/* 3. Code Block */
const CODE_FILES = {
  "deploy-button.tsx": `"use client";

import { useState } from "react";
import { Button } from "@/components/compose/button";
import { toast } from "@/components/compose/toast";

// Ships the current branch and reports back inline.
export function DeployButton({ branch = "main" }: { branch?: string }) {
  const [state, setState] = useState<"idle" | "busy" | "done">("idle");

  async function deploy() {
    setState("busy");
    const res = await fetch(\`/api/deploy?branch=\${branch}\`, { method: "POST" });
    setState(res.ok ? "done" : "idle");
    toast(res.ok ? "Deployed to production" : "Deploy failed");
  }

  return (
    <Button variant="primary" loading={state === "busy"} onClick={deploy}>
      {state === "done" ? "Deployed" : "Deploy " + branch}
    </Button>
  );
}`,
  "route.ts": `import { NextResponse } from "next/server";
import { triggerBuild } from "@/lib/ci";

export async function POST(req: Request) {
  const branch = new URL(req.url).searchParams.get("branch") ?? "main";
  const build = await triggerBuild({ branch, env: "production" });

  if (!build.ok) {
    return NextResponse.json({ error: build.error }, { status: 502 });
  }
  return NextResponse.json({ id: build.id, url: build.url });
}`,
} as const;
type CodeFile = keyof typeof CODE_FILES;
const HIGHLIGHT: Record<CodeFile, number[]> = { "deploy-button.tsx": [12, 13, 14, 15, 16], "route.ts": [6] };

export function CodeBlockDemo() {
  const [file, setFile] = useState<CodeFile>("deploy-button.tsx");

  return (
    <CodeBlock
      className="max-w-[440px]"
      code={CODE_FILES[file]}
      filename={file}
      highlightLines={HIGHLIGHT[file]}
      headerSlot={
        <div className="flex items-center gap-1" role="tablist" aria-label="Files">
          {(Object.keys(CODE_FILES) as CodeFile[]).map((f) => (
            <button
              key={f}
              type="button"
              role="tab"
              aria-selected={f === file}
              onClick={() => setFile(f)}
              className={`flex cursor-pointer items-center gap-1.5 rounded-[7px] px-2 py-1 font-mono text-[10.5px] transition-colors ${
                f === file
                  ? "bevel-tab-thumb text-zinc-900 dark:text-zinc-100"
                  : "text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200"
              }`}
            >
              <span className={`h-1.5 w-1.5 rounded-full ${f.endsWith(".tsx") ? "bg-sky-500" : "bg-amber-500"}`} />
              {f}
            </button>
          ))}
        </div>
      }
    />
  );
}

/* 4. Data Table */
interface InvoiceRow {
  id: string;
  status: "Paid" | "Pending";
  amount: number;
}

const INVOICES: readonly InvoiceRow[] = [
  { id: "INV001", status: "Paid", amount: 250 },
  { id: "INV002", status: "Pending", amount: 150 },
  { id: "INV003", status: "Paid", amount: 350 },
];

const INVOICE_COLUMNS: readonly DataTableColumn<InvoiceRow>[] = [
  {
    key: "id",
    header: "Invoice",
    sortable: true,
    render: (r) => <span className="font-mono font-medium">{r.id}</span>,
  },
  {
    key: "status",
    header: "Status",
    sortable: true,
    render: (r) => (
      <span className="inline-flex items-center gap-1.5 text-zinc-500 dark:text-zinc-400">
        <span className={`h-1.5 w-1.5 rounded-full ${r.status === "Paid" ? "bg-emerald-500" : "bg-amber-500"}`} />
        <span>{r.status}</span>
      </span>
    ),
  },
  {
    key: "amount",
    header: "Amount",
    sortable: true,
    align: "right",
    render: (r) => <span className="font-mono font-semibold tabular-nums">${r.amount}</span>,
  },
];

export function DataTableDemo() {
  return (
    <DataTable
      className="max-w-[300px]"
      data={INVOICES}
      columns={INVOICE_COLUMNS}
      selectable
      defaultSortKey="amount"
      defaultSortDir="desc"
      filterPlaceholder="Filter invoices..."
    />
  );
}

/* 5. Marker */
const CITATIONS = [
  { id: 1, title: "ComposeUI Tokens Guide", host: "compose.subham12r.dev" },
  { id: 2, title: "Tailwind v4 Color Mix", host: "tailwindcss.com" },
] as const;

export function MarkerDemo() {
  const [active, setActive] = useState(1);
  const current = CITATIONS.find((c) => c.id === active) ?? CITATIONS[0];

  return (
    <div className="w-full max-w-[300px] space-y-2.5 text-left">
      <p className="text-xs leading-relaxed text-zinc-800 dark:text-zinc-200">
        Nested corners align smoothly{" "}
        {CITATIONS.map((c) => (
          <Marker
            key={c.id}
            index={c.id}
            title={c.title}
            host={c.host}
            active={active === c.id}
            onClick={() => setActive(c.id)}
          />
        ))}{" "}
        without optical distortion.
      </p>
      <MarkerSource key={current.id} index={current.id} title={current.title} host={current.host} />
    </div>
  );
}

/* 6. Message */
export function MessageDemo() {
  const [liked, setLiked] = useState(false);

  return (
    <Message from="assistant" className="max-w-[300px]">
      <MessageActions>
        <span className="font-mono text-[10px] font-medium text-zinc-500">Assistant</span>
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
      </MessageActions>
      <MessageContent>
        Generated flat chart surfaces with tabular metrics and zero overflow.
      </MessageContent>
    </Message>
  );
}

/* 7. Message Scroller */
export function MessageScrollerDemo() {
  const [messages, setMessages] = useState([
    "Analyzing layout geometry...",
    "Matched 12px outer frame with 8px inner surface.",
    "Verified dark theme contrast tokens.",
    "Calibrated hairline specular borders.",
  ]);

  return (
    <div className="w-full max-w-[300px] space-y-2">
      <MessageScroller scrollKey={messages.length}>
        {messages.map((m, i) => (
          <MessageScrollerItem key={`${i}-${m}`}>{m}</MessageScrollerItem>
        ))}
      </MessageScroller>
      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => setMessages((prev) => [...prev, `Event #${prev.length + 1}: synced`])}
          className="bevel-btn cursor-pointer rounded-full px-2.5 py-1 text-[10px] font-medium"
        >
          Append message
        </button>
      </div>
    </div>
  );
}

/* 8. Questionnaire */
const QUESTIONNAIRE_STEPS = [
  {
    id: "aesthetic",
    prompt: "Preferred chart aesthetic?",
    options: ["Flat + subtle border", "Layered surface", "Minimal hairline"],
  },
] as const;

export function QuestionnaireDemo() {
  return <Questionnaire className="max-w-[290px]" steps={QUESTIONNAIRE_STEPS} />;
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
    <div className="w-full max-w-[290px]">
      <Table>
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            <TableHead>Component</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right">Size</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((r) => (
            <TableRow
              key={r.name}
              selected={activeRow === r.name}
              onClick={() => setActiveRow(r.name)}
              className="cursor-pointer"
            >
              <TableCell className="font-medium text-zinc-900 dark:text-zinc-100">{r.name}</TableCell>
              <TableCell>
                <span className="inline-flex items-center gap-1.5 text-zinc-500 dark:text-zinc-400">
                  <span className={`h-1.5 w-1.5 rounded-full ${r.dot}`} />
                  <span>{r.status}</span>
                </span>
              </TableCell>
              <TableCell className="text-right font-mono text-zinc-500">{r.size}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

/* 10. Tabs */
export function TabsDemo() {
  return (
    <Tabs defaultValue="account" className="w-full max-w-[280px]">
      <TabsList>
        <TabsTab value="account">Account</TabsTab>
        <TabsTab value="tokens">Tokens</TabsTab>
      </TabsList>
      <TabsPanel value="account">Manage display handle and linked GitHub identity.</TabsPanel>
      <TabsPanel value="tokens">Customize outer R 12 / inner R 8 radii and contrast curves.</TabsPanel>
    </Tabs>
  );
}

/* 11. Trace */
const SPANS = [
  { name: "parse.ast", duration: "14ms", width: "36%", color: "var(--chart-2)" },
  { name: "resolve.tokens", duration: "28ms", width: "68%", color: "var(--chart-1)" },
  { name: "render.tree", duration: "19ms", width: "48%", color: "var(--chart-3)" },
] as const;

export function TraceDemo() {
  return (
    <Trace
      className="max-w-[310px]"
      title="Execution Trace"
      totalDuration="61ms total"
      spans={SPANS}
    />
  );
}
