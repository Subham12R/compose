"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpIcon, CheckIcon } from "@/components/ui/icons";
import { createIcon } from "@/components/ui/compose-icons";

const ArrowDown = createIcon("arrow-down", { strokeWidth: 2 });
const BookOpen = createIcon("book", { strokeWidth: 2 });
const Copy = createIcon("copy", { strokeWidth: 2 });
const FileText = createIcon("file-text", { strokeWidth: 2 });
const Layers3 = createIcon("layers", { strokeWidth: 2 });
const ListChecks = createIcon("clipboard-list", { strokeWidth: 2 });
const Plus = createIcon("plus", { strokeWidth: 2 });
const SquarePen = createIcon("edit", { strokeWidth: 2 });

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  sources?: readonly (typeof SOURCES)[number][];
}

const MODELS = ["Compose Pro", "Compose Fast", "Claude Sonnet"] as const;

const SOURCES = [
  { label: "ComposeUI design tokens", href: "https://compose.subham12r.dev/docs" },
  { label: "Component registry", href: "https://compose.subham12r.dev/components" },
  { label: "Liquid Glass", href: "https://compose.subham12r.dev/components/liquid-glass" },
] as const;

const GEOMETRY_NOTES = [
  "Subtract the inset from the outer radius. A 14px frame with a 4px inset takes a 10px inner radius.",
  "Use the same inset on all four sides so the highlight follows each corner evenly.",
] as const;

const INITIAL_MESSAGES: readonly ChatMessage[] = [
  {
    id: "m1",
    role: "user",
    content: "How should we size the corners on nested cards?",
  },
  {
    id: "m2",
    role: "assistant",
    content: `Concentric card geometry\n\n${GEOMETRY_NOTES.join("\n")}`,
    sources: SOURCES,
  },
];

const QUICK_PROMPTS = [
  "Audit dark contrast",
  "Suggest bevel spacing",
  "Explain glass refraction",
] as const;

function buildReply(prompt: string, model: string) {
  const lower = prompt.toLowerCase();
  if (lower.includes("contrast") || lower.includes("dark")) {
    return {
      content: `${model}: Pair white/[0.08] hairlines with bg-zinc-900/80 surfaces and maintain at least 4.5:1 foreground contrast for muted captions.`,
      sources: [SOURCES[0]],
    };
  }
  if (lower.includes("glass") || lower.includes("refract")) {
    return {
      content: `${model}: Clamp the bevel width under 46% of the element's minor axis so the C2 heightfield curves smoothly without diagonal miter creases.`,
      sources: [SOURCES[2]],
    };
  }
  return {
    content: `${model}: Use a 16px outer shell, a 4px inset, and cubic-bezier(0.22, 1, 0.36, 1) transitions so interactive states settle cleanly.`,
    sources: [SOURCES[0]],
  };
}

