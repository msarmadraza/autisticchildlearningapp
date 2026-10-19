require("../scripts/register-typescript.cjs");
const test = require("node:test");
const assert = require("node:assert/strict");
const { tracingLetters } = require("../data/tracing-letters.ts");
const {
  createTraceState,
  traceInput,
  pointAt,
} = require("../data/tracing-engine.ts");
const {
  createTracingAccuracy,
  scoreTracingInput,
  tracingResult,
} = require("../data/tracing-score.ts");
const { finishActivity, initialProgress } = require("../data/progress.ts");
const { tracingLayout } = require("../data/tracing-layout.ts");

function attempt(
  letter,
  { stride = 1, misses = 0, excursion = false, pause = false } = {},
) {
  let state = createTraceState(),
    score = createTracingAccuracy();
  const input = (action, point) => {
    const next = traceInput(letter, state, action, point);
    score = scoreTracingInput(letter, score, state, next, action, point);
    state = next;
  };
  for (let i = 0; i < misses; i++) {
    input("start", { x: 0, y: 0 });
    input("end");
  }
  for (const step of letter.steps) {
    input("start", step.points[0]);
    if (excursion && step.kind === "stroke") {
      input("move", { x: 0, y: 0 });
      input("move", step.points[0]);
    }
    for (let i = 1; i < step.points.length; i += stride) {
      input("move", step.points[i]);
      if (pause && i === 10) {
        input("end");
        input("start", pointAt(step, state.travel));
      }
    }
    if (step.kind === "stroke") input("move", step.points.at(-1));
    input("end");
  }
  return { state, score, result: tracingResult(letter, state, score) };
}

test("all letters earn three stars for accurate tracing at different event frequencies", () => {
  for (const letter of tracingLetters)
    for (const stride of [1, 5, 11]) {
      const { result } = attempt(letter, { stride });
      assert.equal(result.stars, 3, `${letter.id}, stride ${stride}`);
      assert.ok(
        result.accuracy >= 98,
        `${letter.id}, accuracy ${result.accuracy}`,
      );
    }
});
test("wrong starts and off-path detours lower stars, while finger lifts are free", () => {
  const letter = tracingLetters[0];
  assert.equal(attempt(letter, { pause: true }).result.accuracy, 100);
  assert.equal(attempt(letter, { misses: 2 }).result.stars, 2);
  assert.equal(attempt(letter, { misses: 8 }).result.stars, 1);
  assert.equal(attempt(letter, { excursion: true }).result.stars, 1);
  assert.deepEqual(
    tracingResult(letter, createTraceState(), createTracingAccuracy()),
    { stars: 0, accuracy: 0 },
  );
});
test("ignored input cannot change a completed score, and rewards cannot be duplicated", () => {
  const letter = tracingLetters[0];
  const { state, score, result } = attempt(letter, { misses: 2 });
  for (const action of ["start", "move", "end"])
    assert.deepEqual(
      scoreTracingInput(letter, score, state, state, action, { x: 0, y: 0 }),
      score,
    );
  const saved = finishActivity(
    initialProgress,
    `trace-${letter.id}`,
    result.stars,
  );
  assert.equal(saved.stars, 2);
  assert.equal(finishActivity(saved, `trace-${letter.id}`, 3).stars, 2);
  assert.deepEqual(createTracingAccuracy(), {
    offPathDistance: 0,
    missedStarts: 0,
  });
});
test("responsive tracing keeps mascot, square canvas, palette and controls apart", () => {
  for (const [width, height] of [
    [568, 320],
    [640, 360],
    [740, 320],
    [844, 390],
    [932, 430],
    [1024, 768],
    [1440, 900],
  ]) {
    const l = tracingLayout(width, height);
    assert.ok(l.canvas + 28 <= height);
    assert.ok(
      l.canvasLeft + l.canvas <
        width - 88 - l.swatchSize - 2 * l.palettePadding,
    );
    assert.ok(l.coachLeft + l.coachWidth + 11 < l.canvasLeft);
    assert.ok(l.coachBottom + l.coachHeight < height - 12);
    assert.ok(
      l.paletteTop >= 8 && l.paletteTop + l.paletteHeight <= height - 8,
    );
    assert.ok(l.cardWidth <= width - 48 && l.cardWidth <= 380);
    assert.ok(l.coachLeft < 92);
  }
});
