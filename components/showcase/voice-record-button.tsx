"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play, RotateCcw, Square, Trash2 } from "lucide-react";
import { Icon } from "@/components/ui/compose-icons";

/* -------------------------------------------------------------------------- */
/*  Voice Record Button: a tactile pill that springs open into a live         */
/*  recording bar with an animated multi-bar audio waveform track, rolling    */
/*  MM:SS timer, pause/stop controls, and recorded playback scrubbing.        */
/* -------------------------------------------------------------------------- */

const CSS = `
@keyframes vrb-dot {
  0%, 100% { opacity: 1; transform: scale(1); }
  50% { opacity: 0.35; transform: scale(0.75); }
}
@keyframes vrb-spring-in {
  0% { opacity: 0; transform: scale(0.92); filter: blur(3px); }
  65% { opacity: 1; transform: scale(1.02); filter: blur(0); }
  100% { opacity: 1; transform: scale(1); filter: blur(0); }
}
@media (prefers-reduced-motion: reduce) {
  .vrb-root, .vrb-root * { animation: none !important; transition-duration: 1ms !important; }
}
`;

const SPRING = "cubic-bezier(0.34, 1.48, 0.64, 1)";

export type VoiceRecordState = "idle" | "recording" | "paused" | "recorded";

export interface VoiceRecordButtonProps {
  label?: string;
  onStateChange?: (state: VoiceRecordState, durationSec: number) => void;
  className?: string;
}

const BAR_COUNT = 22;

