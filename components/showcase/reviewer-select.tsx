"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import GeniePopover from "@/components/ui/genie-popover";
import SegmentedTabs from "@/components/ui/segmented-tabs";
import { cn } from "@/lib/utils";

export type ReviewerPickerMode = "genie" | "input";

export interface ReviewerPerson {
  id: string;
  name: string;
  role: string;
  initials: string;
  badgeBg: string;
  badgeFg: string;
  /** Optional inline SVG portrait motif so avatars render offline & crisp at any DPI */
  portraitColors?: readonly [string, string, string];
}

export const DEFAULT_REVIEWERS: readonly ReviewerPerson[] = [
  {
    id: "aisha",
    name: "Aisha Khan",
    role: "Security engineer",
    initials: "AK",
    badgeBg: "bg-[#115e59]",
    badgeFg: "text-teal-100",
  },
  {
    id: "anika",
    name: "Anika Patel",
    role: "Product manager",
    initials: "AP",
    badgeBg: "bg-[#6b2128]",
    badgeFg: "text-rose-100",
  },
  {
    id: "elena",
    name: "Elena Petrova",
    role: "Staff frontend",
    initials: "EP",
    badgeBg: "bg-[#991b1b]",
    badgeFg: "text-orange-100",
    portraitColors: ["#dc2626", "#fb923c", "#fde68a"],
  },
  {
    id: "hiro",
    name: "Hiro Tanaka",
    role: "Runtime architect",
    initials: "HT",
    badgeBg: "bg-[#b91c1c]",
    badgeFg: "text-amber-100",
    portraitColors: ["#ef4444", "#1e293b", "#facc15"],
  },
  {
    id: "leila",
    name: "Leila Haddad",
    role: "Design systems",
    initials: "LH",
    badgeBg: "bg-[#78350f]",
    badgeFg: "text-amber-100",
    portraitColors: ["#f59e0b", "#78350f", "#fef3c7"],
  },
  {
    id: "sophie",
    name: "Sophie Laurent",
    role: "Researcher",
    initials: "SL",
    badgeBg: "bg-[#3730a3]",
    badgeFg: "text-indigo-100",
    portraitColors: ["#6366f1", "#312e81", "#c7d2fe"],
  },
  {
    id: "marcus",
    name: "Marcus Vance",
    role: "Principal engineer",
    initials: "MV",
    badgeBg: "bg-[#27272a]",
    badgeFg: "text-zinc-200",
  },
  {
    id: "samuel",
    name: "Samuel Adeyemi",
    role: "Engineering manager",
    initials: "SA",
    badgeBg: "bg-[#312e81]",
    badgeFg: "text-indigo-200",
  },
  {
    id: "sofia",
    name: "Sofia Alvarez",
    role: "Designer",
    initials: "SO",
    badgeBg: "bg-[#9a3412]",
    badgeFg: "text-orange-100",
    portraitColors: ["#ea580c", "#431407", "#fed7aa"],
  },
  {
    id: "tomas",
    name: "Tomás Silva",
    role: "Engineer",
    initials: "TS",
    badgeBg: "bg-[#4c1d95]",
    badgeFg: "text-violet-200",
  },
  {
    id: "viktor",
    name: "Viktor Novak",
    role: "Design lead",
    initials: "VN",
    badgeBg: "bg-[#14532d]",
    badgeFg: "text-emerald-200",
  },
  {
    id: "yuki",
    name: "Yuki Nakamura",
    role: "Systems engineer",
    initials: "YN",
    badgeBg: "bg-[#1e3a8a]",
    badgeFg: "text-sky-200",
  },
];

const INITIAL_SELECTED_IDS = [
  "aisha",
  "anika",
  "elena",
  "hiro",
  "leila",
  "sophie",
] as const;

const MODE_OPTIONS: readonly { id: ReviewerPickerMode; label: string }[] = [
  { id: "genie", label: "Genie Dropdown" },
  { id: "input", label: "Input Bar" },
];

