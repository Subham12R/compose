"use client";

import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
} from "react";
import { AnimatedButton, AnimatedButtonStyles } from "./animated-buttons";
import { createIcon } from "@/components/ui/compose-icons";

const CalendarClock = createIcon("calendar", { strokeWidth: 2, animate: false });
const Check = createIcon("check", { strokeWidth: 2, animate: false });
const ChevronDown = createIcon("chevron-down", { strokeWidth: 2, animate: false });
const ChevronLeft = createIcon("chevron-left", { strokeWidth: 2, animate: false });
const ChevronRight = createIcon("chevron-right", { strokeWidth: 2, animate: false });
const Plus = createIcon("plus", { strokeWidth: 2, animate: false });

/* -------------------------------------------------------------------------- */
/* Types + date helpers                                                        */
/* -------------------------------------------------------------------------- */

export type EventColor = "sky" | "violet" | "amber" | "emerald" | "rose" | "zinc";
export type CalendarView = "month" | "week";

export interface CalendarEvent {
  id: string;
  title: string;
  start: Date;
  /** Defaults to one hour after start. Use for multi-day spans too. */
  end?: Date;
  allDay?: boolean;
  color?: EventColor;
  /** Struck through and dimmed. */
  cancelled?: boolean;
}

const DAY = 86_400_000;
const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;
const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
] as const;

const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const sameDay = (a: Date, b: Date) =>
  a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
const dayIndex = (d: Date) => Math.round(startOfDay(d).getTime() / DAY);
const startOfWeek = (d: Date) => addDays(startOfDay(d), -d.getDay());
const eventEnd = (e: CalendarEvent) => e.end ?? new Date(e.start.getTime() + 60 * 60 * 1000);
/** Last calendar day the event touches (an end at exactly midnight belongs to the day before). */
const lastDay = (e: CalendarEvent) => {
  const end = eventEnd(e);
  const back = end.getHours() === 0 && end.getMinutes() === 0 && end > e.start ? 1 : 0;
  return addDays(startOfDay(end), -back);
};
const isMultiDay = (e: CalendarEvent) => dayIndex(lastDay(e)) > dayIndex(e.start);

export function formatEventTime(d: Date) {
  const h = d.getHours();
  const m = d.getMinutes();
  const h12 = h % 12 || 12;
  return `${h12}${m ? `:${String(m).padStart(2, "0")}` : ""}${h < 12 ? "am" : "pm"}`;
}

const CHIP: Record<EventColor, { chip: string; time: string; block: string }> = {
  sky: {
    chip: "bg-sky-100 text-sky-900 ring-sky-900/10 dark:bg-sky-400/15 dark:text-sky-100 dark:ring-sky-300/10",
    time: "text-sky-700/70 dark:text-sky-200/60",
    block: "border-l-sky-500 dark:border-l-sky-400",
  },
  violet: {
    chip: "bg-violet-100 text-violet-900 ring-violet-900/10 dark:bg-violet-400/15 dark:text-violet-100 dark:ring-violet-300/10",
    time: "text-violet-700/70 dark:text-violet-200/60",
    block: "border-l-violet-500 dark:border-l-violet-400",
  },
  amber: {
    chip: "bg-amber-100 text-amber-950 ring-amber-900/10 dark:bg-amber-400/15 dark:text-amber-100 dark:ring-amber-300/10",
    time: "text-amber-800/70 dark:text-amber-200/60",
    block: "border-l-amber-500 dark:border-l-amber-400",
  },
  emerald: {
    chip: "bg-emerald-100 text-emerald-900 ring-emerald-900/10 dark:bg-emerald-400/15 dark:text-emerald-100 dark:ring-emerald-300/10",
    time: "text-emerald-700/70 dark:text-emerald-200/60",
    block: "border-l-emerald-500 dark:border-l-emerald-400",
  },
  rose: {
    chip: "bg-rose-100 text-rose-900 ring-rose-900/10 dark:bg-rose-400/15 dark:text-rose-100 dark:ring-rose-300/10",
    time: "text-rose-700/70 dark:text-rose-200/60",
    block: "border-l-rose-500 dark:border-l-rose-400",
  },
  zinc: {
    chip: "bg-zinc-100 text-zinc-900 ring-zinc-900/10 dark:bg-white/10 dark:text-zinc-100 dark:ring-white/10",
    time: "text-zinc-500 dark:text-zinc-400",
    block: "border-l-zinc-500 dark:border-l-zinc-400",
  },
};

