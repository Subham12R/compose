"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRightIcon, CheckIcon } from "@/components/ui/icons";
import { cn } from "@/lib/utils";

type AgentId = "claude" | "grok" | "codex" | "antigravity";

interface AgentSpec {
  id: AgentId;
  name: string;
  command: string;
  accent: string;
  x: number;
  delay: string;
  renderLogo: (className?: string) => React.ReactNode;
}

const AGENTS: AgentSpec[] = [
  {
    id: "claude",
    name: "Claude",
    command: "npx compose-ui-cli init --agent claude",
    accent: "#f97316",
    x: 35,
    delay: "0s",
    renderLogo: (className) => (
      <svg aria-hidden="true" viewBox="0 0 24 24" className={cn("h-4 w-4", className)}>
        <path
          d="M4.709 15.955l4.72-2.647.08-.23-.08-.128H9.2l-.79-.048-2.698-.073-2.339-.097-2.266-.122-.571-.121L0 11.784l.055-.352.48-.321.686.06 1.52.103 2.278.158 1.652.097 2.449.255h.389l.055-.157-.134-.098-.103-.097-2.358-1.596-2.552-1.688-1.336-.972-.724-.491-.364-.462-.158-1.008.656-.722.881.06.225.061.893.686 1.908 1.476 2.491 1.833.365.304.145-.103.019-.073-.164-.274-1.355-2.446-1.446-2.49-.644-1.032-.17-.619a2.97 2.97 0 01-.104-.729L6.283.134 6.696 0l.996.134.42.364.62 1.414 1.002 2.229 1.555 3.03.456.898.243.832.091.255h.158V9.01l.128-1.706.237-2.095.23-2.695.08-.76.376-.91.747-.492.584.28.48.685-.067.444-.286 1.851-.559 2.903-.364 1.942h.212l.243-.242.985-1.306 1.652-2.064.73-.82.85-.904.547-.431h1.033l.76 1.129-.34 1.166-1.064 1.347-.881 1.142-1.264 1.7-.79 1.36.073.11.188-.02 2.856-.606 1.543-.28 1.841-.315.833.388.091.395-.328.807-1.969.486-2.309.462-3.439.813-.042.03.049.061 1.549.146.662.036h1.622l3.02.225.79.522.474.638-.079.485-1.215.62-1.64-.389-3.829-.91-1.312-.329h-.182v.11l1.093 1.068 2.006 1.81 2.509 2.33.127.578-.322.455-.34-.049-2.205-1.657-.851-.747-1.926-1.62h-.128v.17l.444.649 2.345 3.521.122 1.08-.17.353-.608.213-.668-.122-1.374-1.925-1.415-2.167-1.143-1.943-.14.08-.674 7.254-.316.37-.729.28-.607-.461-.322-.747.322-1.476.389-1.924.315-1.53.286-1.9.17-.632-.012-.042-.14.018-1.434 1.967-2.18 2.945-1.726 1.845-.414.164-.717-.37.067-.662.401-.589 2.388-3.036 1.44-1.882.93-1.086-.006-.158h-.055L4.132 18.56l-1.13.146-.487-.456.061-.746.231-.243 1.908-1.312-.006.006z"
          fill="currentColor"
          fillRule="nonzero"
        />
      </svg>
    ),
  },
  {
    id: "grok",
    name: "Grok Build",
    command: "npx compose-ui-cli init --agent grok",
    accent: "#38bdf8",
    x: 105,
    delay: "-0.8s",
    renderLogo: (className) => (
      <svg aria-hidden="true" viewBox="0 0 24 24" className={cn("h-4 w-4", className)}>
        <path
          d="M9.27 15.29l7.978-5.897c.391-.29.95-.177 1.137.272.98 2.369.542 5.215-1.41 7.169-1.951 1.954-4.667 2.382-7.149 1.406l-2.711 1.257c3.889 2.661 8.611 2.003 11.562-.953 2.341-2.344 3.066-5.539 2.388-8.42l.006.007c-.983-4.232.242-5.924 2.75-9.383.06-.082.12-.164.179-.248l-3.301 3.305v-.01L9.267 15.292M7.623 16.723c-2.792-2.67-2.31-6.801.071-9.184 1.761-1.763 4.647-2.483 7.166-1.425l2.705-1.25a7.808 7.808 0 00-1.829-1A8.975 8.975 0 005.984 5.83c-2.533 2.536-3.33 6.436-1.962 9.764 1.022 2.487-.653 4.246-2.34 6.022-.599.63-1.199 1.259-1.682 1.925l7.62-6.815"
          fill="currentColor"
          fillRule="evenodd"
        />
      </svg>
    ),
  },
  {
    id: "codex",
    name: "Codex",
    command: "npx compose-ui-cli init --agent codex",
    accent: "#a78bfa",
    x: 175,
    delay: "-1.6s",
    renderLogo: (className) => (
      <svg aria-hidden="true" viewBox="0 0 24 24" className={cn("h-4 w-4", className)}>
        <path
          d="M9.205 8.658v-2.26c0-.19.072-.333.238-.428l4.543-2.616c.619-.357 1.356-.523 2.117-.523 2.854 0 4.662 2.212 4.662 4.566 0 .167 0 .357-.024.547l-4.71-2.759a.797.797 0 00-.856 0l-5.97 3.473zm10.609 8.8V12.06c0-.333-.143-.57-.429-.737l-5.97-3.473 1.95-1.118a.433.433 0 01.476 0l4.543 2.617c1.309.76 2.189 2.378 2.189 3.948 0 1.808-1.07 3.473-2.76 4.163zM7.802 12.703l-1.95-1.142c-.167-.095-.239-.238-.239-.428V5.899c0-2.545 1.95-4.472 4.591-4.472 1 0 1.927.333 2.712.928L8.23 5.067c-.285.166-.428.404-.428.737v6.898zM12 15.128l-2.795-1.57v-3.33L12 8.658l2.795 1.57v3.33L12 15.128zm1.796 7.23c-1 0-1.927-.332-2.712-.927l4.686-2.712c.285-.166.428-.404.428-.737v-6.898l1.974 1.142c.167.095.238.238.238.428v5.233c0 2.545-1.974 4.472-4.614 4.472zm-5.637-5.303l-4.544-2.617c-1.308-.761-2.188-2.378-2.188-3.948A4.482 4.482 0 014.21 6.327v5.423c0 .333.143.571.428.738l5.947 3.449-1.95 1.118a.432.432 0 01-.476 0zm-.262 3.9c-2.688 0-4.662-2.021-4.662-4.519 0-.19.024-.38.047-.57l4.686 2.71c.286.167.571.167.856 0l5.97-3.448v2.26c0 .19-.07.333-.237.428l-4.543 2.616c-.619.357-1.356.523-2.117.523zm5.899 2.83a5.947 5.947 0 005.827-4.756C22.287 18.339 24 15.84 24 13.296c0-1.665-.713-3.282-1.998-4.448.119-.5.19-.999.19-1.498 0-3.401-2.759-5.947-5.946-5.947-.642 0-1.26.095-1.88.31A5.962 5.962 0 0010.205 0a5.947 5.947 0 00-5.827 4.757C1.713 5.447 0 7.945 0 10.49c0 1.666.713 3.283 1.998 4.448-.119.5-.19 1-.19 1.499 0 3.401 2.759 5.946 5.946 5.946.642 0 1.26-.095 1.88-.309a5.96 5.96 0 004.162 1.713z"
          fill="currentColor"
          fillRule="evenodd"
        />
      </svg>
    ),
  },
  {
    id: "antigravity",
    name: "Antigravity",
    command: "npx compose-ui-cli init --agent agy",
    accent: "#34d399",
    x: 245,
    delay: "-2.4s",
    renderLogo: (className) => (
      <svg aria-hidden="true" viewBox="0 0 24 24" className={cn("h-4 w-4", className)}>
        <path
          d="M21.751 22.607c1.34 1.005 3.35.335 1.508-1.508C17.73 15.74 18.904 1 12.037 1 5.17 1 6.342 15.74.815 21.1c-2.01 2.009.167 2.511 1.507 1.506 5.192-3.517 4.857-9.714 9.715-9.714 4.857 0 4.522 6.197 9.714 9.715z"
          fill="currentColor"
          fillRule="evenodd"
        />
      </svg>
    ),
  },
];