export function AiChatBlock() {
  const [messages, setMessages] = useState<ChatMessage[]>([...INITIAL_MESSAGES]);
  const [input, setInput] = useState("");
  const [modelIdx, setModelIdx] = useState(0);
  const [promptsOpen, setPromptsOpen] = useState(false);
  const [thinking, setThinking] = useState(false);
  const [streamedText, setStreamedText] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const feedRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const replyTimerRef = useRef<number | null>(null);
  const streamTimerRef = useRef<number | null>(null);
  const copyTimerRef = useRef<number | null>(null);
  const nextIdRef = useRef(3);

  useEffect(() => {
    return () => {
      if (replyTimerRef.current !== null) {
        window.clearTimeout(replyTimerRef.current);
      }
      if (streamTimerRef.current !== null) {
        window.clearInterval(streamTimerRef.current);
      }
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  function scrollFeedToBottom() {
    window.requestAnimationFrame(() => {
      const el = feedRef.current;
      if (el) el.scrollTop = el.scrollHeight;
    });
  }

  function handleSend(rawText?: string) {
    const trimmed = (rawText ?? input).trim();
    if (!trimmed || thinking) return;

    const userId = `u-${nextIdRef.current++}`;
    const userMsg: ChatMessage = {
      id: userId,
      role: "user",
      content: trimmed,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setPromptsOpen(false);
    setThinking(true);
    scrollFeedToBottom();

    const activeModel = MODELS[modelIdx];
    replyTimerRef.current = window.setTimeout(() => {
      const assistantId = `a-${nextIdRef.current++}`;
      const assistantMsg: ChatMessage = {
        id: assistantId,
        role: "assistant",
        ...buildReply(trimmed, activeModel),
      };
      const words = assistantMsg.content.split(" ");
      let visibleWords = 0;
      streamTimerRef.current = window.setInterval(() => {
        visibleWords += 1;
        if (visibleWords >= words.length) {
          window.clearInterval(streamTimerRef.current ?? undefined);
          streamTimerRef.current = null;
          setMessages((prev) => [...prev, assistantMsg]);
          setStreamedText("");
          setThinking(false);
        } else {
          setStreamedText(words.slice(0, visibleWords).join(" "));
        }
        scrollFeedToBottom();
      }, 58);
    }, 350);
  }

  async function handleCopyMessage(msg: ChatMessage) {
    try {
      await navigator.clipboard.writeText(msg.content);
      setCopiedId(msg.id);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => setCopiedId(null), 1400);
    } catch {
      setCopiedId(null);
    }
  }

  function handleReset() {
    if (replyTimerRef.current !== null) {
      window.clearTimeout(replyTimerRef.current);
    }
    if (streamTimerRef.current !== null) {
      window.clearInterval(streamTimerRef.current);
      streamTimerRef.current = null;
    }
    setThinking(false);
    setStreamedText("");
    setMessages([]);
    setInput("");
    setPromptsOpen(false);
    inputRef.current?.focus();
  }

  return (
    <section
      aria-label="Design system chat"
      className="relative mx-auto flex h-[min(680px,86dvh)] min-h-[475px] w-full max-w-[680px] flex-col overflow-hidden rounded-[24px] border border-black/[0.09] bg-[#f9f9fa] text-zinc-900 shadow-[0_12px_36px_rgba(0,0,0,0.09)] sm:rounded-[30px] dark:border-white/[0.10] dark:bg-[#191919] dark:text-zinc-100 dark:shadow-[0_12px_36px_rgba(0,0,0,0.3)]"
    >
      <header className="flex shrink-0 items-center justify-between gap-3 px-4 pt-3 pb-2 sm:px-6 sm:pt-4">
        <div className="flex min-w-0 items-center gap-2.5">
          <h3 className="truncate text-xs font-semibold sm:text-sm">Design System Chat</h3>
        </div>
        <button
          type="button"
          onClick={handleReset}
          className="bevel-btn inline-flex size-8 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-full text-zinc-700 motion-safe:transition-transform motion-safe:active:scale-95 sm:w-auto sm:px-2.5 dark:text-zinc-200"
          aria-label="New chat"
        >
          <SquarePen aria-hidden="true" className="size-3.5" />
          <span className="hidden text-[11px] sm:inline">New chat</span>
        </button>
      </header>

      <div
        ref={feedRef}
        role="log"
        aria-label="Conversation"
        className="code-scroll min-h-0 flex-1 space-y-6 overflow-y-auto px-4 pt-5 pb-8 sm:px-6"
      >
        {messages.length === 0 && (
          <p className="pt-8 text-center text-sm text-zinc-600 dark:text-zinc-400">
            Ask about a token, layout, or motion pattern.
          </p>
        )}

        {messages.map((msg) => msg.role === "user" ? (
          <div key={msg.id} className="ai-fade-up flex flex-col items-end gap-2">
            {msg.id === "m1" && (
              <span className="inline-flex items-center gap-1.5 rounded-md bg-indigo-500/10 px-2 py-1 text-[10px] font-medium text-indigo-700 dark:bg-indigo-400/15 dark:text-indigo-200">
                <BookOpen aria-hidden="true" className="size-3" />
                Design system
              </span>
            )}
            <div className="flex max-w-[92%] items-end gap-2">
              <p className="rounded-[15px] bg-zinc-200/85 px-3 py-1.5 text-xs leading-relaxed break-words dark:bg-white/[0.12] sm:text-[13px]">
                {msg.content}
              </p>
              <span aria-label="You" className="grid size-6 shrink-0 place-items-center rounded-full bg-zinc-300 text-[9px] font-semibold text-zinc-800 dark:bg-zinc-700 dark:text-zinc-100">
                Y
              </span>
            </div>
          </div>
        ) : (
          <article key={msg.id} className="ai-fade-up space-y-3 text-xs leading-relaxed sm:text-[13px]">
            {msg.sources && (
              <details className="group">
                <summary className="flex w-fit cursor-pointer list-none items-center gap-1.5 text-[11px] text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100 [&::-webkit-details-marker]:hidden">
                  <ListChecks aria-hidden="true" className="size-3.5" />
                  Response activity
                  <span aria-hidden="true" className="transition-transform group-open:rotate-90 motion-reduce:transition-none">›</span>
                </summary>
                <p className="motion-pop-in mt-1 border-l border-black/10 pl-3 text-[11px] text-zinc-600 dark:border-white/10 dark:text-zinc-400">
                  References included from the ComposeUI registry.
                </p>
              </details>
            )}
            {msg.id === "m2" ? (
              <>
                <h4 className="font-semibold">Concentric card geometry</h4>
                <ol className="list-decimal space-y-1.5 pl-5 marker:text-zinc-500">
                  {GEOMETRY_NOTES.map((note) => <li key={note}>{note}</li>)}
                </ol>
              </>
            ) : (
              <p className="break-words">{msg.content}</p>
            )}
            {msg.sources && (
              <div>
                <p className="mb-1 text-[10px] font-medium text-zinc-600 dark:text-zinc-400">
                  {msg.sources.length === 1 ? "1 source" : `${msg.sources.length} sources`}
                </p>
                <ul className="space-y-0.5">
                  {msg.sources.map((source) => (
                    <li key={source.href}>
                      <a href={source.href} target="_blank" rel="noreferrer" className="group flex w-fit items-center gap-2 rounded-md py-0.5 text-[11px] hover:text-indigo-700 dark:hover:text-indigo-200">
                        <FileText aria-hidden="true" className="size-3.5 shrink-0 text-zinc-500 group-hover:text-current" />
                        {source.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <button
              type="button"
              onClick={() => handleCopyMessage(msg)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-md text-[10px] text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
            >
              {copiedId === msg.id ? <CheckIcon className="size-3 text-emerald-500" /> : <Copy aria-hidden="true" className="size-3" />}
              {copiedId === msg.id ? "Copied" : "Copy response"}
            </button>
          </article>
        ))}

        {thinking && (
          <div>
            <p role="status" className={streamedText ? "sr-only" : "flex items-center gap-2 text-xs text-zinc-600 dark:text-zinc-400"}>
              <span className="size-3 rounded-full border border-current border-r-transparent motion-safe:animate-spin" aria-hidden="true" />
              Writing a response…
            </p>
            {streamedText && (
              <p aria-hidden="true" data-streaming className="text-xs leading-relaxed break-words sm:text-[13px]">
                {streamedText}
                <span className="ml-1 inline-block h-[1em] w-[2px] translate-y-0.5 rounded-full bg-indigo-500 motion-safe:animate-pulse" />
              </p>
            )}
          </div>
        )}
      </div>

      <footer className="relative shrink-0 px-3 pt-1 pb-3 sm:px-5">
        <button
          type="button"
          onClick={scrollFeedToBottom}
          aria-label="Jump to latest message"
          className="bevel-btn absolute -top-6 left-1/2 grid size-6 -translate-x-1/2 cursor-pointer place-items-center rounded-full text-zinc-600 dark:text-zinc-300"
        >
          <ArrowDown aria-hidden="true" className="size-3.5" />
        </button>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            handleSend();
          }}
          className="relative isolate rounded-[19px] border border-black/[0.09] bg-white px-3 pt-2.5 pb-2 shadow-[0_2px_8px_rgba(0,0,0,0.04)] focus-within:border-indigo-500/35 before:pointer-events-none before:absolute before:inset-0 before:-z-10 before:rounded-[inherit] before:bg-[image:var(--bevel-noise),radial-gradient(ellipse_at_bottom,rgba(99,102,241,.22),transparent_75%)] before:opacity-45 before:[mask-image:linear-gradient(transparent,black)] focus-within:before:opacity-85 motion-safe:before:transition-opacity dark:border-white/[0.12] dark:bg-[#222222] dark:before:opacity-70"
        >
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder="Ask AI about your design system"
            aria-label="Message assistant"
            className="w-full bg-transparent py-1.5 text-xs outline-none placeholder:text-zinc-500 sm:text-[13px] dark:placeholder:text-zinc-400"
          />
          <div className="mt-2 flex items-center gap-1.5">
            <button
              type="button"
              aria-label="Prompt suggestions"
              aria-expanded={promptsOpen}
              onClick={() => setPromptsOpen((open) => !open)}
              className="bevel-btn grid size-7 cursor-pointer place-items-center rounded-full text-zinc-600 dark:text-zinc-300"
            >
              <Plus aria-hidden="true" className="size-3.5" />
            </button>
            {promptsOpen && (
              <div className="motion-pop-in bevel-surface absolute bottom-10 left-2 z-10 grid gap-0.5 rounded-[12px] p-1.5 shadow-lg">
                {QUICK_PROMPTS.map((prompt) => (
                  <button key={prompt} type="button" disabled={thinking} onClick={() => handleSend(prompt)} className="cursor-pointer rounded-lg px-2.5 py-1.5 text-left text-xs hover:bg-black/5 disabled:opacity-40 dark:hover:bg-white/[0.07]">
                    {prompt}
                  </button>
                ))}
              </div>
            )}
            <label className="bevel-pill inline-flex min-w-0 items-center gap-1.5 rounded-full px-2 py-1 text-zinc-700 dark:text-zinc-200">
              <Layers3 aria-hidden="true" className="size-3 shrink-0 text-zinc-500 dark:text-zinc-400" />
              <select
                aria-label="Chat model"
                value={modelIdx}
                onChange={(event) => setModelIdx(Number(event.target.value))}
                className="min-w-0 cursor-pointer bg-transparent text-[11px] font-medium dark:[color-scheme:dark]"
              >
                {MODELS.map((model, index) => <option key={model} value={index}>{model}</option>)}
              </select>
            </label>
            <button
              type="submit"
              disabled={!input.trim() || thinking}
              aria-label="Send message"
              className="ml-auto grid size-8 shrink-0 cursor-pointer place-items-center rounded-full bg-indigo-600 text-white shadow-sm hover:bg-indigo-500 motion-safe:transition-[background-color,opacity,transform] motion-safe:active:scale-90 disabled:cursor-not-allowed disabled:opacity-45"
            >
              <ArrowUpIcon className="size-4" />
            </button>
          </div>
        </form>
      </footer>
    </section>
  );
}

export default AiChatBlock;
