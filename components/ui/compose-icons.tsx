import { forwardRef, type CSSProperties, type ReactNode, type SVGProps } from "react";
import { EASE, IN_OUT, SPRING, buildIconCss, k, type IconAnimate, type IconPartAnim } from "./icon-motion";

export type { IconAnimate } from "./icon-motion";

export interface IconProps extends Omit<SVGProps<SVGSVGElement>, "color" | "stroke" | "name"> {
  /** Width and height in px (or any CSS length). */
  size?: number | string;
  /** Stroke width in viewBox units (the grid is 24). */
  strokeWidth?: number;
  /** Stroke colour. Defaults to currentColor so icons follow text colour. */
  color?: string;
  /** Keep the stroke the same pixel width whatever the size. */
  absoluteStrokeWidth?: boolean;
  /** Accessible name. Without it the icon is decorative (aria-hidden). */
  title?: string;
  /** When the icon's animation plays: on hover (of the icon or its link/button), on loop, or never. */
  animate?: IconAnimate;
}

type IconCategory =
  | "Arrows"
  | "Interface"
  | "Status"
  | "Communication"
  | "Media"
  | "Files"
  | "Devices"
  | "Commerce"
  | "Weather"
  | "Developer"
  | "Objects";

interface IconDef {
  category: IconCategory;
  tags: string;
  /** What the animation shows, in a few words. */
  story: string;
  node: ReactNode;
  anim: readonly IconPartAnim[];
}

const HIDDEN: CSSProperties = { opacity: 0 };

/* Element helpers. c = class of a moving part; h = hidden at rest (an extra that only shows while animating). */
const P = (d: string, c?: string, h?: boolean) => <path pathLength={1} d={d} className={c} style={h ? HIDDEN : undefined} />;
const C = (cx: number, cy: number, r: number, c?: string, h?: boolean) => (
  <circle pathLength={1} cx={cx} cy={cy} r={r} className={c} style={h ? HIDDEN : undefined} />
);
const R = (x: number, y: number, w: number, h: number, rx: number, c?: string) => (
  <rect pathLength={1} x={x} y={y} width={w} height={h} rx={rx} className={c} />
);
const D = (x: number, y: number, c?: string) => <path pathLength={1} d={`M${x} ${y}h.01`} className={c} />;
const G = (c: string, children: ReactNode) => <g className={c}>{children}</g>;

const A = (sel: string, kf: string, opts: Omit<IconPartAnim, "sel" | "kf"> = {}): IconPartAnim => ({ sel, kf, ...opts });
const stagger = (sels: string[], kf: string, step: number, opts: Omit<IconPartAnim, "sel" | "kf" | "delay"> = {}) =>
  sels.map((sel, i) => A(sel, kf, { ...opts, delay: i * step }));
const V = (x: number, y: number) => ({ origin: `${x}px ${y}px`, view: true });

const RAIN = "0%,100%{opacity:1;transform:none}45%{opacity:0;transform:translate(-1px,3px)}46%{opacity:0;transform:translate(1px,-3px)}";
const STEAM = "0%,100%{opacity:1;transform:none}45%{opacity:0;transform:translateY(-3px)}46%{opacity:0;transform:translateY(1px)}";
const TYPING = "0%,100%{opacity:1;transform:none}15%{opacity:.3}35%{opacity:1;transform:translateY(-1.5px)}55%{transform:none}";
const FILE = "M13.5 3h-7A1.5 1.5 0 0 0 5 4.5v15A1.5 1.5 0 0 0 6.5 21h11a1.5 1.5 0 0 0 1.5-1.5V8.5zM13.5 3v5.5H19";

