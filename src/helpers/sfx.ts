export interface SoundEffectRecipe {
  startFreq: number;
  endFreq: number;
  duration: number;
  peakGain: number;
  type?: OscillatorType;
  attack?: number;
  overtoneRatio?: number;
  overtoneType?: OscillatorType;
  overtoneGain?: number;
  delay?: number;
}

export interface PlaySfxOptions {
  pitchMultiplier?: number;
  volume?: number;
  dedupeKey?: string;
  dedupeWindowMs?: number;
  cooldownMs?: number;
  waitForUnlock?: boolean;
}

export type SfxInput = SoundEffectRecipe | readonly SoundEffectRecipe[];

export const SFX_PRESETS = {
  click: {
    startFreq: 520,
    endFreq: 380,
    duration: 0.045,
    peakGain: 0.07,
    type: 'sine',
    attack: 0.003,
  },
  toggle: {
    startFreq: 360,
    endFreq: 540,
    duration: 0.06,
    peakGain: 0.09,
    type: 'triangle',
    attack: 0.004,
  },
  success: [
    {
      startFreq: 440,
      endFreq: 440,
      duration: 0.09,
      peakGain: 0.09,
      type: 'sine',
      delay: 0,
    },
    {
      startFreq: 660,
      endFreq: 660,
      duration: 0.14,
      peakGain: 0.1,
      type: 'sine',
      delay: 0.06,
    },
  ],
  whoosh: {
    startFreq: 160,
    endFreq: 320,
    duration: 0.16,
    peakGain: 0.06,
    type: 'triangle',
    attack: 0.025,
  },
  delete: [
    {
      startFreq: 320,
      endFreq: 190,
      duration: 0.085,
      peakGain: 0.13,
      type: 'triangle',
      attack: 0.004,
      overtoneRatio: 1.5,
      overtoneGain: 0.12,
      delay: 0,
    },
    {
      startFreq: 210,
      endFreq: 105,
      duration: 0.12,
      peakGain: 0.12,
      type: 'sine',
      attack: 0.004,
      delay: 0.055,
    },
  ],
} as const satisfies Record<string, SfxInput>;

export type SfxPresetName = keyof typeof SFX_PRESETS;

const DEFAULT_DEDUPE_WINDOW_MS = 150;
const DEFAULT_COOLDOWN_MS = 35;
const MAX_UNLOCK_WAIT_MS = 1500;

let audioCtx: AudioContext | null = null;
let lastGlobalPlayAt = 0;
let unlockBound = false;
const lastPlayedByKey = new Map<string, number>();
let pendingTriggers: Array<{ requestedAt: number; run: () => void }> = [];

function flushPendingTriggers() {
  if (!audioCtx || audioCtx.state !== 'running') return;
  const nowMs = Date.now();
  const queue = pendingTriggers;
  pendingTriggers = [];
  for (const item of queue) {
    if (nowMs - item.requestedAt <= MAX_UNLOCK_WAIT_MS) {
      item.run();
    }
  }
}

function warmUpAudioContext(ctx: AudioContext) {
  try {
    const buffer = ctx.createBuffer(1, 1, 22050);
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.connect(ctx.destination);
    source.start(0);
    source.onended = () => source.disconnect();
  } catch {
    // Ignore warm-up errors
  }
}

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;

  if (!audioCtx || audioCtx.state === 'closed') {
    const AudioContextCtor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioContextCtor) return null;
    audioCtx = new AudioContextCtor();
    audioCtx.onstatechange = () => {
      if (!audioCtx) return;
      if (audioCtx.state === 'running') {
        flushPendingTriggers();
      } else if (audioCtx.state !== 'closed') {
        bindUnlockListeners();
      }
    };
  }

  return audioCtx;
}

function bindUnlockListeners() {
  if (unlockBound || typeof window === 'undefined') return;
  unlockBound = true;

  const cleanup = () => {
    unlockBound = false;
    window.removeEventListener('pointerdown', unlock, true);
    window.removeEventListener('keydown', unlock, true);
    window.removeEventListener('click', unlock, true);
  };

  const unlock = () => {
    const ctx = getAudioContext();
    if (!ctx) return;
    if (ctx.state === 'running') {
      flushPendingTriggers();
      cleanup();
      return;
    }
    warmUpAudioContext(ctx);
    ctx
      .resume()
      .then(() => {
        if (ctx.state === 'running') {
          flushPendingTriggers();
          cleanup();
        }
      })
      .catch(() => {});
  };

  // Use capture phase so stopPropagation() in React Flow / modals can't block unlocking
  window.addEventListener('pointerdown', unlock, { passive: true, capture: true });
  window.addEventListener('keydown', unlock, { passive: true, capture: true });
  window.addEventListener('click', unlock, { passive: true, capture: true });
}

if (typeof window !== 'undefined') {
  bindUnlockListeners();
}