interface SkillRule {
  id: "radius" | "spring" | "bevel" | "a11y";
  label: string;
  token: string;
  accentClass: string;
}

const SKILL_RULES: SkillRule[] = [
  {
    id: "radius",
    label: "Concentric radii",
    token: "R18 / R14 / R10",
    accentClass: "text-sky-600 dark:text-[#38bdf8]",
  },
  {
    id: "spring",
    label: "Spring curve",
    token: "0.22, 1, 0.36, 1",
    accentClass: "text-violet-600 dark:text-[#a78bfa]",
  },
  {
    id: "bevel",
    label: "Surface bevel",
    token: "top highlight",
    accentClass: "text-emerald-600 dark:text-[#34d399]",
  },
  {
    id: "a11y",
    label: "Keyboard + a11y",
    token: "focus-ring",
    accentClass: "text-orange-600 dark:text-[#f97316]",
  },
];

interface SoundPad {
  id: "tap" | "snap" | "ping" | "done";
  index: string;
  label: string;
  file: string;
  duration: string;
  accent: string;
  freq: number;
  endFreq: number;
  attackMs: number;
  bars: number[];
}

const SOUND_PADS: SoundPad[] = [
  {
    id: "tap",
    index: "01",
    label: "Tap",
    file: "tap.wav",
    duration: "38ms",
    accent: "#38bdf8",
    freq: 540,
    endFreq: 210,
    attackMs: 38,
    bars: [0.32, 0.56, 0.88, 0.72, 0.48, 0.94, 0.64, 0.36, 0.78, 0.9, 0.54, 0.38, 0.66, 0.44, 0.28],
  },
  {
    id: "snap",
    index: "02",
    label: "Snap",
    file: "snap.wav",
    duration: "46ms",
    accent: "#a78bfa",
    freq: 780,
    endFreq: 340,
    attackMs: 46,
    bars: [0.22, 0.4, 0.62, 0.92, 0.82, 0.45, 0.96, 0.86, 0.52, 0.34, 0.76, 0.6, 0.42, 0.3, 0.2],
  },
  {
    id: "ping",
    index: "03",
    label: "Ping",
    file: "ping.wav",
    duration: "84ms",
    accent: "#f97316",
    freq: 920,
    endFreq: 640,
    attackMs: 84,
    bars: [0.18, 0.3, 0.48, 0.64, 0.76, 0.88, 0.98, 0.86, 0.72, 0.58, 0.46, 0.34, 0.26, 0.2, 0.16],
  },
  {
    id: "done",
    index: "04",
    label: "Done",
    file: "done.wav",
    duration: "96ms",
    accent: "#34d399",
    freq: 660,
    endFreq: 990,
    attackMs: 96,
    bars: [0.28, 0.42, 0.6, 0.78, 0.92, 0.74, 0.62, 0.88, 0.98, 0.8, 0.66, 0.52, 0.4, 0.32, 0.24],
  },
];