export const ICONS = {
  /* Arrows: each travels the way it points. */
  "arrow-up": { category: "Arrows", tags: "up top north", story: "leaves upward, returns from below", node: G("a", P("M12 19V5M6 11l6-6 6 6")), anim: [A(".a", k.through(0, -9), { dur: 700, ease: IN_OUT })] },
  "arrow-down": { category: "Arrows", tags: "down bottom south", story: "leaves downward, returns from above", node: G("a", P("M12 5v14M6 13l6 6 6-6")), anim: [A(".a", k.through(0, 9), { dur: 700, ease: IN_OUT })] },
  "arrow-left": { category: "Arrows", tags: "back previous west", story: "leaves left, returns from the right", node: G("a", P("M19 12H5M11 6l-6 6 6 6")), anim: [A(".a", k.through(-9, 0), { dur: 700, ease: IN_OUT })] },
  "arrow-right": { category: "Arrows", tags: "next forward east", story: "leaves right, returns from the left", node: G("a", P("M5 12h14M13 6l6 6-6 6")), anim: [A(".a", k.through(9, 0), { dur: 700, ease: IN_OUT })] },
  "arrow-up-right": { category: "Arrows", tags: "external diagonal open", story: "flies out diagonally", node: G("a", P("M7 17 17 7M8 7h9v9")), anim: [A(".a", k.through(7, -7), { dur: 700, ease: IN_OUT })] },
  "corner-down-left": { category: "Arrows", tags: "enter return submit", story: "enter: the arrow returns to the line", node: <>{P("M19 5v6a2 2 0 0 1-2 2H6", "b")}{P("m9 9-4 4 4 4", "a")}</>, anim: [A(".a", k.nudge(-3, 0), { ease: SPRING }), A(".b", "0%,100%{transform:none}30%{transform:scaleX(.88)}", { origin: "100% 50%", ease: SPRING })] },
  "arrow-down-left": { category: "Arrows", tags: "diagonal inbound", story: "drops in diagonally", node: G("a", P("M17 7 7 17M16 17H7V8")), anim: [A(".a", k.through(-7, 7), { dur: 700, ease: IN_OUT })] },
  "chevron-up": { category: "Arrows", tags: "caret collapse", story: "double tap upward", node: P("m6 15 6-6 6 6", "a"), anim: [A(".a", k.nudge(0, -3.5))] },
  "chevron-down": { category: "Arrows", tags: "caret expand dropdown", story: "double tap downward", node: P("m6 9 6 6 6-6", "a"), anim: [A(".a", k.nudge(0, 3.5))] },
  "chevron-left": { category: "Arrows", tags: "caret back", story: "double tap left", node: P("m15 6-6 6 6 6", "a"), anim: [A(".a", k.nudge(-3.5, 0))] },
  "chevron-right": { category: "Arrows", tags: "caret next", story: "double tap right", node: P("m9 6 6 6-6 6", "a"), anim: [A(".a", k.nudge(3.5, 0))] },
  "chevrons-up-down": { category: "Arrows", tags: "select sort expand", story: "carets spread open", node: <>{P("m7 9 5-5 5 5", "a")}{P("M7 15l5 5 5-5", "b")}</>, anim: [A(".a", k.to(0, -2.5), { ease: SPRING }), A(".b", k.to(0, 2.5), { ease: SPRING })] },
  "refresh": { category: "Arrows", tags: "reload sync rotate", story: "one full clockwise turn", node: G("a", P("M20 11a8 8 0 1 0-2.34 5.66M20 5v6h-6")), anim: [A(".a", k.rotate(360), { dur: 900, ease: IN_OUT, ...V(12, 12) })] },
  "undo": { category: "Arrows", tags: "back revert history", story: "winds back and springs forward", node: G("a", P("M9 14 4 9l5-5M4 9h10.5a5.5 5.5 0 0 1 0 11H11")), anim: [A(".a", k.turn(-28), { ease: SPRING, ...V(12, 12) })] },
  "redo": { category: "Arrows", tags: "forward repeat history", story: "winds forward and springs back", node: G("a", P("m15 14 5-5-5-5M20 9H9.5a5.5 5.5 0 0 0 0 11H13")), anim: [A(".a", k.turn(28), { ease: SPRING, ...V(12, 12) })] },
  "external-link": { category: "Arrows", tags: "open new tab", story: "arrow pops out of the box", node: <>{P("M18 14v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4")}{P("M14 4h6v6M20 4l-9 9", "a")}</>, anim: [A(".a", k.through(5, -5), { dur: 700, ease: IN_OUT })] },
  "move": { category: "Arrows", tags: "drag arrows position", story: "all four heads push outward", node: <>{P("M12 3v18M3 12h18")}{P("M9 6l3-3 3 3", "a")}{P("M9 18l3 3 3-3", "b")}{P("M6 9l-3 3 3 3", "c")}{P("M18 9l3 3-3 3", "d")}</>, anim: [A(".a", k.to(0, -1.5)), A(".b", k.to(0, 1.5)), A(".c", k.to(-1.5, 0)), A(".d", k.to(1.5, 0))] },
  "maximize": { category: "Arrows", tags: "fullscreen expand", story: "corners stretch outward", node: <>{P("M15 3h6v6M21 3l-7 7", "a")}{P("M9 21H3v-6M3 21l7-7", "b")}</>, anim: [A(".a", k.to(1.5, -1.5), { ease: SPRING }), A(".b", k.to(-1.5, 1.5), { ease: SPRING })] },
  "minimize": { category: "Arrows", tags: "collapse shrink exit fullscreen", story: "corners pull inward", node: <>{P("M20 10h-6V4M14 10l7-7", "a")}{P("M4 14h6v6M3 21l7-7", "b")}</>, anim: [A(".a", k.to(-1.5, 1.5), { ease: SPRING }), A(".b", k.to(1.5, -1.5), { ease: SPRING })] },
  "sort": { category: "Arrows", tags: "order ascending descending", story: "arrows trade places", node: <>{P("M7 4v16M3.5 16.5 7 20l3.5-3.5", "a")}{P("M17 20V4M13.5 7.5 17 4l3.5 3.5", "b")}</>, anim: [A(".a", k.nudge(0, 3)), A(".b", k.nudge(0, -3), { delay: 150 })] },
  "shuffle": { category: "Arrows", tags: "random mix", story: "heads swap lanes", node: <>{P("M3.5 7H7c4.5 0 5.5 10 10 10h3M3.5 17H7c1.5 0 2.5-1 3.3-2.5M13.7 9.5C14.5 8 15.5 7 17 7h3")}{P("M17.5 4.5 20 7l-2.5 2.5", "a")}{P("M17.5 14.5 20 17l-2.5 2.5", "b")}</>, anim: [A(".a", k.to(0, 10), { ease: IN_OUT }), A(".b", k.to(0, -10), { ease: IN_OUT })] },
  "repeat": { category: "Arrows", tags: "loop cycle", story: "the loop chases itself", node: <>{P("M4 11V9.5A2.5 2.5 0 0 1 6.5 7H20M17 4l3 3-3 3", "a")}{P("M20 13v1.5a2.5 2.5 0 0 1-2.5 2.5H4M7 20l-3-3 3-3", "b")}</>, anim: [A(".a", k.nudge(2.5, 0)), A(".b", k.nudge(-2.5, 0), { delay: 120 })] },

  /* Interface */
  "search": { category: "Interface", tags: "find magnifier lookup", story: "lens scans around", node: G("a", <>{C(11, 11, 7)}{P("m20 20-4-4")}</>), anim: [A(".a", "0%,100%{transform:none}25%{transform:translate(-1.5px,-1.5px)}50%{transform:translate(1.5px,-1.5px)}75%{transform:translate(1.5px,1px)}", { dur: 1100, ease: "ease-in-out" })] },
  "plus": { category: "Interface", tags: "add new create", story: "quarter turn as it adds", node: P("M12 5v14M5 12h14", "a"), anim: [A(".a", k.rotate(90), { ease: SPRING, dur: 650 })] },
  "minus": { category: "Interface", tags: "remove subtract", story: "squeezes down", node: P("M5 12h14", "a"), anim: [A(".a", k.scaleX(0.4), { ease: SPRING, dur: 650 })] },
  "x": { category: "Interface", tags: "close cancel remove", story: "spins shut", node: P("M6 6l12 12M18 6 6 18", "a"), anim: [A(".a", k.rotate(90), { ease: SPRING, dur: 650 })] },
  "check": { category: "Interface", tags: "done tick confirm", story: "the tick is written", node: P("M5 12.5 9.5 17 19 7", "a"), anim: [A(".a", k.draw, { dur: 600 })] },
  "menu": { category: "Interface", tags: "hamburger navigation", story: "lines slide like a drawer", node: <>{P("M4 7h16", "a")}{P("M4 12h16", "b")}{P("M4 17h16", "c")}</>, anim: stagger([".a", ".b", ".c"], k.scaleX(0.55), 90, { origin: "0% 50%", ease: SPRING }) },
  "more-horizontal": { category: "Interface", tags: "ellipsis options dots", story: "dots wave", node: <>{D(6, 12, "a")}{D(12, 12, "b")}{D(18, 12, "c")}</>, anim: stagger([".a", ".b", ".c"], k.bob(-3), 110) },
  "more-vertical": { category: "Interface", tags: "ellipsis kebab options", story: "dots pulse in turn", node: <>{D(12, 6, "a")}{D(12, 12, "b")}{D(12, 18, "c")}</>, anim: stagger([".a", ".b", ".c"], k.pop(2.2), 110) },
  "grid": { category: "Interface", tags: "layout apps tiles", story: "tiles ripple diagonally", node: <>{R(3.5, 3.5, 7, 7, 1.5, "a")}{R(13.5, 3.5, 7, 7, 1.5, "b")}{R(3.5, 13.5, 7, 7, 1.5, "c")}{R(13.5, 13.5, 7, 7, 1.5, "d")}</>, anim: [A(".a", k.pop(0.75)), A(".b", k.pop(0.75), { delay: 100 }), A(".c", k.pop(0.75), { delay: 100 }), A(".d", k.pop(0.75), { delay: 200 })] },
  "list": { category: "Interface", tags: "rows bullets items", story: "rows fill in one by one", node: <>{D(4.5, 6)}{D(4.5, 12)}{D(4.5, 18)}{P("M9 6h11", "a")}{P("M9 12h11", "b")}{P("M9 18h11", "c")}</>, anim: stagger([".a", ".b", ".c"], k.growX, 110, { origin: "0% 50%", dur: 700 }) },
  "sliders": { category: "Interface", tags: "settings controls adjust", story: "knobs slide along their tracks", node: <>{P("M4 7h16M4 17h16")}{C(15, 7, 2, "a")}{C(9, 17, 2, "b")}</>, anim: [A(".a", k.to(-6, 0), { ease: IN_OUT, dur: 1000 }), A(".b", k.to(6, 0), { ease: IN_OUT, dur: 1000 })] },
  "settings": { category: "Interface", tags: "preferences nut cog", story: "nut turns one flat", node: <>{P("M12 3l7.8 4.5v9L12 21l-7.8-4.5v-9z", "a")}{C(12, 12, 3)}</>, anim: [A(".a", k.rotate(60), { ease: SPRING, dur: 800, ...V(12, 12) })] },
  "filter": { category: "Interface", tags: "funnel refine", story: "a drop passes through the funnel", node: <>{P("M4 5h16l-6 7.5V19l-4 2v-8.5z", "a")}{D(12, 8, "b")}</>, anim: [A(".a", k.scaleY(0.9), { origin: "50% 0%" }), A(".b", "0%,100%{opacity:0;transform:none}10%{opacity:1}70%{opacity:1;transform:translateY(13px)}85%{opacity:0;transform:translateY(15px)}", { dur: 1000 })] },
  "home": { category: "Interface", tags: "house start dashboard", story: "the door opens", node: <>{P("M4 10.5 12 4l8 6.5V19a1.5 1.5 0 0 1-1.5 1.5H5.5A1.5 1.5 0 0 1 4 19z")}{P("M9 20.5v-6h6v6", "a")}</>, anim: [A(".a", "0%,100%{transform:none}40%,60%{transform:scaleX(.15)}", { origin: "0% 50%", ease: IN_OUT })] },
  "layout": { category: "Interface", tags: "template dashboard panels", story: "header and sidebar lay out", node: <>{R(3.5, 3.5, 17, 17, 2)}{P("M3.5 9h17", "a")}{P("M9.5 9v11.5", "b")}</>, anim: [A(".a", k.growX, { origin: "0% 50%", dur: 600 }), A(".b", k.growY, { origin: "50% 0%", dur: 600, delay: 200 })] },
  "sidebar": { category: "Interface", tags: "panel drawer navigation", story: "sidebar collapses and reopens", node: <>{R(3.5, 4, 17, 16, 2)}{P("M9 4v16", "a")}</>, anim: [A(".a", k.to(-4, 0), { ease: IN_OUT })] },
  "columns": { category: "Interface", tags: "split compare", story: "divider is dragged across", node: <>{R(3.5, 3.5, 17, 17, 2)}{P("M12 3.5v17", "a")}</>, anim: [A(".a", "0%,100%{transform:none}30%{transform:translateX(-4px)}70%{transform:translateX(4px)}", { ease: IN_OUT, dur: 1100 })] },
  "command": { category: "Interface", tags: "keyboard shortcut mac", story: "key press", node: P("M9 9V6a3 3 0 1 0-3 3h12a3 3 0 1 0-3-3v12a3 3 0 1 0 3-3H6a3 3 0 1 0 3 3z", "a"), anim: [A(".a", k.pop(0.82), { ease: SPRING, dur: 550 })] },
  "toggle": { category: "Interface", tags: "switch on off", story: "switch flicks off and on", node: <>{R(2.5, 7, 19, 10, 5)}{C(16.5, 12, 2.5, "a")}</>, anim: [A(".a", k.to(-9, 0), { ease: SPRING })] },
  "checkbox": { category: "Interface", tags: "check square task", story: "box is pressed and ticked", node: <>{R(4, 4, 16, 16, 3.5, "a")}{P("m8.5 12 2.5 2.5 4.5-5", "b")}</>, anim: [A(".a", k.pop(0.88), { dur: 450 }), A(".b", k.draw, { dur: 550, delay: 150 })] },
  "square": { category: "Interface", tags: "shape box stop", story: "rolls a quarter turn", node: R(4, 4, 16, 16, 3.5, "a"), anim: [A(".a", k.rotate(90), { ease: SPRING })] },
  "shapes": { category: "Interface", tags: "components blocks design elements", story: "the shapes hop one after another", node: <>{P("M8.5 3.5 13 11H4z", "a")}{C(17, 7.5, 3.5, "b")}{R(4.5, 14, 7, 7, 1.5, "c")}{P("M17 14v7M13.5 17.5h7", "d")}</>, anim: stagger([".a", ".b", ".c", ".d"], k.bob(-2), 90, { dur: 650 }) },
  "circle": { category: "Interface", tags: "shape dot radio", story: "ripples outward", node: <>{C(12, 12, 8.5, "a")}{C(12, 12, 8.5, "b", true)}</>, anim: [A(".a", k.pop(0.9), { dur: 500 }), A(".b", "0%{opacity:.8;transform:scale(.9)}100%{opacity:0;transform:scale(1.35)}", { dur: 800, delay: 100 })] },
  "eye": { category: "Interface", tags: "view visible show", story: "blinks, then looks around", node: <>{P("M2.5 12S6 5 12 5s9.5 7 9.5 7-3.5 7-9.5 7-9.5-7-9.5-7z", "a")}{G("c", C(12, 12, 3, "b"))}</>, anim: [A(".a, .c", "0%,30%,100%{transform:none}15%{transform:scaleY(.1)}", { dur: 1200, ease: "ease-in-out", ...V(12, 12) }), A(".b", "0%,35%,100%{transform:none}50%{transform:translateX(-2.5px)}75%{transform:translateX(2.5px)}", { dur: 1200, ease: "ease-in-out" })] },
  "eye-off": { category: "Interface", tags: "hide hidden invisible", story: "slash is struck through", node: <>{P("M10.6 5.1Q11.3 5 12 5c6 0 9.5 7 9.5 7a16 16 0 0 1-2.2 3.1M6.6 6.6C3.9 8.3 2.5 12 2.5 12s3.5 7 9.5 7a9.3 9.3 0 0 0 5.4-1.6M9.9 9.9a3 3 0 0 0 4.2 4.2")}{P("M3 3l18 18", "a")}</>, anim: [A(".a", k.draw, { dur: 600 })] },
  "lock": { category: "Interface", tags: "secure private password", story: "shackle is tugged but holds", node: <>{R(5, 10.5, 14, 10, 2, "b")}{P("M8 10.5v-3a4 4 0 0 1 8 0v3", "a")}</>, anim: [A(".a", "0%,100%{transform:none}20%{transform:translateY(-2px)}35%{transform:none}50%{transform:translateY(-1.2px)}62%{transform:none}", { ease: "ease-in-out" }), A(".b", k.shake(0.8), { dur: 700, delay: 350 })] },
  "unlock": { category: "Interface", tags: "open public", story: "shackle lifts open", node: <>{R(5, 10.5, 14, 10, 2)}{P("M8 10.5v-3a4 4 0 0 1 7.75-1.4", "a")}</>, anim: [A(".a", "0%,100%{transform:none}40%,60%{transform:translateY(-2.5px) rotate(-12deg)}", { origin: "0% 100%", ease: SPRING })] },
  "key": { category: "Interface", tags: "password access auth", story: "turns in the lock", node: G("a", <>{C(8, 15, 4)}{P("M10.85 12.15 20 3M17 6l3 3M14.5 8.5l2 2")}</>), anim: [A(".a", "0%,100%{transform:none}35%,55%{transform:rotate(-35deg)}", { ...V(8, 15), ease: SPRING })] },
  "user": { category: "Interface", tags: "person profile account", story: "nods hello", node: <>{C(12, 8, 4, "a")}{P("M4.5 20.5a7.5 7.5 0 0 1 15 0")}</>, anim: [A(".a", "0%,100%{transform:none}25%{transform:translateY(1.2px)}50%{transform:none}70%{transform:translateY(.6px)}", { ease: "ease-in-out" })] },
  "users": { category: "Interface", tags: "people team group", story: "a teammate steps in beside you", node: <>{C(9, 8, 3.5)}{P("M2.5 20a6.5 6.5 0 0 1 13 0")}{G("a", P("M15.5 4.6a3.5 3.5 0 0 1 0 6.8M18 14.3a6.5 6.5 0 0 1 3.5 5.7"))}</>, anim: [A(".a", "0%,100%{opacity:1;transform:none}1%{opacity:0;transform:translateX(4px)}50%{opacity:1;transform:none}", { ease: SPRING })] },
  "user-plus": { category: "Interface", tags: "invite add member", story: "the plus spins as someone is added", node: <>{C(10, 8, 4)}{P("M3 20.5a7 7 0 0 1 14 0")}{P("M19 8v6M16 11h6", "a")}</>, anim: [A(".a", k.rotate(90), { ease: SPRING, dur: 650 })] },
  "bell": { category: "Interface", tags: "notification alert", story: "rings: bell swings, clapper lags behind", node: <>{P("M6 16v-6a6 6 0 0 1 12 0v6l1.5 2h-15z", "a")}{P("M10 21h4", "b")}</>, anim: [A(".a", k.swing(16), { ...V(12, 4), dur: 1000, ease: "ease-in-out" }), A(".b", k.swing(-24), { ...V(12, 4), dur: 1000, delay: 60, ease: "ease-in-out" })] },
  "bookmark": { category: "Interface", tags: "save favourite", story: "ribbon drops into place", node: P("M6 4.5A1.5 1.5 0 0 1 7.5 3h9A1.5 1.5 0 0 1 18 4.5V21l-6-4-6 4z", "a"), anim: [A(".a", "0%,100%{transform:none}30%{transform:scaleY(.82)}55%{transform:scaleY(1.08)}75%{transform:scaleY(.97)}", { origin: "50% 0%" })] },
  "heart": { category: "Interface", tags: "like love favourite", story: "a heartbeat: lub-dub", node: P("M12 20s-8-4.6-8-10.5A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 8 2.5C20 15.4 12 20 12 20z", "a"), anim: [A(".a", "0%,100%{transform:none}14%{transform:scale(1.18)}28%{transform:scale(.98)}42%{transform:scale(1.12)}70%{transform:none}", { dur: 1000, ease: "ease-in-out" })] },
  "star": { category: "Interface", tags: "rating favourite", story: "turns one point and twinkles", node: P("M12 3l2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-2.9-5.6 2.9 1.1-6.2L3 9.6l6.2-.9z", "a"), anim: [A(".a", "0%{transform:none}50%{transform:rotate(36deg) scale(1.15)}100%{transform:rotate(72deg)}", { ...V(12, 12.6), ease: IN_OUT, dur: 800 })] },
  "trash": { category: "Interface", tags: "delete remove bin", story: "lid lifts open", node: <>{G("a", P("M4 6.5h16M9 6.5v-2A1.5 1.5 0 0 1 10.5 3h3A1.5 1.5 0 0 1 15 4.5v2"))}{P("M6 6.5l.9 12.6A2 2 0 0 0 8.9 21h6.2a2 2 0 0 0 2-1.9L18 6.5M10 11v5.5M14 11v5.5")}</>, anim: [A(".a", "0%,100%{transform:none}35%,60%{transform:translateY(-2px) rotate(-14deg)}", { ...V(4, 6.5), ease: SPRING })] },
  "edit": { category: "Interface", tags: "pencil write rename", story: "pencil scribbles a line", node: <>{G("a", P("M4 20h4L19 9a2.83 2.83 0 0 0-4-4L4 16zM13.5 6.5l4 4"))}{P("M11 21h9", "b", true)}</>, anim: [A(".a", "0%,100%{transform:none}20%{transform:translate(1px,-1px) rotate(-4deg)}40%{transform:translate(3px,0) rotate(3deg)}60%{transform:translate(5px,-1px) rotate(-3deg)}80%{transform:translate(2px,0)}", { dur: 1100, ease: "ease-in-out" }), A(".b", "0%{opacity:1;stroke-dasharray:1;stroke-dashoffset:1}70%{opacity:1;stroke-dasharray:1;stroke-dashoffset:0}100%{opacity:0;stroke-dasharray:1;stroke-dashoffset:0}", { dur: 1100, delay: 150 })] },
  "copy": { category: "Interface", tags: "duplicate clone", story: "a copy peels off the original", node: <>{P("M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2")}{R(8, 8, 12, 12, 2, "a")}</>, anim: [A(".a", "0%{transform:translate(-4px,-4px);opacity:.3}60%,100%{transform:none;opacity:1}", { ease: EASE, dur: 800 })] },
  "clipboard": { category: "Interface", tags: "paste board", story: "clip snaps shut", node: <>{R(5, 4.5, 14, 16.5, 2)}{R(9, 3, 6, 3, 1, "a")}</>, anim: [A(".a", "0%,100%{transform:none}30%{transform:translateY(-2px)}50%{transform:translateY(.5px)}", { ease: SPRING })] },
  "link": { category: "Interface", tags: "url chain hyperlink", story: "links pull apart and click together", node: <>{P("M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1 1", "a")}{P("M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1-1", "b")}</>, anim: [A(".a", k.to(1.5, -1.5), { ease: SPRING }), A(".b", k.to(-1.5, 1.5), { ease: SPRING })] },
  "share": { category: "Interface", tags: "send network nodes", story: "a signal hops between nodes", node: <>{P("m8.2 10.8 7.6-4.1M8.2 13.2l7.6 4.1")}{C(6, 12, 2.5, "a")}{C(18, 5.5, 2.5, "b")}{C(18, 18.5, 2.5, "c")}</>, anim: [A(".a", k.pop(1.3), { dur: 600 }), A(".b", k.pop(1.3), { dur: 600, delay: 200 }), A(".c", k.pop(1.3), { dur: 600, delay: 200 })] },
  "download": { category: "Interface", tags: "save import get", story: "arrow drops into the tray", node: <>{P("M12 4v11M7 10.5l5 5 5-5", "a")}{P("M4.5 20h15", "b")}</>, anim: [A(".a", k.through(0, 7), { dur: 800, ease: IN_OUT }), A(".b", "0%,100%{transform:none}40%{transform:scaleX(1.12)}", { delay: 150 })] },
  "upload": { category: "Interface", tags: "export send", story: "arrow lifts off the tray", node: <>{P("M12 15.5V4M7 9l5-5 5 5", "a")}{P("M4.5 20h15", "b")}</>, anim: [A(".a", k.through(0, -7), { dur: 800, ease: IN_OUT }), A(".b", "0%,100%{transform:none}25%{transform:scaleX(.85)}")] },
  "log-in": { category: "Interface", tags: "sign in enter", story: "arrow walks through the door", node: <>{P("M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4")}{P("M3 12h11M10 8l4 4-4 4", "a")}</>, anim: [A(".a", "0%,100%{transform:none;opacity:1}1%{transform:translateX(-6px);opacity:0}45%{transform:none;opacity:1}", { ease: EASE })] },
  "log-out": { category: "Interface", tags: "sign out exit leave", story: "arrow walks out the door", node: <>{P("M10 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h4")}{P("M21 12H10M17 8l4 4-4 4", "a")}</>, anim: [A(".a", k.through(6, 0), { dur: 800, ease: IN_OUT })] },
  "power": { category: "Interface", tags: "on off shutdown", story: "pressed in, ring powers up", node: <>{P("M12 3v8", "a")}{P("M7 5.8a8 8 0 1 0 10 0", "b")}</>, anim: [A(".a", "0%,100%{transform:none}25%{transform:translateY(2px)}", { ease: SPRING }), A(".b", k.draw, { dur: 800, delay: 150 })] },
  "zap": { category: "Interface", tags: "lightning flash fast", story: "flickers like a strike", node: P("M13 2.5 4.5 13.5H12l-1 8 8.5-11H12z", "a"), anim: [A(".a", "0%,100%{opacity:1;transform:none}10%{opacity:.2}20%{opacity:1;transform:scale(1.1)}30%{opacity:.4}40%{opacity:1;transform:none}", { dur: 800, ease: "linear" })] },
  "sparkles": { category: "Interface", tags: "ai magic new", story: "big star turns, small one twinkles", node: <>{P("m12 3.5 1.6 4.9 4.9 1.6-4.9 1.6-1.6 4.9-1.6-4.9L5.5 10l4.9-1.6z", "a")}{P("M18.5 15.5l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7z", "b")}</>, anim: [A(".a", "0%{transform:none}50%{transform:rotate(45deg) scale(.85)}100%{transform:rotate(90deg)}", { ease: IN_OUT, dur: 900 }), A(".b", "0%,100%{transform:none}30%{transform:scale(0)}65%{transform:scale(1.4)}", { delay: 200, ease: SPRING })] },
  "target": { category: "Interface", tags: "goal aim focus", story: "rings lock onto the centre", node: <>{C(12, 12, 9, "a")}{C(12, 12, 5, "b")}{C(12, 12, 1, "c")}</>, anim: [A(".a", k.pop(0.85), { dur: 600 }), A(".b", k.pop(0.8), { dur: 600, delay: 90 }), A(".c", k.pop(2.5), { dur: 600, delay: 180 })] },
  "flag": { category: "Interface", tags: "report milestone", story: "flag ripples in the wind", node: <>{P("M5 21V4")}{P("M5 4.5h11l-2 4 2 4H5", "a")}</>, anim: [A(".a", "0%,100%{transform:none}25%{transform:skewY(6deg) scaleX(.94)}50%{transform:skewY(-4deg)}75%{transform:skewY(3deg) scaleX(.97)}", { origin: "0% 50%", dur: 1200, ease: "ease-in-out" })] },
  "tag": { category: "Interface", tags: "label price", story: "price tag swings on its hole", node: G("a", <>{P("M3.5 12.6V4.5a1 1 0 0 1 1-1h8.1a1 1 0 0 1 .7.3l7.4 7.4a1.5 1.5 0 0 1 0 2.1l-7.4 7.4a1.5 1.5 0 0 1-2.1 0L3.8 13.3a1 1 0 0 1-.3-.7z")}{C(8, 8, 1.5)}</>), anim: [A(".a", k.swing(12), { ...V(8, 8), dur: 1100, ease: "ease-in-out" })] },
  "hash": { category: "Interface", tags: "channel number pound", story: "slants as it's typed", node: P("M5 9h15M4 15h15M10 3.5 8 20.5M16 3.5l-2 17", "a"), anim: [A(".a", "0%,100%{transform:none}40%{transform:skewX(-14deg)}", { ease: SPRING })] },
  "at-sign": { category: "Interface", tags: "mention email", story: "tail wraps around once", node: <>{C(12, 12, 4)}{P("M16 8v5a2.5 2.5 0 0 0 5 0v-1a9 9 0 1 0-3.5 7.1", "a")}</>, anim: [A(".a", k.draw, { dur: 900 })] },
  "calendar": { category: "Interface", tags: "date schedule event", story: "the day moves to tomorrow", node: <>{R(3.5, 5, 17, 15.5, 2)}{P("M3.5 10h17")}{P("M8 3v4", "a")}{P("M16 3v4", "b")}{R(7, 13, 4, 4, 1, "c")}</>, anim: [A(".a", k.bob(-1.5), { dur: 600 }), A(".b", k.bob(-1.5), { dur: 600, delay: 90 }), A(".c", "0%,100%{transform:none}45%,70%{transform:translateX(6px)}", { dur: 1200, ease: IN_OUT, delay: 100 })] },
  "clock": { category: "Interface", tags: "time hour", story: "minute hand sweeps a full hour", node: <>{C(12, 12, 9)}{P("M12 7v5", "a")}{P("M12 12l3 2", "b")}</>, anim: [A(".a", k.rotate(360), { ...V(12, 12), dur: 1200, ease: IN_OUT }), A(".b", k.rotate(30), { ...V(12, 12), dur: 1200, ease: IN_OUT })] },
  "timer": { category: "Interface", tags: "stopwatch countdown", story: "button pressed, hand starts counting", node: <>{C(12, 13.5, 7.5)}{P("M12 9.5v4", "a")}{P("M9.5 2.5h5", "b")}{P("M18.5 6.5 20 5")}</>, anim: [A(".b", "0%,100%{transform:none}15%{transform:translateY(1.5px)}30%{transform:none}", { dur: 1200 }), A(".a", k.rotate(360), { ...V(12, 13.5), dur: 1200, delay: 150, ease: "steps(12, end)" })] },
  "type": { category: "Interface", tags: "text font typography", story: "a cursor blinks after the letter", node: <>{P("M5 7V5h14v2M12 5v14M9.5 19h5")}{P("M20 13v6", "a", true)}</>, anim: [A(".a", "0%,100%{opacity:0}10%,30%{opacity:1}31%,50%{opacity:0}51%,70%{opacity:1}71%{opacity:0}", { dur: 1200, ease: "linear" })] },
  "align-left": { category: "Interface", tags: "text paragraph", story: "lines re-flow to the left edge", node: <>{P("M4 6h16", "a")}{P("M4 10h10", "b")}{P("M4 14h16", "c")}{P("M4 18h10", "d")}</>, anim: stagger([".a", ".b", ".c", ".d"], "0%,100%{transform:none}40%{transform:scaleX(.6)}", 70, { origin: "0% 50%", ease: SPRING }) },
  "crop": { category: "Interface", tags: "trim image resize", story: "crop corners close in", node: <>{P("M6 2.5v14A1.5 1.5 0 0 0 7.5 18h14", "a")}{P("M2.5 6h14A1.5 1.5 0 0 1 18 7.5v14", "b")}</>, anim: [A(".a", k.to(2, -2), { ease: SPRING }), A(".b", k.to(-2, 2), { ease: SPRING })] },
  "scissors": { category: "Interface", tags: "cut snip", story: "blades snip twice", node: <>{G("a", <>{C(6, 6, 2.5)}{P("M8.1 7.4 20 17")}</>)}{G("b", <>{C(6, 18, 2.5)}{P("M8.1 16.6 20 7")}</>)}</>, anim: [A(".a", "0%,50%,100%{transform:none}25%,75%{transform:rotate(12deg)}", { ...V(14, 12), ease: "ease-in-out" }), A(".b", "0%,50%,100%{transform:none}25%,75%{transform:rotate(-12deg)}", { ...V(14, 12), ease: "ease-in-out" })] },
  "loader": { category: "Interface", tags: "spinner loading progress", story: "ticks round like a spinner", node: P("M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1", "a"), anim: [A(".a", k.rotate(360), { ...V(12, 12), dur: 1000, ease: "steps(8, end)" })] },

  /* Status */
  "check-circle": { category: "Status", tags: "success done ok", story: "badge pops, tick is written", node: <>{C(12, 12, 9, "a")}{P("m8.5 12.5 2.5 2.5 4.5-5", "b")}</>, anim: [A(".a", k.pop(1.1), { dur: 500 }), A(".b", k.draw, { dur: 550, delay: 120 })] },
  "x-circle": { category: "Status", tags: "error fail close", story: "shakes no", node: G("a", <>{C(12, 12, 9)}{P("m9 9 6 6M15 9l-6 6")}</>), anim: [A(".a", k.shake(2), { dur: 600 })] },
  "plus-circle": { category: "Status", tags: "add new", story: "plus turns as it adds", node: <>{C(12, 12, 9)}{P("M12 8v8M8 12h8", "a")}</>, anim: [A(".a", k.rotate(90), { ease: SPRING, dur: 650 })] },
  "alert-circle": { category: "Status", tags: "warning error notice", story: "exclamation jumps for attention", node: <>{C(12, 12, 9)}{G("a", <>{P("M12 7.5v5")}{D(12, 16.25)}</>)}</>, anim: [A(".a", "0%,100%{transform:none}20%{transform:translateY(-2px)}40%{transform:none}55%{transform:translateY(-1px)}70%{transform:none}", { ease: "ease-out" })] },
  "info": { category: "Status", tags: "about details help", story: "the dot bounces on the i", node: <>{C(12, 12, 9)}{P("M12 11v5.5", "b")}{D(12, 7.75, "a")}</>, anim: [A(".a", "0%,100%{transform:none}30%{transform:translateY(-2.5px)}55%{transform:none}", { ease: "ease-in-out", dur: 700 }), A(".b", "0%,50%,100%{transform:none}60%{transform:scaleY(.85)}", { origin: "50% 100%", dur: 700 })] },
  "help-circle": { category: "Status", tags: "question support faq", story: "question mark tilts, puzzled", node: <>{C(12, 12, 9)}{G("a", <>{P("M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6v.6")}{D(12, 17)}</>)}</>, anim: [A(".a", "0%,100%{transform:none}30%{transform:rotate(-14deg)}60%{transform:rotate(10deg)}", { origin: "50% 100%", ease: "ease-in-out", dur: 1000 })] },
  "alert-triangle": { category: "Status", tags: "warning caution danger", story: "warning flashes", node: <>{P("M10.3 4.2 2.9 17a2 2 0 0 0 1.7 3h14.8a2 2 0 0 0 1.7-3L13.7 4.2a2 2 0 0 0-3.4 0z", "b")}{G("a", <>{P("M12 9.5v4")}{D(12, 17)}</>)}</>, anim: [A(".a", k.blink, { dur: 1000, ease: "linear" }), A(".b", k.pop(1.06), { dur: 500 })] },
  "shield": { category: "Status", tags: "security protect safe", story: "braces against a hit", node: P("M12 3l7.5 3v5.5c0 4.5-3.2 8.2-7.5 9.5-4.3-1.3-7.5-5-7.5-9.5V6z", "a"), anim: [A(".a", "0%,100%{transform:none}25%{transform:scale(.88)}50%{transform:scale(1.06)}", { ease: SPRING })] },
  "shield-check": { category: "Status", tags: "verified secure safe", story: "verified: tick is stamped in", node: <>{P("M12 3l7.5 3v5.5c0 4.5-3.2 8.2-7.5 9.5-4.3-1.3-7.5-5-7.5-9.5V6z", "a")}{P("M8.75 12 11 14.25l4.25-4.5", "b")}</>, anim: [A(".a", k.pop(1.06), { dur: 500 }), A(".b", k.draw, { dur: 550, delay: 120 })] },
  "activity": { category: "Status", tags: "pulse health heartbeat", story: "a pulse runs along the trace", node: P("M3 12h4l3-8 4 16 3-8h4", "a"), anim: [A(".a", k.comet, { dur: 1200, ease: "linear" })] },
  "thumbs-up": { category: "Status", tags: "like approve good", story: "gives a thumbs-up", node: G("a", P("M7.5 10.5v10h-3a1 1 0 0 1-1-1v-8a1 1 0 0 1 1-1zM7.5 10.5l4-7.5A2.5 2.5 0 0 1 14 5.5V9h5.2a1.5 1.5 0 0 1 1.5 1.8l-1.6 8a1.5 1.5 0 0 1-1.5 1.2H7.5")), anim: [A(".a", "0%,100%{transform:none}35%{transform:translateY(-2px) rotate(-12deg)}60%{transform:rotate(3deg)}", { origin: "0% 100%", ease: SPRING })] },
  "smile": { category: "Status", tags: "emoji happy face", story: "winks and grins", node: <>{C(12, 12, 9)}{P("M8.5 14.5a4.5 4.5 0 0 0 7 0", "c")}{D(9, 9.5)}{D(15, 9.5, "b")}{P("M13.6 9.6h2.8", "a", true)}</>, anim: [A(".b", "0%,100%{opacity:1}25%,55%{opacity:0}", { dur: 900, ease: "linear" }), A(".a", "0%,100%{opacity:0}25%,55%{opacity:1}", { dur: 900, ease: "linear" }), A(".c", "0%,100%{transform:none}30%,60%{transform:scaleX(1.18)}", { dur: 900 })] },

  /* Communication */
  "mail": { category: "Communication", tags: "email envelope message", story: "flap opens and a letter peeks out", node: <>{P("M7 9V3.5h10V9", "b", true)}{R(3, 5, 18, 14, 2)}{P("M3.5 6.5 12 13l8.5-6.5", "a")}</>, anim: [A(".a", "0%,100%{transform:none}35%,65%{transform:translateY(-1.5px) scaleY(-.45)}", { ...V(12, 6.5), ease: IN_OUT, dur: 1100 }), A(".b", "0%,25%{opacity:0;transform:translateY(5px)}45%,60%{opacity:1;transform:none}80%,100%{opacity:0;transform:translateY(5px)}", { ease: IN_OUT, dur: 1100 })] },
  "inbox": { category: "Communication", tags: "tray messages", story: "a message lands in the tray", node: <>{P("M3.5 13.5 6 5.5A1.5 1.5 0 0 1 7.4 4.5h9.2A1.5 1.5 0 0 1 18 5.5l2.5 8V18a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2zM3.5 13.5H8l1.5 2.5h5l1.5-2.5h4.5", "b")}{P("M9.5 8h5", "a", true)}</>, anim: [A(".a", "0%{opacity:0;transform:translateY(-6px)}30%{opacity:1}60%{opacity:1;transform:translateY(4px)}80%,100%{opacity:0;transform:translateY(4px)}", { dur: 1000, ease: "ease-in" }), A(".b", "0%,55%,100%{transform:none}65%{transform:scaleY(.95)}", { origin: "50% 100%", dur: 1000 })] },
  "send": { category: "Communication", tags: "paper plane submit", story: "paper plane takes off", node: G("a", P("M21 3 10.5 13.5M21 3l-6.5 18-4-7.5-7.5-4z")), anim: [A(".a", k.through(9, -9), { dur: 800, ease: IN_OUT })] },
  "message-square": { category: "Communication", tags: "chat comment bubble", story: "someone is typing", node: <>{P("M4 5.5A1.5 1.5 0 0 1 5.5 4h13A1.5 1.5 0 0 1 20 5.5v10a1.5 1.5 0 0 1-1.5 1.5H9l-5 4z")}{D(8.5, 10.5, "a")}{D(12, 10.5, "b")}{D(15.5, 10.5, "c")}</>, anim: stagger([".a", ".b", ".c"], TYPING, 140, { dur: 1100 }) },
  "message-circle": { category: "Communication", tags: "chat speech bubble", story: "someone is typing", node: <>{P("M20.5 12a8.5 8.5 0 0 1-12.4 7.5l-4.6 1 1-4.4A8.5 8.5 0 1 1 20.5 12z")}{D(8.5, 12, "a")}{D(12, 12, "b")}{D(15.5, 12, "c")}</>, anim: stagger([".a", ".b", ".c"], TYPING, 140, { dur: 1100 }) },
  "phone": { category: "Communication", tags: "call telephone", story: "rings: handset buzzes, waves go out", node: <>{P("M5 3.5h3.5L10 8l-2.25 1.5a11 11 0 0 0 5.75 5.75L15 13l4.5 1.5V18a2 2 0 0 1-2 2A15.5 15.5 0 0 1 3 5.5a2 2 0 0 1 2-2z", "a")}{P("M15 3.5a5.5 5.5 0 0 1 5.5 5.5", "b", true)}{P("M15 7a2 2 0 0 1 2 2", "c", true)}</>, anim: [A(".a", "0%,60%,100%{transform:none}5%,15%,25%,35%,45%{transform:rotate(-9deg)}10%,20%,30%,40%,50%{transform:rotate(9deg)}", { dur: 1100, ease: "linear" }), A(".c", k.flash, { dur: 900, delay: 100 }), A(".b", k.flash, { dur: 900, delay: 250 })] },
  "video": { category: "Communication", tags: "camera call meeting", story: "recording light blinks", node: <>{R(3, 6, 13, 12, 2)}{P("m16 10.5 5-3v9l-5-3", "b")}{C(7, 10, 1, "a", true)}</>, anim: [A(".a", "0%,100%{opacity:0}10%,40%{opacity:1}41%,55%{opacity:0}56%,85%{opacity:1}", { dur: 1200, ease: "linear" }), A(".b", "0%,100%{transform:none}30%{transform:scaleX(.8)}", { origin: "0% 50%", dur: 600 })] },
  "mic": { category: "Communication", tags: "microphone voice record", story: "picks up your voice", node: <>{R(9, 3, 6, 11, 3)}{P("M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21")}{P("M10.75 7.5v3", "a", true)}{P("M13.25 6.5v5", "b", true)}</>, anim: [A(".a", "0%,100%{opacity:0;transform:none}20%,80%{opacity:1}35%{transform:scaleY(.4)}55%{transform:scaleY(1.2)}", { dur: 900 }), A(".b", "0%,100%{opacity:0;transform:none}20%,80%{opacity:1}35%{transform:scaleY(1.2)}55%{transform:scaleY(.5)}", { dur: 900 })] },
  "mic-off": { category: "Communication", tags: "mute microphone", story: "muted: slash strikes through", node: <>{P("M9 9v2a3 3 0 0 0 5.1 2.1M15 9.3V6a3 3 0 0 0-5.7-1.3M18.5 11a6.5 6.5 0 0 1-1.2 3.8M5.5 11a6.5 6.5 0 0 0 10.2 5.3M12 17.5V21")}{P("M3 3l18 18", "a")}</>, anim: [A(".a", k.draw, { dur: 600 })] },
  "rss": { category: "Communication", tags: "feed subscribe blog", story: "broadcasts outward, wave by wave", node: <>{C(5.5, 18.5, 1, "a")}{P("M5 11a8 8 0 0 1 8 8", "b")}{P("M5 5a14 14 0 0 1 14 14", "c")}</>, anim: stagger([".a", ".b", ".c"], k.dim, 150, { dur: 900 }) },
  "broadcast": { category: "Communication", tags: "live signal radio", story: "on air: signal pulses out", node: <>{C(12, 12, 2, "a")}{P("M7.8 7.8a6 6 0 0 0 0 8.4M16.2 7.8a6 6 0 0 1 0 8.4", "b")}{P("M5 5a10 10 0 0 0 0 14M19 5a10 10 0 0 1 0 14", "c")}</>, anim: [A(".a", k.pop(1.4), { dur: 600 }), A(".b", k.dim, { dur: 900, delay: 120 }), A(".c", k.dim, { dur: 900, delay: 260 })] },
  "globe": { category: "Communication", tags: "world internet web language", story: "the globe spins", node: <>{C(12, 12, 9)}{P("M3 12h18")}{P("M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18", "a")}</>, anim: [A(".a", "0%,100%{transform:none}25%{transform:scaleX(.2)}50%{transform:scaleX(1.25)}75%{transform:scaleX(.6)}", { dur: 1400, ease: "ease-in-out" })] },

  /* Media */
  "play": { category: "Media", tags: "start video music", story: "pressed, then pushes forward", node: P("M7 4.5v15l12-7.5z", "a"), anim: [A(".a", "0%,100%{transform:none}25%{transform:scale(.82)}55%{transform:translateX(1.5px) scale(1.05)}", { ease: SPRING })] },
  "pause": { category: "Media", tags: "hold stop music", story: "bars dip like a held breath", node: <>{R(6, 4.5, 4, 15, 1, "a")}{R(14, 4.5, 4, 15, 1, "b")}</>, anim: [A(".a", k.scaleY(0.7), { dur: 600 }), A(".b", k.scaleY(0.7), { dur: 600, delay: 100 })] },
  "stop": { category: "Media", tags: "end halt", story: "stamps down", node: R(5.5, 5.5, 13, 13, 2, "a"), anim: [A(".a", "0%,100%{transform:none}30%{transform:scale(.8)}55%{transform:scale(1.05)}", { ease: SPRING })] },
  "skip-forward": { category: "Media", tags: "next track", story: "jumps to the next track", node: <>{P("M5 5v14l10-7z", "a")}{P("M18.5 5v14")}</>, anim: [A(".a", k.through(8, 0), { dur: 700, ease: IN_OUT })] },
  "skip-back": { category: "Media", tags: "previous track", story: "jumps back a track", node: <>{P("M19 5v14L9 12z", "a")}{P("M5.5 5v14")}</>, anim: [A(".a", k.through(-8, 0), { dur: 700, ease: IN_OUT })] },
  "volume": { category: "Media", tags: "sound audio speaker", story: "sound waves pour out", node: <>{P("M4 9.5h3l5-4v13l-5-4H4z", "c")}{P("M16 9a4 4 0 0 1 0 6", "a")}{P("M18.5 6.5a7.5 7.5 0 0 1 0 11", "b")}</>, anim: [A(".c", k.pop(0.92), { dur: 400 }), A(".a", k.dim, { dur: 800, delay: 80 }), A(".b", k.dim, { dur: 800, delay: 220 })] },
  "volume-x": { category: "Media", tags: "mute silent", story: "muted: speaker shuts off", node: <>{P("M4 9.5h3l5-4v13l-5-4H4z")}{P("M16 9.5l5 5M21 9.5l-5 5", "a")}</>, anim: [A(".a", "0%{transform:scale(0) rotate(-90deg)}60%{transform:scale(1.15)}100%{transform:none}", { ease: SPRING, dur: 600 })] },
  "music": { category: "Media", tags: "note song audio", story: "notes bob to the beat", node: <>{P("M9 18V5.5l11-2V16")}{C(6.5, 18, 2.5, "a")}{C(17.5, 16, 2.5, "b")}</>, anim: [A(".a", k.bob(-2), { dur: 700 }), A(".b", k.bob(-2), { dur: 700, delay: 200 })] },
  "headphones": { category: "Media", tags: "audio listen podcast", story: "ear cups thump with the bass", node: <>{P("M4 17v-4a8 8 0 0 1 16 0v4")}{R(3.5, 13.5, 4, 7, 1.5, "a")}{R(16.5, 13.5, 4, 7, 1.5, "b")}</>, anim: [A(".a", k.pop(1.15), { dur: 500 }), A(".b", k.pop(1.15), { dur: 500, delay: 250 })] },
  "image": { category: "Media", tags: "photo picture gallery", story: "the sun rises over the hills", node: <>{R(3.5, 4, 17, 16, 2)}{C(9, 9.5, 1.75, "a")}{P("M20.5 15.5l-5-5L5 20", "b")}</>, anim: [A(".a", "0%,100%{transform:none;opacity:1}1%{transform:translateY(5px);opacity:0}60%{transform:none;opacity:1}", { dur: 1000 }), A(".b", k.bob(1), { dur: 700 })] },
  "camera": { category: "Media", tags: "photo capture", story: "shutter clicks", node: <>{P("M3.5 8.5A1.5 1.5 0 0 1 5 7h2.5L9 4.5h6L16.5 7H19a1.5 1.5 0 0 1 1.5 1.5v10A1.5 1.5 0 0 1 19 20H5a1.5 1.5 0 0 1-1.5-1.5z", "b")}{C(12, 13, 3.5, "a")}</>, anim: [A(".a", "0%,100%{transform:none}20%{transform:scale(.3)}45%{transform:scale(1.1)}", { ease: SPRING, dur: 700 }), A(".b", k.pop(0.96), { dur: 400 })] },
  "film": { category: "Media", tags: "movie video reel", story: "frames roll through the gate", node: <>{R(3.5, 3.5, 17, 17, 2)}{P("M7.5 3.5v17M16.5 3.5v17")}{P("M3.5 8h4M3.5 12h4M3.5 16h4M16.5 8h4M16.5 12h4M16.5 16h4", "a")}</>, anim: [A(".a", "0%,100%{transform:none;opacity:1}45%{transform:translateY(4px);opacity:0}46%{transform:translateY(-4px);opacity:0}", { dur: 800, ease: "linear" })] },
  "palette": { category: "Media", tags: "colour paint design", story: "paint dots are picked in turn", node: <>{P("M12 3a9 9 0 0 0 0 18c1.1 0 1.8-.8 1.8-1.8 0-.5-.2-.9-.5-1.3-.3-.3-.5-.8-.5-1.2 0-1 .8-1.7 1.8-1.7H17a4 4 0 0 0 4-4c0-4.4-4-8-9-8z")}{D(7.5, 11.5, "a")}{D(9.5, 7.5, "b")}{D(14.5, 7.5, "c")}{D(17, 11, "d")}</>, anim: stagger([".a", ".b", ".c", ".d"], k.pop(2.4), 110, { dur: 500 }) },

  /* Files */
  "file": { category: "Files", tags: "document page", story: "corner folds down", node: <>{P("M13.5 3h-7A1.5 1.5 0 0 0 5 4.5v15A1.5 1.5 0 0 0 6.5 21h11a1.5 1.5 0 0 0 1.5-1.5V8.5L13.5 3")}{P("M13.5 3v5.5H19", "a")}</>, anim: [A(".a", "0%,100%{transform:none}40%,60%{transform:scale(1.5)}", { origin: "100% 0%", ease: SPRING })] },
  "file-text": { category: "Files", tags: "document notes article", story: "lines are written out", node: <>{P(FILE)}{P("M8.5 13h7", "a")}{P("M8.5 16.5h5", "b")}</>, anim: [A(".a", k.growX, { origin: "0% 50%", dur: 600 }), A(".b", k.growX, { origin: "0% 50%", dur: 600, delay: 200 })] },
  "file-code": { category: "Files", tags: "source script", story: "brackets open to show code", node: <>{P(FILE)}{P("M10 12.5l-2 2 2 2", "a")}{P("M14 12.5l2 2-2 2", "b")}</>, anim: [A(".a", k.to(-1.5, 0), { ease: SPRING }), A(".b", k.to(1.5, 0), { ease: SPRING })] },
  "folder": { category: "Files", tags: "directory group", story: "a page peeks out", node: <>{P("M7 13V7.5h10V13", "a", true)}{P("M3.5 6.5A1.5 1.5 0 0 1 5 5h4.5l2 2.5H19a1.5 1.5 0 0 1 1.5 1.5v9a1.5 1.5 0 0 1-1.5 1.5H5A1.5 1.5 0 0 1 3.5 18z")}</>, anim: [A(".a", "0%,100%{transform:none;opacity:0}20%{opacity:1}45%,60%{transform:translateY(-4px);opacity:1}", { ease: SPRING })] },
  "folder-open": { category: "Files", tags: "directory browse", story: "front flap swings open", node: <>{P("M3.5 18V6.5A1.5 1.5 0 0 1 5 5h4.5l2 2.5H17A1.5 1.5 0 0 1 18.5 9v1.5")}{P("M3.5 18l2.3-6.4a1.5 1.5 0 0 1 1.4-1.1h13.1a1 1 0 0 1 .9 1.3L19 18.4a1.5 1.5 0 0 1-1.4 1.1H5A1.5 1.5 0 0 1 3.5 18z", "a")}</>, anim: [A(".a", "0%,100%{transform:none}40%,60%{transform:scaleY(.6) skewX(-8deg)}", { origin: "50% 100%", ease: SPRING })] },
  "archive": { category: "Files", tags: "box storage", story: "lid lifts, item goes in", node: <>{R(3, 4, 18, 4.5, 1, "a")}{P("M4.5 8.5v10A1.5 1.5 0 0 0 6 20h12a1.5 1.5 0 0 0 1.5-1.5v-10")}{P("M10 12.5h4", "b")}</>, anim: [A(".a", k.to(0, -2.5), { ease: SPRING }), A(".b", "0%,100%{transform:none}50%{transform:scaleX(1.6)}", { delay: 150 })] },
  "paperclip": { category: "Files", tags: "attach attachment", story: "clip springs as it attaches", node: P("m20 11.5-8.2 8.2a5 5 0 0 1-7-7l8.5-8.5a3.3 3.3 0 0 1 4.7 4.7l-8.5 8.5a1.7 1.7 0 0 1-2.4-2.4l7.8-7.8", "a"), anim: [A(".a", k.swing(10), { origin: "80% 10%", dur: 1000, ease: "ease-in-out" })] },
  "book": { category: "Files", tags: "read docs library", story: "a bookmark slips in to keep your place", node: <>{P("M5 19.5A2.5 2.5 0 0 0 7.5 22H19v-5")}{P("M5 19.5v-14A2.5 2.5 0 0 1 7.5 3H19v14H7.5A2.5 2.5 0 0 0 5 19.5")}{P("M12.5 3v6.5l1.75-1.4L16 9.5V3", "a")}</>, anim: [A(".a", "0%{transform:translateY(-6px);opacity:0}45%{transform:translateY(1px);opacity:1}65%,100%{transform:none;opacity:1}", { ease: SPRING, dur: 900 })] },
  "database": { category: "Files", tags: "storage sql data", story: "records stack up", node: <>{P("M4.5 5.5v13c0 1.4 3.4 2.5 7.5 2.5s7.5-1.1 7.5-2.5v-13")}{P("M4.5 12c0 1.4 3.4 2.5 7.5 2.5s7.5-1.1 7.5-2.5", "b")}<ellipse pathLength={1} className="a" cx="12" cy="5.5" rx="7.5" ry="2.5" /></>, anim: [A(".a", k.bob(-2), { dur: 700 }), A(".b", k.bob(-1), { dur: 700, delay: 100 })] },
  "save": { category: "Files", tags: "floppy disk store", story: "shutter slides, disk writes", node: <>{P("M5 3.5h11l4.5 4.5v11a1.5 1.5 0 0 1-1.5 1.5H5A1.5 1.5 0 0 1 3.5 19V5A1.5 1.5 0 0 1 5 3.5z")}{P("M7.5 3.5v5h8v-5", "a")}{P("M7.5 20.5v-6h9v6", "b")}</>, anim: [A(".a", "0%,100%{transform:none}40%,55%{transform:translateX(2px)}", { ease: IN_OUT }), A(".b", "0%,100%{transform:none}50%{transform:scaleY(.8)}", { origin: "50% 100%", delay: 200 })] },
  "clipboard-list": { category: "Files", tags: "tasks todo checklist", story: "items are ticked off", node: <>{R(5, 4.5, 14, 16.5, 2)}{R(9, 3, 6, 3, 1)}{P("M9 11h6", "a")}{P("M9 15h4", "b")}</>, anim: [A(".a", "0%,100%{opacity:1}30%,60%{opacity:.25}", { dur: 900 }), A(".b", "0%,100%{opacity:1}30%,60%{opacity:.25}", { dur: 900, delay: 200 })] },

  /* Devices */
  "monitor": { category: "Devices", tags: "desktop screen display", story: "screen powers on, content appears", node: <>{R(2.5, 4, 19, 13, 2)}{P("M8.5 21h7M12 17v4")}{P("M6 10.5h12", "a", true)}{P("M6.5 8h6M6.5 11h11M6.5 14h8", "b", true)}</>, anim: [A(".a", "0%{opacity:0;transform:scaleX(0)}20%{opacity:1;transform:scaleX(1)}35%{opacity:0;transform:scaleX(1)}100%{opacity:0}", { dur: 1200, ease: "ease-out" }), A(".b", "0%,30%{opacity:0;stroke-dasharray:1;stroke-dashoffset:1}60%,85%{opacity:1;stroke-dasharray:1;stroke-dashoffset:0}100%{opacity:0;stroke-dasharray:1;stroke-dashoffset:0}", { dur: 1200, ease: "ease-out" })] },
  "laptop": { category: "Devices", tags: "computer notebook macbook", story: "lid closes and reopens", node: <>{R(4.5, 5, 15, 10.5, 1.5, "a")}{P("M2.5 19h19")}</>, anim: [A(".a", "0%,100%{transform:none}40%,55%{transform:scaleY(.08)}", { origin: "50% 100%", ease: IN_OUT, dur: 1000 })] },
  "smartphone": { category: "Devices", tags: "mobile phone iphone", story: "buzzes with a notification", node: G("a", <>{R(6.5, 2.5, 11, 19, 2.5)}{P("M11 18.5h2")}</>), anim: [A(".a", "0%,70%,100%{transform:none}10%,30%,50%{transform:rotate(-6deg)}20%,40%,60%{transform:rotate(6deg)}", { dur: 800, ease: "linear" })] },
  "tablet": { category: "Devices", tags: "ipad device", story: "rotates to landscape and back", node: G("a", <>{R(4.5, 2.5, 15, 19, 2)}{P("M11 18h2")}</>), anim: [A(".a", k.turn(-90), { ...V(12, 12), ease: SPRING, dur: 1100 })] },
  "watch": { category: "Devices", tags: "smartwatch time wearable", story: "hands tick forward", node: <>{R(6.5, 6.5, 11, 11, 3)}{P("m9 6.5.6-3.5h4.8l.6 3.5M9 17.5l.6 3.5h4.8l.6-3.5")}{P("M12 9.5V12", "a")}{P("M12 12l1.5 1", "b")}</>, anim: [A(".a", k.rotate(360), { ...V(12, 12), dur: 1000, ease: "steps(6, end)" }), A(".b", k.rotate(60), { ...V(12, 12), dur: 1000, ease: "steps(2, end)" })] },
  "keyboard": { category: "Devices", tags: "typing keys input", story: "keys are typed", node: <>{R(2.5, 6, 19, 12, 2)}{D(6.5, 10, "a")}{D(10, 10, "b")}{D(14, 10, "c")}{D(17.5, 10, "d")}{P("M7.5 14h9", "e")}</>, anim: [...stagger([".a", ".c", ".b", ".d"], "0%,100%{transform:none;opacity:1}30%{transform:translateY(1px);opacity:.3}", 100, { dur: 450 }), A(".e", "0%,100%{transform:none}30%{transform:translateY(1px) scaleX(.9)}", { dur: 450, delay: 420 })] },
  "mouse": { category: "Devices", tags: "pointer click", story: "wheel scrolls", node: <>{R(6.5, 3, 11, 18, 5.5)}{P("M12 7v3", "a")}</>, anim: [A(".a", "0%,100%{transform:none;opacity:1}40%{transform:translateY(2.5px);opacity:0}41%{transform:translateY(-1.5px);opacity:0}", { dur: 800, ease: IN_OUT })] },
  "printer": { category: "Devices", tags: "print paper", story: "a page feeds out", node: <>{P("M7 9V3.5h10V9M7 17H5a1.5 1.5 0 0 1-1.5-1.5v-5A1.5 1.5 0 0 1 5 9h14a1.5 1.5 0 0 1 1.5 1.5v5A1.5 1.5 0 0 1 19 17h-2")}{P("M7 14h10v6.5H7z", "a")}</>, anim: [A(".a", "0%{transform:translateY(-4px);opacity:0}25%{opacity:1}70%,100%{transform:none;opacity:1}", { dur: 1000, ease: "steps(5, end)" })] },
  "server": { category: "Devices", tags: "hosting rack backend", story: "status lights blink", node: <>{R(3.5, 3.5, 17, 7.5, 1.5)}{R(3.5, 13, 17, 7.5, 1.5)}{D(7, 7.25, "a")}{D(7, 16.75, "b")}</>, anim: [A(".a", k.blink, { dur: 1000, ease: "linear" }), A(".b", k.blink, { dur: 1000, delay: 250, ease: "linear" })] },
  "cpu": { category: "Devices", tags: "chip processor hardware", story: "the core pulses with work", node: <>{R(6, 6, 12, 12, 1.5)}{R(9.5, 9.5, 5, 5, 0.5, "a")}{P("M9.5 2.5V6M14.5 2.5V6M9.5 18v3.5M14.5 18v3.5M2.5 9.5H6M2.5 14.5H6M18 9.5h3.5M18 14.5h3.5", "b")}</>, anim: [A(".a", k.pop(0.6), { dur: 700 }), A(".b", k.dim, { dur: 700, delay: 150 })] },
  "wifi": { category: "Devices", tags: "wireless network signal", story: "signal bars light up", node: <>{D(12, 19.5)}{P("M8.5 16a5 5 0 0 1 7 0", "b")}{P("M5.5 12.5a9.5 9.5 0 0 1 13 0", "c")}{P("M2.5 9a14 14 0 0 1 19 0", "d")}</>, anim: stagger([".b", ".c", ".d"], "0%{opacity:.12}35%,100%{opacity:1}", 160, { dur: 700 }) },
  "plug": { category: "Devices", tags: "connect integration socket power", story: "pushes into the socket", node: <>{G("a", <>{P("M9 3v4M15 3v4")}{P("M7 7h10v3.5a5 5 0 0 1-10 0z")}</>)}{P("M12 15.5V21", "b")}</>, anim: [A(".a", "0%,100%{transform:none}35%{transform:translateY(-2.5px)}60%{transform:translateY(.5px)}", { ease: SPRING }), A(".b", "0%,100%{transform:none}35%{transform:scaleY(1.3)}", { origin: "50% 100%", ease: SPRING })] },
  "bluetooth": { category: "Devices", tags: "wireless connect pair", story: "pairing pulse", node: <>{P("m7 7 10 10-5 4.5v-19l5 4.5L7 17", "a")}{P("M19.5 10v4M4.5 10v4", "b", true)}</>, anim: [A(".a", k.pop(1.08), { dur: 600 }), A(".b", "0%,100%{opacity:0;transform:none}40%{opacity:1;transform:scaleY(1.3)}", { dur: 800, delay: 100 })] },
  "battery": { category: "Devices", tags: "power charge level", story: "charges bar by bar", node: <>{R(2.5, 7, 16, 10, 2)}{P("M21.5 10.5v3")}{P("M6 10.5v3", "a")}{P("M9.5 10.5v3", "b")}{P("M13 10.5v3", "c", true)}</>, anim: [A(".a", "0%{opacity:.15}20%,100%{opacity:1}", { dur: 1000 }), A(".b", "0%,20%{opacity:.15}40%,100%{opacity:1}", { dur: 1000 }), A(".c", "0%,40%{opacity:0}60%,85%{opacity:1}100%{opacity:0}", { dur: 1000 })] },

  /* Commerce */
  "shopping-cart": { category: "Commerce", tags: "basket buy checkout", story: "cart rolls forward", node: G("a", <>{C(9, 20, 1.25)}{C(18, 20, 1.25)}{P("M2.5 3.5H5l2.6 11.7a1.5 1.5 0 0 0 1.5 1.3h8.4a1.5 1.5 0 0 0 1.5-1.2L20.5 8H6")}</>), anim: [A(".a", "0%,100%{transform:none}30%{transform:translateX(3px) rotate(-3deg)}55%{transform:translateX(-1px)}75%{transform:none}", { origin: "50% 100%", ease: "ease-in-out" })] },
  "shopping-bag": { category: "Commerce", tags: "store buy purchase", story: "bag is picked up", node: <>{P("M5.5 7.5h13l1 13h-15z", "b")}{P("M9 10V6.5a3 3 0 0 1 6 0V10", "a")}</>, anim: [A(".a", "0%,100%{transform:none}35%,55%{transform:translateY(-1.5px)}", { ease: SPRING }), A(".b", "0%,100%{transform:none}40%,55%{transform:translateY(-1px)}", { ease: SPRING, delay: 80 })] },
  "credit-card": { category: "Commerce", tags: "payment card billing", story: "card flips over", node: G("a", <>{R(2.5, 5, 19, 14, 2)}{P("M2.5 10h19M6 15h4")}</>), anim: [A(".a", "0%,100%{transform:none}50%{transform:scaleX(0)}", { ease: IN_OUT, dur: 800 })] },
  "wallet": { category: "Commerce", tags: "money balance", story: "a coin drops in", node: <>{P("M4 7.5h15.5A1.5 1.5 0 0 1 21 9v9.5a1.5 1.5 0 0 1-1.5 1.5h-14A2.5 2.5 0 0 1 3 17.5v-11A2.5 2.5 0 0 1 5.5 4H17v3.5", "b")}{D(16.5, 14)}{C(12, 2.5, 1.5, "a", true)}</>, anim: [A(".a", "0%{opacity:0;transform:translateY(-3px)}20%{opacity:1}55%{opacity:1;transform:translateY(5px)}65%,100%{opacity:0;transform:translateY(5px)}", { dur: 900, ease: "ease-in" }), A(".b", "0%,55%,100%{transform:none}65%{transform:scaleY(.95)}", { origin: "50% 100%", dur: 900 })] },
  "gift": { category: "Commerce", tags: "present reward", story: "lid pops off the box", node: <>{G("a", <>{R(3.5, 8, 17, 4, 1)}{P("M12 8H8.5a2.25 2.25 0 1 1 0-4.5C11 3.5 12 8 12 8zM12 8h3.5a2.25 2.25 0 1 0 0-4.5C13 3.5 12 8 12 8z")}</>)}{P("M5 12v8.5h14V12M12 12v8.5")}</>, anim: [A(".a", "0%,100%{transform:none}35%,55%{transform:translateY(-3px) rotate(-8deg)}", { ...V(3.5, 12), ease: SPRING })] },
  "receipt": { category: "Commerce", tags: "invoice bill order", story: "receipt prints line by line", node: <>{P("M5.5 3h13v18l-2.2-1.5-2.1 1.5-2.2-1.5-2.2 1.5-2.1-1.5-2.2 1.5z")}{P("M9 8h6", "a")}{P("M9 12h6", "b")}{P("M9 16h3", "c")}</>, anim: stagger([".a", ".b", ".c"], k.growX, 150, { origin: "0% 50%", dur: 500, ease: "steps(4, end)" }) },
  "percent": { category: "Commerce", tags: "discount sale", story: "the circles swap ends", node: <>{P("M19 5 5 19")}{C(7, 7, 2.25, "a")}{C(17, 17, 2.25, "b")}</>, anim: [A(".a", k.to(10, 10), { ease: IN_OUT, dur: 1000 }), A(".b", k.to(-10, -10), { ease: IN_OUT, dur: 1000 })] },
  "dollar": { category: "Commerce", tags: "money currency price", story: "coin flip", node: P("M12 2.5v19M16.5 6.5H10a3 3 0 0 0 0 6h4a3 3 0 0 1 0 6H7", "a"), anim: [A(".a", "0%,100%{transform:none}25%{transform:scaleX(0)}50%{transform:scaleX(-1)}75%{transform:scaleX(0)}", { dur: 900, ease: "linear" })] },
  "trending-up": { category: "Commerce", tags: "growth chart increase", story: "the trend climbs", node: <>{P("m3 17 6-6 4 4 8-8", "a")}{P("M15 7h6v6", "b")}</>, anim: [A(".a", k.draw, { dur: 700 }), A(".b", k.nudge(1.5, -1.5), { delay: 350 })] },
  "trending-down": { category: "Commerce", tags: "decline chart decrease", story: "the trend falls", node: <>{P("m3 7 6 6 4-4 8 8", "a")}{P("M15 17h6v-6", "b")}</>, anim: [A(".a", k.draw, { dur: 700 }), A(".b", k.nudge(1.5, 1.5), { delay: 350 })] },
  "bar-chart": { category: "Commerce", tags: "analytics stats graph", story: "bars grow from the axis", node: <>{P("M4 20h16")}{P("M7 16v-5", "a")}{P("M12 16V5", "b")}{P("M17 16V8", "c")}</>, anim: stagger([".a", ".b", ".c"], k.growY, 100, { origin: "50% 100%", dur: 700, ease: SPRING }) },
  "pie-chart": { category: "Commerce", tags: "analytics share graph", story: "a slice is pulled out", node: <>{P("M12 3a9 9 0 1 0 9 9h-9z")}{P("M15 3.5A9 9 0 0 1 20.5 9H15z", "a")}</>, anim: [A(".a", k.to(1.5, -1.5), { ease: SPRING })] },
  "briefcase": { category: "Commerce", tags: "work job business", story: "picked up by the handle", node: <>{P("M8.5 7V5.5A1.5 1.5 0 0 1 10 4h4a1.5 1.5 0 0 1 1.5 1.5V7", "a")}{G("b", <>{R(3, 7, 18, 13, 2)}{P("M3 12.5h18")}</>)}</>, anim: [A(".a", "0%,100%{transform:none}30%,55%{transform:translateY(-1.5px)}", { ease: SPRING }), A(".b", "0%,100%{transform:none}35%,55%{transform:translateY(-1px) rotate(-2deg)}", { ease: SPRING, delay: 60 })] },
  "building": { category: "Commerce", tags: "office company city", story: "lights switch on floor by floor", node: <>{P("M5 21V4.5A1.5 1.5 0 0 1 6.5 3h8A1.5 1.5 0 0 1 16 4.5V21M16 9h2.5a1.5 1.5 0 0 1 1.5 1.5V21M3 21h18")}{P("M9 15h3", "a")}{P("M9 11h3", "b")}{P("M9 7h3", "c")}</>, anim: stagger([".a", ".b", ".c"], "0%{opacity:.1}30%,100%{opacity:1}", 150, { dur: 700 }) },

  /* Weather & nature */
  "sun": { category: "Weather", tags: "light day bright", story: "rays turn and shine", node: <>{C(12, 12, 4, "a")}{P("M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4", "b")}</>, anim: [A(".b", "0%{transform:none}50%{transform:rotate(22.5deg) scale(1.12)}100%{transform:rotate(45deg)}", { ...V(12, 12), ease: IN_OUT, dur: 1100 }), A(".a", k.pop(0.85), { dur: 800 })] },
  "moon": { category: "Weather", tags: "dark night sleep", story: "rocks gently as stars twinkle", node: <>{P("M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z", "a")}{P("M17 3.5v2M16 4.5h2", "b", true)}{P("M20.5 8v1.5M19.75 8.75h1.5", "c", true)}</>, anim: [A(".a", k.swing(-12), { dur: 1300, ease: "ease-in-out" }), A(".b", k.flash, { dur: 900, delay: 100 }), A(".c", k.flash, { dur: 900, delay: 400 })] },
  "cloud": { category: "Weather", tags: "sky storage", story: "drifts across the sky", node: P("M7 18a4 4 0 0 1-.4-8 5.5 5.5 0 0 1 10.7 1.3A3.5 3.5 0 0 1 17.5 18z", "a"), anim: [A(".a", "0%,100%{transform:none}30%{transform:translateX(-2px)}70%{transform:translateX(2px)}", { dur: 1600, ease: "ease-in-out" })] },
  "cloud-rain": { category: "Weather", tags: "rain storm forecast", story: "rain falls from the cloud", node: <>{P("M7 15.5a4 4 0 0 1-.4-8 5.5 5.5 0 0 1 10.7 1.3 3.5 3.5 0 0 1 .2 6.7z")}{P("M8 18.5l-1 2", "a")}{P("M12 18.5l-1 2", "b")}{P("M16 18.5l-1 2", "c")}</>, anim: [A(".a", RAIN, { dur: 700, ease: "linear" }), A(".b", RAIN, { dur: 700, delay: 200, ease: "linear" }), A(".c", RAIN, { dur: 700, delay: 100, ease: "linear" })] },
  "snowflake": { category: "Weather", tags: "winter cold freeze", story: "drifts down, turning", node: P("M12 2.5v19M3.8 7.25l16.4 9.5M3.8 16.75l16.4-9.5M9.5 4.5 12 6.5l2.5-2M9.5 19.5l2.5-2 2.5 2", "a"), anim: [A(".a", "0%{transform:none}50%{transform:translateY(1.5px) rotate(30deg)}100%{transform:rotate(60deg)}", { ...V(12, 12), dur: 1400, ease: "ease-in-out" })] },
  "wind": { category: "Weather", tags: "air breeze", story: "gusts blow through", node: <>{P("M3 8h11a2.5 2.5 0 1 0-2.5-2.5", "a")}{P("M3 12h15.5a2.5 2.5 0 1 1-2.5 2.5", "b")}{P("M3 16h8a2.5 2.5 0 1 1-2.5 2.5", "c")}</>, anim: stagger([".a", ".b", ".c"], "0%,100%{transform:none}35%{transform:translateX(2.5px)}", 120, { dur: 900, ease: "ease-in-out" }) },
  "droplet": { category: "Weather", tags: "water liquid humidity", story: "a drop wobbles as it lands", node: <>{P("M12 3s-6.5 7-6.5 11.5a6.5 6.5 0 0 0 13 0C18.5 10 12 3 12 3z", "a")}{P("M9.5 15a2.5 2.5 0 0 0 2.5 2.5", "b", true)}</>, anim: [A(".a", "0%,100%{transform:none}30%{transform:scale(.92,1.08)}55%{transform:scale(1.06,.92)}", { origin: "50% 100%", ease: "ease-in-out" }), A(".b", k.flash, { dur: 900, delay: 200 })] },
  "flame": { category: "Weather", tags: "fire hot trending", story: "flickers like a flame", node: P("M12 21.5a6.5 6.5 0 0 0 6.5-6.5c0-4.5-4-6.5-4.5-11-3 2-5 4.5-5 8-1-.5-2-2-2-3.5-1.5 1.5-1.5 4-1.5 6.5a6.5 6.5 0 0 0 6.5 6.5z", "a"), anim: [A(".a", "0%,100%{transform:none}20%{transform:scale(.95,1.06) skewX(3deg)}40%{transform:scale(1.04,.96) skewX(-3deg)}60%{transform:scale(.97,1.05) skewX(2deg)}80%{transform:scale(1.02,.98)}", { origin: "50% 100%", dur: 1000, ease: "ease-in-out" })] },
  "leaf": { category: "Weather", tags: "nature eco plant", story: "sways on its stem", node: G("a", P("M4.5 19.5C4.5 10 10 4.5 19.5 4.5c0 9.5-5.5 15-15 15zM4.5 19.5l8-8")), anim: [A(".a", k.swing(10), { ...V(4.5, 19.5), dur: 1300, ease: "ease-in-out" })] },
  "mountain": { category: "Weather", tags: "landscape outdoors peak", story: "the sun comes up behind the peaks", node: <>{C(18, 6, 1.75, "a", true)}{P("M2.5 19.5 9 8l4 7 2.5-4 6 8.5z")}</>, anim: [A(".a", "0%{opacity:0;transform:translateY(4px)}45%,75%{opacity:1;transform:none}100%{opacity:0;transform:none}", { dur: 1200, ease: "ease-out" })] },
  "umbrella": { category: "Weather", tags: "rain protect insurance", story: "umbrella pops open", node: <>{P("M12 3.5a9 9 0 0 1 9 9H3a9 9 0 0 1 9-9z", "a")}{P("M12 12.5V19a2 2 0 0 1-4 0")}</>, anim: [A(".a", "0%,100%{transform:none}25%{transform:scaleX(.35)}55%{transform:scaleX(1.08)}", { origin: "50% 100%", ease: SPRING, dur: 900 })] },
  "thermometer": { category: "Weather", tags: "temperature heat", story: "mercury rises", node: <>{P("M14 14.8V5a2 2 0 0 0-4 0v9.8a4 4 0 1 0 4 0z")}{P("M12 15V7", "a", true)}</>, anim: [A(".a", "0%{opacity:1;transform:scaleY(0)}60%{opacity:1;transform:none}85%{opacity:1}100%{opacity:0}", { origin: "50% 100%", dur: 1000 })] },

  /* Developer */
  "code": { category: "Developer", tags: "brackets html dev", story: "tags open around a slash", node: <>{P("M8.5 7 3.5 12l5 5", "a")}{P("M15.5 7l5 5-5 5", "b")}{P("M13 7l-2 10", "c", true)}</>, anim: [A(".a", k.to(-1.5, 0), { ease: SPRING }), A(".b", k.to(1.5, 0), { ease: SPRING }), A(".c", k.flash, { dur: 900 })] },
  "terminal": { category: "Developer", tags: "console shell cli", story: "cursor blinks at the prompt", node: <>{R(2.5, 4, 19, 16, 2)}{P("m6.5 9 3 3-3 3", "b")}{P("M12 15h5", "a")}</>, anim: [A(".a", "0%,100%{opacity:1}15%,35%{opacity:0}36%,55%{opacity:1}56%,75%{opacity:0}", { dur: 1100, ease: "linear" }), A(".b", k.nudge(1.5, 0), { dur: 600 })] },
  "braces": { category: "Developer", tags: "json object curly", story: "braces open up", node: <>{P("M8 3.5H7a2 2 0 0 0-2 2v4a2.5 2.5 0 0 1-2 2.5 2.5 2.5 0 0 1 2 2.5v4a2 2 0 0 0 2 2h1", "a")}{P("M16 3.5h1a2 2 0 0 1 2 2v4a2.5 2.5 0 0 0 2 2.5 2.5 2.5 0 0 0-2 2.5v4a2 2 0 0 1-2 2h-1", "b")}</>, anim: [A(".a", k.to(-1.5, 0), { ease: SPRING }), A(".b", k.to(1.5, 0), { ease: SPRING })] },
  "git-branch": { category: "Developer", tags: "version control fork", story: "a branch grows off main", node: <>{C(6, 5.5, 2)}{C(6, 18.5, 2)}{P("M6 7.5v9")}{P("M6 16.5c7-1.3 12-2.5 12-7", "a")}{C(18, 7.5, 2, "b")}</>, anim: [A(".a", k.draw, { dur: 700 }), A(".b", k.growIn, { dur: 500, delay: 400, ease: SPRING })] },
  "git-commit": { category: "Developer", tags: "version control save", story: "a commit moves along the line", node: <>{P("M2.5 12h6M15.5 12h6")}{C(12, 12, 3.5, "a")}</>, anim: [A(".a", "0%,100%{transform:none}30%{transform:translateX(-4px)}70%{transform:translateX(4px)}", { dur: 1000, ease: "ease-in-out" })] },
  "git-merge": { category: "Developer", tags: "version control combine", story: "the branch merges in", node: <>{C(6, 5.5, 2)}{C(6, 18.5, 2)}{P("M6 7.5v9M6 7.5c0 3 3.5 4.5 10 4.5")}{C(18, 12, 2, "a")}</>, anim: [A(".a", "0%,100%{transform:none;opacity:1}45%{transform:translate(-12px,-6.5px) scale(.6);opacity:0}46%{transform:none;opacity:0}70%{opacity:1}", { dur: 1100, ease: IN_OUT })] },
  "git-pull-request": { category: "Developer", tags: "pr review merge", story: "changes are pushed for review", node: <>{C(6, 5.5, 2)}{C(6, 18.5, 2)}{C(18, 18.5, 2, "b")}{P("M6 7.5v9M18 16.5V9a3 3 0 0 0-3-3h-4")}{P("M13 3.5 10.5 6 13 8.5", "a")}</>, anim: [A(".a", k.nudge(-2, 0)), A(".b", k.pop(1.3), { dur: 500, delay: 200 })] },
  "bug": { category: "Developer", tags: "issue error debug", story: "the bug scuttles", node: <>{R(7, 8, 10, 12.5, 5)}{P("M9 8V6.5a3 3 0 0 1 6 0V8M12 11v9")}{P("M3.5 13H7M4.5 8.5l2.8 1.8M4.5 19l2.8-1.8", "a")}{P("M17 13h3.5M19.5 8.5l-2.8 1.8M19.5 19l-2.8-1.8", "b")}</>, anim: [A(".a", "0%,50%,100%{transform:none}25%,75%{transform:rotate(12deg)}", { origin: "100% 50%", dur: 600, ease: "linear" }), A(".b", "0%,50%,100%{transform:none}25%,75%{transform:rotate(-12deg)}", { origin: "0% 50%", dur: 600, ease: "linear" })] },
  "package": { category: "Developer", tags: "box module npm", story: "package lands and settles", node: G("a", P("M12 2.8l8.5 4.6v9.2L12 21.2l-8.5-4.6V7.4zM3.5 7.4 12 12l8.5-4.6M12 12v9.2")), anim: [A(".a", "0%,100%{transform:none}25%{transform:translateY(-3px)}50%{transform:scale(1.05,.94)}70%{transform:none}", { origin: "50% 100%", ease: "ease-in-out" })] },
  "layers": { category: "Developer", tags: "stack design levels", story: "layers lift apart", node: <>{P("M12 3 2.5 7.75 12 12.5l9.5-4.75z", "a")}{P("M2.5 12l9.5 4.75L21.5 12", "b")}{P("M2.5 16.25 12 21l9.5-4.75", "c")}</>, anim: [A(".a", k.to(0, -2), { ease: SPRING }), A(".c", k.to(0, 1.5), { ease: SPRING })] },
  "qr-code": { category: "Developer", tags: "scan barcode", story: "the code is scanned", node: <>{R(3.5, 3.5, 6, 6, 1)}{R(14.5, 3.5, 6, 6, 1)}{R(3.5, 14.5, 6, 6, 1)}{P("M14.5 14.5H17V17M17.5 20.5h3v-3")}{D(20.5, 14.5)}{D(14.5, 20.5)}{P("M2 12h20", "a", true)}</>, anim: [A(".a", "0%{opacity:0;transform:translateY(-9px)}15%,80%{opacity:1}100%{opacity:0;transform:translateY(9px)}", { dur: 1100, ease: IN_OUT })] },
  "scan": { category: "Developer", tags: "frame focus capture", story: "scanline sweeps the frame", node: <>{P("M4 8V5.5A1.5 1.5 0 0 1 5.5 4H8M16 4h2.5A1.5 1.5 0 0 1 20 5.5V8M20 16v2.5a1.5 1.5 0 0 1-1.5 1.5H16M8 20H5.5A1.5 1.5 0 0 1 4 18.5V16")}{P("M7.5 12h9", "a")}</>, anim: [A(".a", "0%,100%{transform:none}25%{transform:translateY(-5px)}75%{transform:translateY(5px)}", { dur: 1200, ease: "ease-in-out" })] },
  "webhook": { category: "Developer", tags: "api integration nodes", story: "an event travels node to node", node: <>{P("M10.7 8.6 7.3 14.8M13.3 8.6l3.4 6.2M8.5 17h7")}{C(12, 6.5, 2.5, "a")}{C(18, 17, 2.5, "b")}{C(6, 17, 2.5, "c")}</>, anim: stagger([".a", ".b", ".c"], k.pop(1.3), 180, { dur: 500 }) },

  /* Objects */
  "map-pin": { category: "Objects", tags: "location place marker", story: "pin drops onto the map", node: G("a", <>{P("M12 21s-7-6.1-7-11.5a7 7 0 0 1 14 0C19 14.9 12 21 12 21z")}{C(12, 9.5, 2.5)}</>), anim: [A(".a", "0%{transform:translateY(-6px);opacity:0}40%{transform:none;opacity:1}55%{transform:scale(1.06,.92)}70%,100%{transform:none;opacity:1}", { origin: "50% 100%", ease: "ease-out" })] },
  "map": { category: "Objects", tags: "navigation directions", story: "the map unfolds", node: G("a", P("M9 4 3.5 6v14L9 18l6 2 5.5-2V4L15 6zM9 4v14M15 6v14")), anim: [A(".a", "0%,100%{transform:none}35%{transform:scaleX(.35)}", { ease: SPRING })] },
  "navigation": { category: "Objects", tags: "location cursor direction", story: "re-orients itself", node: P("M3.5 11 20.5 3.5 13 20.5l-2-7.5z", "a"), anim: [A(".a", "0%,100%{transform:none}30%{transform:rotate(-40deg)}60%{transform:rotate(10deg)}", { ease: "ease-in-out", dur: 1000 })] },
  "compass": { category: "Objects", tags: "explore direction", story: "needle swings and settles", node: <>{C(12, 12, 9)}{P("m15.5 8.5-2 5-5 2 2-5z", "a")}</>, anim: [A(".a", "0%,100%{transform:none}25%{transform:rotate(200deg)}45%{transform:rotate(-30deg)}65%{transform:rotate(15deg)}80%{transform:rotate(-5deg)}", { ...V(12, 12), dur: 1300, ease: "ease-in-out" })] },
  "plane": { category: "Objects", tags: "flight travel airport", story: "takes off", node: G("a", P("M12 2.5A1.5 1.5 0 0 1 13.5 4v4.5l7.5 5V16l-7.5-2.5V18l2.5 2v1.5L12 20l-4 1.5V20l2.5-2v-4.5L3 16v-2.5l7.5-5V4A1.5 1.5 0 0 1 12 2.5z")), anim: [A(".a", k.through(0, -10), { dur: 900, ease: IN_OUT })] },
  "rocket": { category: "Objects", tags: "launch startup ship", story: "rumbles, then launches", node: G("a", <>{P("M14.5 4.5c3-1.5 5.5-1.5 6-1s.5 3-1 6L13 16l-4.5-4.5zM9.5 9.5H5.5l2.5-3h4M14.5 14.5v4l3-2.5v-4")}{C(15.5, 8.5, 1.5)}{P("M5 15c-1.5 1.5-2 5-2 5s3.5-.5 5-2")}</>), anim: [A(".a", "0%,100%{transform:none;opacity:1}6%,14%,22%{transform:translate(-.4px,.4px)}10%,18%,26%{transform:translate(.4px,-.4px)}55%{transform:translate(9px,-9px);opacity:0}56%{transform:translate(-6px,6px);opacity:0}", { dur: 1200, ease: "ease-in" })] },
  "lightbulb": { category: "Objects", tags: "idea tip insight", story: "an idea lights up", node: <>{P("M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2v.1h5v-.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z", "a")}{P("M3 9h1.5M19.5 9H21M5 3.5l1 1M19 3.5l-1 1", "b", true)}</>, anim: [A(".a", k.pop(1.06), { dur: 500 }), A(".b", "0%,100%{opacity:0;transform:scale(.7)}30%,70%{opacity:1;transform:none}", { ...V(12, 8), dur: 1000 })] },
  "award": { category: "Objects", tags: "badge medal achievement", story: "the medal spins on its ribbon", node: <>{P("M8.7 13.4 7.5 21l4.5-2.5 4.5 2.5-1.2-7.6")}{C(12, 9, 5.5, "a")}</>, anim: [A(".a", "0%,100%{transform:none}25%{transform:scaleX(0)}50%{transform:scaleX(-1)}75%{transform:scaleX(0)}", { dur: 1000, ease: "linear" })] },
  "trophy": { category: "Objects", tags: "win prize champion", story: "the trophy is raised", node: G("a", P("M8 3.5h8v6a4 4 0 0 1-8 0zM8 5H4.5v1.5A3.5 3.5 0 0 0 8 10M16 5h3.5v1.5A3.5 3.5 0 0 1 16 10M12 13.5v4M8 20.5h8M9.5 17.5h5")), anim: [A(".a", "0%,100%{transform:none}35%{transform:translateY(-2.5px) rotate(-6deg)}55%{transform:translateY(-2.5px) rotate(6deg)}75%{transform:translateY(-1px)}", { ease: "ease-in-out", dur: 1000 })] },
  "coffee": { category: "Objects", tags: "cup break drink", story: "steam rises from the cup", node: <>{P("M4 8h13v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM17 9.5h1.5a2.5 2.5 0 0 1 0 5H17M4 21h13")}{P("M8 2.5V5", "a")}{P("M12 2.5V5", "b")}</>, anim: [A(".a", STEAM, { dur: 1100, ease: "ease-out" }), A(".b", STEAM, { dur: 1100, delay: 250, ease: "ease-out" })] },
  "anchor": { category: "Objects", tags: "marine link dock", story: "sways in the current", node: G("a", <>{C(12, 5, 2)}{P("M12 7v14M5 13a7 7 0 0 0 14 0M3.5 13H6M18 13h2.5")}</>), anim: [A(".a", k.swing(12), { ...V(12, 3), dur: 1300, ease: "ease-in-out" })] },
  "hourglass": { category: "Objects", tags: "wait time pending", story: "flips over", node: G("a", P("M6.5 3h11M6.5 21h11M7.5 3v4.5a4.5 4.5 0 0 0 9 0V3M7.5 21v-4.5a4.5 4.5 0 0 1 9 0V21")), anim: [A(".a", k.rotate(180), { ...V(12, 12), ease: SPRING, dur: 900 })] },
  "infinity": { category: "Objects", tags: "loop forever unlimited", story: "a light runs the loop", node: P("M12 12c-2-2.7-3.6-4-5.5-4a4 4 0 0 0 0 8c1.9 0 3.5-1.3 5.5-4zm0 0c2 2.7 3.6 4 5.5 4a4 4 0 0 0 0-8c-1.9 0-3.5 1.3-5.5 4z", "a"), anim: [A(".a", k.comet, { dur: 1400, ease: "linear" })] },
  "box": { category: "Objects", tags: "cube 3d shipping", story: "box hops and lands", node: G("a", P("M12 2.8 20.5 7.4v9.2L12 21.2l-8.5-4.6V7.4zM12 12l8.5-4.6M12 12 3.5 7.4M12 12v9.2M7.75 5.1l8.5 4.6")), anim: [A(".a", "0%,100%{transform:none}10%{transform:scale(1.05,.92)}35%{transform:translateY(-3px)}60%{transform:scale(1.05,.94)}75%{transform:none}", { origin: "50% 100%", ease: "ease-in-out" })] },
} satisfies Record<string, IconDef>;

