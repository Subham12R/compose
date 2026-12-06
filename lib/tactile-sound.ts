"use client";

/**
 * Lightweight Web Audio synthesizer for tactile UI cues, following the
 * compose-tactile-ui sound design rules: low fundamentals, filtered rounded
 * waves, quiet physical gains, pitch-mapped continuous ticks, and throttling.
 */

let ctx: AudioContext | null = null;
const lastPlayed: Record<string, number> = {};

function getCtx(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    ctx = new AudioCtx();
  }
  if (ctx.state === "suspended") {
    ctx.resume().catch(() => {});
  }
  return ctx.state === "running" ? ctx : null;
}

function throttle(key: string, gapMs: number): boolean {
  const now = performance.now();
  if (now - (lastPlayed[key] ?? 0) < gapMs) return false;
  lastPlayed[key] = now;
  return true;
}

function tone(opts: {
  hz: number;
  to?: number;
  ms: number;
  gain: number;
  wave?: OscillatorType;
  cut?: number;
  atk?: number;
  delayMs?: number;
}) {
  const audio = getCtx();
  if (!audio) return;
  try {
    const t0 = audio.currentTime + (opts.delayMs ?? 0) / 1000;
    const dur = opts.ms / 1000;
    const atk = Math.min((opts.atk ?? 4) / 1000, dur * 0.6);

    const osc = audio.createOscillator();
    osc.type = opts.wave ?? "sine";
    osc.frequency.setValueAtTime(opts.hz, t0);
    if (opts.to) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, opts.to), t0 + dur);
    }

    const env = audio.createGain();
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.exponentialRampToValueAtTime(opts.gain, t0 + atk);
    env.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);

    if (opts.cut) {
      const filter = audio.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(opts.cut, t0);
      osc.connect(filter);
      filter.connect(env);
    } else {
      osc.connect(env);
    }

    env.connect(audio.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.01);
  } catch {
    // Ignore audio errors when autoplay is blocked.
  }
}

export const tactile = {
  /** Soft pitched detent tick for chart scrubbers, bars, wedges, and meters. */
  tick(fraction = 0.5, gapMs = 28) {
    if (!throttle("tick", gapMs)) return;
    const f = Math.max(0, Math.min(1, fraction));
    const rate = 0.75 + f * 0.75;
    tone({ hz: 260 * rate, ms: 26, gain: 0.055, wave: "triangle", cut: 1400, atk: 3 });
  },

  /** Crisp upward pop for toggles, likes, and expanding accordions. */
  pop() {
    if (!throttle("pop", 40)) return;
    tone({ hz: 660, to: 960, ms: 36, gain: 0.05, wave: "sine", cut: 1800, atk: 3 });
  },

  /** Soft downward release for collapsing panels or toggling off. */
  off() {
    if (!throttle("off", 40)) return;
    tone({ hz: 320, to: 240, ms: 90, gain: 0.045, wave: "sine", cut: 900, atk: 5 });
  },

  /** Rising 2-note chime for verified OTP, sign-in, or copy success. */
  chime() {
    if (!throttle("chime", 120)) return;
    tone({ hz: 520, to: 660, ms: 160, gain: 0.05, wave: "sine", cut: 1600, atk: 8 });
    tone({ hz: 780, to: 880, ms: 220, gain: 0.045, wave: "sine", cut: 1800, atk: 10, delayMs: 85 });
  },

  /** Low muted deny thump for invalid/incomplete input (pair with shake). */
  deny() {
    if (!throttle("deny", 100)) return;
    tone({ hz: 210, to: 160, ms: 120, gain: 0.06, wave: "sine", cut: 520, atk: 4 });
  },
};
