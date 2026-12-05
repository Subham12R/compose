"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";
import SegmentedTabs from "@/components/ui/segmented-tabs";
import { visibleLoop } from "@/lib/use-in-view";

const SPRING = "cubic-bezier(0.34, 1.56, 0.64, 1)";
const EASE_OUT = "cubic-bezier(0.22, 1, 0.36, 1)";

/* -------------------------------------------------------------------------- */
/* File type icons                                                             */
/* -------------------------------------------------------------------------- */

export type FileKind = "image" | "pdf" | "doc" | "sheet" | "slides" | "zip" | "video" | "audio" | "code" | "file";

const FILE_STYLE: Record<FileKind, { label: string; color: string }> = {
  image: { label: "IMG", color: "#8b5cf6" },
  pdf: { label: "PDF", color: "#e5484d" },
  doc: { label: "DOC", color: "#2b6cf0" },
  sheet: { label: "XLS", color: "#16a34a" },
  slides: { label: "PPT", color: "#ea580c" },
  zip: { label: "ZIP", color: "#ca8a04" },
  video: { label: "MP4", color: "#db2777" },
  audio: { label: "MP3", color: "#0891b2" },
  code: { label: "TSX", color: "#3f3f46" },
  file: { label: "FILE", color: "#71717a" },
};

export function fileKindOf(name: string, mime = ""): FileKind {
  const ext = name.split(".").pop()?.toLowerCase() ?? "";
  if (mime.startsWith("image/") || ["png", "jpg", "jpeg", "gif", "webp", "svg", "avif", "heic"].includes(ext)) return "image";
  if (ext === "pdf") return "pdf";
  if (["doc", "docx", "rtf", "odt", "txt", "md", "pages"].includes(ext)) return "doc";
  if (["xls", "xlsx", "csv", "numbers", "ods"].includes(ext)) return "sheet";
  if (["ppt", "pptx", "key", "odp"].includes(ext)) return "slides";
  if (["zip", "rar", "7z", "tar", "gz"].includes(ext)) return "zip";
  if (mime.startsWith("video/") || ["mp4", "mov", "webm", "mkv"].includes(ext)) return "video";
  if (mime.startsWith("audio/") || ["mp3", "wav", "aac", "flac", "m4a"].includes(ext)) return "audio";
  if (["ts", "tsx", "js", "jsx", "json", "css", "html", "py", "go", "rs"].includes(ext)) return "code";
  return "file";
}

function Glyph({ kind }: { kind: FileKind }) {
  const common = { stroke: "currentColor", strokeWidth: 1.4, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, fill: "none" };
  switch (kind) {
    case "image":
      return (
        <>
          <rect x="9" y="17" width="14" height="10" rx="1.5" {...common} />
          <circle cx="13" cy="20.5" r="1.3" fill="currentColor" />
          <path d="M9.5 26l4.5-4 3 2.5 2.5-2 3 3" {...common} />
        </>
      );
    case "pdf":
      return <path d="M11 26c3-6 5-10 5-12.5 0-1.5-1.4-1.5-1.4 0 0 3 4.4 8 8.4 9 1.2.3 1.2-1.2 0-1.2-4 0-9 2.5-12 4.7z" {...common} />;
    case "doc":
      return <path d="M10 17h12M10 20h12M10 23h8M10 26h10" {...common} />;
    case "sheet":
      return (
        <>
          <rect x="9.5" y="16.5" width="13" height="10" rx="1" {...common} />
          <path d="M9.5 20h13M9.5 23.3h13M14 16.5v10" {...common} />
        </>
      );
    case "slides":
      return (
        <>
          <rect x="9.5" y="16.5" width="13" height="8.5" rx="1" {...common} />
          <path d="M16 25v2.5M13 27.5h6" {...common} />
        </>
      );
    case "zip":
      return <path d="M16 13v2M16 17v2M16 21v2M14.5 24h3v3h-3z" {...common} />;
    case "video":
      return (
        <>
          <rect x="9.5" y="17" width="13" height="10" rx="2" {...common} />
          <path d="M14.5 19.5v5l4-2.5z" fill="currentColor" />
        </>
      );
    case "audio":
      return <path d="M14 25.5V18l7-1.5v7.5M14 25.5a1.8 1.8 0 11-3.6 0 1.8 1.8 0 013.6 0zM21 24a1.8 1.8 0 11-3.6 0 1.8 1.8 0 013.6 0z" {...common} />;
    case "code":
      return <path d="M13 18.5L10 22l3 3.5M19 18.5l3 3.5-3 3.5M17 17l-2 10" {...common} />;
    default:
      return <path d="M10 18h12M10 21.5h12M10 25h7" {...common} />;
  }
}

/** Page-with-folded-corner file icon with a coloured type badge. */
export function FileTypeIcon({ kind, size = 40 }: { kind: FileKind; size?: number }) {
  const { label, color } = FILE_STYLE[kind];
  return (
    <svg width={size} height={size * 1.2} viewBox="0 0 32 38" aria-hidden="true" className="shrink-0 overflow-visible">
      <path d="M6 1.5h14.5L28 9v25.5a2 2 0 01-2 2H6a2 2 0 01-2-2v-31a2 2 0 012-2z" className="fill-white stroke-zinc-300 dark:fill-zinc-900 dark:stroke-zinc-700" strokeWidth="1" />
      <path d="M20.5 1.5V7a2 2 0 002 2H28" className="fill-zinc-100 stroke-zinc-300 dark:fill-zinc-800 dark:stroke-zinc-700" strokeWidth="1" />
      <g style={{ color }} opacity="0.9">
        <Glyph kind={kind} />
      </g>
      <rect x="0" y="27" width={label.length > 3 ? 20 : 17} height="8" rx="2" fill={color} />
      <text x={label.length > 3 ? 10 : 8.5} y="33" textAnchor="middle" fontSize="5.6" fontWeight="700" fill="white" fontFamily="ui-sans-serif, system-ui" letterSpacing="0.3">
        {label}
      </text>
    </svg>
  );
}

