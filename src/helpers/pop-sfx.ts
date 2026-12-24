import { createSfxPlayer, type SoundEffectRecipe } from './sfx';

export type PopKind = 'enter' | 'exit';

export const POP_VARIANTS: readonly SoundEffectRecipe[] = [
  {
    startFreq: 260,
    endFreq: 690,
    duration: 0.095,
    peakGain: 0.16,
    overtoneRatio: 2.02,
  },
  {
    startFreq: 185,
    endFreq: 510,
    duration: 0.115,
    peakGain: 0.18,
    overtoneRatio: 1.98,
  },
  {
    startFreq: 340,
    endFreq: 880,
    duration: 0.085,
    peakGain: 0.13,
    overtoneRatio: 2.05,
  },
];

const EXIT_PITCH_MULTIPLIER = 0.84;

const playBubbleVariant = createSfxPlayer(POP_VARIANTS);

export function playPopSfx(
  kind: PopKind,
  dedupeKey?: string,
  options?: { waitForUnlock?: boolean }
) {
  playBubbleVariant({
    pitchMultiplier: kind === 'exit' ? EXIT_PITCH_MULTIPLIER : 1,
    dedupeKey: dedupeKey ? `${kind}:${dedupeKey}` : undefined,
    dedupeWindowMs: 1000,
    waitForUnlock: options?.waitForUnlock ?? kind === 'exit',
  });
}
