/**
 * Ghost sound engine: Web Audio only, every voice is synthesized (no files).
 * One shared AudioContext is created on the first user gesture (unlock) and
 * never before. If audio is missing or blocked the engine disables itself
 * silently and never throws.
 *
 * Rules (documented choices):
 * - Calm haunt lowers the master level. Haunt Off stops the drone and skips
 *   the ambient whisper/moan; explicit sounds (preview, exorcism) still play.
 * - Reduce Motion skips all ambient sound (drone, whisper, moan, clicks) and
 *   keeps only explicit sounds (preview, exorcism) at a lower level.
 * - The drone also stops while the tab is hidden.
 */

export type SfxKind = "whisper" | "moan" | "exorcism" | "click" | "preview";

export interface AudioConfig {
  enabled: boolean;
  calm: boolean;
  hauntOff: boolean;
  reduced: boolean;
  overdue: boolean;
}

const MASTER_GAIN = 0.2;
const FLOOR = 0.0001;

const config: AudioConfig = {
  enabled: false,
  calm: false,
  hauntOff: false,
  reduced: false,
  overdue: false,
};

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let noise: AudioBuffer | null = null;
let dead = false;
let lastClick = 0;
let drone: { stop: () => void } | null = null;

function level(): number {
  return config.reduced ? 0.5 : config.calm ? 0.6 : 1;
}

function applyLevel() {
  if (ctx && master) {
    master.gain.setTargetAtTime(MASTER_GAIN * level(), ctx.currentTime, 0.05);
  }
}

function create(): AudioContext | null {
  if (dead) {
    return null;
  }
  if (ctx) {
    return ctx;
  }
  try {
    const Ctor =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!Ctor) {
      dead = true;
      return null;
    }
    const context = new Ctor();
    const limiter = context.createDynamicsCompressor();
    limiter.threshold.value = -20;
    limiter.knee.value = 20;
    limiter.ratio.value = 10;
    const gain = context.createGain();
    gain.gain.value = MASTER_GAIN * level();
    gain.connect(limiter);
    limiter.connect(context.destination);
    ctx = context;
    master = gain;
    return context;
  } catch {
    dead = true;
    return null;
  }
}

function running(): boolean {
  return !!ctx && ctx.state === "running";
}

/** Call from a user gesture. Resolves true when audio can play. */
export async function unlock(): Promise<boolean> {
  const context = create();
  if (!context) {
    return false;
  }
  if (context.state !== "running") {
    try {
      await context.resume();
    } catch {
      // Autoplay policy rejected resume(): sound is optional, switch it off.
      dead = true;
      ctx = null;
      master = null;
      void context.close().catch(() => undefined);
      return false;
    }
  }
  if (!running()) {
    return false;
  }
  syncDrone();
  return true;
}

export function isRunning(): boolean {
  return running();
}

export function configure(next: AudioConfig) {
  Object.assign(config, next);
  applyLevel();
  syncDrone();
}

function noiseBuffer(context: AudioContext): AudioBuffer {
  if (!noise) {
    const length = context.sampleRate * 2;
    noise = context.createBuffer(1, length, context.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < length; i += 1) {
      data[i] = Math.random() * 2 - 1;
    }
  }
  return noise;
}

/** Soft envelope: starts near silence, short attack, exponential release. */
function envelope(
  gain: GainNode,
  at: number,
  peak: number,
  attack: number,
  release: number,
) {
  gain.gain.setValueAtTime(FLOOR, at);
  gain.gain.exponentialRampToValueAtTime(peak, at + attack);
  gain.gain.exponentialRampToValueAtTime(FLOOR, at + attack + release);
}

function whoosh(
  context: AudioContext,
  at: number,
  peak: number,
  from: number,
  to: number,
  duration: number,
  q = 2,
) {
  const source = context.createBufferSource();
  source.buffer = noiseBuffer(context);
  const filter = context.createBiquadFilter();
  filter.type = "bandpass";
  filter.Q.value = q;
  filter.frequency.setValueAtTime(from, at);
  filter.frequency.exponentialRampToValueAtTime(to, at + duration);
  const gain = context.createGain();
  envelope(gain, at, peak, duration * 0.4, duration * 0.6);
  source.connect(filter);
  filter.connect(gain);
  gain.connect(master!);
  source.start(at);
  source.stop(at + duration + 0.05);
}

function whisper(context: AudioContext, at: number) {
  whoosh(context, at, 0.45, 700, 2400, 1.4, 3);
}

function moan(context: AudioContext, at: number) {
  const duration = 2.2;
  const gain = context.createGain();
  envelope(gain, at, 0.5, 0.5, duration - 0.5);
  const filter = context.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 420;
  const vibrato = context.createOscillator();
  vibrato.frequency.value = 4.5;
  const vibratoDepth = context.createGain();
  vibratoDepth.gain.value = 4;
  vibrato.connect(vibratoDepth);
  [0, 6].forEach((detune) => {
    const osc = context.createOscillator();
    osc.type = "sawtooth";
    osc.detune.value = detune;
    osc.frequency.setValueAtTime(130, at);
    osc.frequency.exponentialRampToValueAtTime(82, at + duration);
    vibratoDepth.connect(osc.frequency);
    osc.connect(filter);
    osc.start(at);
    osc.stop(at + duration + 0.05);
  });
  filter.connect(gain);
  gain.connect(master!);
  vibrato.start(at);
  vibrato.stop(at + duration + 0.05);
}

