require("../scripts/register-typescript.cjs");
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { tracingLetters } = require("../data/tracing-letters.ts");
const {
  createTraceState,
  traceInput,
  traceProgress,
  isComplete,
  pointAt,
  distance,
} = require("../data/tracing-engine.ts");
const bay = tracingLetters.find((l) => l.id === "bay");
const follow = (letter, state, step, perturb = (p) => p, stride = 1) => {
  state = traceInput(letter, state, "start", perturb(step.points[0]));
  for (let i = 1; i < step.points.length; i += stride)
    state = traceInput(letter, state, "move", perturb(step.points[i]));
  if (step.kind === "stroke")
    state = traceInput(letter, state, "move", perturb(step.points.at(-1)));
  return traceInput(letter, state, "end");
};
test("all 93 source files map exactly once to 32 unique letter designs", () => {
  assert.equal(tracingLetters.length, 32);
  assert.equal(new Set(tracingLetters.map((l) => l.id)).size, 32);
  assert.equal(new Set(tracingLetters.map((l) => l.letter)).size, 32);
  assert.deepEqual(
    tracingLetters.flatMap((l) => l.sources).sort((a, b) => a - b),
    Array.from({ length: 93 }, (_, i) => i + 1),
  );
  for (const l of tracingLetters) {
    assert.ok(l.sources.includes(l.source));
    assert.ok(
      fs.existsSync(
        path.join(__dirname, `../assets/tracing/guides/${l.source}.png`),
      ),
    );
    for (const n of l.sources)
      assert.ok(
        fs.existsSync(
          path.join(__dirname, `../assets/tracing/source/${n}.svg`),
        ),
      );
  }
});
for (const letter of tracingLetters) {
  test(`${letter.name}: every ordered stroke and dot completes with normal and sparse input`, () => {
    for (const stride of [1, 5, 11]) {
      let state = createTraceState();
      for (const [i, step] of letter.steps.entries()) {
        state = follow(letter, state, step, (p) => p, stride);
        assert.equal(
          state.step,
          i + 1,
          `${letter.name} step ${i + 1}, stride ${stride}`,
        );
      }
      assert.ok(isComplete(letter, state));
      assert.equal(traceProgress(letter, state), 1);
    }
  });
  test(`${letter.name}: forgiving wobble stays completable, with finite in-bounds geometry`, () => {
    let state = createTraceState();
    for (const step of letter.steps) {
      for (const p of step.points)
        assert.ok(
          Number.isFinite(p.x) &&
            Number.isFinite(p.y) &&
            p.x > 20 &&
            p.x < 300 &&
            p.y > 20 &&
            p.y < 300,
        );
      for (const t of [0, 0.25, 0.5, 0.75, 1])
        assert.ok(Number.isFinite(pointAt(step, step.length * t).angle));
      state = follow(letter, state, step, (p) => ({
        x: p.x + 6,
        y: p.y + Math.sin(p.x / 15) * 5,
      }));
    }
    assert.ok(isComplete(letter, state));
  });
}
test("Bay refuses reverse tracing, random scribbles and tapping the endpoint", () => {
  const body = bay.steps[0];
  let state = createTraceState();
  state = traceInput(bay, state, "start", body.points.at(-1));
  for (const p of [...body.points].reverse())
    state = traceInput(bay, state, "move", p);
  assert.equal(state.travel, 0);
  state = traceInput(bay, state, "end");
  for (let i = 0; i < 80; i++)
    state = traceInput(bay, state, "start", {
      x: (i * 37) % 320,
      y: (i * 53) % 320,
    });
  assert.equal(state.travel, 0);
  assert.equal(state.step, 0);
});
test("a straight shortcut across the Bay bowl cannot complete it", () => {
  let state = traceInput(
    bay,
    createTraceState(),
    "start",
    bay.steps[0].points[0],
  );
  state = traceInput(bay, state, "move", bay.steps[0].points.at(-1));
  assert.equal(state.step, 0);
  assert.ok(state.travel < bay.steps[0].length * 0.35);
});
test("dots cannot be collected early, or with a drag continuing from the body", () => {
  const body = bay.steps[0],
    d = bay.steps[1].points[0];
  let state = traceInput(bay, createTraceState(), "start", d);
  assert.equal(state.step, 0);
  state = traceInput(bay, state, "end");
  state = traceInput(bay, state, "start", body.points[0]);
  for (const p of body.points.slice(1))
    state = traceInput(bay, state, "move", p);
  assert.equal(state.step, 1);
  state = traceInput(bay, state, "move", d);
  state = traceInput(bay, state, "start", d);
  assert.equal(state.step, 1);
  state = traceInput(bay, state, "end");
  state = traceInput(bay, state, "start", d);
  assert.ok(isComplete(bay, state));
});
test("lifting mid-stroke preserves progress and resumes at the current frontier", () => {
  const body = bay.steps[0];
  let state = traceInput(bay, createTraceState(), "start", body.points[0]);
  const halfway = Math.floor(body.points.length / 2);
  for (const p of body.points.slice(1, halfway))
    state = traceInput(bay, state, "move", p);
  const travel = state.travel;
  state = traceInput(bay, state, "end");
  assert.equal(state.travel, travel);
  state = traceInput(bay, state, "start", pointAt(body, travel));
  for (const p of body.points.slice(halfway))
    state = traceInput(bay, state, "move", p);
  assert.equal(state.step, 1);
});
test("an off-trail detour makes no progress; returning to the frontier recovers", () => {
  const body = bay.steps[0];
  let state = traceInput(bay, createTraceState(), "start", body.points[0]);
  for (const p of body.points.slice(1, 20))
    state = traceInput(bay, state, "move", p);
  state = traceInput(bay, state, "move", { x: 310, y: 310 });
  const travel = state.travel;
  state = traceInput(bay, state, "move", { x: 5, y: 310 });
  assert.equal(state.travel, travel);
  state = traceInput(bay, state, "end");
  state = traceInput(bay, state, "start", pointAt(body, travel));
  for (let d = travel; d <= body.length + 3; d += 3)
    state = traceInput(bay, state, "move", pointAt(body, d));
  assert.equal(state.step, 1);
});
test("small closed loops cannot be completed by tapping their shared start/end", () => {
  const letter = tracingLetters.find((l) => l.id === "gol-hay");
  const step = letter.steps[0];
  assert.ok(distance(step.points[0], step.points.at(-1)) < 1);
  let state = traceInput(letter, createTraceState(), "start", step.points[0]);
  state = traceInput(letter, state, "move", step.points.at(-1));
  assert.ok(!isComplete(letter, state));
  assert.equal(state.travel, 0);
});
test("restart state is isolated, invalid inputs are harmless and completion is stable", () => {
  let state = createTraceState();
  for (const step of bay.steps) state = follow(bay, state, step);
  for (const action of ["start", "move"])
    assert.deepEqual(traceInput(bay, state, action, { x: 10, y: 10 }), state);
  const clean = createTraceState();
  for (const point of [
    { x: NaN, y: 10 },
    { x: Infinity, y: 0 },
  ])
    assert.deepEqual(traceInput(bay, clean, "start", point), clean);
  assert.equal(traceProgress(bay, clean), 0);
});
