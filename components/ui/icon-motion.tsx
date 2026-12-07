/** hover: plays when the icon or the link/button around it is hovered. loop: plays forever. false: static. */
export type IconAnimate = "hover" | "loop" | false;

/** Visual style of an icon: hairline outline (default), solid filled without outlines, two-tone solid without outlines, layered duotone, or hand-drawn crayon texture. */
export type IconVariant = "outline" | "filled" | "tone" | "duotone" | "crayon";

/** One moving part of an icon: which element, how it moves, and when. */
export interface IconPartAnim {
  /** CSS selector inside the svg (".a", "circle"), or "self" for the whole icon. */
  sel: string;
  /** Keyframe body. Every set starts and ends at rest so it can loop. */
  kf: string;
  /** Duration in ms for one hover play. */
  dur?: number;
  delay?: number;
  ease?: string;
  /** transform-origin. Relative to the part's own box unless `view` is set (then viewBox units, e.g. "12px 12px"). */
  origin?: string;
  view?: boolean;
}

export const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
export const SPRING = "cubic-bezier(0.34, 1.56, 0.64, 1)";
export const IN_OUT = "cubic-bezier(0.65, 0, 0.35, 1)";

const t = (x: number, y: number) => `translate(${x}px,${y}px)`;

/** Small keyframe vocabulary. Each returns a keyframe body that begins and ends at rest. */
export const k = {
  /** Push in a direction, settle, small echo. */
  nudge: (x: number, y: number) =>
    `0%,100%{transform:none}30%{transform:${t(x, y)}}55%{transform:none}75%{transform:${t(x * 0.35, y * 0.35)}}`,
  /** Leave through one side and come back in from the other. */
  through: (x: number, y: number) =>
    `0%,100%{transform:none;opacity:1}38%{transform:${t(x, y)};opacity:0}39%{transform:${t(-x, -y)};opacity:0}`,
  /** Go somewhere and come back. */
  to: (x: number, y: number) => `0%,100%{transform:none}40%,60%{transform:${t(x, y)}}`,
  rotate: (deg: number) => `0%{transform:rotate(0)}100%{transform:rotate(${deg}deg)}`,
  turn: (deg: number) => `0%,100%{transform:rotate(0)}40%,60%{transform:rotate(${deg}deg)}`,
  swing: (deg: number) =>
    `0%,100%{transform:rotate(0)}14%{transform:rotate(${deg}deg)}32%{transform:rotate(${-deg * 0.8}deg)}50%{transform:rotate(${deg * 0.5}deg)}68%{transform:rotate(${-deg * 0.25}deg)}84%{transform:rotate(${deg * 0.1}deg)}`,
  pop: (s: number) => `0%,100%{transform:none}35%{transform:scale(${s})}65%{transform:scale(${1 - (s - 1) * 0.35})}`,
  scaleX: (s: number) => `0%,100%{transform:none}45%,55%{transform:scaleX(${s})}`,
  scaleY: (s: number) => `0%,100%{transform:none}45%,55%{transform:scaleY(${s})}`,
  growX: `0%{transform:scaleX(0)}70%,100%{transform:none}`,
  growY: `0%{transform:scaleY(0)}70%,100%{transform:none}`,
  growIn: `0%{transform:scale(0)}60%{transform:scale(1.15)}100%{transform:none}`,
  draw: "0%{stroke-dasharray:1;stroke-dashoffset:1}70%,100%{stroke-dasharray:1;stroke-dashoffset:0}",
  /** A bright segment that runs along the line, then the full line comes back. */
  comet:
    "0%{stroke-dasharray:1 0;stroke-dashoffset:0}1%{stroke-dasharray:.32 .68;stroke-dashoffset:.32}96%{stroke-dasharray:.32 .68;stroke-dashoffset:-1}100%{stroke-dasharray:1 0;stroke-dashoffset:0}",
  dim: "0%,100%{opacity:1}30%{opacity:.15}60%{opacity:1}",
  blink: "0%,100%{opacity:1}20%,40%{opacity:0}30%,50%{opacity:1}60%{opacity:0}70%{opacity:1}",
  /** For extras hidden at rest (inline opacity 0): appear, hold, fade. */
  flash: "0%,100%{opacity:0}30%,70%{opacity:1}",
  appearFrom: (x: number, y: number) =>
    `0%{opacity:0;transform:${t(x, y)}}35%,70%{opacity:1;transform:none}100%{opacity:0;transform:none}`,
  leave: (x: number, y: number) => `0%{opacity:0;transform:none}25%{opacity:1}80%{opacity:0;transform:${t(x, y)}}100%{opacity:0}`,
  shake: (x: number) =>
    `0%,100%{transform:none}12%{transform:translateX(${-x}px)}26%{transform:translateX(${x}px)}40%{transform:translateX(${-x * 0.6}px)}54%{transform:translateX(${x * 0.4}px)}68%{transform:translateX(${-x * 0.15}px)}`,
  bob: (y: number) => `0%,100%{transform:none}30%{transform:translateY(${y}px)}55%{transform:none}72%{transform:translateY(${y * 0.3}px)}`,
};