const EC_STYLES = `
.ec-chip{transition:transform 220ms cubic-bezier(.34,1.56,.64,1),filter 180ms ease,box-shadow 180ms ease;}
.ec-chip:hover{transform:translateY(-1px);filter:brightness(1.04);box-shadow:0 6px 14px -8px rgba(0,0,0,.45);}
.ec-chip:active{transform:scale(.97);}
.ec-pop{animation:ec-pop 420ms cubic-bezier(.34,1.56,.64,1) both;}
@keyframes ec-pop{from{opacity:0;transform:scale(.6) translateY(4px)}to{opacity:1;transform:none}}
.ec-grid-next{animation:ec-in-next 360ms cubic-bezier(.22,1,.36,1) both;}
.ec-grid-prev{animation:ec-in-prev 360ms cubic-bezier(.22,1,.36,1) both;}
@keyframes ec-in-next{from{opacity:0;transform:translateX(18px);filter:blur(3px)}to{opacity:1;transform:none;filter:none}}
@keyframes ec-in-prev{from{opacity:0;transform:translateX(-18px);filter:blur(3px)}to{opacity:1;transform:none;filter:none}}
.ec-menu{animation:ec-menu 200ms cubic-bezier(.22,1,.36,1) both;transform-origin:top right;}
@keyframes ec-menu{from{opacity:0;transform:scale(.94) translateY(-4px)}to{opacity:1;transform:none}}
.ec-today{animation:ec-today 2.6s ease-in-out infinite;}
@keyframes ec-today{0%,100%{box-shadow:0 0 0 0 rgba(161,161,170,.0)}50%{box-shadow:0 0 0 4px rgba(161,161,170,.18)}}
.ec-now{animation:ec-now 1.8s ease-in-out infinite;}
@keyframes ec-now{0%,100%{transform:scale(1)}50%{transform:scale(1.35)}}
@media (prefers-reduced-motion: reduce){.ec-chip,.ec-pop,.ec-grid-next,.ec-grid-prev,.ec-menu,.ec-today,.ec-now{animation:none!important;transition:none!important;}}
`;

/* Today, read on the client only (server renders the fallback, no mismatch). */
const subscribeNoop = () => () => {};
const todayKey = () => {
  const d = new Date();
  return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
};
function useTodayKey() {
  return useSyncExternalStore(subscribeNoop, todayKey, () => null);
}
const keyToDate = (k: string) => {
  const [y, m, d] = k.split("-").map(Number);
  return new Date(y, m, d);
};

/* -------------------------------------------------------------------------- */
/* Lane layout for a week row                                                  */
/* -------------------------------------------------------------------------- */

interface Segment {
  event: CalendarEvent;
  startCol: number;
  endCol: number;
  lane: number;
  continuesBefore: boolean;
  continuesAfter: boolean;
}

function layoutWeek(weekStart: Date, events: readonly CalendarEvent[]): Segment[] {
  const ws = dayIndex(weekStart);
  const segs = events
    .map((event) => {
      const s = dayIndex(event.start);
      const e = dayIndex(lastDay(event));
      if (e < ws || s > ws + 6) return null;
      return {
        event,
        startCol: Math.max(0, s - ws),
        endCol: Math.min(6, e - ws),
        lane: 0,
        continuesBefore: s < ws,
        continuesAfter: e > ws + 6,
      };
    })
    .filter((x): x is Segment => x !== null)
    .sort(
      (a, b) =>
        a.startCol - b.startCol ||
        b.endCol - b.startCol - (a.endCol - a.startCol) ||
        Number(!!b.event.allDay) - Number(!!a.event.allDay) ||
        a.event.start.getTime() - b.event.start.getTime(),
    );

  const lanes: boolean[][] = [];
  for (const seg of segs) {
    let lane = 0;
    for (;;) {
      lanes[lane] ??= Array(7).fill(false);
      let free = true;
      for (let c = seg.startCol; c <= seg.endCol; c++) if (lanes[lane][c]) free = false;
      if (free) break;
      lane++;
    }
    for (let c = seg.startCol; c <= seg.endCol; c++) lanes[lane][c] = true;
    seg.lane = lane;
  }
  return segs;
}