function scheduleTone(
  ctx: AudioContext,
  recipe: SoundEffectRecipe,
  pitchMultiplier: number,
  volume: number
) {
  const coldStartLead = ctx.currentTime < 0.05 ? 0.015 : 0;
  const startTime = ctx.currentTime + coldStartLead + (recipe.delay ?? 0);
  const endTime = startTime + recipe.duration;
  const startFreq = Math.max(20, recipe.startFreq * pitchMultiplier);
  const endFreq = Math.max(20, recipe.endFreq * pitchMultiplier);
  const peakGain = Math.max(0.0002, recipe.peakGain * volume);
  const attack = Math.min(recipe.attack ?? 0.005, recipe.duration * 0.5);

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = recipe.type ?? 'sine';
  osc.frequency.setValueAtTime(startFreq, startTime);
  if (endFreq !== startFreq) {
    osc.frequency.exponentialRampToValueAtTime(endFreq, endTime);
  }

  gain.gain.setValueAtTime(0.0001, startTime);
  gain.gain.linearRampToValueAtTime(peakGain, startTime + attack);
  gain.gain.exponentialRampToValueAtTime(0.0001, endTime);

  osc.connect(gain);
  gain.connect(ctx.destination);

  let overtone: OscillatorNode | null = null;
  let overtoneGain: GainNode | null = null;

  if (recipe.overtoneRatio) {
    overtone = ctx.createOscillator();
    overtoneGain = ctx.createGain();
    overtone.type = recipe.overtoneType ?? 'triangle';
    overtone.frequency.setValueAtTime(startFreq * recipe.overtoneRatio, startTime);
    if (endFreq !== startFreq) {
      overtone.frequency.exponentialRampToValueAtTime(
        endFreq * recipe.overtoneRatio,
        endTime * 0.99
      );
    }

    overtoneGain.gain.setValueAtTime(0.0001, startTime);
    overtoneGain.gain.linearRampToValueAtTime(
      Math.max(0.0002, peakGain * (recipe.overtoneGain ?? 0.16)),
      startTime + Math.min(attack, 0.004)
    );
    overtoneGain.gain.exponentialRampToValueAtTime(
      0.0001,
      startTime + recipe.duration * 0.6
    );

    overtone.connect(overtoneGain);
    overtoneGain.connect(ctx.destination);
    overtone.start(startTime);
    overtone.stop(endTime + 0.01);
  }

  osc.start(startTime);
  osc.stop(endTime + 0.01);

  osc.onended = () => {
    osc.disconnect();
    gain.disconnect();
    overtone?.disconnect();
    overtoneGain?.disconnect();
  };
}

/**
 * Reusable Web Audio API sound-effect generator.
 * Accepts a preset name, a single recipe, or an array of layered/sequenced recipes.
 */
export function playSfx(
  input: SfxPresetName | SfxInput,
  options: PlaySfxOptions = {}
) {
  bindUnlockListeners();

  const {
    pitchMultiplier = 1,
    volume = 1,
    dedupeKey,
    dedupeWindowMs = DEFAULT_DEDUPE_WINDOW_MS,
    cooldownMs = DEFAULT_COOLDOWN_MS,
    waitForUnlock = true,
  } = options;

  const requestedAt = Date.now();
  const canPlayNow = (nowMs: number) => {
    if (dedupeKey) {
      const prev = lastPlayedByKey.get(dedupeKey);
      if (prev !== undefined && nowMs - prev < dedupeWindowMs) {
        return false;
      }
    }
    if (nowMs - lastGlobalPlayAt < cooldownMs) {
      return false;
    }
    return true;
  };

  if (!canPlayNow(requestedAt)) {
    return;
  }

  // Don't create or resume AudioContext outside a user gesture for non-waiting calls
  if (!waitForUnlock && (!audioCtx || audioCtx.state !== 'running')) {
    return;
  }

  const ctx = getAudioContext();
  if (!ctx) return;

  const resolved = typeof input === 'string' ? SFX_PRESETS[input] : input;
  const recipes = Array.isArray(resolved)
    ? resolved
    : [resolved as SoundEffectRecipe];

  const trigger = () => {
    if (ctx.state !== 'running') return;
    const nowMs = Date.now();
    if (!canPlayNow(nowMs)) return;

    // Record dedupe & cooldown timestamps only when sound is actually scheduled
    if (dedupeKey) {
      lastPlayedByKey.set(dedupeKey, nowMs);
    }
    lastGlobalPlayAt = nowMs;

    for (const recipe of recipes) {
      scheduleTone(ctx, recipe, pitchMultiplier, volume);
    }
  };

  if (ctx.state !== 'running') {
    bindUnlockListeners();
    pendingTriggers.push({ requestedAt, run: trigger });
    warmUpAudioContext(ctx);
    ctx
      .resume()
      .then(() => {
        if (ctx.state === 'running') {
          flushPendingTriggers();
        }
      })
      .catch(() => {});
    return;
  }

  trigger();
}

/**
 * Creates a reusable randomized sound player from a list of variations,
 * avoiding playing the same variation twice in a row.
 */
export function createSfxPlayer(
  variants: readonly SfxInput[],
  defaultOptions: PlaySfxOptions = {}
) {
  let lastIndex = -1;

  return (overrideOptions: PlaySfxOptions = {}) => {
    if (variants.length === 0) return;

    let nextIndex = Math.floor(Math.random() * variants.length);
    if (variants.length > 1 && nextIndex === lastIndex) {
      nextIndex =
        (nextIndex + 1 + Math.floor(Math.random() * (variants.length - 1))) %
        variants.length;
    }
    lastIndex = nextIndex;

    playSfx(variants[nextIndex], { ...defaultOptions, ...overrideOptions });
  };
}