const IDLE_BARS = [0.22, 0.34, 0.28, 0.46, 0.62, 0.42, 0.54, 0.74, 0.5, 0.38, 0.58, 0.44, 0.3, 0.24, 0.18];

function circuitPathFor(x: number) {
  const cpY = Math.abs(x - 140) > 60 ? 34 : 32;
  return `M ${x} 0 C ${x} ${cpY}, 140 24, 140 60`;
}

export function EcosystemBento() {
  const [selectedAgentId, setSelectedAgentId] = React.useState<AgentId>("antigravity");
  const [copiedCommand, setCopiedCommand] = React.useState(false);
  const [copiedContinue, setCopiedContinue] = React.useState(false);
  const [activePadId, setActivePadId] = React.useState<SoundPad["id"] | null>("snap");
  const [isPlayingAll, setIsPlayingAll] = React.useState(false);
  const [deployedPreview, setDeployedPreview] = React.useState(false);
  const [enabledRules, setEnabledRules] = React.useState<Record<SkillRule["id"], boolean>>({
    radius: true,
    spring: true,
    bevel: true,
    a11y: true,
  });

  const audioCtxRef = React.useRef<AudioContext | null>(null);
  const soundTimerRef = React.useRef<number | null>(null);
  const sequenceTimersRef = React.useRef<number[]>([]);
  const copyInlineTimerRef = React.useRef<number | null>(null);
  const copyCtaTimerRef = React.useRef<number | null>(null);
  const deployTimerRef = React.useRef<number | null>(null);

  const selectedAgent = React.useMemo(
    () => AGENTS.find((agent) => agent.id === selectedAgentId) ?? AGENTS[0],
    [selectedAgentId],
  );

  const activePad = React.useMemo(
    () => SOUND_PADS.find((pad) => pad.id === activePadId) ?? null,
    [activePadId],
  );

  const enabledRuleCount = React.useMemo(
    () => SKILL_RULES.filter((rule) => enabledRules[rule.id]).length,
    [enabledRules],
  );

  const toggleSkillRule = React.useCallback((id: SkillRule["id"]) => {
    setEnabledRules((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  }, []);

  const triggerDeployPreview = React.useCallback(() => {
    setDeployedPreview(true);
    if (deployTimerRef.current !== null) {
      window.clearTimeout(deployTimerRef.current);
    }
    deployTimerRef.current = window.setTimeout(() => {
      setDeployedPreview(false);
    }, 1400);
  }, []);

  const copyCommand = React.useCallback(
    async (mode: "inline" | "cta") => {
      try {
        await navigator.clipboard.writeText(selectedAgent.command);
      } catch {
        // Ignore clipboard errors in non-HTTPS previews.
      }
      if (mode === "inline") {
        setCopiedCommand(true);
        if (copyInlineTimerRef.current !== null) {
          window.clearTimeout(copyInlineTimerRef.current);
        }
        copyInlineTimerRef.current = window.setTimeout(() => setCopiedCommand(false), 1600);
      } else {
        setCopiedContinue(true);
        if (copyCtaTimerRef.current !== null) {
          window.clearTimeout(copyCtaTimerRef.current);
        }
        copyCtaTimerRef.current = window.setTimeout(() => setCopiedContinue(false), 1800);
      }
    },
    [selectedAgent.command],
  );

  const synthesizeSound = React.useCallback((pad: SoundPad) => {
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!audioCtxRef.current) {
        audioCtxRef.current = new AudioCtx();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === "suspended") {
        void ctx.resume();
      }

      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = pad.id === "ping" || pad.id === "done" ? "sine" : "triangle";
      osc.frequency.setValueAtTime(pad.freq, now);
      osc.frequency.exponentialRampToValueAtTime(
        Math.max(120, pad.endFreq),
        now + pad.attackMs / 1000,
      );

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.12, now + 0.006);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + pad.attackMs / 1000 + 0.04);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + pad.attackMs / 1000 + 0.05);
    } catch {
      // Safe fallback when Web Audio is unavailable.
    }
  }, []);

  const clearSequenceTimers = React.useCallback(() => {
    for (const id of sequenceTimersRef.current) {
      window.clearTimeout(id);
    }
    sequenceTimersRef.current = [];
  }, []);

  const playSoundPad = React.useCallback(
    (pad: SoundPad) => {
      clearSequenceTimers();
      setIsPlayingAll(false);
      setActivePadId(pad.id);

      if (soundTimerRef.current !== null) {
        window.clearTimeout(soundTimerRef.current);
      }
      soundTimerRef.current = window.setTimeout(() => {
        setActivePadId(null);
      }, 900);

      synthesizeSound(pad);
    },
    [clearSequenceTimers, synthesizeSound],
  );

  const playAllPads = React.useCallback(() => {
    clearSequenceTimers();
    if (soundTimerRef.current !== null) {
      window.clearTimeout(soundTimerRef.current);
    }
    setIsPlayingAll(true);

    SOUND_PADS.forEach((pad, idx) => {
      const timerId = window.setTimeout(() => {
        setActivePadId(pad.id);
        synthesizeSound(pad);

        if (idx === SOUND_PADS.length - 1) {
          soundTimerRef.current = window.setTimeout(() => {
            setActivePadId(null);
            setIsPlayingAll(false);
          }, 700);
        }
      }, idx * 180);
      sequenceTimersRef.current.push(timerId);
    });
  }, [clearSequenceTimers, synthesizeSound]);

  React.useEffect(() => {
    return () => {
      clearSequenceTimers();
      if (soundTimerRef.current !== null) {
        window.clearTimeout(soundTimerRef.current);
      }
      if (copyInlineTimerRef.current !== null) {
        window.clearTimeout(copyInlineTimerRef.current);
      }
      if (copyCtaTimerRef.current !== null) {
        window.clearTimeout(copyCtaTimerRef.current);
      }
      if (deployTimerRef.current !== null) {
        window.clearTimeout(deployTimerRef.current);
      }
      if (audioCtxRef.current) {
        void audioCtxRef.current.close();
      }
    };
  }, [clearSequenceTimers]);

  const currentBars = activePad ? activePad.bars : IDLE_BARS;
  const activeAccent = activePad ? activePad.accent : "#a78bfa";

  return (
    <section
      aria-label="Agent ecosystem, MCP server, skills, and sounds"
      className="w-full px-4 pt-2 pb-16 sm:px-0"
    >
      <div className="mx-auto max-w-4xl px-0 sm:px-4">
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-12">
          {/* Card 1: Add any agent */}
          <div className="bevel-surface sm:col-span-6 rounded-[18px] p-5 flex flex-col justify-between gap-4">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <h2 className="text-[14px] font-medium tracking-[-0.015em] text-zinc-950 dark:text-[#fafafa]">
                    Add any agent
                  </h2>
                  <span className="inline-flex items-center gap-1 rounded-full border border-emerald-600/25 bg-emerald-500/10 px-2 py-0.5 font-mono text-[10px] text-emerald-700 dark:border-[#34d399]/25 dark:bg-[#34d399]/10 dark:text-[#6ee7b7]">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 dark:bg-[#34d399]" />
                    ready
                  </span>
                </div>
              </div>
              <p className="text-[12.5px] leading-[1.45] text-zinc-600 dark:text-[#888888]">
                Pick your coding agent and continue straight in your workspace.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {AGENTS.map((agent) => {
                const isSelected = agent.id === selectedAgentId;
                return (
                  <button
                    key={agent.id}
                    type="button"
                    onClick={() => setSelectedAgentId(agent.id)}
                    className={cn(
                      "group flex items-center gap-2.5 rounded-[10px] px-3 py-2 text-left text-[12.5px] font-medium transition-all duration-150 cursor-pointer",
                      isSelected
                        ? "bevel-tab-thumb text-zinc-950 dark:text-[#fafafa]"
                        : "border border-black/[0.08] bg-black/[0.025] text-zinc-700 hover:border-black/[0.14] hover:bg-black/[0.04] hover:text-zinc-950 dark:border-white/[0.06] dark:bg-white/[0.02] dark:text-[#a0a0a0] dark:hover:border-white/[0.12] dark:hover:bg-white/[0.04] dark:hover:text-[#e4e4e7]",
                    )}
                  >
                    <span
                      className={cn(
                        "flex h-5 w-5 shrink-0 items-center justify-center rounded-[6px] transition-colors",
                        !isSelected && "bg-black/[0.05] text-zinc-600 dark:bg-white/[0.04] dark:text-[#a0a0a0]",
                      )}
                      style={
                        isSelected
                          ? {
                              color: agent.accent,
                              backgroundColor: `${agent.accent}1a`,
                            }
                          : undefined
                      }
                    >
                      {agent.renderLogo("h-3.5 w-3.5")}
                    </span>
                    <span className="truncate">{agent.name}</span>
                  </button>
                );
              })}
            </div>

            <div className="space-y-2.5">
              <div className="bevel-well flex items-center justify-between gap-2 rounded-[10px] px-3 py-2">
                <div className="flex min-w-0 items-center gap-2 font-mono text-[11px]">
                  <span className="text-zinc-400 dark:text-[#52525b] select-none">$</span>
                  <span className="truncate text-zinc-800 dark:text-[#d4d4d8]">
                    {selectedAgent.command}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => void copyCommand("inline")}
                  aria-label="Copy install command"
                  className="shrink-0 rounded-[6px] p-1 text-zinc-500 transition-colors hover:bg-black/[0.06] hover:text-zinc-950 dark:text-[#71717a] dark:hover:bg-white/[0.06] dark:hover:text-[#fafafa] cursor-pointer"
                >
                  {copiedCommand ? (
                    <CheckIcon drawn className="h-3.5 w-3.5 text-emerald-600 dark:text-[#34d399]" />
                  ) : (
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 16 16"
                      className="h-3.5 w-3.5"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.4"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <rect x="5.5" y="5.5" width="8" height="8" rx="1.5" />
                      <path d="M10.5 3.5V3a1.5 1.5 0 0 0-1.5-1.5H3A1.5 1.5 0 0 0 1.5 3v6A1.5 1.5 0 0 0 3 10.5h.5" />
                    </svg>
                  )}
                </button>
              </div>

              <button
                type="button"
                onClick={() => void copyCommand("cta")}
                className="bevel-btn-primary inline-flex w-full items-center justify-center gap-2 rounded-[10px] px-4 py-2 text-[12.5px] font-medium cursor-pointer"
              >
                {copiedContinue ? (
                  <>
                    <CheckIcon drawn className="h-3.5 w-3.5 shrink-0" />
                    <span>Command copied for {selectedAgent.name}</span>
                  </>
                ) : (
                  <>
                    <span>Continue with {selectedAgent.name}</span>
                    <ArrowRightIcon className="h-3.5 w-3.5 shrink-0" />
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Card 2: Compose MCP with animated center-aligned circuit streams */}
          <div className="bevel-surface sm:col-span-6 rounded-[18px] p-5 flex flex-col justify-between gap-4">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <Link
                  href="/docs"
                  className="inline-flex items-center gap-1.5 text-[14px] font-medium tracking-[-0.015em] text-zinc-950 transition-colors hover:text-zinc-700 dark:text-[#fafafa] dark:hover:text-white"
                >
                  <span>Compose MCP</span>
                  <ArrowRightIcon className="h-3.5 w-3.5 text-zinc-500 dark:text-[#71717a]" />
                </Link>
                <span className="rounded-full border border-black/[0.08] bg-black/[0.03] px-2 py-0.5 font-mono text-[10px] text-zinc-600 dark:border-white/[0.08] dark:bg-white/[0.03] dark:text-[#888888]">
                  protocol
                </span>
              </div>
              <p className="text-[12.5px] leading-[1.45] text-zinc-600 dark:text-[#888888]">
                Claude, Grok Build, Codex, or Antigravity adds blocks for you.
              </p>
            </div>

            <div className="bevel-well relative flex flex-col items-center justify-center overflow-hidden rounded-[14px] px-4 py-5">
              <div
                className="pointer-events-none absolute inset-x-0 bottom-0 h-24 opacity-30 transition-all duration-500"
                style={{
                  background: `radial-gradient(60% 90% at 50% 100%, ${selectedAgent.accent}33 0%, transparent 100%)`,
                }}
              />

              {/* 4-column tile grid aligned 1:1 with SVG circuit coordinates 35, 105, 175, 245 */}
              <div className="relative z-10 grid w-full max-w-[280px] grid-cols-4 place-items-center">
                {AGENTS.map((agent) => {
                  const isActive = agent.id === selectedAgentId;
                  return (
                    <button
                      key={agent.id}
                      type="button"
                      onClick={() => setSelectedAgentId(agent.id)}
                      onMouseEnter={() => setSelectedAgentId(agent.id)}
                      aria-label={`Select ${agent.name} MCP stream`}
                      className={cn(
                        "relative flex h-11 w-11 items-center justify-center rounded-[12px] transition-all duration-200 cursor-pointer",
                        isActive
                          ? "bevel-tab-thumb -translate-y-0.5"
                          : "border border-black/[0.08] bg-white/90 text-zinc-500 hover:border-black/[0.16] hover:text-zinc-900 dark:border-white/[0.08] dark:bg-[#121215]/90 dark:text-[#71717a] dark:hover:border-white/[0.15] dark:hover:text-[#d4d4d8]",
                      )}
                      style={{
                        color: isActive ? agent.accent : undefined,
                        boxShadow: isActive
                          ? `0 0 22px -4px ${agent.accent}66, inset 0 1px 0 rgba(255,255,255,0.16)`
                          : undefined,
                      }}
                    >
                      {agent.renderLogo("h-[18px] w-[18px]")}
                    </button>
                  );
                })}
              </div>

              <svg
                aria-hidden="true"
                viewBox="0 0 280 68"
                className="relative z-0 -mt-px w-full max-w-[280px] overflow-visible"
              >
                <defs>
                  <filter id="mcp-glow" x="-25%" y="-25%" width="150%" height="150%">
                    <feGaussianBlur stdDeviation="2.2" result="blur" />
                    <feMerge>
                      <feMergeNode in="blur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                </defs>

                {AGENTS.map((agent) => {
                  const d = circuitPathFor(agent.x);
                  const isActive = agent.id === selectedAgentId;
                  return (
                    <g key={agent.id}>
                      {/* Static physical rail */}
                      <path
                        d={d}
                        fill="none"
                        stroke={isActive ? `${agent.accent}48` : undefined}
                        className={!isActive ? "stroke-zinc-900/15 dark:stroke-white/10" : undefined}
                        strokeWidth={isActive ? 1.5 : 1.1}
                      />
                      {/* Continuous data packet along every wire */}
                      <path
                        d={d}
                        fill="none"
                        pathLength={100}
                        stroke={isActive ? agent.accent : undefined}
                        strokeWidth={isActive ? 1.75 : 1.15}
                        strokeLinecap="round"
                        strokeDasharray={isActive ? "24 76" : "14 86"}
                        className={cn(
                          isActive
                            ? "mcp-beam-active"
                            : "mcp-beam-idle stroke-zinc-900/35 dark:stroke-white/30",
                        )}
                        style={{
                          animationDelay: isActive ? "0s" : agent.delay,
                        }}
                        filter={isActive ? "url(#mcp-glow)" : undefined}
                      />
                    </g>
                  );
                })}

                {/* Convergent junction node */}
                <circle
                  cx={140}
                  cy={60}
                  r={5.5}
                  fill={`${selectedAgent.accent}24`}
                />
                <circle
                  cx={140}
                  cy={60}
                  r={2.75}
                  fill={selectedAgent.accent}
                  filter="url(#mcp-glow)"
                />
              </svg>

              <div className="bevel-pill relative z-10 inline-flex items-center gap-2 rounded-full px-3.5 py-1 font-mono text-[11px] text-zinc-800 dark:text-[#e4e4e7]">
                <span
                  className="h-1.5 w-1.5 rounded-full transition-colors duration-300"
                  style={{
                    backgroundColor: selectedAgent.accent,
                    boxShadow: `0 0 8px ${selectedAgent.accent}`,
                  }}
                />
                <span>mcp://composeui</span>
              </div>
            </div>
          </div>

          {/* Card 3: Compose Skill — Interactive Two-pane SKILL.md Design-Taste Blueprint */}
          <div className="bevel-surface sm:col-span-7 rounded-[18px] p-5 flex flex-col justify-between gap-4">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <h2 className="text-[14px] font-medium tracking-[-0.015em] text-zinc-950 dark:text-[#fafafa]">
                    Compose Skill
                  </h2>
                  <span className="rounded-full border border-black/[0.08] bg-black/[0.04] px-2 py-0.5 text-[10px] font-medium text-zinc-600 dark:border-white/[0.08] dark:bg-white/[0.04] dark:text-[#9ca3af]">
                    Coming soon
                  </span>
                </div>
                <span className="font-mono text-[10px] text-zinc-500 dark:text-[#52525b]">SKILL.md</span>
              </div>
              <p className="text-[12.5px] leading-[1.45] text-zinc-600 dark:text-[#888888]">
                Give your AI agent good taste and concentric bevel defaults. Toggle rules to preview.
              </p>
            </div>

            <div className="bevel-well grid grid-cols-1 gap-3 rounded-[14px] p-3.5 sm:grid-cols-12">
              {/* Left pane: Toggleable design-taste rules */}
              <div className="sm:col-span-7 flex flex-col justify-between rounded-[10px] border border-black/[0.07] bg-white/80 p-3 dark:border-white/[0.06] dark:bg-[#0b0b0e]/85">
                <div className="flex items-center justify-between border-b border-black/[0.06] pb-2 dark:border-white/[0.06]">
                  <span className="font-mono text-[10px] text-zinc-600 dark:text-[#a1a1aa]">
                    compose-ui/SKILL.md
                  </span>
                  <span className="font-mono text-[9.5px] text-emerald-700 dark:text-[#34d399]">
                    {enabledRuleCount}/4 rules
                  </span>
                </div>
                <div className="mt-2 space-y-1 text-[11px]">
                  {SKILL_RULES.map((rule) => {
                    const active = enabledRules[rule.id];
                    return (
                      <button
                        key={rule.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => toggleSkillRule(rule.id)}
                        className={cn(
                          "flex w-full items-center justify-between gap-2 rounded-[6px] px-1.5 py-1 text-left transition-colors cursor-pointer",
                          active
                            ? "hover:bg-black/[0.04] dark:hover:bg-white/[0.04]"
                            : "opacity-50 hover:bg-black/[0.03] hover:opacity-80 dark:hover:bg-white/[0.03]",
                        )}
                      >
                        <span className="flex items-center gap-1.5 whitespace-nowrap text-zinc-800 dark:text-[#d4d4d8]">
                          <span
                            aria-hidden="true"
                            className={cn(
                              "h-1.5 w-1.5 rounded-full transition-colors",
                              active
                                ? "bg-emerald-500 dark:bg-[#34d399]"
                                : "bg-zinc-300 dark:bg-zinc-600",
                            )}
                          />
                          <span>{rule.label}</span>
                        </span>
                        <span
                          className={cn(
                            "shrink-0 whitespace-nowrap rounded bg-black/[0.05] px-1.5 py-0.5 font-mono text-[10px] dark:bg-white/[0.05]",
                            active ? rule.accentClass : "text-zinc-500 line-through dark:text-zinc-500",
                          )}
                        >
                          {rule.token}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Right pane: Live Raw -> Sculpted transformation */}
              <div className="sm:col-span-5 flex flex-col justify-between rounded-[10px] border border-black/[0.07] bg-white/90 p-3 dark:border-white/[0.06] dark:bg-[#0d0d11]/90">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] uppercase tracking-wider text-zinc-500 dark:text-[#71717a]">
                    Output
                  </span>
                  <span className="rounded border border-black/[0.1] bg-black/[0.04] px-1.5 py-0.5 font-mono text-[9.5px] text-zinc-800 dark:border-white/[0.1] dark:bg-white/[0.05] dark:text-[#e4e4e7]">
                    {enabledRules.radius ? "R 10" : "R 3"}
                  </span>
                </div>

                <div className="my-2 flex flex-col items-center justify-center gap-2.5">
                  {/* Raw wireframe */}
                  <div className="flex w-full items-center justify-between rounded border border-dashed border-black/[0.15] bg-black/[0.02] px-2.5 py-1.5 font-mono text-[10.5px] text-zinc-500 dark:border-white/[0.14] dark:bg-white/[0.015] dark:text-[#71717a]">
                    <span>&lt;Button /&gt;</span>
                    <span className="text-[9.5px]">flat</span>
                  </div>

                  <div className="flex items-center gap-1.5 text-zinc-400 dark:text-[#52525b]">
                    <span className="h-px w-4 bg-black/[0.1] dark:bg-white/[0.1]" />
                    <ArrowRightIcon className="h-3 w-3 rotate-90 text-zinc-500 dark:text-[#888888]" />
                    <span className="h-px w-4 bg-black/[0.1] dark:bg-white/[0.1]" />
                  </div>

                  {/* Interactive Sculpted Compose button reacting to SKILL.md toggles */}
                  <div className="relative w-full">
                    <button
                      type="button"
                      onClick={triggerDeployPreview}
                      className={cn(
                        "flex w-full items-center justify-between px-3 py-1.5 text-[11.5px] font-medium cursor-pointer",
                        enabledRules.radius ? "rounded-[10px]" : "rounded-[3px]",
                        enabledRules.bevel
                          ? "bevel-btn-primary"
                          : "bg-zinc-800 text-white hover:bg-zinc-700 dark:bg-zinc-200 dark:text-zinc-950 dark:hover:bg-white",
                        enabledRules.spring
                          ? "transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 active:translate-y-0"
                          : "transition-none",
                        enabledRules.a11y &&
                          "ring-2 ring-zinc-950/20 ring-offset-2 ring-offset-white dark:ring-white/30 dark:ring-offset-[#0d0d11]",
                      )}
                    >
                      <span>{deployedPreview ? "Deployed" : "Deploy"}</span>
                      {deployedPreview ? (
                        <CheckIcon drawn className="h-3 w-3 shrink-0" />
                      ) : (
                        <ArrowRightIcon className="h-3 w-3 shrink-0" />
                      )}
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between font-mono text-[9.5px] text-zinc-500 dark:text-[#71717a]">
                  <span>{enabledRuleCount} tokens active</span>
                  <span
                    className={
                      enabledRuleCount === 4
                        ? "text-emerald-700 dark:text-[#34d399]"
                        : "text-amber-600 dark:text-amber-400"
                    }
                  >
                    {enabledRuleCount === 4 ? "pass" : "custom"}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Card 4: Compose Sounds — Tactile Hardware Acoustic Pad Deck */}
          <div className="bevel-surface sm:col-span-5 rounded-[18px] p-5 flex flex-col justify-between gap-4">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2">
                <h2 className="text-[14px] font-medium tracking-[-0.015em] text-zinc-950 dark:text-[#fafafa]">
                  Compose Sounds
                </h2>
                <span className="rounded-full border border-black/[0.08] bg-black/[0.04] px-2 py-0.5 text-[10px] font-medium text-zinc-600 dark:border-white/[0.08] dark:bg-white/[0.04] dark:text-[#9ca3af]">
                  Coming soon
                </span>
              </div>
              <p className="text-[12.5px] leading-[1.45] text-zinc-600 dark:text-[#888888]">
                120+ UI sounds. Press a keycap to preview.
              </p>
            </div>

            <div className="bevel-well flex flex-col justify-between gap-3 rounded-[14px] p-3.5">
              {/* Upper acoustic equalizer meter bay */}
              <div className="rounded-[10px] border border-black/[0.08] bg-zinc-100/80 px-3 py-2.5 dark:border-white/[0.07] dark:bg-[#0a0a0d]">
                <div className="mb-2 flex items-center justify-between gap-2 font-mono text-[9.5px]">
                  <span className="whitespace-nowrap text-zinc-500 dark:text-[#71717a]">48KHZ · AUDIO</span>
                  <div className="flex items-center gap-1.5 whitespace-nowrap">
                    <span
                      className="transition-colors duration-200"
                      style={{ color: activeAccent }}
                    >
                      {activePad ? `${activePad.file} · ${activePad.duration}` : "ready"}
                    </span>
                    <button
                      type="button"
                      onClick={playAllPads}
                      className="rounded border border-black/[0.08] bg-white/80 px-1.5 py-0.5 text-[9px] text-zinc-700 transition-colors hover:bg-white hover:text-zinc-950 dark:border-white/[0.1] dark:bg-white/[0.05] dark:text-zinc-300 dark:hover:bg-white/[0.1] dark:hover:text-white cursor-pointer"
                    >
                      {isPlayingAll ? "Playing" : "Play all"}
                    </button>
                  </div>
                </div>

                <div className="flex h-11 items-end justify-between gap-1">
                  {currentBars.map((height, idx) => (
                    <span
                      key={idx}
                      className={cn(
                        "w-full rounded-[2px] transition-all duration-300",
                        idx % 2 !== 0 && "bg-zinc-900/20 dark:bg-white/20",
                      )}
                      style={{
                        height: `${Math.round(height * 100)}%`,
                        backgroundColor: idx % 2 === 0 ? activeAccent : undefined,
                        opacity: activePad ? 0.95 : 0.45,
                        boxShadow:
                          activePad && idx % 3 === 1
                            ? `0 0 8px ${activeAccent}66`
                            : undefined,
                      }}
                    />
                  ))}
                </div>
              </div>

              {/* Lower mechanical tactile keycap pad grid */}
              <div className="grid grid-cols-4 gap-2">
                {SOUND_PADS.map((pad) => {
                  const isPressed = activePadId === pad.id;
                  return (
                    <button
                      key={pad.id}
                      type="button"
                      onClick={() => playSoundPad(pad)}
                      className={cn(
                        "motion-keycap group flex flex-col items-start justify-between rounded-[10px] px-2.5 py-2 text-left transition-all duration-150 cursor-pointer",
                        isPressed
                          ? "bevel-tab-thumb translate-y-px"
                          : "bevel-btn hover:border-black/[0.16] dark:hover:border-white/[0.16]",
                      )}
                      style={{
                        boxShadow: isPressed
                          ? `0 0 16px -4px ${pad.accent}66, inset 0 1px 0 rgba(255,255,255,0.18)`
                          : undefined,
                      }}
                    >
                      <div className="flex w-full items-center justify-between">
                        <span className="font-mono text-[9px] text-zinc-500 dark:text-[#71717a]">
                          {pad.index}
                        </span>
                        <span
                          className="h-1.5 w-1.5 rounded-full transition-transform duration-150 group-hover:scale-125"
                          style={{ backgroundColor: pad.accent }}
                        />
                      </div>
                      <span className="mt-2.5 text-[11px] font-medium text-zinc-900 dark:text-[#e4e4e7]">
                        {pad.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default EcosystemBento;