/* -------------------------------------------------------------------------- */
/* Pieces                                                                      */
/* -------------------------------------------------------------------------- */

function EventChip({
  seg,
  fresh,
  onClick,
  style,
}: {
  seg: Segment;
  fresh: boolean;
  onClick?: (e: CalendarEvent) => void;
  style?: CSSProperties;
}) {
  const { event } = seg;
  const tone = CHIP[event.color ?? "zinc"];
  const rounded = `${seg.continuesBefore ? "rounded-l-[2px]" : "rounded-l-[6px]"} ${
    seg.continuesAfter ? "rounded-r-[2px]" : "rounded-r-[6px]"
  }`;
  return (
    <button
      type="button"
      onClick={() => onClick?.(event)}
      title={`${event.title}${event.cancelled ? " (cancelled)" : ""}`}
      style={style}
      className={`ec-chip ${fresh ? "ec-pop" : ""} pointer-events-auto mx-[3px] flex h-[22px] min-w-0 cursor-pointer items-center gap-1 overflow-hidden px-1.5 text-left text-[11px] font-semibold ring-1 ring-inset ${rounded} ${tone.chip} ${
        event.cancelled ? "opacity-60" : ""
      }`}
    >
      {!event.allDay && !seg.continuesBefore && (
        <span className={`shrink-0 font-normal tabular-nums ${tone.time} ${event.cancelled ? "line-through" : ""}`}>
          {formatEventTime(event.start)}
        </span>
      )}
      <span className={`truncate ${event.cancelled ? "line-through decoration-[1.5px]" : ""}`}>{event.title}</span>
    </button>
  );
}

