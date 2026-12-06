"use client";

/**
 * Lightweight Web Audio synthesizer for tactile UI cues, following the
 * compose-tactile-ui sound design rules: low fundamentals, filtered rounded
 * waves, quiet physical gains, pitch-mapped continuous ticks, and throttling.
 */

let ctx: AudioContext | null = null;
const lastPlayed: Record<string, number> = {};

/** Returns the shared context (created lazily), whatever its state. */
function ensureCtx(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    ctx = new AudioCtx();
  }
  return ctx;
}

function getCtx(): AudioContext | null {
  const audio = ensureCtx();
  if (!audio) return null;
  if (audio.state === "suspended") {
    audio.resume().catch(() => {});
  }
  return audio.state === "running" ? audio : null;
}

/* ------------------------------ samples ------------------------------ */

const rawSamples: Record<string, Promise<ArrayBuffer | null>> = {};
const decodedSamples: Record<string, Promise<AudioBuffer | null>> = {};

/** Starts fetching a sample's bytes (no AudioContext needed yet). */
function preloadSample(url: string) {
  if (typeof window === "undefined") return;
  rawSamples[url] ??= fetch(url)
    .then((res) => (res.ok ? res.arrayBuffer() : null))
    .catch(() => null);
}

function decodeSample(audio: AudioContext, url: string): Promise<AudioBuffer | null> {
  preloadSample(url);
  decodedSamples[url] ??= (rawSamples[url] ?? Promise.resolve(null))
    .then((raw) => (raw ? audio.decodeAudioData(raw.slice(0)) : null))
    .catch(() => {
      delete decodedSamples[url];
      return null;
    });
  return decodedSamples[url];
}

/**
 * Plays a recorded sample through the shared context. Unlike synthesized
 * tones it waits for a suspended context to resume, so the very first
 * user gesture on the page still sounds.
 */
function sample(url: string, opts: { gain: number; rateJitter?: number }) {
  const audio = ensureCtx();
  if (!audio) return;
  const ready = audio.state === "running" ? Promise.resolve() : audio.resume();
  Promise.all([ready, decodeSample(audio, url)])
    .then(([, buffer]) => {
      if (!buffer || audio.state !== "running") return;
      const src = audio.createBufferSource();
      src.buffer = buffer;
      const jitter = opts.rateJitter ?? 0;
      src.playbackRate.value = 1 - jitter + Math.random() * jitter * 2;
      const env = audio.createGain();
      env.gain.value = opts.gain;
      src.connect(env);
      env.connect(audio.destination);
      src.start();
    })
    .catch(() => {
      // Ignore audio errors when autoplay is blocked.
    });
}

const CLICK_URL = "/sounds/click.wav";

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
  /** Fetch sample bytes ahead of the first gesture so clicks feel instant. */
  preload() {
    preloadSample(CLICK_URL);
  },

  /** Global UI click (buttons, links, tabs). Kept quiet so it sits under the UI. */
  click() {
    if (!throttle("click", 30)) return;
    sample(CLICK_URL, { gain: 0.22, rateJitter: 0.02 });
  },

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