function PersonAvatar({
  person,
  size = "md",
}: {
  person: ReviewerPerson;
  size?: "sm" | "md";
}) {
  const cls = size === "sm" ? "h-4.5 w-4.5 text-[8.5px]" : "h-7 w-7 text-[10.5px]";

  if (person.portraitColors) {
    const [bg1, bg2, skin] = person.portraitColors;
    return (
      <span
        aria-hidden="true"
        className={cn(
          "relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full ring-1 ring-white/15",
          cls
        )}
        style={{ background: `linear-gradient(135deg, ${bg1}, ${bg2})` }}
      >
        <svg viewBox="0 0 24 24" className="h-full w-full">
          <circle cx="12" cy="9.2" r="4.3" fill={skin} />
          <path
            d="M4.5 22c1.2-4.6 4.2-6.8 7.5-6.8s6.3 2.2 7.5 6.8"
            fill={skin}
            opacity="0.9"
          />
        </svg>
      </span>
    );
  }

  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full font-mono font-semibold tracking-tight",
        cls,
        person.badgeBg,
        person.badgeFg
      )}
    >
      {person.initials}
    </span>
  );
}

export interface ReviewerSelectProps {
  people?: readonly ReviewerPerson[];
  defaultSelectedIds?: readonly string[];
  mode?: ReviewerPickerMode;
  defaultOpen?: boolean;
  compact?: boolean;
}