/* -------------------------------------------------------------------------- */
/* File Dropzone                                                               */
/* -------------------------------------------------------------------------- */

interface UploadItem {
  id: number;
  name: string;
  size: number;
  kind: FileKind;
  progress: number;
  preview?: string;
  leaving?: boolean;
}

const SAMPLES: readonly { name: string; size: number }[] = [
  { name: "brand-guidelines.pdf", size: 4_200_000 },
  { name: "hero-shot.png", size: 1_850_000 },
  { name: "Q4 roadmap.docx", size: 320_000 },
  { name: "pricing.xlsx", size: 96_000 },
  { name: "launch-teaser.mp4", size: 18_400_000 },
  { name: "assets.zip", size: 9_100_000 },
];

const fmtSize = (b: number) =>
  b > 1e6 ? `${(b / 1e6).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1e3))} KB`;

export function FileDropzoneDemo({ compact = false }: { compact?: boolean }) {
  const [items, setItems] = useState<UploadItem[]>([]);
  const [over, setOver] = useState(false);
  const idRef = useRef(0);
  const sampleRef = useRef(0);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const urlsRef = useRef<string[]>([]);

  const add = useCallback((files: { name: string; size: number; type?: string; blob?: File }[]) => {
    const next = files.map((f) => {
      let preview: string | undefined;
      if (f.blob && f.type?.startsWith("image/")) {
        preview = URL.createObjectURL(f.blob);
        urlsRef.current.push(preview);
      }
      return { id: ++idRef.current, name: f.name, size: f.size, kind: fileKindOf(f.name, f.type), progress: 0, preview };
    });
    setItems((prev) => [...next, ...prev].slice(0, 5));
  }, []);

  // Simulated upload progress.
  const uploading = items.some((i) => i.progress < 1 && !i.leaving);
  useEffect(() => {
    if (!uploading) return;
    const t = window.setInterval(() => {
      setItems((prev) =>
        prev.map((i) => (i.progress >= 1 ? i : { ...i, progress: Math.min(1, i.progress + 0.04 + (i.id % 3) * 0.025) }))
      );
    }, 90);
    return () => window.clearInterval(t);
  }, [uploading]);

  useEffect(() => () => urlsRef.current.forEach((u) => URL.revokeObjectURL(u)), []);

  const remove = (id: number) => {
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, leaving: true } : i)));
    window.setTimeout(() => setItems((prev) => prev.filter((i) => i.id !== id)), 280);
  };

  const addSample = () => {
    const s = SAMPLES[sampleRef.current++ % SAMPLES.length];
    add([s]);
  };

  return (
    <div className={`w-full ${compact ? "max-w-[300px]" : "max-w-[380px]"} space-y-2.5`}>
      <div
        role="button"
        tabIndex={0}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && inputRef.current?.click()}
        onDragEnter={(e) => {
          e.preventDefault();
          setOver(true);
        }}
        onDragOver={(e) => e.preventDefault()}
        onDragLeave={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node)) setOver(false);
        }}
        onDrop={(e) => {
          e.preventDefault();
          setOver(false);
          add(Array.from(e.dataTransfer.files).map((f) => ({ name: f.name, size: f.size, type: f.type, blob: f })));
        }}
        className="bevel-well group relative flex cursor-pointer flex-col items-center justify-center overflow-hidden rounded-[14px] px-4 py-6 text-center outline-none"
        style={{ transform: `scale(${over ? 1.02 : 1})`, transition: `transform 300ms ${SPRING}` }}
      >
        <svg aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full">
          <rect
            x="1"
            y="1"
            rx="13"
            fill="none"
            strokeWidth="1.5"
            strokeDasharray="6 6"
            className={`${over ? "drop-ants stroke-zinc-900 dark:stroke-zinc-100" : "stroke-zinc-300 dark:stroke-zinc-700"}`}
            style={{ width: "calc(100% - 2px)", height: "calc(100% - 2px)", transition: "stroke 200ms" }}
          />
        </svg>
        <div className="relative mb-3 h-12 w-28">
          {(["pdf", "image", "doc"] as const).map((k, i) => (
            <span
              key={k}
              className="absolute top-0 left-1/2"
              style={{
                transform: `translateX(-50%) translateX(${(i - 1) * (over ? 30 : 12)}px) translateY(${over ? -6 : 0}px) rotate(${(i - 1) * (over ? 16 : 7)}deg)`,
                transition: `transform 420ms ${SPRING} ${i * 30}ms`,
                zIndex: i === 1 ? 2 : 1,
              }}
            >
              <FileTypeIcon kind={k} size={32} />
            </span>
          ))}
        </div>
        <p className="text-[12.5px] font-medium text-zinc-900 dark:text-zinc-50">
          {over ? "Release to upload" : "Drop files or click to browse"}
        </p>
        <p className="mt-0.5 text-[11px] text-zinc-500 dark:text-zinc-400">Images, PDF, DOCX, XLSX, video up to 50 MB</p>
        <input
          ref={inputRef}
          type="file"
          multiple
          className="sr-only"
          tabIndex={-1}
          onChange={(e) => {
            const files = Array.from(e.target.files ?? []);
            add(files.map((f) => ({ name: f.name, size: f.size, type: f.type, blob: f })));
            e.target.value = "";
          }}
        />
      </div>

      <div className="flex items-center justify-between">
        <span className="font-mono text-[10px] text-zinc-500">{items.length} file{items.length === 1 ? "" : "s"}</span>
        <button type="button" onClick={addSample} className="bevel-btn cursor-pointer rounded-[8px] px-2.5 py-1 text-[11px] font-medium text-zinc-700 dark:text-zinc-200">
          + Add sample file
        </button>
      </div>

      <ul className="space-y-1.5">
        {items.map((it) => {
          const done = it.progress >= 1;
          return (
            <li
              key={it.id}
              className={`bevel-frame-outer rounded-[11px] p-0.5 ${it.leaving ? "upload-out" : "upload-in"}`}
            >
              <div className="bevel-frame-inner flex items-center gap-2.5 rounded-[9px] px-2.5 py-2">
                {it.preview ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={it.preview} alt="" className="h-9 w-9 shrink-0 rounded-[6px] object-cover" />
                ) : (
                  <FileTypeIcon kind={it.kind} size={28} />
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="truncate text-[12px] font-medium text-zinc-900 dark:text-zinc-50">{it.name}</span>
                    <span className="shrink-0 font-mono text-[10px] text-zinc-500 tabular-nums">
                      {done ? fmtSize(it.size) : `${Math.round(it.progress * 100)}%`}
                    </span>
                  </div>
                  <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
                    <div
                      className={`h-full rounded-full ${done ? "bg-emerald-500" : "bg-zinc-900 dark:bg-zinc-100"}`}
                      style={{ width: `${it.progress * 100}%`, transition: "width 120ms linear, background-color 300ms" }}
                    />
                  </div>
                </div>
                <button
                  type="button"
                  aria-label={`Remove ${it.name}`}
                  onClick={() => remove(it.id)}
                  className="flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-full text-zinc-500 transition-colors hover:bg-black/[0.06] hover:text-zinc-900 dark:hover:bg-white/[0.08] dark:hover:text-zinc-100"
                >
                  {done ? (
                    <svg viewBox="0 0 16 16" fill="none" className="h-3.5 w-3.5 text-emerald-500" aria-hidden="true">
                      <path d="M3.5 8.5l3 3 6-7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" pathLength={1} className="mp-draw" />
                    </svg>
                  ) : (
                    <svg viewBox="0 0 16 16" fill="none" className="h-3 w-3" aria-hidden="true">
                      <path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                    </svg>
                  )}
                </button>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Text Animations                                                             */
/* -------------------------------------------------------------------------- */

export type TextEffect = "reveal" | "stagger" | "blur" | "scramble" | "typewriter" | "wave";

const TEXT_EFFECTS: readonly { id: TextEffect; label: string }[] = [
  { id: "reveal", label: "Reveal" },
  { id: "stagger", label: "Stagger" },
  { id: "blur", label: "Blur" },
  { id: "scramble", label: "Scramble" },
  { id: "typewriter", label: "Type" },
  { id: "wave", label: "Wave" },
];

const LINES = ["Interfaces that move."];
const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ#%&*+=<>/";

export function AnimatedText({ effect, text = LINES }: { effect: TextEffect; text?: readonly string[] }) {
  const full = text.join(" ");
  const [scrambled, setScrambled] = useState(full);
  const [typed, setTyped] = useState(0);

  useEffect(() => {
    if (effect !== "scramble") return;
    let frame = 0;
    const total = 26;
    const t = window.setInterval(() => {
      frame++;
      const revealed = Math.floor((frame / total) * full.length);
      setScrambled(
        full
          .split("")
          .map((ch, i) => (ch === " " || i < revealed ? ch : GLYPHS[Math.floor(Math.random() * GLYPHS.length)]))
          .join("")
      );
      if (frame >= total) window.clearInterval(t);
    }, 40);
    return () => window.clearInterval(t);
  }, [effect, full]);

  useEffect(() => {
    if (effect !== "typewriter") return;
    let n = 0;
    const t = window.setInterval(() => {
      n++;
      setTyped(n);
      if (n >= full.length) window.clearInterval(t);
    }, 55);
    return () => window.clearInterval(t);
  }, [effect, full]);

  const cls = "whitespace-nowrap text-[22px] font-medium leading-tight tracking-[-0.015em] text-zinc-950 sm:text-[24px] dark:text-zinc-50";

  if (effect === "reveal") {
    return (
      <p className={cls}>
        {text.map((line, i) => (
          <span key={i} className="block overflow-hidden pb-1">
            <span className="txt-reveal block" style={{ animationDelay: `${i * 140}ms` }}>
              {line}
            </span>
          </span>
        ))}
      </p>
    );
  }

  if (effect === "stagger" || effect === "wave") {
    let idx = 0;
    return (
      <p className={`${cls} ${effect === "wave" ? "txt-wave-group" : ""}`} aria-label={full}>
        {text.map((line, li) => (
          <span key={li} className="block" aria-hidden="true">
            {line.split("").map((ch, ci) => {
              const i = idx++;
              return (
                <span
                  key={ci}
                  className={`inline-block ${effect === "stagger" ? "txt-char" : "txt-wave"}`}
                  style={{ animationDelay: `${i * (effect === "stagger" ? 28 : 60)}ms` }}
                >
                  {ch === " " ? " " : ch}
                </span>
              );
            })}
          </span>
        ))}
      </p>
    );
  }

  if (effect === "blur") {
    let idx = 0;
    return (
      <p className={cls}>
        {text.map((line, li) => (
          <span key={li} className="block">
            {line.split(" ").map((w, wi) => {
              const i = idx++;
              return (
                <span key={wi} className="txt-blur-word inline-block" style={{ animationDelay: `${i * 110}ms` }}>
                  {w}
                  {" "}
                </span>
              );
            })}
          </span>
        ))}
      </p>
    );
  }

  if (effect === "scramble") {
    return (
      <p className={`${cls} tabular-nums`} aria-label={full}>
        <span aria-hidden="true">{scrambled}</span>
      </p>
    );
  }

  // typewriter
  return (
    <p className={cls} aria-label={full}>
      <span aria-hidden="true">{full.slice(0, typed)}</span>
      <span aria-hidden="true" className="txt-caret ml-0.5 inline-block h-[0.9em] w-[2px] translate-y-[0.1em] bg-current" />
    </p>
  );
}

/** One effect on loop: replays itself so the card never sits still. */
export function LoopingText({ effect, loopMs = 3600, text }: { effect: TextEffect; loopMs?: number; text?: readonly string[] }) {
  const [run, setRun] = useState(0);
  useEffect(() => {
    if (effect === "wave") return;
    const id = window.setTimeout(() => setRun((r) => r + 1), loopMs);
    return () => window.clearTimeout(id);
  }, [run, effect, loopMs]);
  return (
    <div className="flex min-h-[56px] w-full items-center justify-center overflow-hidden text-center">
      <AnimatedText key={run} effect={effect} text={text} />
    </div>
  );
}

export function TextAnimationsDemo({ initial = "reveal", compact = false }: { initial?: TextEffect; compact?: boolean }) {
  const [effect, setEffect] = useState<TextEffect>(initial);
  const [run, setRun] = useState(0);
  return (
    <div className="flex w-full flex-col items-center gap-5">
      {!compact && <SegmentedTabs options={TEXT_EFFECTS} value={effect} onChange={setEffect} ariaLabel="Text effect" />}
      <div className="flex min-h-[64px] items-center justify-center text-center">
        <AnimatedText key={`${effect}-${run}`} effect={effect} />
      </div>
      {!compact && (
        <button type="button" onClick={() => setRun((r) => r + 1)} className="bevel-btn cursor-pointer rounded-full px-3 py-1 text-[11px] font-medium text-zinc-700 dark:text-zinc-200">
          ↻ Replay
        </button>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Image Carousel (plain + WebGL)                                              */
/* -------------------------------------------------------------------------- */

export const CAROUSEL_IMAGES: readonly { src: string; title: string; place: string; fallback: string }[] = [
  {
    src: "/photos/guanghao-zhang-QNN8GbNt8Js.webp",
    title: "Autumn doorway",
    place: "Photo by Guanghao Zhang",
    fallback: "linear-gradient(135deg,#1e3a8a,#60a5fa 55%,#fde68a)",
  },
  {
    src: "/photos/georgi-kalaydzhiev-J3svhA-UmcM.webp",
    title: "Market day",
    place: "Photo by Georgi Kalaydzhiev",
    fallback: "linear-gradient(135deg,#7c2d12,#f97316 50%,#fef3c7)",
  },
  {
    src: "/photos/sebastian-schuster-qT5bUfsDLlU.webp",
    title: "Light and shadow",
    place: "Photo by Sebastian Schuster",
    fallback: "linear-gradient(135deg,#064e3b,#10b981 55%,#a7f3d0)",
  },
  {
    src: "/photos/zongnan-bao-ixwL75KmH8o.webp",
    title: "Mountain reflection",
    place: "Photo by Zongnan Bao",
    fallback: "linear-gradient(135deg,#0f172a,#4c1d95 55%,#c4b5fd)",
  },
  {
    src: "/photos/wenhao-ruan-dKZoz23ftsY.webp",
    title: "City lights",
    place: "Photo by Wenhao Ruan",
    fallback: "linear-gradient(135deg,#334155,#94a3b8 55%,#f1f5f9)",
  },
];

function CarouselChrome({
  index,
  count,
  go,
  autoplayMs,
}: {
  index: number;
  count: number;
  go: (i: number) => void;
  autoplayMs: number;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <div className="flex items-center gap-1.5">
        {Array.from({ length: count }, (_, i) => (
          <button
            key={i}
            type="button"
            aria-label={`Slide ${i + 1}`}
            aria-current={i === index}
            onClick={() => go(i)}
            className="relative h-1.5 cursor-pointer overflow-hidden rounded-full bg-zinc-300/80 dark:bg-zinc-700"
            style={{ width: i === index ? 28 : 8, transition: `width 420ms ${SPRING}` }}
          >
            {i === index && (
              <span
                key={`p${index}`}
                className="carousel-progress absolute inset-0 bg-zinc-900 dark:bg-zinc-100"
                style={{ animationDuration: `${autoplayMs}ms` }}
              />
            )}
          </button>
        ))}
      </div>
      <div className="flex gap-1.5">
        {[-1, 1].map((d) => (
          <button
            key={d}
            type="button"
            aria-label={d < 0 ? "Previous slide" : "Next slide"}
            onClick={() => go(index + d)}
            className="bevel-btn flex h-8 w-8 cursor-pointer items-center justify-center rounded-full active:scale-90"
          >
            <svg viewBox="0 0 16 16" fill="none" className="h-3 w-3" aria-hidden="true">
              <path d={d < 0 ? "M10 3.5L5.5 8l4.5 4.5" : "M6 3.5L10.5 8 6 12.5"} stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        ))}
      </div>
    </div>
  );
}

function useCarouselIndex(count: number, autoplayMs: number) {
  const [index, setIndex] = useState(0);
  const [dir, setDir] = useState(1);
  const [paused, setPaused] = useState(false);
  const go = useCallback(
    (i: number) =>
      setIndex((cur) => {
        const next = ((i % count) + count) % count;
        setDir(i > cur ? 1 : -1);
        return next;
      }),
    [count]
  );
  useEffect(() => {
    if (paused) return;
    const t = window.setTimeout(() => go(index + 1), autoplayMs);
    return () => window.clearTimeout(t);
  }, [index, paused, go, autoplayMs]);
  return { index, dir, go, setPaused };
}

function PlainCarousel() {
  const AUTOPLAY = 4200;
  const { index, go, setPaused } = useCarouselIndex(CAROUSEL_IMAGES.length, AUTOPLAY);
  const [dragX, setDragX] = useState(0);
  const [dragging, setDragging] = useState(false);
  const startRef = useRef(0);
  const widthRef = useRef(1);
  const [broken, setBroken] = useState<Record<number, boolean>>({});

  const onDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    startRef.current = e.clientX;
    widthRef.current = e.currentTarget.clientWidth;
    setDragging(true);
    setPaused(true);
  };
  const onMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    setDragX(e.clientX - startRef.current);
  };
  const onUp = () => {
    if (!dragging) return;
    const threshold = widthRef.current * 0.18;
    if (dragX < -threshold) go(index + 1);
    else if (dragX > threshold) go(index - 1);
    setDragX(0);
    setDragging(false);
    setPaused(false);
  };

  return (
    <div className="w-full max-w-[460px] space-y-3" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      <div
        className="relative aspect-[16/10] cursor-grab touch-pan-y overflow-hidden rounded-[16px] bg-zinc-200 select-none active:cursor-grabbing dark:bg-zinc-800"
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
      >
        <div
          className="flex h-full"
          style={{
            transform: `translate3d(calc(${-index * 100}% + ${dragX}px),0,0)`,
            transition: dragging ? "none" : `transform 700ms ${EASE_OUT}`,
          }}
        >
          {CAROUSEL_IMAGES.map((img, i) => {
            const offset = i - index;
            return (
              <figure key={img.src} className="relative h-full w-full shrink-0 overflow-hidden" style={{ background: img.fallback }}>
                {!broken[i] && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={img.src}
                    alt={`${img.title}, ${img.place}`}
                    draggable={false}
                    ref={(el) => {
                      // An image that failed before hydration never fires onError.
                      if (el && el.complete && el.naturalWidth === 0 && !broken[i]) {
                        queueMicrotask(() => setBroken((b) => ({ ...b, [i]: true })));
                      }
                    }}
                    onError={() => setBroken((b) => ({ ...b, [i]: true }))}
                    className="absolute inset-0 h-full w-[120%] max-w-none object-cover"
                    style={{
                      transform: `translate3d(${-10 + offset * -8}%,0,0) scale(${i === index ? 1 : 1.08})`,
                      transition: dragging ? "none" : `transform 900ms ${EASE_OUT}`,
                    }}
                  />
                )}
                <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 to-transparent p-4 pt-12 text-white">
                  <span
                    key={`${i}-${index}`}
                    className={`block ${i === index ? "carousel-caption" : "opacity-0"}`}
                  >
                    <span className="block text-[19px] leading-tight font-semibold tracking-[-0.02em]">{img.title}</span>
                    <span className="block text-[11px] opacity-75">{img.place}</span>
                  </span>
                </figcaption>
              </figure>
            );
          })}
        </div>
      </div>
      <CarouselChrome index={index} count={CAROUSEL_IMAGES.length} go={go} autoplayMs={AUTOPLAY} />
    </div>
  );
}

/* --- WebGL displacement carousel ------------------------------------------ */

const GL_VERT = `
attribute vec2 p; varying vec2 vUv;
void main(){ vUv = vec2(p.x * 0.5 + 0.5, 0.5 - p.y * 0.5); gl_Position = vec4(p, 0., 1.); }`;

const GL_FRAG = `
precision highp float;
varying vec2 vUv;
uniform sampler2D uFrom, uTo;
uniform float uProgress, uDir, uAspect, uFromAspect, uToAspect, uTime;

float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p){
  vec2 i = floor(p); vec2 f = fract(p); f = f*f*(3.-2.*f);
  return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y);
}
float fbm(vec2 p){ float v=0.; float a=.5; for(int i=0;i<5;i++){ v+=a*noise(p); p*=2.; a*=.5; } return v; }

vec2 cover(vec2 uv, float imgAspect){
  vec2 s = uAspect > imgAspect ? vec2(1., imgAspect / uAspect) : vec2(uAspect / imgAspect, 1.);
  return (uv - .5) * s + .5;
}

void main(){
  float n = fbm(vUv * 3.0 + uTime * 0.05);
  // a soft noisy wipe in the direction of travel
  float edge = uDir > 0. ? vUv.x : 1. - vUv.x;
  float m = smoothstep(uProgress * 1.6 - 0.3, uProgress * 1.6 - 0.1, edge * 0.7 + n * 0.6);
  float k = 1.0 - m;
  vec2 dispFrom = vec2(-uDir * (n - .5) * 0.35 * uProgress, (n - .5) * 0.15 * uProgress);
  vec2 dispTo = vec2(uDir * (n - .5) * 0.35 * (1. - uProgress), -(n - .5) * 0.15 * (1. - uProgress));
  vec4 a = texture2D(uFrom, cover(vUv + dispFrom, uFromAspect));
  vec4 b = texture2D(uTo, cover(vUv + dispTo, uToAspect));
  // chromatic split along the seam
  float seam = 1.0 - abs(m - 0.5) * 2.0;
  b.r = texture2D(uTo, cover(vUv + dispTo + vec2(0.012 * seam, 0.), uToAspect)).r;
  gl_FragColor = mix(b, a, m);
}`;

function gradientCanvas(css: string) {
  // Draw a fallback texture when a photo cannot be loaded (CORS, offline).
  const c = document.createElement("canvas");
  c.width = 800;
  c.height = 500;
  const ctx = c.getContext("2d")!;
  const stops = css.match(/#[0-9a-f]{6}/gi) ?? ["#333", "#999"];
  const g = ctx.createLinearGradient(0, 0, 800, 500);
  stops.forEach((s, i) => g.addColorStop(i / Math.max(1, stops.length - 1), s));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 800, 500);
  return c;
}

function WebglCarousel() {
  const AUTOPLAY = 4600;
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { index, dir, go, setPaused } = useCarouselIndex(CAROUSEL_IMAGES.length, AUTOPLAY);
  const stateRef = useRef({ from: 0, to: 0, progress: 1, dir: 1, start: 0 });
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const s = stateRef.current;
    s.from = s.progress >= 1 ? s.to : s.from;
    s.to = index;
    s.dir = dir;
    s.progress = s.from === s.to ? 1 : 0;
    s.start = performance.now();
  }, [index, dir]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext("webgl", { antialias: true });
    if (!gl) {
      const id = requestAnimationFrame(() => setFailed(true));
      return () => cancelAnimationFrame(id);
    }
    const sh = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, GL_VERT));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, GL_FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      console.warn("[ImageCarousel] shader failed:", gl.getProgramInfoLog(prog));
      const id = requestAnimationFrame(() => setFailed(true));
      return () => cancelAnimationFrame(id);
    }
    gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "p");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const u = (n: string) => gl.getUniformLocation(prog, n);
    const uFrom = u("uFrom"), uTo = u("uTo"), uProgress = u("uProgress"), uDir = u("uDir");
    const uAspect = u("uAspect"), uFromAspect = u("uFromAspect"), uToAspect = u("uToAspect"), uTime = u("uTime");

    let cancelled = false;
    const textures: WebGLTexture[] = [];
    const aspects: number[] = [];
    const upload = (tex: WebGLTexture, src: TexImageSource) => {
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
    };
    CAROUSEL_IMAGES.forEach((img, i) => {
      const tex = gl.createTexture()!;
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      upload(tex, gradientCanvas(img.fallback));
      textures[i] = tex;
      aspects[i] = 1.6;
      const im = new Image();
      im.crossOrigin = "anonymous";
      im.onload = () => {
        if (cancelled) return;
        upload(tex, im);
        aspects[i] = im.naturalWidth / im.naturalHeight;
      };
      im.src = img.src;
    });

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const frame = (now: number) => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const w = Math.round(canvas.clientWidth * dpr);
      const h = Math.round(canvas.clientHeight * dpr);
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      gl.viewport(0, 0, w, h);
      const s = stateRef.current;
      if (s.progress < 1) s.progress = reduced ? 1 : Math.min(1, (now - s.start) / 1300);
      const eased = 1 - Math.pow(1 - s.progress, 3);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, textures[s.from]);
      gl.uniform1i(uFrom, 0);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, textures[s.to]);
      gl.uniform1i(uTo, 1);
      gl.uniform1f(uProgress, eased);
      gl.uniform1f(uDir, s.dir);
      gl.uniform1f(uAspect, w / h);
      gl.uniform1f(uFromAspect, aspects[s.from]);
      gl.uniform1f(uToAspect, aspects[s.to]);
      gl.uniform1f(uTime, now / 1000);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    // Render only while the carousel is on screen.
    const stopLoop = visibleLoop(canvas, frame);
    return () => {
      stopLoop();
      cancelled = true;
      // Keep the context alive (StrictMode re-runs effects on the same canvas).
      textures.forEach((t) => gl.deleteTexture(t));
      gl.deleteBuffer(buf);
      gl.deleteProgram(prog);
    };
  }, []);

  const img = CAROUSEL_IMAGES[index];

  return (
    <div className="w-full max-w-[460px] space-y-3" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      <div className="relative aspect-[16/10] overflow-hidden rounded-[16px] bg-zinc-900" style={failed ? { background: img.fallback } : undefined}>
        {!failed && <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" aria-hidden="true" />}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 to-transparent p-4 pt-12 text-white">
          <span key={index} className="carousel-caption block">
            <span className="block text-[19px] leading-tight font-semibold tracking-[-0.02em]">{img.title}</span>
            <span className="block text-[11px] opacity-75">{img.place}</span>
          </span>
        </div>
        <span className="absolute top-3 left-3 rounded-full bg-black/40 px-2 py-0.5 font-mono text-[9px] tracking-wide text-white/90 uppercase backdrop-blur">
          WebGL
        </span>
      </div>
      <CarouselChrome index={index} count={CAROUSEL_IMAGES.length} go={go} autoplayMs={AUTOPLAY} />
    </div>
  );
}

