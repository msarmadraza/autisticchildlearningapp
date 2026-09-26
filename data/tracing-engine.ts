export type Point = { x: number; y: number };
export type TraceStep = {
  kind: "stroke" | "dot";
  label: string;
  hint: string;
  path: string;
  points: Point[];
  lengths: number[];
  length: number;
};
export type TraceLetter = {
  id: string;
  letter: string;
  name: string;
  source: number;
  sources: number[];
  steps: TraceStep[];
};
export const distance = (a: Point, b: Point) =>
  Math.hypot(a.x - b.x, a.y - b.y);
const lerp = (a: Point, b: Point, t: number): Point => ({
  x: a.x + (b.x - a.x) * t,
  y: a.y + (b.y - a.y) * t,
});

/** The authored centerlines use absolute M/L/Q/C commands; resample at <= 3 canvas units. */
export function samplePath(path: string): Point[] {
  const tokens = path.match(/[MLQC]|-?\d*\.?\d+/g) || [];
  const raw: Point[] = [];
  let i = 0,
    p = { x: 0, y: 0 };
  const read = (): Point => ({
    x: Number(tokens[i++]),
    y: Number(tokens[i++]),
  });
  while (i < tokens.length) {
    const command = tokens[i++];
    if (command === "M") {
      p = read();
      raw.push(p);
      continue;
    }
    const start = p;
    if (command === "L") {
      p = read();
      const count = Math.max(1, Math.ceil(distance(start, p) / 2));
      for (let j = 1; j <= count; j++) raw.push(lerp(start, p, j / count));
    } else if (command === "Q" || command === "C") {
      const a = read(),
        b = read(),
        end = command === "C" ? read() : b;
      const count = Math.ceil(
        (distance(start, a) +
          distance(a, b) +
          (command === "C" ? distance(b, end) : 0)) /
          2,
      );
      for (let j = 1; j <= count; j++) {
        const t = j / count;
        raw.push(
          command === "C"
            ? lerp(
                lerp(lerp(start, a, t), lerp(a, b, t), t),
                lerp(lerp(a, b, t), lerp(b, end, t), t),
                t,
              )
            : lerp(lerp(start, a, t), lerp(a, b, t), t),
        );
      }
      p = end;
    } else throw new Error(`Unsupported tracing command: ${command}`);
  }
  if (
    !raw.length ||
    raw.some((p) => !Number.isFinite(p.x) || !Number.isFinite(p.y))
  )
    throw new Error("Invalid tracing path");
  // Uniform arclength avoids inconsistent speed at tight Bézier turns.
  const result = [raw[0]];
  let remainder = 0;
  for (let n = 1; n < raw.length; n++) {
    let from = raw[n - 1];
    const end = raw[n];
    let segment = distance(from, end);
    while (remainder + segment >= 3) {
      from = lerp(from, end, (3 - remainder) / segment);
      result.push(from);
      segment = distance(from, end);
      remainder = 0;
    }
    remainder += segment;
  }
  if (distance(result[result.length - 1], p) > 0.01) result.push(p);
  return result;
}
export function stroke(
  path: string,
  hint: string,
  label = "Trace the body",
): TraceStep {
  const points = samplePath(path),
    lengths = [0];
  for (let i = 1; i < points.length; i++)
    lengths.push(lengths[i - 1] + distance(points[i - 1], points[i]));
  return {
    kind: "stroke",
    label,
    hint,
    path,
    points,
    lengths,
    length: lengths[lengths.length - 1],
  };
}
export function dot(x: number, y: number, label: string): TraceStep {
  return {
    kind: "dot",
    label,
    hint: `Lift your finger, then tap ${label.toLowerCase()}.`,
    path: `M ${x} ${y}`,
    points: [{ x, y }],
    lengths: [0],
    length: 0,
  };
}
export function pointAt(
  step: TraceStep,
  travel: number,
): Point & { angle: number } {
  const d = Math.max(0, Math.min(step.length, travel));
  const next = step.lengths.findIndex((l) => l >= d);
  const i = Math.max(1, next < 0 ? step.points.length - 1 : next);
  const a = step.points[Math.max(0, i - 1)],
    b = step.points[Math.min(i, step.points.length - 1)];
  const span = distance(a, b);
  return {
    ...lerp(a, b, span ? (d - (step.lengths[i - 1] || 0)) / span : 0),
    angle: (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI,
  };
}
export function partialPath(step: TraceStep, travel: number): string {
  const points = step.points.filter((_, i) => step.lengths[i] <= travel);
  points.push(pointAt(step, travel));
  return `M ${points.map((p) => `${p.x.toFixed(2)} ${p.y.toFixed(2)}`).join(" L ")}`;
}
export type TraceState = {
  step: number;
  travel: number;
  engaged: boolean;
  needsLift: boolean;
  lastInput: Point | null;
  feedback: "ready" | "tracing" | "resume" | "start" | "step-done" | "complete";
};
export const createTraceState = (): TraceState => ({
  step: 0,
  travel: 0,
  engaged: false,
  needsLift: false,
  lastInput: null,
  feedback: "ready",
});
export const isComplete = (letter: TraceLetter, state: TraceState) =>
  state.step >= letter.steps.length;
export function traceProgress(letter: TraceLetter, state: TraceState): number {
  const weight = (step: TraceStep) => (step.kind === "dot" ? 42 : step.length);
  const total = letter.steps.reduce((n, s) => n + weight(s), 0);
  return Math.min(
    1,
    (letter.steps.slice(0, state.step).reduce((n, s) => n + weight(s), 0) +
      state.travel) /
      total,
  );
}
/** Ordered local corridor matching. Only the current stroke can advance; loops cannot jump ahead. */
export function traceInput(
  letter: TraceLetter,
  before: TraceState,
  action: "start" | "move" | "end",
  point?: Point,
): TraceState {
  const state = { ...before };
  if (action === "end")
    return { ...state, engaged: false, needsLift: false, lastInput: null };
  if (
    isComplete(letter, state) ||
    !point ||
    !Number.isFinite(point.x) ||
    !Number.isFinite(point.y)
  )
    return state;
  const step = letter.steps[state.step];
  const finish = (): TraceState => ({
    step: state.step + 1,
    travel: 0,
    engaged: false,
    needsLift: true,
    lastInput: null,
    feedback: state.step + 1 === letter.steps.length ? "complete" : "step-done",
  });
  if (action === "start") {
    if (state.needsLift) return state;
    if (step.kind === "dot")
      return distance(point, step.points[0]) <= 22
        ? finish()
        : { ...state, feedback: "start" };
    const close = distance(point, pointAt(step, state.travel)) <= 26;
    return {
      ...state,
      engaged: close,
      lastInput: close ? point : null,
      feedback: close ? "tracing" : state.travel ? "resume" : "start",
    };
  }
  if (
    !state.engaged ||
    state.needsLift ||
    !state.lastInput ||
    step.kind === "dot"
  )
    return state;
  const from = state.lastInput;
  if (distance(from, point) < 0.1) return state;
  const count = Math.max(1, Math.ceil(distance(from, point) / 4));
  // Ignore invalid remote/pointer coordinates without allocating unbounded work.
  if (count > 200)
    return { ...state, engaged: false, lastInput: null, feedback: "resume" };
  for (let j = 1; j <= count; j++) {
    const input = lerp(from, point, j / count);
    let closest = Infinity,
      at = state.travel;
    for (let i = 0; i < step.points.length; i++) {
      const along = step.lengths[i];
      if (along < state.travel - 12 || along > state.travel + 48) continue;
      const gap = distance(input, step.points[i]);
      if (gap < closest) {
        closest = gap;
        at = along;
      }
    }
    if (closest > 22) {
      state.feedback = "resume";
      continue;
    }
    state.travel = Math.max(state.travel, at);
    state.feedback = "tracing";
    if (
      state.travel >= step.length - 12 &&
      distance(input, step.points[step.points.length - 1]) <= 18
    )
      return finish();
  }
  state.lastInput = point;
  return state;
}