function ViewMenu({ value, onChange }: { value: CalendarView; onChange: (v: CalendarView) => void }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <AnimatedButton
        variant="outline"
        size="sm"
        trailingIcon={<ChevronDown className={`transition-transform duration-300 ${open ? "rotate-180" : ""}`} />}
        iconMotion="none"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="min-w-[84px] justify-between"
      >
        {value === "month" ? "Month" : "Week"}
      </AnimatedButton>
      {open && (
        <div
          role="menu"
          className="ec-menu bevel-surface absolute right-0 top-[calc(100%+6px)] z-30 w-32 rounded-[10px] p-1"
        >
          {(["month", "week"] as const).map((v) => (
            <button
              key={v}
              type="button"
              role="menuitemradio"
              aria-checked={value === v}
              onClick={() => {
                onChange(v);
                setOpen(false);
              }}
              className="flex w-full cursor-pointer items-center justify-between rounded-[7px] px-2 py-1.5 text-[13px] text-zinc-700 transition-colors hover:bg-zinc-950/[0.05] dark:text-zinc-200 dark:hover:bg-white/[0.07]"
            >
              {v === "month" ? "Month" : "Week"}
              {value === v && <Check className="size-3.5" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Event Calendar                                                              */
/* -------------------------------------------------------------------------- */

export interface EventCalendarProps {
  events: readonly CalendarEvent[];
  /** Month (or week) shown first. Defaults to today. */
  initialDate?: Date;
  defaultView?: CalendarView;
  /** Override "today" (handy for screenshots). Defaults to the client's date. */
  today?: Date;
  onNewEvent?: (day: Date) => void;
  onEventClick?: (event: CalendarEvent) => void;
  /** Smaller cells for cards and previews. */
  compact?: boolean;
  className?: string;
}

const MAX_LANES = 3;
const HOUR_FROM = 8;
const HOUR_TO = 19;

export function EventCalendar({
  events,
  initialDate,
  defaultView = "month",
  today: todayProp,
  onNewEvent,
  onEventClick,
  compact = false,
  className = "",
}: EventCalendarProps) {
  const clientKey = useTodayKey();
  const today = todayProp ?? (clientKey ? keyToDate(clientKey) : null);
  const [view, setView] = useState<CalendarView>(defaultView);
  const [cursorState, setCursor] = useState<Date | null>(initialDate ? startOfDay(initialDate) : null);
  const cursor = cursorState ?? today ?? new Date(2026, 11, 5);
  const [dir, setDir] = useState<"next" | "prev">("next");
  const [selected, setSelected] = useState<Date | null>(null);
  // Ids present on first render don't pop in; anything added later does.
  const [initialIds] = useState(() => new Set(events.map((e) => e.id)));
  const freshIds = new Set(events.filter((e) => !initialIds.has(e.id)).map((e) => e.id));

  const go = (delta: number) => {
    setDir(delta > 0 ? "next" : "prev");
    setCursor(
      view === "month"
        ? new Date(cursor.getFullYear(), cursor.getMonth() + delta, 1)
        : addDays(cursor, delta * 7),
    );
  };
  const goToday = () => {
    const t = today ?? new Date();
    setDir(t > cursor ? "next" : "prev");
    setCursor(startOfDay(t));
    setSelected(startOfDay(t));
  };

  const monthStart = new Date(cursor.getFullYear(), cursor.getMonth(), 1);
  const firstCell = startOfWeek(monthStart);
  const daysInMonth = new Date(monthStart.getFullYear(), monthStart.getMonth() + 1, 0).getDate();
  const weeks = Array.from({ length: Math.ceil((monthStart.getDay() + daysInMonth) / 7) }, (_, i) =>
    addDays(firstCell, i * 7),
  );

  const title =
    view === "month"
      ? `${MONTHS[cursor.getMonth()]} ${cursor.getFullYear()}`
      : (() => {
          const ws = startOfWeek(cursor);
          const we = addDays(ws, 6);
          const a = `${MONTHS[ws.getMonth()].slice(0, 3)} ${ws.getDate()}`;
          const b = `${ws.getMonth() === we.getMonth() ? "" : `${MONTHS[we.getMonth()].slice(0, 3)} `}${we.getDate()}`;
          return `${a} – ${b}, ${we.getFullYear()}`;
        })();

  const cellH = compact ? 92 : 118;
  const viewKey = `${view}-${view === "month" ? monthStart.getTime() : startOfWeek(cursor).getTime()}`;

  return (
    <div
      className={`bevel-frame-outer w-full overflow-visible rounded-[16px] p-1 text-zinc-900 dark:text-zinc-100 ${className}`}
    >
      <AnimatedButtonStyles />
      <style dangerouslySetInnerHTML={{ __html: EC_STYLES }} />
      <div className="bevel-frame-inner overflow-hidden rounded-[12px]">
        {/* Header */}
        <div className="relative z-20 flex items-center justify-between gap-2 px-3 py-2.5">
          <div className="flex items-center gap-1.5">
            <AnimatedButton
              size="sm"
              icon={<Plus />}
              iconMotion="tilt"
              onClick={() => onNewEvent?.(selected ?? today ?? cursor)}
            >
              New event
            </AnimatedButton>
            <AnimatedButton variant="secondary" size="sm" icon={<CalendarClock />} iconMotion="wiggle" onClick={goToday}>
              Today
            </AnimatedButton>
          </div>

          <div className="flex min-w-0 items-center gap-1">
            <button
              type="button"
              aria-label={view === "month" ? "Previous month" : "Previous week"}
              onClick={() => go(-1)}
              className="flex size-7 cursor-pointer items-center justify-center rounded-[8px] text-zinc-500 transition-all hover:-translate-x-0.5 hover:bg-zinc-950/[0.05] hover:text-zinc-900 active:scale-90 dark:text-zinc-400 dark:hover:bg-white/[0.07] dark:hover:text-white"
            >
              <ChevronLeft className="size-4" />
            </button>
            <h3
              key={title}
              aria-live="polite"
              className={`min-w-0 truncate text-center font-semibold tracking-[-0.02em] ${compact ? "w-[140px] text-[15px]" : "w-[180px] text-[18px]"} ${
                dir === "next" ? "motion-slide-left" : "motion-slide-right"
              }`}
            >
              {title}
            </h3>
            <button
              type="button"
              aria-label={view === "month" ? "Next month" : "Next week"}
              onClick={() => go(1)}
              className="flex size-7 cursor-pointer items-center justify-center rounded-[8px] text-zinc-500 transition-all hover:translate-x-0.5 hover:bg-zinc-950/[0.05] hover:text-zinc-900 active:scale-90 dark:text-zinc-400 dark:hover:bg-white/[0.07] dark:hover:text-white"
            >
              <ChevronRight className="size-4" />
            </button>
          </div>

          <ViewMenu value={view} onChange={setView} />
        </div>

        {/* Weekday header */}
        <div
          className={`grid border-y border-zinc-950/[0.07] dark:border-white/[0.07] ${
            view === "week" ? "grid-cols-[44px_repeat(7,minmax(0,1fr))]" : "grid-cols-7"
          }`}
        >
          {view === "week" && <span aria-hidden="true" />}
          {WEEKDAYS.map((w, i) => {
            const d = view === "week" ? addDays(startOfWeek(cursor), i) : null;
            const isToday = d && today && sameDay(d, today);
            return (
              <div
                key={w}
                className={`py-2 text-center text-[12px] font-medium ${
                  isToday ? "text-zinc-900 dark:text-white" : "text-zinc-400 dark:text-zinc-500"
                }`}
              >
                {w}
                {d && (
                  <span
                    className={`ml-1.5 inline-flex size-6 items-center justify-center rounded-full text-[12px] tabular-nums ${
                      isToday ? "bevel-btn-primary ec-today font-semibold" : "text-zinc-600 dark:text-zinc-300"
                    }`}
                  >
                    {d.getDate()}
                  </span>
                )}
              </div>
            );
          })}
        </div>

        <div key={viewKey} className={dir === "next" ? "ec-grid-next" : "ec-grid-prev"}>
          {view === "month" ? (
            weeks.map((ws, wi) => {
              const segs = layoutWeek(ws, events);
              const hidden = Array(7).fill(0) as number[];
              segs.forEach((s) => {
                if (s.lane >= MAX_LANES) for (let c = s.startCol; c <= s.endCol; c++) hidden[c]++;
              });
              return (
                <div
                  key={ws.getTime()}
                  className={`relative grid grid-cols-7 ${wi < weeks.length - 1 ? "border-b border-zinc-950/[0.07] dark:border-white/[0.07]" : ""}`}
                  style={{ height: cellH }}
                >
                  {Array.from({ length: 7 }, (_, c) => {
                    const d = addDays(ws, c);
                    const outside = d.getMonth() !== monthStart.getMonth();
                    const isToday = today && sameDay(d, today);
                    const isSel = selected && sameDay(d, selected);
                    return (
                      <button
                        key={c}
                        type="button"
                        aria-label={d.toDateString()}
                        aria-pressed={!!isSel}
                        onClick={() => setSelected(d)}
                        onDoubleClick={() => onNewEvent?.(d)}
                        className={`group/day relative cursor-pointer text-left transition-colors ${
                          c < 6 ? "border-r border-zinc-950/[0.07] dark:border-white/[0.07]" : ""
                        } ${
                          isSel
                            ? "bg-zinc-950/[0.035] dark:bg-white/[0.04]"
                            : "hover:bg-zinc-950/[0.02] dark:hover:bg-white/[0.02]"
                        } ${outside ? "bg-zinc-950/[0.015] dark:bg-black/20" : ""}`}
                      >
                        <span
                          className={`absolute left-2 top-2 inline-flex size-6 items-center justify-center rounded-full text-[13px] font-medium tabular-nums transition-transform group-hover/day:scale-110 ${
                            isToday
                              ? "bevel-btn-primary ec-today font-semibold"
                              : outside
                                ? "text-zinc-400 dark:text-zinc-600"
                                : "text-zinc-800 dark:text-zinc-100"
                          }`}
                        >
                          {d.getDate()}
                        </span>
                        {isSel && (
                          <span className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-zinc-950/15 dark:ring-white/15" />
                        )}
                        {hidden[c] > 0 && (
                          <span className="absolute bottom-1.5 left-2.5 text-[10.5px] font-medium text-zinc-500 dark:text-zinc-400">
                            +{hidden[c]} more
                          </span>
                        )}
                      </button>
                    );
                  })}
                  <div
                    className="pointer-events-none absolute inset-x-0 top-[36px] grid grid-cols-7 gap-y-1"
                    style={{ gridAutoRows: "22px" }}
                  >
                    {segs
                      .filter((s) => s.lane < MAX_LANES)
                      .map((s) => (
                        <EventChip
                          key={s.event.id}
                          seg={s}
                          fresh={freshIds.has(s.event.id)}
                          onClick={onEventClick}
                          style={{ gridColumn: `${s.startCol + 1} / ${s.endCol + 2}`, gridRow: s.lane + 1 }}
                        />
                      ))}
                  </div>
                </div>
              );
            })
          ) : (
            <WeekGrid
              weekStart={startOfWeek(cursor)}
              events={events}
              today={today}
              compact={compact}
              freshIds={freshIds}
              onEventClick={onEventClick}
            />
          )}
        </div>
      </div>
    </div>
  );
}

function WeekGrid({
  weekStart,
  events,
  today,
  compact,
  freshIds,
  onEventClick,
}: {
  weekStart: Date;
  events: readonly CalendarEvent[];
  today: Date | null;
  compact: boolean;
  freshIds: Set<string>;
  onEventClick?: (e: CalendarEvent) => void;
}) {
  const rowH = compact ? 30 : 40;
  const hours = Array.from({ length: HOUR_TO - HOUR_FROM }, (_, i) => HOUR_FROM + i);
  const banner = layoutWeek(
    weekStart,
    events.filter((e) => e.allDay || isMultiDay(e)),
  );
  const timed = events.filter((e) => !e.allDay && !isMultiDay(e));
  const lanes = banner.reduce((m, s) => Math.max(m, s.lane + 1), 0);
  const [nowMin, setNowMin] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => {
      const n = new Date();
      setNowMin(n.getHours() * 60 + n.getMinutes());
    };
    const raf = requestAnimationFrame(tick);
    const id = window.setInterval(tick, 60_000);
    return () => {
      cancelAnimationFrame(raf);
      window.clearInterval(id);
    };
  }, []);

  return (
    <div>
      {lanes > 0 && (
        <div className="grid grid-cols-[44px_1fr] border-b border-zinc-950/[0.07] py-1.5 dark:border-white/[0.07]">
          <span className="self-center pr-2 text-right text-[10px] text-zinc-400 dark:text-zinc-500">all-day</span>
          <div className="grid grid-cols-7 gap-y-1" style={{ gridAutoRows: "22px" }}>
            {banner.map((s) => (
              <EventChip
                key={s.event.id}
                seg={s}
                fresh={freshIds.has(s.event.id)}
                onClick={onEventClick}
                style={{ gridColumn: `${s.startCol + 1} / ${s.endCol + 2}`, gridRow: s.lane + 1 }}
              />
            ))}
          </div>
        </div>
      )}
      <div className="relative grid grid-cols-[44px_1fr]">
        <div>
          {hours.map((h) => (
            <div key={h} className="relative pr-2 text-right text-[10px] text-zinc-400 dark:text-zinc-500" style={{ height: rowH }}>
              <span className="relative -top-1.5">{h === HOUR_FROM ? "" : formatEventTime(new Date(2000, 0, 1, h))}</span>
            </div>
          ))}
        </div>
        <div className="relative grid grid-cols-7">
          {Array.from({ length: 7 }, (_, c) => {
            const d = addDays(weekStart, c);
            const isToday = today && sameDay(d, today);
            const dayEvents = timed.filter((e) => sameDay(e.start, d));
            return (
              <div
                key={c}
                className={`relative ${c < 6 ? "border-r border-zinc-950/[0.07] dark:border-white/[0.07]" : ""} ${
                  isToday ? "bg-zinc-950/[0.025] dark:bg-white/[0.03]" : ""
                }`}
              >
                {hours.map((h) => (
                  <div key={h} className="border-t border-zinc-950/[0.05] dark:border-white/[0.05]" style={{ height: rowH }} />
                ))}
                {dayEvents.map((e) => {
                  const startMin = e.start.getHours() * 60 + e.start.getMinutes();
                  const endD = eventEnd(e);
                  const endMin = sameDay(endD, d) ? endD.getHours() * 60 + endD.getMinutes() : HOUR_TO * 60;
                  const top = ((Math.max(startMin, HOUR_FROM * 60) - HOUR_FROM * 60) / 60) * rowH;
                  const height = Math.max(20, ((Math.min(endMin, HOUR_TO * 60) - Math.max(startMin, HOUR_FROM * 60)) / 60) * rowH - 2);
                  if (startMin >= HOUR_TO * 60 || endMin <= HOUR_FROM * 60) return null;
                  const tone = CHIP[e.color ?? "zinc"];
                  return (
                    <button
                      key={e.id}
                      type="button"
                      onClick={() => onEventClick?.(e)}
                      className={`ec-chip ${freshIds.has(e.id) ? "ec-pop" : ""} absolute inset-x-[3px] flex cursor-pointer flex-col overflow-hidden rounded-[6px] border-l-[3px] px-1.5 py-1 text-left text-[11px] font-semibold ring-1 ring-inset ${tone.chip} ${tone.block} ${
                        e.cancelled ? "opacity-60" : ""
                      }`}
                      style={{ top: Math.round(top) + 1, height: Math.round(height) }}
                    >
                      <span className={`truncate ${e.cancelled ? "line-through" : ""}`}>{e.title}</span>
                      <span className={`truncate font-normal tabular-nums ${tone.time}`}>
                        {formatEventTime(e.start)} – {formatEventTime(endD)}
                      </span>
                    </button>
                  );
                })}
                {isToday && nowMin !== null && nowMin >= HOUR_FROM * 60 && nowMin < HOUR_TO * 60 && (
                  <div
                    className="pointer-events-none absolute inset-x-0 z-10 flex items-center"
                    style={{ top: Math.round(((nowMin - HOUR_FROM * 60) / 60) * rowH) }}
                  >
                    <span className="ec-now -ml-1 size-2 rounded-full bg-red-500" />
                    <span className="h-px flex-1 bg-red-500/80" />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Demo                                                                        */
/* -------------------------------------------------------------------------- */

const at = (base: Date, day: number, h = 0, m = 0) =>
  new Date(base.getFullYear(), base.getMonth(), day, h, m);

function seedEvents(anchor: Date): CalendarEvent[] {
  const m = new Date(anchor.getFullYear(), anchor.getMonth(), 1);
  const next = new Date(m.getFullYear(), m.getMonth() + 1, 1);
  return [
    { id: "sync", title: "Team Sync", start: at(m, 2, 10), color: "sky", cancelled: true },
    { id: "client", title: "Client Call", start: at(m, 5, 14), color: "rose", cancelled: true },
    { id: "sprint", title: "Sprint Planning", start: at(m, 8, 9), end: at(m, 8, 10, 30), color: "violet" },
    { id: "handoff", title: "Design Handoff", start: at(m, 8, 11, 30), end: at(m, 8, 12, 30), color: "amber" },
    { id: "review", title: "Design Review", start: at(m, 11, 13), end: at(m, 11, 14, 30), color: "amber" },
    { id: "budget", title: "Budget Review", start: at(m, 15), end: at(m, 16), allDay: true, color: "emerald" },
    { id: "demo", title: "Product Demo", start: at(m, 18, 11), color: "violet" },
    { id: "workshop", title: "Innovation Workshop", start: at(m, 22, 9), end: at(m, 24, 17), color: "rose" },
    { id: "lunch", title: "Team Lunch", start: at(m, 22, 12, 30), end: at(m, 22, 13, 30), color: "sky" },
    { id: "retro", title: "Retrospective", start: at(m, 26, 15), color: "sky" },
    { id: "offsite", title: "Offsite", start: at(m, 29), end: at(next, 3), allDay: true, color: "zinc" },
    { id: "sync-2", title: "Team Sync", start: at(next, 2, 10), color: "sky" },
  ];
}

const NEW_COLORS: readonly EventColor[] = ["violet", "sky", "emerald", "amber", "rose"];

export function EventCalendarDemo({ compact = false }: { compact?: boolean }) {
  const clientKey = useTodayKey();
  const anchorKey = clientKey ?? "2026-11-5";
  const [state, setState] = useState<{ key: string; events: CalendarEvent[] } | null>(null);
  const events = state && state.key === anchorKey ? state.events : seedEvents(keyToDate(anchorKey));
  const count = useRef(0);

  return (
    <EventCalendar
      key={anchorKey}
      compact={compact}
      events={events}
      onNewEvent={(day) => {
        const n = count.current++;
        setState({
          key: anchorKey,
          events: [
            ...events,
            {
              id: `new-${n}`,
              title: "New event",
              start: at(day, day.getDate(), 9 + (n % 6), 0),
              color: NEW_COLORS[n % NEW_COLORS.length],
            },
          ],
        });
      }}
      onEventClick={(ev) =>
        setState({
          key: anchorKey,
          events: events.map((e) => (e.id === ev.id ? { ...e, cancelled: !e.cancelled } : e)),
        })
      }
    />
  );
}
