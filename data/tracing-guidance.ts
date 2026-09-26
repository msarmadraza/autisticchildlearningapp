export type TraceGuideArrow = {
  travel: number;
  opacity: number;
  number?: number;
};

const PREVIEW_RATIOS = [0.14, 0.48, 0.82] as const;

const clamp = (value: number, min: number, max: number) =>
  Math.max(min, Math.min(max, value));

/**
 * Keeps direction help legible: a child sees one moving cue while drawing,
 * and one-at-a-time checkpoints while waiting to begin. Reduced motion uses
 * three numbered, static checkpoints instead of blinking.
 */
export function tracingGuideArrows({
  stepLength,
  travel,
  following,
  motion,
  clock,
}: {
  stepLength: number;
  travel: number;
  following: boolean;
  motion: boolean;
  clock: number;
}): TraceGuideArrow[] {
  if (!Number.isFinite(stepLength) || stepLength <= 4) return [];

  const frontier = clamp(Number.isFinite(travel) ? travel : 0, 0, stepLength);
  const remaining = stepLength - frontier;
  if (remaining <= 8) return [];

  if (!motion) {
    return PREVIEW_RATIOS.map((ratio, index) => ({
      travel: frontier + remaining * ratio,
      opacity: 1,
      number: index + 1,
    }));
  }

  if (following) {
    const lookAhead = clamp(stepLength * 0.12, 26, 52);
    if (remaining <= lookAhead * 0.45) return [];
    return [
      {
        travel: Math.min(stepLength - 2, frontier + lookAhead),
        opacity: clock % 720 < 540 ? 1 : 0.58,
      },
    ];
  }

  // Three calm beats followed by a pause. Only one arrow is visible per beat,
  // so the checkpoints read as a direction sequence instead of a cluster.
  const phase = Math.floor(clock / 560) % 4;
  if (phase === 3) return [];
  return [
    {
      travel: frontier + remaining * PREVIEW_RATIOS[phase],
      opacity: 1,
    },
  ];
}