const HOVER_PARENTS = ":is(a,button,label,summary,[data-icon-hover])";

/** Loop variant: squeeze the motion into the first 60% so each loop rests before repeating. */
function squeeze(frames: string) {
  const squeezed = frames.replace(/(\d+(?:\.\d+)?)%/g, (_, v) => `${Math.round(Number(v) * 6) / 10}%`);
  const blocks = [...frames.matchAll(/([^{}]+)\{([^{}]*)\}/g)];
  const end = blocks.find((b) => b[1].split(",").some((sel) => sel.trim() === "100%")) ?? blocks.at(-1);
  return end ? `${squeezed}100%{${end[2]}}` : squeezed;
}

export function buildIconCss(anims: Record<string, readonly IconPartAnim[]>) {
  // Many parts share a keyframe body, so each distinct body is emitted once.
  const names = new Map<string, string>();
  const keyframes: string[] = [];
  const kfName = (body: string) => {
    let id = names.get(body);
    if (!id) {
      id = `ci${names.size.toString(36)}`;
      names.set(body, id);
      keyframes.push(`@keyframes ${id}{${body}}`);
    }
    return id;
  };
  // Each part only sets two non-inheriting vars; two shared rules decide which one plays.
  const rules: string[] = [];
  for (const [icon, parts] of Object.entries(anims)) {
    for (const part of parts) {
      const dur = part.dur ?? 900;
      const ease = part.ease ?? EASE;
      const delay = part.delay ? ` ${part.delay}ms` : "";
      const hoverId = kfName(part.kf);
      const loopId = kfName(squeeze(part.kf));
      const target = part.sel === "self" ? "" : ` :is(${part.sel})`;
      const box = part.sel === "self" ? "" : `transform-box:${part.view ? "view-box" : "fill-box"};`;
      const origin = part.origin && part.origin !== "50% 50%" ? `transform-origin:${part.origin};` : "";
      rules.push(
        `.cicon[data-icon=${icon}]${target}{${box}${origin}--cih:${hoverId} ${dur}ms ${ease}${delay} both;--cil:${loopId} ${Math.round(dur / 0.6)}ms ${ease} calc(var(--cicon-delay,0s) + ${part.delay ?? 0}ms) infinite both}`,
      );
    }
  }
  const props = ["--cih", "--cil"].map((p) => `@property ${p}{syntax:"*";inherits:false}`).join("");
  const hover = ".cicon[data-animate=hover]";
  const play =
    `${HOVER_PARENTS}:hover ${hover},${HOVER_PARENTS}:hover ${hover} *,${hover}:hover,${hover}:hover *{animation:var(--cih)}` +
    `.cicon[data-animate=loop],.cicon[data-animate=loop] *{animation:var(--cil)}`;
  const variants =
    ".cicon[data-variant=filled]{stroke-width:var(--cicon-bold,2.45)}" +
    ".cicon[data-variant=filled] .ci-b,.cicon[data-variant=filled] .ci-p{fill:currentColor;stroke:currentColor;stroke-width:.95;stroke-linejoin:round;stroke-linecap:round}" +
    ".cicon[data-variant=filled] .ci-d{fill:currentColor;stroke:none}" +
    ".cicon[data-variant=filled] .ci-s{fill:none;stroke:currentColor;stroke-width:var(--cicon-bold,2.45)}" +
    ".cicon[data-variant=filled] .ci-k{fill:none;stroke:#000;stroke-width:var(--cicon-cut-sw,2.2)}" +
    ".cicon[data-variant=filled] .ci-kd{fill:#000;stroke:none}" +
    ".cicon[data-variant=tone]{stroke-width:var(--cicon-bold,2.45)}" +
    ".cicon[data-variant=tone] .ci-b{fill:currentColor;stroke:currentColor;stroke-width:.95;stroke-linejoin:round;stroke-linecap:round;opacity:.32}" +
    ".cicon[data-variant=tone] .ci-p{fill:currentColor;stroke:currentColor;stroke-width:.95;stroke-linejoin:round;stroke-linecap:round}" +
    ".cicon[data-variant=tone]:not([data-layered]) .ci-b{opacity:.88}" +
    ".cicon[data-variant=tone] .ci-d{fill:currentColor;stroke:none}" +
    ".cicon[data-variant=tone] .ci-s{fill:none;stroke:currentColor;stroke-width:var(--cicon-bold,2.45)}" +
    ".cicon[data-variant=tone] .ci-m{fill:none;stroke:currentColor;stroke-width:var(--cicon-bold,2.45);opacity:.34}" +
    ".cicon[data-variant=tone] .ci-k{fill:none;stroke:currentColor;stroke-width:var(--cicon-cut-sw,2.25)}" +
    ".cicon[data-variant=tone] .ci-kd{fill:currentColor;stroke:none}" +
    ".cicon[data-variant=duotone] .ci-b{fill:currentColor;fill-opacity:.22;stroke:currentColor}" +
    ".cicon[data-variant=duotone] .ci-p{fill:currentColor;fill-opacity:.32;stroke:currentColor}" +
    ".cicon[data-variant=duotone] .ci-d{fill:currentColor;fill-opacity:.3;stroke:currentColor}" +
    ".cicon[data-variant=duotone] .ci-m{opacity:.36}" +
    ".cicon[data-variant=duotone] .ci-k{fill:none;stroke:currentColor}" +
    ".cicon[data-variant=duotone] .ci-kd{fill:currentColor;fill-opacity:.22;stroke:currentColor}" +
    ".cicon[data-variant=crayon]{stroke-width:var(--cicon-crayon-sw,2.7)}" +
    ".cicon[data-variant=crayon] .ci-b,.cicon[data-variant=crayon] .ci-p{fill:currentColor;stroke:currentColor;stroke-width:1.45;stroke-linejoin:round;stroke-linecap:round}" +
    ".cicon[data-variant=crayon] .ci-d{fill:currentColor;stroke:currentColor;stroke-width:.75}" +
    ".cicon[data-variant=crayon] .ci-s{fill:none;stroke:currentColor;stroke-width:var(--cicon-crayon-sw,2.7)}" +
    ".cicon[data-variant=crayon] .ci-k{fill:none;stroke:var(--cicon-cut,var(--surface-well,#f5f1ec));stroke-width:var(--cicon-cut-sw,2.4)}" +
    ".cicon[data-variant=crayon] .ci-kd{fill:var(--cicon-cut,var(--surface-well,#f5f1ec));stroke:none}" +
    ".cicon:not([data-variant]) .ci-solid,.cicon[data-variant=outline] .ci-solid{display:none}" +
    ".cicon[data-variant=filled] .ci-out,.cicon[data-variant=tone] .ci-out,.cicon[data-variant=crayon] .ci-out,.cicon[data-variant=duotone] .ci-out{display:none}";
  return `${props}.cicon{overflow:visible}.cicon *{transform-origin:50% 50%}${variants}${keyframes.join("")}${rules.join("")}@media (prefers-reduced-motion:no-preference){${play}.cicon-drawn :is(path,polyline){stroke-dasharray:1;animation:cicon-draw 260ms ${EASE} both}}@keyframes cicon-draw{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}`;
}
