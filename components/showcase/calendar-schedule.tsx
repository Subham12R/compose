"use client";

import { useRef, useState, type FormEvent } from "react";
import { CalendarDays, ChevronLeft, ChevronRight, Plus, X } from "lucide-react";
import { appleButton, appleMuted, appleOuter, appleSegment, appleSegmented, appleSurface } from "./apple-surface";

type View = "Week" | "Work week" | "Day";
type Tone = "blue" | "green" | "violet" | "coral";
export interface ScheduleEvent { id: string; day: string; title: string; start: number; duration: number; tone: Tone }

const DAY = 86_400_000;
const HOUR_HEIGHT = 46;
const ANCHOR = Date.UTC(2026, 10, 9);
const VIEWS: readonly View[] = ["Week", "Work week", "Day"];
const COLORS: Record<Tone, { card: string; bar: string }> = {
  blue: {
    card: "bg-blue-500/12 text-blue-950 ring-1 ring-inset ring-blue-500/20 dark:bg-blue-500/16 dark:text-blue-100 dark:ring-blue-400/25",
    bar: "bg-blue-500 dark:bg-blue-400",
  },
  green: {
    card: "bg-emerald-500/12 text-emerald-950 ring-1 ring-inset ring-emerald-500/20 dark:bg-emerald-500/16 dark:text-emerald-100 dark:ring-emerald-400/25",
    bar: "bg-emerald-500 dark:bg-emerald-400",
  },
  violet: {
    card: "bg-violet-500/12 text-violet-950 ring-1 ring-inset ring-violet-500/20 dark:bg-violet-500/16 dark:text-violet-100 dark:ring-violet-400/25",
    bar: "bg-violet-500 dark:bg-violet-400",
  },
  coral: {
    card: "bg-rose-500/12 text-rose-950 ring-1 ring-inset ring-rose-500/20 dark:bg-rose-500/16 dark:text-rose-100 dark:ring-rose-400/25",
    bar: "bg-rose-500 dark:bg-rose-400",
  },
};
const fmt = (options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-US", { timeZone: "UTC", ...options });
const monthFormat = fmt({ month: "long", year: "numeric" });
const nameFormat = fmt({ weekday: "short" });
const fullFormat = fmt({ weekday: "long", month: "long", day: "numeric" });
const numberFormat = fmt({ day: "numeric" });
const keyOf = (time: number) => new Date(time).toISOString().slice(0, 10);
const monday = (time: number) => time - ((new Date(time).getUTCDay() + 6) % 7) * DAY;
const timeLabel = (minutes: number) => {
  const hour = Math.floor(minutes / 60);
  return `${hour % 12 || 12}:${String(minutes % 60).padStart(2, "0")} ${hour < 12 ? "AM" : "PM"}`;
};
const samples: readonly [number, string, number, number, Tone][] = [
  [0, "Studio standup", 540, 30, "violet"], [0, "Design direction", 600, 100, "blue"], [0, "Lunch with Jules", 735, 45, "green"],
  [1, "Prototype review", 570, 60, "blue"], [1, "Writing time", 690, 80, "green"],
  [2, "Studio standup", 540, 30, "violet"], [2, "Sprint planning", 590, 60, "violet"], [2, "Roadmap", 675, 50, "blue"],
  [3, "Leadership offsite", 555, 150, "blue"], [3, "Lunch", 735, 45, "green"],
  [4, "Release review", 570, 70, "blue"], [4, "Team retro", 730, 65, "coral"],
  [5, "Long run", 480, 60, "green"], [5, "Farmers market", 575, 75, "green"],
  [6, "Brunch", 660, 90, "green"],
];
const SAMPLE = samples.map(([day, title, start, duration, tone], index) => ({ id: String(index), day: keyOf(ANCHOR + day * DAY), title, start, duration, tone }));

export function CalendarSchedule({
  initialDate = "2026-11-09",
  initialEvents = SAMPLE,
  onEventsChange,
}: {
  initialDate?: string;
  initialEvents?: readonly ScheduleEvent[];
  onEventsChange?: (events: readonly ScheduleEvent[]) => void;
}) {
  const [view, setView] = useState<View>("Week");
  const [cursor, setCursor] = useState(() => Number.isFinite(Date.parse(initialDate)) ? Date.parse(initialDate) : ANCHOR);
  const [events, setEvents] = useState(initialEvents);
  const [editing, setEditing] = useState<ScheduleEvent | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const form = useRef<HTMLFormElement>(null);
  const firstDay = view === "Day" ? cursor : monday(cursor);
  const dates = Array.from({ length: view === "Day" ? 1 : view === "Work week" ? 5 : 7 }, (_, i) => firstDay + i * DAY);
  const picked = keyOf(cursor);

  function openEvent(event?: ScheduleEvent) {
    setEditing(event ?? null);
    const fields = form.current?.elements;
    if (fields) {
      (fields.namedItem("title") as HTMLInputElement).value = event?.title ?? "";
      (fields.namedItem("day") as HTMLInputElement).value = event?.day ?? picked;
      const start = event?.start ?? 540;
      (fields.namedItem("start") as HTMLInputElement).value = `${String(Math.floor(start / 60)).padStart(2, "0")}:${String(start % 60).padStart(2, "0")}`;
      (fields.namedItem("duration") as HTMLInputElement).value = String(event?.duration ?? 45);
    }
    dialog.current?.showModal();
  }

  function updateEvents(next: readonly ScheduleEvent[]) {
    setEvents(next);
    onEventsChange?.(next);
    dialog.current?.close();
  }

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const title = String(data.get("title")).trim();
    if (!title) {
      const input = event.currentTarget.elements.namedItem("title") as HTMLInputElement;
      input.setCustomValidity("Enter an event title.");
      input.reportValidity();
      return;
    }
    const [hour, minute] = String(data.get("start")).split(":").map(Number);
    const next = { id: editing?.id ?? crypto.randomUUID(), title, day: String(data.get("day")), start: hour * 60 + minute, duration: Number(data.get("duration")), tone: editing?.tone ?? "blue" } satisfies ScheduleEvent;
    setCursor(Date.parse(next.day));
    updateEvents([...events.filter((item) => item.id !== next.id), next]);
  }

  return (
    <section aria-label="Calendar schedule" className={`@container max-w-[980px] ${appleOuter}`}>
      <div className={`overflow-hidden ${appleSurface}`}>
        <header className="flex flex-wrap items-center justify-between gap-2 border-b border-black/[0.06] bg-black/[0.018] px-3.5 py-2.5 dark:border-white/[0.08] dark:bg-white/[0.025]">
          <h3 className="flex min-w-0 items-center gap-2 text-sm font-semibold tracking-[-0.015em]"><CalendarDays size={16} className="text-[#e45153]" /> <span aria-live="polite">{monthFormat.format(cursor)}</span></h3>
          <div className="flex flex-wrap items-center gap-1.5">
            <button type="button" className={appleButton} onClick={() => setCursor(Date.parse(new Date().toISOString().slice(0, 10)))}>Today</button>
            <button type="button" aria-label="Previous dates" className={`p-1.5 ${appleButton}`} onClick={() => setCursor((value) => value - (view === "Day" ? 1 : 7) * DAY)}><ChevronLeft size={14} /></button>
            <button type="button" aria-label="Next dates" className={`p-1.5 ${appleButton}`} onClick={() => setCursor((value) => value + (view === "Day" ? 1 : 7) * DAY)}><ChevronRight size={14} /></button>
            <div role="group" aria-label="Calendar view" className={appleSegmented}>
              {VIEWS.map((option) => <button type="button" className={appleSegment} aria-pressed={view === option} key={option} onClick={() => setView(option)}>{option}</button>)}
            </div>
            <button type="button" className="bevel-btn-primary inline-flex cursor-pointer items-center gap-1 rounded-full px-3 py-1.5 text-xs font-medium motion-safe:active:scale-[.97]" onClick={() => openEvent()}><Plus size={13} /> New event</button>
          </div>
        </header>
        <div className="grid @min-[650px]:grid-cols-[144px_minmax(0,1fr)]">
          <aside className="hidden border-r border-black/[0.06] bg-black/[0.018] px-3 py-4 @min-[650px]:block dark:border-white/[0.08] dark:bg-white/[0.02]">
            <p className="font-mono text-[10px] font-semibold tracking-[0.06em] uppercase text-zinc-500">Calendars</p>
            <ul className={`mt-3 space-y-2 text-xs ${appleMuted}`}>
              {[["Studio", "bg-blue-500"], ["Personal", "bg-emerald-500"], ["Team", "bg-violet-500"]].map(([name, color]) =>
                <li key={name} className="flex items-center gap-2 font-medium text-zinc-700 dark:text-zinc-300"><span className={`size-2 rounded-full ${color}`} />{name}</li>)}
            </ul>
            <label className={`mt-5 block text-[11px] font-medium ${appleMuted}`}>Jump to date
              <input type="date" value={picked} onChange={(event) => { if (event.target.value) setCursor(Date.parse(event.target.value)); }} className="bevel-well mt-1.5 w-full rounded-[8px] px-2 py-1 text-[10.5px] text-zinc-800 outline-none dark:text-zinc-200" />
            </label>
          </aside>
          <div className="max-h-[360px] min-w-0 overflow-auto">
            <div className="grid" style={{ gridTemplateColumns: `42px repeat(${dates.length}, minmax(72px, 1fr))` }}>
              <div className={`sticky top-0 z-10 grid place-items-center border-b border-black/[0.06] bg-white/95 font-mono text-[9px] backdrop-blur-sm dark:border-white/[0.08] dark:bg-zinc-900/95 ${appleMuted}`}>UTC</div>
              {dates.map((date) => (
                <button type="button" key={date} aria-label={fullFormat.format(date)} aria-pressed={date === cursor} onClick={() => setCursor(date)}
                  className="sticky top-0 z-10 flex cursor-pointer items-center justify-center gap-1 border-b border-l border-black/[0.06] bg-white/95 px-1 py-2 text-xs backdrop-blur-sm dark:border-white/[0.08] dark:bg-zinc-900/95">
                  <span className={appleMuted}>{nameFormat.format(date)}</span><span className={`grid size-5 place-items-center rounded-full font-semibold ${date === cursor ? "bg-[#e45153] text-white" : ""}`}>{numberFormat.format(date)}</span>
                </button>
              ))}
              <div className={`text-right font-mono text-[9px] tabular-nums ${appleMuted}`} aria-hidden="true">
                {Array.from({ length: 12 }, (_, i) => <div key={i} className="pr-1.5 pt-1" style={{ height: HOUR_HEIGHT }}>{timeLabel((i + 8) * 60).replace(":00", "")}</div>)}
              </div>
              {dates.map((date) => {
                const daily = events.filter((event) => event.day === keyOf(date)).sort((a, b) => a.start - b.start);
                const laneEnds: number[] = [];
                const positioned = daily.map((event) => {
                  const free = laneEnds.findIndex((end) => end <= event.start);
                  const lane = free === -1 ? laneEnds.length : free;
                  laneEnds[lane] = event.start + event.duration;
                  return { event, lane };
                });
                return (
                  <div key={date} className="relative border-l border-black/[0.06] dark:border-white/[0.08]" style={{ height: HOUR_HEIGHT * 12, backgroundImage: "repeating-linear-gradient(to bottom, transparent 0 45px, color-mix(in srgb, currentColor 7%, transparent) 45px 46px)" }}>
                    {positioned.map(({ event: entry, lane }) => (
                        <button type="button" key={entry.id} aria-label={`${entry.title}, ${timeLabel(entry.start)}`} onClick={() => openEvent(entry)}
                          className={`absolute cursor-pointer overflow-hidden rounded-[7px] py-0.5 pr-1.5 pl-2.5 text-left text-[10px] leading-tight hover:brightness-95 focus-visible:z-10 motion-safe:transition-[filter,scale] motion-safe:active:scale-[.97] ${COLORS[entry.tone].card}`}
                          style={{ top: (entry.start / 60 - 8) * HOUR_HEIGHT + 1, height: Math.min((20 * 60 - entry.start) / 60 * HOUR_HEIGHT, entry.duration / 60 * HOUR_HEIGHT) - 2, left: `calc(${lane / laneEnds.length * 100}% + 2px)`, width: `calc(${100 / laneEnds.length}% - 4px)` }}>
                          <span aria-hidden="true" className={`absolute inset-y-1 left-1 w-[2.5px] rounded-full ${COLORS[entry.tone].bar}`} />
                          <span className="block truncate font-semibold">{entry.title}</span>
                          {entry.duration >= 45 && <span className="block truncate opacity-70">{timeLabel(entry.start)}</span>}
                        </button>
                    ))}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
      <dialog ref={dialog} aria-label={editing ? "Edit event" : "New event"} className={`fixed inset-0 m-auto max-w-[min(350px,calc(100vw-24px))] bg-transparent p-0 backdrop:bg-black/35 backdrop:backdrop-blur-xs`}>
        <div className={appleOuter}>
          <form ref={form} onSubmit={save} className={`grid gap-2.5 p-4 [&_input]:mt-1 [&_input]:block [&_input]:w-full [&_input]:rounded-[9px] [&_input]:border [&_input]:border-zinc-400/25 [&_input]:bg-black/[0.025] [&_input]:px-2.5 [&_input]:py-1.5 [&_input]:text-xs [&_input]:outline-none dark:[&_input]:bg-white/[0.04] [&_label]:text-xs [&_label]:font-medium ${appleSurface}`}>
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-semibold">{editing ? "Edit event" : "New event"}</h4>
              <button type="button" className={`p-1.5 ${appleButton}`} aria-label="Close event editor" onClick={() => dialog.current?.close()}><X size={13} /></button>
            </div>
            <label>Title<input name="title" required maxLength={100} onInput={(event) => event.currentTarget.setCustomValidity("")} /></label>
            <label>Date<input name="day" type="date" required /></label>
            <div className="grid grid-cols-2 gap-2">
              <label>Starts (UTC)<input name="start" type="time" required min="08:00" max="19:45" /></label>
              <label>Duration (min)<input name="duration" type="number" required min="15" max="480" /></label>
            </div>
            <div className="mt-1 flex justify-end gap-2">
              {editing && <button type="button" className={appleButton} onClick={() => updateEvents(events.filter((entry) => entry.id !== editing.id))}>Delete</button>}
              <button type="submit" className="bevel-btn-primary cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-medium">Save event</button>
            </div>
          </form>
        </div>
      </dialog>
    </section>
  );
}
