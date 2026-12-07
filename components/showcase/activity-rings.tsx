"use client";

import { useState } from "react";
import { BookOpen, Clock3, Pencil, RotateCcw } from "lucide-react";
import { appleButton, appleMuted, appleOuter, appleSurface } from "./apple-surface";

const GOALS = [
  { name: "Deep work", unit: "min", cap: 180, add: 25, color: "#5274ff", icon: Clock3 },
  { name: "Writing", unit: "words", cap: 1200, add: 250, color: "#e69122", icon: Pencil },
  { name: "Reading", unit: "pages", cap: 40, add: 10, color: "#23a977", icon: BookOpen },
] as const;
const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const SAMPLE = [[168, 1120, 34], [151, 1350, 40], [198, 1040, 36], [141, 890, 43], [166, 440, 12], [45, 320, 17], [155, 1186, 22]] as const;

function Dial({ values, mini = false }: { values: readonly number[]; mini?: boolean }) {
  const stroke = mini ? 14 : 11;
  const gap = mini ? 4 : 3.5;
  const outerRadius = 70;
  return (
    <svg viewBox="0 0 160 160" aria-hidden="true" className={mini ? "size-6" : "size-full"}>
      <g transform="rotate(-90 80 80)">
        {GOALS.map((goal, ring) => {
          const radius = outerRadius - ring * (stroke + gap);
          const circumference = 2 * Math.PI * radius;
          const progress = Math.max(0, Math.min(1, values[ring] / goal.cap));
          // Keep a tiny rounded dot visible when progress > 0, and leave full circle when >= 1.
          const dashOffset = circumference * (1 - progress);
          return (
            <g key={goal.name}>
              {/* Tinted Apple-style background track */}
              <circle
                cx={80}
                cy={80}
                r={radius}
                fill="none"
                stroke={goal.color}
                strokeWidth={stroke}
                opacity={0.18}
              />
              {/* Filled rounded-end progress arc */}
              {progress > 0 && (
                <circle
                  cx={80}
                  cy={80}
                  r={radius}
                  fill="none"
                  stroke={goal.color}
                  strokeWidth={stroke}
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={dashOffset}
                  className={
                    mini
                      ? undefined
                      : "motion-safe:transition-[stroke-dashoffset] motion-safe:duration-700 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)]"
                  }
                  style={
                    mini
                      ? undefined
                      : { filter: "drop-shadow(0 0 2px rgba(0,0,0,0.12))" }
                  }
                />
              )}
            </g>
          );
        })}
      </g>
    </svg>
  );
}

type DayActivity = readonly [number, number, number];
export type ActivityWeek = readonly [DayActivity, DayActivity, DayActivity, DayActivity, DayActivity, DayActivity, DayActivity];

export function ActivityRings({ initialWeek = SAMPLE }: { initialWeek?: ActivityWeek }) {
  const [week, setWeek] = useState<readonly (readonly number[])[]>(initialWeek);
  const [day, setDay] = useState(6);
  const values = week[day];
  const completion = Math.round(GOALS.reduce((sum, goal, i) => sum + Math.min(1, values[i] / goal.cap), 0) / GOALS.length * 100);

  return (
    <section aria-label="Activity rings" className={`@container max-w-[550px] ${appleOuter}`}>
      <div className={`p-4 sm:p-5 ${appleSurface}`}>
        <div className="grid grid-cols-[minmax(94px,0.7fr)_1fr] items-center gap-3 @min-[390px]:gap-6">
          <div className="relative mx-auto aspect-square w-full max-w-40">
            <Dial values={values} />
            <div className="absolute inset-0 grid content-center text-center">
              <strong className="text-xl font-semibold tracking-[-0.07em] tabular-nums @min-[390px]:text-3xl">{completion}<span className="ml-0.5 text-[0.55em]">%</span></strong>
              <span className={`text-[9.5px] font-medium ${appleMuted}`}>of goals</span>
            </div>
          </div>
          <dl aria-live="polite" className="space-y-2.5">
            {GOALS.map((goal, i) => (
              <div key={goal.name} className="grid grid-cols-[1fr_auto] items-center gap-x-2 border-l-2 pl-2.5" style={{ borderColor: goal.color }}>
                <dt className="text-xs font-semibold tracking-[-0.01em]">{goal.name}</dt>
                <dd className={`col-start-1 text-[10.5px] tabular-nums ${appleMuted}`}>{values[i].toLocaleString("en-US")} / {goal.cap.toLocaleString("en-US")} {goal.unit}</dd>
                <dd className={`col-start-2 row-span-2 row-start-1 font-mono text-[11px] font-medium tabular-nums ${appleMuted}`}>{Math.round(values[i] / goal.cap * 100)}%</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="bevel-well mt-4 grid grid-cols-7 gap-0.5 rounded-[14px] p-1" role="group" aria-label="Day">
          {DAYS.map((label, i) => (
            <button key={label} type="button" aria-pressed={day === i} onClick={() => setDay(i)}
              className="grid cursor-pointer justify-items-center gap-0.5 rounded-[10px] py-1.5 text-[10px] font-medium text-zinc-500 transition-all hover:text-zinc-900 aria-pressed:bg-white aria-pressed:text-zinc-950 aria-pressed:shadow-[0_1px_2px_rgba(0,0,0,0.08)] dark:text-zinc-400 dark:hover:text-zinc-200 dark:aria-pressed:bg-zinc-800 dark:aria-pressed:text-zinc-50">
              <Dial values={week[i]} mini />{label}
            </button>
          ))}
        </div>
        <div className="mt-3.5 flex flex-wrap justify-center gap-1.5">
          {GOALS.map(({ icon: Icon, add, unit, name }, index) => (
            <button key={name} type="button" aria-label={`Log ${add} ${unit} of ${name}`} className={`inline-flex items-center gap-1 ${appleButton}`}
              onClick={() => setWeek((previous) => previous.map((entry, d) => d === day ? entry.map((value, i) => i === index ? value + add : value) : entry))}>
              <Icon size={13} /> +{add} {unit}
            </button>
          ))}
          <button type="button" aria-label="Reset activity" className={appleButton} onClick={() => setWeek(initialWeek)}><RotateCcw size={13} /></button>
        </div>
      </div>
    </section>
  );
}
