"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpIcon, CheckIcon } from "@/components/ui/icons";
import { cn } from "@/lib/utils";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  citation?: string;
}

const MODELS = ["Compose Pro", "Compose Fast", "Claude Sonnet"] as const;

const INITIAL_MESSAGES: readonly ChatMessage[] = [
  {
    id: "m1",
    role: "user",
    content: "How should we structure concentric radius geometry for nested cards?",
  },
  {
    id: "m2",
    role: "assistant",
    content:
      "Keep outerRadius minus padding equal to innerRadius. For a 14px outer bevel with p-1 (4px), pair an inner radius of 10px so highlight catchlights stay visually equidistant around every corner.",
    citation: "compose.subham12r.dev/docs/geometry",
  },
];

const QUICK_PROMPTS = [
  "Audit dark contrast",
  "Suggest bevel spacing",
  "Explain glass refraction",
] as const;

function buildReply(prompt: string, model: string): string {
  const lower = prompt.toLowerCase();
  if (lower.includes("contrast") || lower.includes("dark")) {
    return `${model}: Pair white/[0.08] hairlines with bg-zinc-900/80 surfaces and maintain >= 4.5:1 foreground contrast across muted captions.`;
  }
  if (lower.includes("glass") || lower.includes("refract")) {
    return `${model}: Clamp the bevel width under 46% of the element's minor axis so the C2 heightfield curves smoothly without diagonal miter creases.`;
  }
  return `${model}: Applied 16px outer shell, 4px inset gap, and cubic-bezier(0.22, 1, 0.36, 1) transitions so interactive states settle cleanly.`;
}

export function AiChatBlock() {
  const [messages, setMessages] = useState<ChatMessage[]>([...INITIAL_MESSAGES]);
  const [input, setInput] = useState("");
  const [modelIdx, setModelIdx] = useState(0);
  const [thinking, setThinking] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const feedRef = useRef<HTMLDivElement | null>(null);
  const replyTimerRef = useRef<number | null>(null);
  const copyTimerRef = useRef<number | null>(null);
  const nextIdRef = useRef(3);

  useEffect(() => {
    return () => {
      if (replyTimerRef.current !== null) {
        window.clearTimeout(replyTimerRef.current);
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
    setThinking(true);
    scrollFeedToBottom();

    const activeModel = MODELS[modelIdx];
    replyTimerRef.current = window.setTimeout(() => {
      const assistantId = `a-${nextIdRef.current++}`;
      const assistantMsg: ChatMessage = {
        id: assistantId,
        role: "assistant",
        content: buildReply(trimmed, activeModel),
        citation: "compose.subham12r.dev/tokens",
      };
      setMessages((prev) => [...prev, assistantMsg]);
      setThinking(false);
      scrollFeedToBottom();
    }, 650);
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
    setThinking(false);
    setMessages([...INITIAL_MESSAGES]);
    setInput("");
  }

  return (
    <div className="flex min-h-[480px] w-full flex-col overflow-hidden rounded-[12px] border border-black/[0.08] bg-white shadow-sm dark:border-white/[0.08] dark:bg-[#111114]">
      {/* Chat Header */}
      <header className="flex items-center justify-between gap-3 border-b border-black/[0.06] px-4 py-3 dark:border-white/[0.08]">
        <div className="flex items-center gap-2.5">
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-zinc-950 font-mono text-[10px] font-bold text-white dark:bg-zinc-100 dark:text-zinc-950">
            AI
          </span>
          <div>
            <h3 className="text-xs font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
              Design System Assistant
            </h3>
            <p className="font-mono text-[10px] text-zinc-500 dark:text-zinc-400">
              {thinking ? "Synthesizing response..." : "Ready in workspace"}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setModelIdx((i) => (i + 1) % MODELS.length)}
            className="bevel-pill cursor-pointer rounded-full px-2.5 py-1 font-mono text-[10px] text-zinc-700 transition-colors hover:text-zinc-950 dark:text-zinc-300 dark:hover:text-white"
          >
            {MODELS[modelIdx]}
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="bevel-btn cursor-pointer rounded-full px-2.5 py-1 text-[11px] font-medium text-zinc-700 dark:text-zinc-200"
          >
            New chat
          </button>
        </div>
      </header>

      {/* Scrollable Conversation Thread */}
      <div
        ref={feedRef}
        className="code-scroll flex-1 space-y-4 overflow-y-auto px-4 py-5 sm:px-6"
      >
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={cn(
              "ai-fade-up flex flex-col gap-1.5",
              msg.role === "user" ? "items-end" : "items-start"
            )}
          >
            <div
              className={cn(
                "max-w-[85%] rounded-[14px] px-3.5 py-2.5 text-xs leading-relaxed sm:max-w-[78%] sm:text-[13px]",
                msg.role === "user"
                  ? "bg-zinc-950 text-white dark:bg-zinc-100 dark:text-zinc-950"
                  : "bevel-well text-zinc-800 dark:text-zinc-200"
              )}
            >
              {msg.content}
            </div>

            {msg.role === "assistant" && (
              <div className="flex items-center gap-2 px-1">
                {msg.citation && (
                  <span className="bevel-pill rounded-full px-2 py-0.5 font-mono text-[10px] text-zinc-500 dark:text-zinc-400">
                    {msg.citation}
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => handleCopyMessage(msg)}
                  className="inline-flex cursor-pointer items-center gap-1 font-mono text-[10px] text-zinc-400 transition-colors hover:text-zinc-800 dark:text-zinc-500 dark:hover:text-zinc-200"
                >
                  {copiedId === msg.id ? (
                    <>
                      <CheckIcon className="h-2.5 w-2.5 text-emerald-500" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <span>Copy</span>
                  )}
                </button>
              </div>
            )}
          </div>
        ))}

        {thinking && (
          <div className="ai-fade-up flex items-center gap-2 px-1">
            <span className="flex items-center gap-1 rounded-full bg-black/[0.05] px-3 py-1.5 dark:bg-white/[0.06]">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-zinc-500" />
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-zinc-500 [animation-delay:150ms]" />
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-zinc-500 [animation-delay:300ms]" />
            </span>
          </div>
        )}
      </div>

      {/* Prompt Composer Footer */}
      <div className="border-t border-black/[0.06] bg-zinc-50/70 p-3 sm:p-4 dark:border-white/[0.08] dark:bg-[#151519]">
        {input.length === 0 && (
          <div className="mb-2.5 flex flex-wrap gap-1.5">
            {QUICK_PROMPTS.map((suggestion) => (
              <button
                key={suggestion}
                type="button"
                onClick={() => handleSend(suggestion)}
                className="bevel-pill cursor-pointer rounded-full px-2.5 py-1 text-[10px] font-medium text-zinc-600 transition-colors hover:text-zinc-950 dark:text-zinc-300 dark:hover:text-white"
              >
                {suggestion}
              </button>
            ))}
          </div>
        )}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="bevel-surface flex items-center gap-2 rounded-[12px] px-3 py-2"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask anything about tokens, layout, or motion..."
            aria-label="Message assistant"
            className="min-w-0 flex-1 bg-transparent text-xs text-zinc-950 placeholder:text-zinc-400 focus:outline-none sm:text-[13px] dark:text-zinc-100 dark:placeholder:text-zinc-500"
          />
          <button
            type="submit"
            disabled={!input.trim() || thinking}
            aria-label="Send message"
            className="bevel-btn-primary flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ArrowUpIcon className="h-3.5 w-3.5" />
          </button>
        </form>
      </div>
    </div>
  );
}

export default AiChatBlock;
