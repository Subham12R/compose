"use client";

import { useState } from "react";
import { appleMuted, appleOuter, appleSegment, appleSegmented, appleSurface } from "./apple-surface";

const AXES = ["Talent pool", "Affordability", "Transit", "Time zone fit", "Quality of life", "Tax climate"] as const;
const LISBON = [68, 80, 73, 87, 88, 72] as const;
const CITIES = {
  Berlin: [90, 57, 93, 80, 82, 47],
  Toronto: [88, 43, 68, 52, 93, 64],
  Austin: [82, 65, 46, 43, 81, 90],
} as const;
type Scores = readonly [number, number, number, number, number, number];
export interface RadarProfile { name: string; scores: Scores }
const PROFILES = (Object.keys(CITIES) as (keyof typeof CITIES)[]).map((name) => ({ name, scores: CITIES[name] }));
const BASE: RadarProfile = { name: "Lisbon", scores: LISBON };

function point(index: number, value: number) {
  const angle = index * Math.PI / 3 - Math.PI / 2;
  return [160 + Math.cos(angle) * value * 0.88, 126 + Math.sin(angle) * value * 0.88];
}
function polygon(values: readonly number[]) {
  return `M ${values.map((value, i) => point(i, value).map((coordinate) => coordinate.toFixed(1)).join(" ")).join(" L ")} Z`;
}

export function RadarComparison({
  baseline = BASE,
  profiles = PROFILES,
  axes = AXES,
  description = "Second office shortlist · Scores out of 100",
}: {
  baseline?: RadarProfile;
  profiles?: readonly RadarProfile[];
  axes?: readonly [string, string, string, string, string, string];
  description?: string;
}) {
  const [selected, setSelected] = useState(0);
  const city = profiles[selected] ?? profiles[0] ?? PROFILES[0];
  const [active, setActive] = useState<number | null>(null);

  return (
    <section aria-label="Radar comparison" className={`max-w-[400px] ${appleOuter}`}>
      <div className={`p-4 ${appleSurface}`}>
        <div>
          <h3 className="text-[14px] font-semibold tracking-[-0.015em]">{baseline.name} vs {city.name}</h3>
          <p className={`mt-0.5 text-[11.5px] ${appleMuted}`}>{description}</p>
        </div>
        <div role="group" aria-label="Comparison city" className={`mt-3 w-fit overflow-visible ${appleSegmented}`}>
          {profiles.map((profile, index) => (
            <button
              type="button"
              key={profile.name}
              aria-pressed={city === profile}
              className={appleSegment}
              onClick={() => {
                setSelected(index);
                setActive(null);
              }}
            >
              {profile.name}
            </button>
          ))}
        </div>
        <svg viewBox="0 0 320 253" aria-label={`Performance comparison between ${baseline.name} and ${city.name}`} role="group" className="mt-2 block w-full overflow-visible">
          {[20, 40, 60, 80, 100].map((value) => <path key={value} d={polygon(axes.map(() => value))} fill="none" stroke="currentColor" strokeOpacity=".1" />)}
          {axes.map((axis, i) => {
            const [x, y] = point(i, 100);
            return <line key={axis} x1="160" y1="126" x2={x} y2={y} stroke="currentColor" strokeOpacity=".1" />;
          })}
          <path d={polygon(baseline.scores)} fill="#2885ff" fillOpacity=".15" stroke="#2885ff" strokeWidth="2" strokeLinejoin="round" />
          <path d={polygon(city.scores)} fill="#9b55df" fillOpacity=".14" stroke="#9b55df" strokeWidth="2" strokeLinejoin="round"
            style={{ d: `path("${polygon(city.scores)}")` } as React.CSSProperties}
            className="motion-safe:transition-[d] motion-safe:duration-500 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)]" />
          {axes.map((axis, i) => {
            const [x, y] = point(i, i % 3 === 0 ? 120 : 131);
            const [bx, by] = point(i, baseline.scores[i]);
            const [cx, cy] = point(i, city.scores[i]);
            return (
              <g key={axis} tabIndex={0} role="img" aria-label={`${axis}: ${baseline.name} ${baseline.scores[i]}, ${city.name} ${city.scores[i]}`}
                className="cursor-pointer outline-none"
                onFocus={() => setActive(i)} onBlur={() => setActive(null)} onPointerEnter={() => setActive(i)} onPointerLeave={() => setActive(null)}>
                {active === i && (
                  <>
                    <circle cx={bx} cy={by} r={3.5} fill="#2885ff" />
                    <circle cx={cx} cy={cy} r={3.5} fill="#9b55df" />
                  </>
                )}
                <rect x={x - 35} y={y - 11} width="70" height="22" fill="transparent" />
                <text x={x} y={y} textAnchor="middle" dominantBaseline="middle" fontSize="10" fontWeight={active === i ? 600 : 400} fill="currentColor" opacity={active === i ? 1 : 0.62}>{axis}</text>
              </g>
            );
          })}
        </svg>
        <div className={`bevel-well mt-1 flex min-h-8 items-center justify-between gap-2 rounded-[10px] px-3 py-1.5 text-[11.5px] tabular-nums ${appleMuted}`}>
          <span className="inline-flex items-center gap-1.5">
            <i className="h-1.5 w-3 rounded-full bg-[#2885ff]" />
            <span className="font-medium text-zinc-800 dark:text-zinc-200">{baseline.name}</span>
            {active !== null && <span className="font-mono font-semibold text-[#2885ff]">{baseline.scores[active]}</span>}
          </span>
          <span className="text-[10.5px]">{active !== null ? axes[active] : "Hover an axis"}</span>
          <span className="inline-flex items-center gap-1.5">
            <i className="h-1.5 w-3 rounded-full bg-[#9b55df]" />
            <span className="font-medium text-zinc-800 dark:text-zinc-200">{city.name}</span>
            {active !== null && <span className="font-mono font-semibold text-[#9b55df]">{city.scores[active]}</span>}
          </span>
        </div>
      </div>
    </section>
  );
}