function formatTimer(seconds: number) {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function VoiceRecordButton({
  label = "Record voice",
  onStateChange,
  className = "",
}: VoiceRecordButtonProps) {
  const [phase, setPhase] = useState<VoiceRecordState>("idle");
  const [elapsed, setElapsed] = useState(0); // tenths of a second
  const [playing, setPlaying] = useState(false);
  const [playProgress, setPlayProgress] = useState(0);
  const [bars, setBars] = useState<number[]>(() => Array.from({ length: BAR_COUNT }, () => 0.18));
  const tickRef = useRef(0);

  // Live timer & animated waveform while recording
  useEffect(() => {
    if (phase !== "recording") return;
    const id = window.setInterval(() => {
      tickRef.current += 1;
      setElapsed((e) => e + 1);
      const t = tickRef.current;
      setBars((prev) =>
        prev.map((_, i) => {
          const wave =
            0.48 +
            0.28 * Math.sin(t * 0.55 + i * 0.65) +
            0.2 * Math.cos(t * 0.9 - i * 0.42);
          const edgeDamp = Math.sin(((i + 0.5) / BAR_COUNT) * Math.PI);
          return Math.max(0.14, Math.min(1, wave * (0.45 + 0.65 * edgeDamp)));
        }),
      );
    }, 100);
    return () => window.clearInterval(id);
  }, [phase]);

  // Playback scrub timer when playing back recorded audio
  useEffect(() => {
    if (!playing || phase !== "recorded") return;
    const total = Math.max(10, elapsed);
    const id = window.setInterval(() => {
      setPlayProgress((p) => {
        if (p + 1 >= total) {
          setPlaying(false);
          return 0;
        }
        return p + 1;
      });
    }, 100);
    return () => window.clearInterval(id);
  }, [playing, phase, elapsed]);

  const transition = (next: VoiceRecordState, nextElapsed = elapsed) => {
    setPhase(next);
    onStateChange?.(next, Math.floor(nextElapsed / 10));
  };

  const startRecording = () => {
    setElapsed(0);
    setPlayProgress(0);
    setPlaying(false);
    transition("recording", 0);
  };

  const cancel = () => {
    setElapsed(0);
    setPlayProgress(0);
    setPlaying(false);
    setBars(Array.from({ length: BAR_COUNT }, () => 0.18));
    transition("idle", 0);
  };

  const active = phase !== "idle";
  const progressRatio = phase === "recorded" && elapsed > 0 ? playProgress / elapsed : 0;

  return (
    <div className={`vrb-root inline-flex items-center justify-center ${className}`}>
      <style href="compose-voice-record-button" precedence="default">
        {CSS}
      </style>

      <div
        className="bevel-frame-outer rounded-full p-1"
        style={{ transition: `transform 420ms ${SPRING}` }}
      >
        <div
          className="bevel-surface flex h-11 items-center overflow-hidden rounded-full px-1.5"
          style={{
            width: active ? 336 : 154,
            transition: `width 520ms ${SPRING}`,
          }}
        >
          {phase === "idle" ? (
            <button
              type="button"
              onClick={startRecording}
              className="group flex h-full w-full cursor-pointer items-center justify-center gap-2 rounded-full px-3 text-[13px] font-medium tracking-[-0.01em] text-zinc-900 outline-none active:scale-[0.95] focus-visible:ring-2 focus-visible:ring-rose-500/40 dark:text-zinc-50"
              style={{
                animation: `vrb-spring-in 360ms ${SPRING} both`,
                transition: `transform 260ms ${SPRING}`,
              }}
            >
              <span className="inline-flex text-rose-500 transition-transform duration-300 group-hover:scale-110">
                <Icon name="mic" size={18} variant="outline" animate="hover" />
              </span>
              <span className="whitespace-nowrap">{label}</span>
            </button>
          ) : (
            <div
              className="flex w-full items-center gap-2.5 pl-2 pr-1"
              style={{ animation: `vrb-spring-in 420ms ${SPRING} both` }}
            >
              {/* Left indicator: pulsing rec dot or play/pause */}
              {phase === "recorded" ? (
                <button
                  type="button"
                  aria-label={playing ? "Pause playback" : "Play recording"}
                  onClick={() => setPlaying((p) => !p)}
                  className="grid size-7 shrink-0 cursor-pointer place-items-center rounded-full bg-zinc-900 text-white active:scale-90 dark:bg-white dark:text-zinc-950"
                  style={{ transition: `transform 240ms ${SPRING}` }}
                >
                  {playing ? <Pause size={14} fill="currentColor" /> : <Play size={14} fill="currentColor" className="translate-x-[0.5px]" />}
                </button>
              ) : (
                <span className="flex shrink-0 items-center gap-1.5">
                  <span
                    className="size-2.5 rounded-full bg-rose-500"
                    style={{
                      animation: phase === "recording" ? "vrb-dot 1s ease-in-out infinite" : undefined,
                      opacity: phase === "paused" ? 0.45 : 1,
                    }}
                  />
                </span>
              )}

              {/* Live / recorded multi-bar audio waveform track */}
              <div
                aria-hidden="true"
                className="flex h-6 flex-1 items-center justify-between gap-[2.5px] px-1"
              >
                {bars.map((h, i) => {
                  const barRatio = i / Math.max(1, BAR_COUNT - 1);
                  const isPlayed = phase === "recorded" && barRatio <= progressRatio;
                  return (
                    <span
                      key={i}
                      className="w-[2.5px] rounded-full"
                      style={{
                        height: `${Math.round(h * 22)}px`,
                        backgroundColor:
                          phase === "recording"
                            ? "#f43f5e"
                            : isPlayed
                              ? "#2563eb"
                              : "rgba(161,161,170,0.55)",
                        transition: `height 220ms ${SPRING}, background-color 180ms ease`,
                      }}
                    />
                  );
                })}
              </div>

              {/* Rolling tabular timer */}
              <span
                aria-live="off"
                className="w-[42px] shrink-0 text-right font-mono text-[11.5px] font-medium tabular-nums text-zinc-700 dark:text-zinc-200"
              >
                {formatTimer((phase === "recorded" && playing ? playProgress : elapsed) / 10)}
              </span>

              {/* Spring-tactile controls */}
              <div className="flex shrink-0 items-center gap-1">
                {phase === "recording" || phase === "paused" ? (
                  <>
                    <button
                      type="button"
                      aria-label={phase === "recording" ? "Pause recording" : "Resume recording"}
                      onClick={() => transition(phase === "recording" ? "paused" : "recording")}
                      className="bevel-btn grid size-7 cursor-pointer place-items-center rounded-full text-zinc-700 active:scale-90 dark:text-zinc-200"
                      style={{ transition: `transform 240ms ${SPRING}` }}
                    >
                      {phase === "recording" ? <Pause size={14} /> : <Play size={14} />}
                    </button>
                    <button
                      type="button"
                      aria-label="Stop recording"
                      onClick={() => transition("recorded")}
                      className="grid size-7 cursor-pointer place-items-center rounded-full bg-rose-500 text-white shadow-sm hover:bg-rose-600 active:scale-90"
                      style={{ transition: `transform 240ms ${SPRING}, background-color 180ms ease` }}
                    >
                      <Square size={11} fill="currentColor" />
                    </button>
                    <button
                      type="button"
                      aria-label="Discard recording"
                      onClick={cancel}
                      className="grid size-7 cursor-pointer place-items-center rounded-full text-zinc-400 hover:bg-black/5 hover:text-zinc-700 active:scale-90 dark:hover:bg-white/10 dark:hover:text-zinc-200"
                      style={{ transition: `transform 240ms ${SPRING}, color 180ms ease` }}
                    >
                      <Trash2 size={14} />
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    aria-label="Record again"
                    onClick={cancel}
                    className="bevel-btn grid size-7 cursor-pointer place-items-center rounded-full text-zinc-600 active:scale-90 dark:text-zinc-300"
                    style={{ transition: `transform 240ms ${SPRING}` }}
                  >
                    <RotateCcw size={14} />
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function VoiceRecordButtonDemo({ compact = false }: { compact?: boolean }) {
  return (
    <div className={`flex w-full flex-col items-center gap-3 ${compact ? "py-2" : "py-8"}`}>
      <VoiceRecordButton />
      {!compact && (
        <p className="text-[11.5px] text-zinc-500 dark:text-zinc-400">
          Click to start recording · pause, stop &amp; preview waveform
        </p>
      )}
    </div>
  );
}