export type CarouselVariant = "plain" | "webgl";

const CAROUSEL_VARIANTS: readonly { id: CarouselVariant; label: string }[] = [
  { id: "plain", label: "Plain" },
  { id: "webgl", label: "WebGL" },
];

export function ImageCarouselDemo({ initial = "plain", switcher = true }: { initial?: CarouselVariant; switcher?: boolean }) {
  const [variant, setVariant] = useState<CarouselVariant>(initial);
  return (
    <div className="flex w-full flex-col items-center gap-4">
      {switcher && <SegmentedTabs options={CAROUSEL_VARIANTS} value={variant} onChange={setVariant} ariaLabel="Carousel renderer" />}
      {variant === "plain" ? <PlainCarousel /> : <WebglCarousel />}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Animated Table                                                              */
/* -------------------------------------------------------------------------- */

type Status = "Active" | "Invited" | "Paused";
interface Member {
  id: string;
  name: string;
  email: string;
  role: string;
  status: Status;
  usage: number;
  spend: number;
}

const MEMBERS: readonly Member[] = [
  { id: "u1", name: "Aarav Mehta", email: "aarav@compose.dev", role: "Owner", status: "Active", usage: 92, spend: 1240 },
  { id: "u2", name: "Lena Fischer", email: "lena@compose.dev", role: "Designer", status: "Active", usage: 64, spend: 860 },
  { id: "u3", name: "Kenji Sato", email: "kenji@compose.dev", role: "Engineer", status: "Paused", usage: 18, spend: 120 },
  { id: "u4", name: "Maya Okafor", email: "maya@compose.dev", role: "Engineer", status: "Active", usage: 77, spend: 990 },
  { id: "u5", name: "Diego Ruiz", email: "diego@compose.dev", role: "Viewer", status: "Invited", usage: 0, spend: 0 },
  { id: "u6", name: "Sofia Rossi", email: "sofia@compose.dev", role: "Designer", status: "Active", usage: 45, spend: 540 },
];

type SortKey = "name" | "status" | "usage" | "spend";

const STATUS_STYLE: Record<Status, string> = {
  Active: "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300",
  Invited: "bg-sky-500/12 text-sky-700 dark:text-sky-300",
  Paused: "bg-zinc-500/12 text-zinc-600 dark:text-zinc-400",
};

function SortHeader({
  k,
  sort,
  onSort,
  right,
  children,
}: {
  k: SortKey;
  sort: { key: SortKey; dir: 1 | -1 };
  onSort: (k: SortKey) => void;
  right?: boolean;
  children: React.ReactNode;
}) {
  const active = sort.key === k;
  return (
    <th className={`px-2 py-2 font-medium ${right ? "text-right" : "text-left"}`} aria-sort={active ? (sort.dir === 1 ? "ascending" : "descending") : "none"}>
      <button type="button" onClick={() => onSort(k)} className={`inline-flex cursor-pointer items-center gap-1 ${right ? "flex-row-reverse" : ""} ${active ? "text-zinc-900 dark:text-zinc-50" : ""}`}>
        {children}
        <svg viewBox="0 0 10 10" className="h-2.5 w-2.5" aria-hidden="true" style={{ opacity: active ? 1 : 0.3, transform: `rotate(${active && sort.dir === 1 ? 180 : 0}deg)`, transition: `transform 300ms ${SPRING}` }}>
          <path d="M2 3.5L5 6.5 8 3.5" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
    </th>
  );
}

function TableCheck({ on, onClick, label }: { on: boolean; onClick: () => void; label: string }) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={on}
      aria-label={label}
      onClick={onClick}
      className={`flex h-4 w-4 cursor-pointer items-center justify-center rounded-[5px] ${on ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950" : "bevel-well"}`}
      style={{ transform: `scale(${on ? 1 : 0.94})`, transition: `transform 240ms ${SPRING}, background-color 200ms` }}
    >
      {on && (
        <svg viewBox="0 0 16 16" fill="none" className="h-3 w-3" aria-hidden="true">
          <path d="M3.5 8.5l3 3 6-7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" pathLength={1} className="mp-draw" />
        </svg>
      )}
    </button>
  );
}

