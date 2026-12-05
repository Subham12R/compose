"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { useEffect, useId, useMemo, useRef, useState, useSyncExternalStore } from "react";

export interface SearchItem {
  slug: string;
  name: string;
  group: string;
}

const MAX_RESULTS = 6;

const keycap =
  "bevel-btn inline-flex h-5 min-w-5 items-center justify-center rounded-[5px] px-1 font-sans text-[10.5px] leading-none font-medium text-zinc-500 dark:text-zinc-400";

const noopSubscribe = () => () => {};
const isMac = () => /Mac|iPhone|iPad/i.test(navigator.platform || navigator.userAgent);

function rank(item: SearchItem, q: string): number {
  const name = item.name.toLowerCase();
  if (name.startsWith(q)) return 0;
  if (name.split(/\s+/).some((w) => w.startsWith(q))) return 1;
  if (name.includes(q)) return 2;
  if (item.group.toLowerCase().includes(q) || item.slug.includes(q)) return 3;
  return -1;
}

/** Compact component search with a live results dropdown. "/" or ⌘K focuses it. */
export default function HeroSearch({ items }: { items: readonly SearchItem[] }) {
  const router = useRouter();
  const listId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const modKey = useSyncExternalStore(noopSubscribe, () => (isMac() ? "⌘" : "Ctrl"), () => "⌘");

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return items
      .map((item) => ({ item, score: rank(item, q) }))
      .filter((r) => r.score >= 0)
      .sort((a, b) => a.score - b.score || a.item.name.localeCompare(b.item.name))
      .slice(0, MAX_RESULTS)
      .map((r) => r.item);
  }, [items, query]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const target = e.target as HTMLElement | null;
      const typing = target?.closest("input, textarea, [contenteditable='true']");
      if ((e.key === "k" && (e.metaKey || e.ctrlKey)) || (e.key === "/" && !typing)) {
        e.preventDefault();
        inputRef.current?.focus();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const showList = open && query.trim().length > 0;

  function go(item: SearchItem) {
    setOpen(false);
    setQuery("");
    router.push(`/components/${item.slug}`);
  }

  return (
    <div className="relative w-full sm:w-72">
      <div className="bevel-surface flex w-full items-center gap-2 rounded-[10px] px-3 py-2">
        <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className="h-3.5 w-3.5 shrink-0 text-zinc-400 dark:text-zinc-500">
          <circle cx="7" cy="7" r="4.5" stroke="currentColor" strokeWidth="1.35" />
          <path d="m10.5 10.5 3 3" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" />
        </svg>
        <input
          ref={inputRef}
          type="text"
          role="combobox"
          aria-expanded={showList}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-label="Search components"
          placeholder={`Search ${items.length} components`}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setActive(0);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => window.setTimeout(() => setOpen(false), 120)}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") {
              e.preventDefault();
              setActive((a) => Math.min(a + 1, results.length - 1));
            } else if (e.key === "ArrowUp") {
              e.preventDefault();
              setActive((a) => Math.max(a - 1, 0));
            } else if (e.key === "Enter") {
              const pick = results[active];
              if (pick) go(pick);
              else if (query.trim()) router.push("/components");
            } else if (e.key === "Escape") {
              setOpen(false);
              inputRef.current?.blur();
            }
          }}
          className="w-full bg-transparent text-xs text-zinc-900 placeholder:text-zinc-400 focus:outline-none dark:text-zinc-100 dark:placeholder:text-zinc-500"
        />
        <span aria-hidden="true" className="hidden shrink-0 items-center gap-1 sm:inline-flex">
          <kbd className={keycap}>{modKey}</kbd>
          <kbd className={keycap}>K</kbd>
        </span>
      </div>

      {showList && (
        <ul
          id={listId}
          role="listbox"
          className="bevel-surface absolute inset-x-0 top-full z-30 mt-1.5 overflow-hidden rounded-[10px] !bg-white p-1 text-xs dark:!bg-[#151518]"
        >
          {results.length === 0 ? (
            <li className="px-2.5 py-2 text-zinc-500 dark:text-zinc-400">No matches</li>
          ) : (
            results.map((item, i) => (
              <li key={item.slug} role="option" aria-selected={i === active}>
                <Link
                  href={`/components/${item.slug}`}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => {
                    setOpen(false);
                    setQuery("");
                  }}
                  onMouseEnter={() => setActive(i)}
                  className={`flex items-center justify-between gap-3 rounded-[7px] px-2.5 py-1.5 ${
                    i === active
                      ? "bg-black/[0.05] text-zinc-950 dark:bg-white/[0.07] dark:text-zinc-50"
                      : "text-zinc-700 dark:text-zinc-300"
                  }`}
                >
                  <span className="truncate font-medium">{item.name}</span>
                  <span className="shrink-0 text-[10.5px] text-zinc-400 dark:text-zinc-500">{item.group}</span>
                </Link>
              </li>
            ))
          )}
        </ul>
      )}
    </div>
  );
}
