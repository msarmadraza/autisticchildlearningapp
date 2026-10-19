import { distance, isComplete } from "./tracing-engine";
import type { Point, TraceLetter, TraceState } from "./tracing-engine";

export type TracingAccuracy = { offPathDistance: number; missedStarts: number };
export type TracingResult = { accuracy: number; stars: number };
export const createTracingAccuracy = (): TracingAccuracy => ({
  offPathDistance: 0,
  missedStarts: 0,
});

/** Measure in authored canvas units, independently of phone size/event frequency.
 * Finger lifts and pauses are free. Only wrong starts and movement outside the
 * engine's forgiving 22-unit corridor reduce the score. Extra on-path scribbling
 * cannot increase it because the denominator uses the letter's fixed length.
 */
export function scoreTracingInput(
  letter: TraceLetter,
  score: TracingAccuracy,
  before: TraceState,
  after: TraceState,
  action: "start" | "move" | "end",
  point?: Point,
): TracingAccuracy {
  if (
    action === "end" ||
    isComplete(letter, before) ||
    before.needsLift ||
    !point ||
    !Number.isFinite(point.x) ||
    !Number.isFinite(point.y)
  )
    return score;
  if (action === "start") {
    return after.engaged || after.step > before.step
      ? score
      : { ...score, missedStarts: score.missedStarts + 1 };
  }
  const step = letter.steps[before.step];
  if (!before.engaged || !before.lastInput || step.kind === "dot") return score;
  const from = before.lastInput;
  const length = distance(from, point);
  if (length < 0.1) return score;
  // Match the engine's bound on remote/invalid pointer jumps.
  if (length > 800) return score;
  const count = Math.ceil(length / 4);
  const endTravel = after.step > before.step ? step.length : after.travel;
  const corridor = step.points.filter(
    (_, i) =>
      step.lengths[i] >= before.travel - 12 &&
      step.lengths[i] <= endTravel + 48,
  );
  let offPathDistance = score.offPathDistance;
  for (let i = 1; i <= count; i++) {
    const sample = {
      x: from.x + ((point.x - from.x) * i) / count,
      y: from.y + ((point.y - from.y) * i) / count,
    };
    if (!corridor.some((p) => distance(sample, p) <= 22))
      offPathDistance += length / count;
    // The engine stops as soon as the endpoint is reached; ignore overshoot.
    if (
      after.step > before.step &&
      distance(sample, step.points[step.points.length - 1]) <= 18
    )
      break;
  }
  return { ...score, offPathDistance };
}

export function tracingResult(
  letter: TraceLetter,
  trace: TraceState,
  score: TracingAccuracy,
): TracingResult {
  if (!isComplete(letter, trace)) return { accuracy: 0, stars: 0 };
  const length = letter.steps.reduce(
    (sum, step) => sum + (step.kind === "dot" ? 42 : step.length),
    0,
  );
  const accuracy = Math.round(
    (100 * length) / (length + score.offPathDistance + score.missedStarts * 26),
  );
  return { accuracy, stars: accuracy >= 90 ? 3 : accuracy >= 70 ? 2 : 1 };
}