export function ReviewerSelect({
  people = DEFAULT_REVIEWERS,
  defaultSelectedIds = INITIAL_SELECTED_IDS,
  mode = "genie",
  defaultOpen = true,
  compact = false,
}: ReviewerSelectProps) {
  const inputId = useId();
  const listboxId = useId();

  const [selectedIds, setSelectedIds] = useState<string[]>([...defaultSelectedIds]);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(defaultOpen && !compact);
  const [activeIdx, setActiveIdx] = useState<number>(3); // Highlights Sophie Laurent initially like reference

  const rootRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const scrollListRef = useRef<HTMLDivElement | null>(null);

  const selectedPeople = useMemo(
    () =>
      selectedIds
        .map((id) => people.find((p) => p.id === id))
        .filter((p): p is ReviewerPerson => Boolean(p)),
    [people, selectedIds]
  );

  const filteredPeople = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      // Order list so Samuel, Sofia, Sophie, Tomas, Viktor, Yuki appear right in view
      const featuredOrder = [
        "marcus",
        "samuel",
        "sofia",
        "sophie",
        "tomas",
        "viktor",
        "yuki",
        "aisha",
        "anika",
        "elena",
        "hiro",
        "leila",
      ];
      return [...people].sort((a, b) => {
        const ia = featuredOrder.indexOf(a.id);
        const ib = featuredOrder.indexOf(b.id);
        return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
      });
    }
    return people.filter(
      (p) =>
        p.name.toLowerCase().includes(q) || p.role.toLowerCase().includes(q)
    );
  }, [people, query]);

  useEffect(() => {
    if (!open || compact) return;
    const onPointerDown = (e: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open, compact]);

  // Center initial scroll slightly so top & bottom fade masks show just like the reference screenshot
  useEffect(() => {
    const el = scrollListRef.current;
    if (el && open && !query) {
      el.scrollTop = 28;
    }
  }, [open, query]);

  function togglePerson(id: string) {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
    setQuery("");
    if (!compact) {
      inputRef.current?.focus({ preventScroll: true });
    }
  }

  function removeChip(id: string) {
    setSelectedIds((prev) => prev.filter((item) => item !== id));
    if (!compact) {
      inputRef.current?.focus({ preventScroll: true });
    }
  }

  function handleInputKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Backspace" && query.length === 0 && selectedIds.length > 0) {
      e.preventDefault();
      setSelectedIds((prev) => prev.slice(0, -1));
      return;
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (!open) setOpen(true);
      else if (filteredPeople.length > 0) {
        setActiveIdx((i) => (i + 1) % filteredPeople.length);
      }
      return;
    }
    if (e.key === "ArrowUp") {
      e.preventDefault();
      if (!open) setOpen(true);
      else if (filteredPeople.length > 0) {
        setActiveIdx(
          (i) => (i - 1 + filteredPeople.length) % filteredPeople.length
        );
      }
      return;
    }
    if (e.key === "Enter" && open && filteredPeople[activeIdx]) {
      e.preventDefault();
      togglePerson(filteredPeople[activeIdx].id);
      return;
    }
    if (e.key === "Escape" && open) {
      e.preventDefault();
      e.stopPropagation();
      setOpen(false);
    }
  }

  if (compact) {
    // Non-interactive static thumbnail safe inside <Link> directory cards
    return (
      <div className="w-full max-w-[340px] rounded-[12px] border border-black/[0.08] bg-zinc-950 p-3 text-left text-zinc-100 shadow-md">
        <p className="mb-1.5 text-[11px] font-medium text-zinc-300">Reviewers</p>
        <div className="flex flex-wrap gap-1 rounded-[9px] border border-white/15 bg-zinc-900/90 p-1.5">
          {selectedPeople.slice(0, 4).map((person) => (
            <span
              key={person.id}
              className="inline-flex items-center gap-1 rounded-full bg-white/[0.08] py-0.5 pr-1.5 pl-0.5 text-[10px] font-medium text-zinc-100"
            >
              <PersonAvatar person={person} size="sm" />
              <span>{person.name}</span>
              <span className="opacity-50">×</span>
            </span>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div
      ref={rootRef}
      className="relative mx-auto w-full max-w-[380px] text-left"
    >
      {/* Field Header */}
      <div className="mb-2 flex items-center justify-between">
        <label
          htmlFor={inputId}
          className="text-[13px] font-medium tracking-tight text-zinc-900 dark:text-zinc-100"
        >
          Reviewers
        </label>
        <span className="font-mono text-[10.5px] text-zinc-400 tabular-nums dark:text-zinc-500">
          {selectedIds.length} assigned
        </span>
      </div>

      {/* Multi-Chip Tag Input Bar */}
      <div
        onClick={() => {
          setOpen(true);
          inputRef.current?.focus({ preventScroll: true });
        }}
        className={cn(
          "relative flex min-h-[44px] cursor-text items-start justify-between gap-2 rounded-[11px] border bg-white px-2.5 py-2 transition-[border-color,box-shadow] duration-200 dark:bg-[#141414]",
          open
            ? "border-zinc-900/35 shadow-[0_0_0_3px_rgba(24,24,27,0.06)] dark:border-white/25 dark:shadow-[0_0_0_3px_rgba(255,255,255,0.05)]"
            : "border-black/[0.1] hover:border-black/[0.18] dark:border-white/[0.12] dark:hover:border-white/[0.2]"
        )}
      >
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-1.5">
          {selectedPeople.map((person) => (
            <span
              key={person.id}
              className="micro-pop inline-flex items-center gap-1.5 rounded-full border border-black/[0.06] bg-zinc-100 py-[3px] pr-2 pl-1 text-[11.5px] font-medium text-zinc-900 dark:border-white/[0.08] dark:bg-[#222222] dark:text-zinc-100"
            >
              <PersonAvatar person={person} size="sm" />
              <span className="truncate">{person.name}</span>
              <button
                type="button"
                aria-label={`Remove ${person.name}`}
                onClick={(e) => {
                  e.stopPropagation();
                  removeChip(person.id);
                }}
                className="ml-0.5 flex h-3.5 w-3.5 cursor-pointer items-center justify-center rounded-full text-zinc-400 transition-colors hover:bg-black/10 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-white/15 dark:hover:text-white"
              >
                <svg aria-hidden="true" viewBox="0 0 12 12" fill="none" className="h-2.5 w-2.5">
                  <path d="M3 3l6 6M9 3 3 9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                </svg>
              </button>
            </span>
          ))}

          <input
            ref={inputRef}
            id={inputId}
            role="combobox"
            aria-expanded={open}
            aria-controls={listboxId}
            aria-autocomplete="list"
            value={query}
            onFocus={() => setOpen(true)}
            onChange={(e) => {
              setQuery(e.target.value);
              setOpen(true);
              setActiveIdx(0);
            }}
            onKeyDown={handleInputKeyDown}
            placeholder={selectedPeople.length === 0 ? "Add reviewers..." : ""}
            className="min-w-[64px] flex-1 bg-transparent py-0.5 text-xs text-zinc-950 outline-none placeholder:text-zinc-400 dark:text-zinc-50 dark:placeholder:text-zinc-500"
          />
        </div>

        {/* Chevron Toggle */}
        <button
          type="button"
          aria-label={open ? "Close reviewers menu" : "Open reviewers menu"}
          onClick={(e) => {
            e.stopPropagation();
            setOpen((o) => !o);
          }}
          className="mt-0.5 flex h-5 w-5 shrink-0 cursor-pointer items-center justify-center rounded-md text-zinc-400 transition-colors hover:text-zinc-900 dark:hover:text-zinc-100"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 16 16"
            fill="none"
            className={cn(
              "h-3.5 w-3.5 transition-transform duration-250 ease-[cubic-bezier(0.22,1,0.36,1)]",
              open ? "rotate-180" : "rotate-0"
            )}
          >
            <path
              d="M4 6.25 8 10.25l4-4"
              stroke="currentColor"
              strokeWidth="1.45"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      </div>

      {/* Dropdown Directory (Genie S-Curve Funnel or Standard Crisp Combobox) */}
      <div className="min-h-[268px] pt-2">
        <GeniePopover
          id={listboxId}
          open={open}
          direction="down"
          anchorAlign="right"
          neckWidth={44}
          durationMs={420}
          disabledGenie={mode === "input"}
          role="listbox"
          ariaLabel="Available reviewers"
          className="w-full overflow-hidden rounded-[13px] border border-black/[0.08] bg-white shadow-[0_18px_40px_-14px_rgba(0,0,0,0.16)] dark:border-white/[0.1] dark:bg-[#141414] dark:shadow-[0_22px_48px_-12px_rgba(0,0,0,0.75)]"
        >
          <div
            ref={scrollListRef}
            style={{
              maskImage:
                "linear-gradient(to bottom, transparent 0px, black 18px, black calc(100% - 18px), transparent 100%)",
              WebkitMaskImage:
                "linear-gradient(to bottom, transparent 0px, black 18px, black calc(100% - 18px), transparent 100%)",
            }}
            className="max-h-[252px] overflow-y-auto px-2 py-2.5"
          >
            {filteredPeople.map((person, idx) => {
              const isSelected = selectedIds.includes(person.id);
              const isHighlighted = idx === activeIdx;

              return (
                <button
                  key={person.id}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onMouseEnter={() => setActiveIdx(idx)}
                  onClick={() => togglePerson(person.id)}
                  className={cn(
                    "flex w-full cursor-pointer items-center justify-between gap-3 rounded-[9px] px-2.5 py-2 text-left transition-colors",
                    isHighlighted
                      ? "bg-zinc-900/[0.055] dark:bg-white/[0.075]"
                      : "hover:bg-zinc-900/[0.03] dark:hover:bg-white/[0.04]"
                  )}
                >
                  <span className="flex min-w-0 items-center gap-2.5">
                    <PersonAvatar person={person} size="md" />
                    <span className="min-w-0">
                      <span className="block truncate text-[13px] font-medium text-zinc-900 dark:text-zinc-100">
                        {person.name}
                      </span>
                      <span className="block truncate text-[11.5px] text-zinc-500 dark:text-zinc-400">
                        {person.role}
                      </span>
                    </span>
                  </span>

                  {isSelected && (
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 16 16"
                      fill="none"
                      className="h-4 w-4 shrink-0 text-zinc-800 dark:text-zinc-200"
                    >
                      <path
                        d="M3.25 8.5 6.5 11.75 12.75 4.75"
                        stroke="currentColor"
                        strokeWidth="1.55"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  )}
                </button>
              );
            })}

            {filteredPeople.length === 0 && (
              <p className="py-8 text-center text-xs text-zinc-500">
                No reviewers matching “{query}”
              </p>
            )}
          </div>
        </GeniePopover>
      </div>
    </div>
  );
}

export function ReviewerSelectDemo({
  compact = false,
  switcher = true,
  initialMode = "genie",
}: {
  compact?: boolean;
  switcher?: boolean;
  initialMode?: ReviewerPickerMode;
}) {
  const [mode, setMode] = useState<ReviewerPickerMode>(initialMode);

  if (compact) {
    return <ReviewerSelect compact />;
  }

  return (
    <div className="flex w-full flex-col items-center gap-4">
      {switcher && (
        <SegmentedTabs
          options={MODE_OPTIONS}
          value={mode}
          onChange={setMode}
          ariaLabel="Reviewer dropdown style"
        />
      )}
      <ReviewerSelect key={mode} mode={mode} defaultOpen />
    </div>
  );
}

export default ReviewerSelect;
