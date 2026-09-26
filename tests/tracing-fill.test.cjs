const test = require("node:test");
const assert = require("node:assert/strict");
require("../scripts/register-typescript.cjs");
const { tracingLetters } = require("../data/tracing-letters.ts");
const { tracingFills, tracingSilhouettes, revealedFill } = require("../data/tracing-fill.ts");

test("every supplied letter has a border fill for each ordered stroke and dot", () => {
  assert.deepEqual(
    Object.keys(tracingFills).sort(),
    tracingLetters.map((l) => l.id).sort(),
  );
  for (const letter of tracingLetters) {
    assert.ok(tracingSilhouettes[letter.id]?.endsWith("Z"), `${letter.id} has a complete silhouette`);
    assert.equal(
      tracingFills[letter.id].length,
      letter.steps.length,
      letter.id,
    );
    letter.steps.forEach((step, n) => {
      const fill = tracingFills[letter.id][n];
      assert.ok(
        fill.path.startsWith("M") && fill.path.endsWith("Z"),
        `${letter.id}/${n} must be a closed silhouette`,
      );
      assert.ok(
        fill.pixels > 100,
        `${letter.id}/${n} has a usable filled area`,
      );
      if (step.kind === "stroke") {
        assert.ok(fill.pixels > step.length * 9 * 15,
          `${letter.id}/${n} covers the wide stroke, not an isolated interior opening`);
      }
      assert.equal(
        fill.slices.length,
        step.kind === "dot" ? 0 : Math.ceil(step.length / 2),
      );
      for (const coordinate of fill.path.match(/-?\d+(?:\.\d+)?/g)) {
        assert.ok(
          Number(coordinate) >= 0 && Number(coordinate) <= 320,
          `${letter.id}/${n} stays inside the canvas`,
        );
      }
    });
  }
});

test("unstarted or invalid progress does not paint; completed strokes use the full silhouette", () => {
  for (const letter of tracingLetters) {
    letter.steps.forEach((step, n) => {
      if (step.kind === "dot") return;
      const fill = tracingFills[letter.id][n];
      for (const travel of [0, -1, NaN, Infinity])
        assert.equal(revealedFill(fill, travel, step.length), "");
      assert.equal(revealedFill(fill, step.length, step.length), fill.path);
      assert.equal(
        revealedFill(fill, step.length + 100, step.length),
        fill.path,
      );
    });
  }
});

test("partial fill advances monotonically through the ordered stroke slices", () => {
  for (const letter of tracingLetters) {
    letter.steps.forEach((step, n) => {
      if (step.kind === "dot") return;
      const fill = tracingFills[letter.id][n];
      let previous = "";
      for (let percent = 1; percent < 100; percent++) {
        const next = revealedFill(
          fill,
          (step.length * percent) / 100,
          step.length,
        );
        assert.ok(
          next.startsWith(previous),
          `${letter.id}/${n}: accepted fill must never retreat`,
        );
        previous = next;
      }
    });
  }
});