export function AnimatedTableDemo({ compact = false }: { compact?: boolean }) {
  const [sort, setSort] = useState<{ key: SortKey; dir: 1 | -1 }>({ key: "usage", dir: -1 });
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<Set<string>>(new Set(["u2"]));
  const [open, setOpen] = useState<string | null>(null);
  const rowRefs = useRef<Map<string, HTMLTableRowElement>>(new Map());
  const prevTops = useRef<Map<string, number>>(new Map());

  const rows = useMemo(() => {
    const q = query.toLowerCase();
    return MEMBERS.filter((m) => !q || m.name.toLowerCase().includes(q) || m.role.toLowerCase().includes(q))
      .slice()
      .sort((a, b) => {
        const av = a[sort.key];
        const bv = b[sort.key];
        return (typeof av === "number" ? av - (bv as number) : String(av).localeCompare(String(bv))) * sort.dir;
      })
      .slice(0, compact ? 4 : MEMBERS.length);
  }, [query, sort, compact]);

  // FLIP: animate rows from their previous position to the new one.
  useLayoutEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    rowRefs.current.forEach((el, id) => {
      const top = el.getBoundingClientRect().top;
      const prev = prevTops.current.get(id);
      if (!reduced && prev !== undefined && prev !== top) {
        el.animate([{ transform: `translateY(${prev - top}px)` }, { transform: "none" }], {
          duration: 520,
          easing: EASE_OUT,
        });
      }
      prevTops.current.set(id, top);
    });
  }, [rows]);

  const toggleSort = (key: SortKey) =>
    setSort((s) => (s.key === key ? { key, dir: s.dir === 1 ? -1 : 1 } : { key, dir: key === "name" ? 1 : -1 }));

  const allOn = rows.length > 0 && rows.every((r) => selected.has(r.id));
  const toggleAll = () => setSelected(allOn ? new Set() : new Set(rows.map((r) => r.id)));
  const toggleOne = (id: string) =>
    setSelected((s) => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });

  return (
    <div className="bevel-frame-outer w-full max-w-[560px] rounded-[14px] p-1">
      <div className="bevel-frame-inner overflow-hidden rounded-[10px]">
        <div className="flex items-center justify-between gap-2 border-b border-black/[0.06] px-3 py-2 dark:border-white/[0.07]">
          <div className="flex items-center gap-2">
            <span className="text-[12px] font-medium text-zinc-900 dark:text-zinc-50">Members</span>
            <span key={selected.size} className="mp-pop bevel-pill rounded-full px-1.5 py-0.5 font-mono text-[9.5px] text-zinc-600 dark:text-zinc-300">
              {selected.size} selected
            </span>
          </div>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter…"
            aria-label="Filter members"
            className="bevel-well w-28 rounded-[7px] px-2 py-1 text-[11px] text-zinc-900 outline-none placeholder:text-zinc-400 dark:text-zinc-50"
          />
        </div>
        <table className="w-full text-[11.5px]">
          <thead className="text-[10.5px] text-zinc-500 dark:text-zinc-400">
            <tr className="border-b border-black/[0.05] dark:border-white/[0.06]">
              <th className="w-8 pl-3"><TableCheck on={allOn} onClick={toggleAll} label="Select all" /></th>
              <SortHeader k="name" sort={sort} onSort={toggleSort}>Name</SortHeader>
              <SortHeader k="status" sort={sort} onSort={toggleSort}>Status</SortHeader>
              <SortHeader k="usage" sort={sort} onSort={toggleSort}>Usage</SortHeader>
              {!compact && <SortHeader k="spend" sort={sort} onSort={toggleSort} right>Spend</SortHeader>}
            </tr>
          </thead>
          <tbody>
            {rows.map((m, i) => {
              const on = selected.has(m.id);
              const expanded = open === m.id;
              return (
                <FragmentRow key={m.id}>
                  <tr
                    ref={(el) => {
                      if (el) rowRefs.current.set(m.id, el);
                      else rowRefs.current.delete(m.id);
                    }}
                    onClick={() => setOpen(expanded ? null : m.id)}
                    className={`table-row-in group cursor-pointer border-b border-black/[0.04] transition-colors dark:border-white/[0.05] ${on ? "bg-zinc-900/[0.04] dark:bg-white/[0.05]" : "hover:bg-zinc-900/[0.025] dark:hover:bg-white/[0.03]"}`}
                    style={{ animationDelay: `${i * 45}ms` }}
                  >
                    <td className="pl-3" onClick={(e) => e.stopPropagation()}>
                      <TableCheck on={on} onClick={() => toggleOne(m.id)} label={`Select ${m.name}`} />
                    </td>
                    <td className="px-2 py-2">
                      <div className="flex items-center gap-2">
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-zinc-200 to-zinc-300 font-mono text-[9px] font-semibold text-zinc-700 dark:from-zinc-700 dark:to-zinc-800 dark:text-zinc-200">
                          {m.name.split(" ").map((p) => p[0]).join("")}
                        </span>
                        <div className="min-w-0">
                          <div className="truncate font-medium text-zinc-900 dark:text-zinc-50">{m.name}</div>
                          <div className="truncate text-[10px] text-zinc-500">{m.role}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-2">
                      <span className={`inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 text-[10px] font-medium ${STATUS_STYLE[m.status]}`}>
                        <span className={`h-1.5 w-1.5 rounded-full bg-current ${m.status === "Active" ? "animate-pulse" : ""}`} />
                        {m.status}
                      </span>
                    </td>
                    <td className="px-2">
                      <div className="flex items-center gap-2">
                        <div className="h-1.5 w-16 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
                          <div className="table-bar h-full rounded-full bg-zinc-900 dark:bg-zinc-100" style={{ width: `${m.usage}%`, animationDelay: `${150 + i * 45}ms` }} />
                        </div>
                        <span className="font-mono text-[10px] text-zinc-500 tabular-nums">{m.usage}%</span>
                      </div>
                    </td>
                    {!compact && <td className="px-3 text-right font-mono text-zinc-800 tabular-nums dark:text-zinc-200">${m.spend.toLocaleString()}</td>}
                  </tr>
                  <tr aria-hidden={!expanded}>
                    <td colSpan={compact ? 4 : 5} className="p-0">
                      <div className="grid" style={{ gridTemplateRows: expanded ? "1fr" : "0fr", transition: `grid-template-rows 360ms ${EASE_OUT}` }}>
                        <div className="overflow-hidden">
                          <div className="flex items-center justify-between gap-3 bg-zinc-900/[0.03] px-3 py-2.5 text-[11px] text-zinc-600 dark:bg-white/[0.03] dark:text-zinc-400">
                            <span className="truncate">{m.email} · last active {Math.max(1, 30 - m.usage / 4).toFixed(0)}m ago</span>
                            <span className="shrink-0 font-mono">{m.usage > 70 ? "Power user" : m.usage > 30 ? "Regular" : "Light"}</span>
                          </div>
                        </div>
                      </div>
                    </td>
                  </tr>
                </FragmentRow>
              );
            })}
            {rows.length === 0 && (
              <tr>
                <td colSpan={5} className="mp-fade-in py-6 text-center text-[11px] text-zinc-500">
                  No members match “{query}”
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function FragmentRow({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}

export { Book3D, Book3DDemo, Bookshelf, type BookCover } from "./books";