function chime(context: AudioContext, at: number) {
  [784, 1046.5, 1568, 2093].forEach((frequency, index) => {
    const osc = context.createOscillator();
    const gain = context.createGain();
    const start = at + index * 0.07;
    osc.type = "sine";
    osc.frequency.value = frequency;
    envelope(gain, start, 0.28 / (1 + index * 0.4), 0.02, 1.1);
    osc.connect(gain);
    gain.connect(master!);
    osc.start(start);
    osc.stop(start + 1.2);
  });
  whoosh(context, at, 0.3, 500, 4000, 0.9, 1.2);
}

function click(context: AudioContext, at: number) {
  const osc = context.createOscillator();
  const gain = context.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(720, at);
  osc.frequency.exponentialRampToValueAtTime(420, at + 0.04);
  envelope(gain, at, 0.12, 0.005, 0.045);
  osc.connect(gain);
  gain.connect(master!);
  osc.start(at);
  osc.stop(at + 0.07);
}

function droneWanted(): boolean {
  return (
    config.enabled &&
    config.overdue &&
    !config.hauntOff &&
    !config.reduced &&
    typeof document !== "undefined" &&
    document.visibilityState === "visible"
  );
}

/** One shared looping drone for every overdue task. */
function syncDrone() {
  const want = droneWanted() && running();
  if (want && !drone && ctx && master) {
    drone = startDrone(ctx, master);
  } else if (!want && drone) {
    drone.stop();
    drone = null;
  }
}

function startDrone(context: AudioContext, out: GainNode) {
  const at = context.currentTime;
  const gain = context.createGain();
  gain.gain.setValueAtTime(FLOOR, at);
  gain.gain.exponentialRampToValueAtTime(0.32, at + 2);
  const filter = context.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 240;
  const tremolo = context.createGain();
  tremolo.gain.value = 0.75;
  const lfo = context.createOscillator();
  lfo.frequency.value = 0.18;
  const lfoDepth = context.createGain();
  lfoDepth.gain.value = 0.25;
  lfo.connect(lfoDepth);
  lfoDepth.connect(tremolo.gain);
  const oscillators = [lfo];
  ([
    ["sine", 55, 0],
    ["triangle", 110, 7],
    ["sine", 82.4, -5],
  ] as const).forEach(([type, frequency, detune]) => {
    const osc = context.createOscillator();
    osc.type = type;
    osc.frequency.value = frequency;
    osc.detune.value = detune;
    osc.connect(filter);
    oscillators.push(osc);
  });
  filter.connect(tremolo);
  tremolo.connect(gain);
  gain.connect(out);
  oscillators.forEach((osc) => osc.start(at));

  return {
    stop: () => {
      try {
        const now = context.currentTime;
        gain.gain.cancelScheduledValues(now);
        gain.gain.setValueAtTime(Math.max(gain.gain.value, FLOOR), now);
        gain.gain.exponentialRampToValueAtTime(FLOOR, now + 0.5);
        oscillators.forEach((osc) => osc.stop(now + 0.6));
      } catch {
        // Context already closed.
      }
    },
  };
}

/**
 * Plays one sound. `explicit` marks a user-requested sound (preview button,
 * exorcise, turning Sound on): it ignores the enabled flag, haunt Off and
 * Reduce Motion, and may unlock the context because it runs inside a gesture.
 * Ambient sounds never create the context themselves.
 */
export async function play(kind: SfxKind, explicit = false): Promise<void> {
  try {
    const isExplicit = explicit || kind === "exorcism" || kind === "preview";
    if (!isExplicit) {
      if (!config.enabled || config.reduced) {
        return;
      }
      if (config.hauntOff && kind !== "click") {
        return;
      }
    }
    if (kind === "click") {
      const stamp = performance.now();
      if (stamp - lastClick < 70) {
        return;
      }
      lastClick = stamp;
    }
    if (!running() && !(isExplicit && (await unlock()))) {
      return;
    }
    const context = ctx;
    if (!context || !master) {
      return;
    }
    const at = context.currentTime + 0.02;
    if (kind === "whisper") {
      whisper(context, at);
    } else if (kind === "moan") {
      moan(context, at);
    } else if (kind === "exorcism") {
      chime(context, at);
    } else if (kind === "click") {
      click(context, at);
    } else {
      whisper(context, at);
      moan(context, at + 0.6);
    }
  } catch {
    // Audio is optional; never surface an error.
  }
}

if (typeof document !== "undefined") {
  document.addEventListener("visibilitychange", syncDrone);
}