export type IconName = keyof typeof ICONS;

export const ICON_NAMES = Object.keys(ICONS) as IconName[];

export const ICON_CATEGORIES: readonly IconCategory[] = [
  "Arrows",
  "Interface",
  "Status",
  "Communication",
  "Media",
  "Files",
  "Devices",
  "Commerce",
  "Weather",
  "Developer",
  "Objects",
];

export const ICON_CSS = buildIconCss(Object.fromEntries(ICON_NAMES.map((name) => [name, ICONS[name].anim])));

/** Mounts every icon's keyframes once (React dedupes by href). */
export function IconMotionStyle() {
  return (
    <style href="compose-icon-motion" precedence="default">
      {ICON_CSS}
    </style>
  );
}

export const Icon = forwardRef<SVGSVGElement, IconProps & { name: IconName }>(function Icon(
  { name, size = 24, strokeWidth = 1.5, color = "currentColor", absoluteStrokeWidth = false, title, animate = "hover", className, ...rest },
  ref,
) {
  const px = typeof size === "number" ? size : Number.parseFloat(size) || 24;
  const sw = absoluteStrokeWidth ? (strokeWidth * 24) / px : strokeWidth;
  return (
    <>
      {animate ? <IconMotionStyle /> : null}
      <svg
        ref={ref}
        xmlns="http://www.w3.org/2000/svg"
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke={color}
        strokeWidth={Math.round(sw * 1000) / 1000}
        strokeLinecap="round"
        strokeLinejoin="round"
        role={title ? "img" : undefined}
        aria-hidden={title ? undefined : true}
        data-icon={name}
        data-animate={animate || undefined}
        className={className ? `cicon ${className}` : "cicon"}
        {...rest}
      >
        {title ? <title>{title}</title> : null}
        {ICONS[name].node}
      </svg>
    </>
  );
});

/** Bind an icon to a name, e.g. `const SearchIcon = createIcon("search")`. */
export function createIcon(name: IconName, defaults?: IconProps) {
  const Bound = forwardRef<SVGSVGElement, IconProps>(function Bound(props, ref) {
    return <Icon ref={ref} name={name} {...defaults} {...props} />;
  });
  Bound.displayName = `Icon(${name})`;
  return Bound;
}
