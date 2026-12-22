export type PopKind = 'enter' | 'exit';

interface PopVariant {
  name: string;
  startFreq: number;
  endFreq: number;
  duration: number;
  peakGain: number;
  overtoneRatio: number;
}

const POP_VARIANTS: readonly PopVariant[] = [
  {
    name: 'crisp',
    startFreq: 260,
    endFreq: 690,
    duration: 0.095,
    peakGain: 0.16,
    overtoneRatio: 2.02,
  },
  {
    name: 'bloop',
    startFreq: 185,
    endFreq: 510,
    duration: 0.115,
    peakGain: 0.18,
    overtoneRatio: 1.98,
  },
  {
    name: 'airy',
    startFreq: 340,
    endFreq: 880,
    duration: 0.085,
    peakGain: 0.13,
    overtoneRatio: 2.05,
  },
];

const EXIT_PITCH_MULTIPLIER = 0.84;
const DEDUPE_WINDOW_MS = 150;
const GLOBAL_COOLDOWN_MS = 35;

let audioCtx: AudioContext | null = null;
let lastVariantIndex = -1;
let lastGlobalPlayAt = 0;
let unlockBound = false;
const lastPlayedByKey = new Map<string, number>();

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;

  if (!audioCtx) {
    const AudioContextCtor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioContextCtor) return null;
    audioCtx = new AudioContextCtor();
  }

  return audioCtx;
}

function bindUnlockListeners() {
  if (unlockBound || typeof window === 'undefined') return;
  unlockBound = true;

  const unlock = () => {
    const ctx = getAudioContext();
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    window.removeEventListener('pointerdown', unlock);
    window.removeEventListener('keydown', unlock);
  };

  window.addEventListener('pointerdown', unlock, { passive: true });
  window.addEventListener('keydown', unlock, { passive: true });
}

function pickNextVariantIndex(): number {
  if (POP_VARIANTS.length <= 1) return 0;

  let next = Math.floor(Math.random() * POP_VARIANTS.length);
  if (next === lastVariantIndex) {
    next = (next + 1 + Math.floor(Math.random() * (POP_VARIANTS.length - 1))) %
      POP_VARIANTS.length;
  }
  lastVariantIndex = next;
  return next;
}

function playBubblePop(ctx: AudioContext, variant: PopVariant, kind: PopKind) {
  const now = ctx.currentTime;
  const pitch = kind === 'exit' ? EXIT_PITCH_MULTIPLIER : 1;
  const startFreq = variant.startFreq * pitch;
  const endFreq = variant.endFreq * pitch;
  const endTime = now + variant.duration;

  // Fundamental bubble pitch sweep
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(startFreq, now);
  osc.frequency.exponentialRampToValueAtTime(endFreq, endTime);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(variant.peakGain, now + 0.005);
  gain.gain.exponentialRampToValueAtTime(0.0001, endTime);

  // Subtle upper harmonic for a resonant bubble timbre
  const overtone = ctx.createOscillator();
  const overtoneGain = ctx.createGain();
  overtone.type = 'triangle';
  overtone.frequency.setValueAtTime(startFreq * variant.overtoneRatio, now);
  overtone.frequency.exponentialRampToValueAtTime(
    endFreq * variant.overtoneRatio,
    endTime * 0.99
  );

  overtoneGain.gain.setValueAtTime(0.0001, now);
  overtoneGain.gain.linearRampToValueAtTime(variant.peakGain * 0.16, now + 0.004);
  overtoneGain.gain.exponentialRampToValueAtTime(0.0001, now + variant.duration * 0.6);

  osc.connect(gain);
  gain.connect(ctx.destination);
  overtone.connect(overtoneGain);
  overtoneGain.connect(ctx.destination);

  osc.start(now);
  overtone.start(now);
  osc.stop(endTime + 0.01);
  overtone.stop(endTime + 0.01);

  osc.onended = () => {
    osc.disconnect();
    gain.disconnect();
    overtone.disconnect();
    overtoneGain.disconnect();
  };
}

export function playPopSfx(kind: PopKind, dedupeKey?: string) {
  bindUnlockListeners();

  const nowMs = Date.now();
  if (dedupeKey) {
    const key = `${kind}:${dedupeKey}`;
    const prev = lastPlayedByKey.get(key);
    if (prev !== undefined && nowMs - prev < DEDUPE_WINDOW_MS) {
      return;
    }
    lastPlayedByKey.set(key, nowMs);
  }

  if (nowMs - lastGlobalPlayAt < GLOBAL_COOLDOWN_MS) {
    return;
  }

  const ctx = getAudioContext();
  if (!ctx) return;

  const variant = POP_VARIANTS[pickNextVariantIndex()];

  const trigger = () => {
    lastGlobalPlayAt = Date.now();
    playBubblePop(ctx, variant, kind);
  };

  if (ctx.state === 'suspended') {
    if (kind === 'exit') {
      ctx.resume().then(trigger).catch(() => {});
    } else {
      ctx.resume().catch(() => {});
    }
    return;
  }

  trigger();
}

export { POP_VARIANTS };
