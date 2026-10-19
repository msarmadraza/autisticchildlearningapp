require("../scripts/register-typescript.cjs");
const test = require("node:test");
const assert = require("node:assert/strict");
const {
  getLayoutMetrics,
  getWordStageLayout,
} = require("../theme/responsive.ts");
const {
  getFoundationsStageLayout,
} = require("../theme/responsive-foundations.ts");
const { getCalendarStageLayout } = require("../theme/responsive-calendar.ts");
const {
  getVocabularyGridLayout,
  getAnimalStageLayout,
} = require("../theme/responsive-vocabulary.ts");

// Explicit inset fixtures retain the cutout when system bars disappear. Both
// landscape nav placements are covered independently of the cutout side.
const scenarios = [
  {
    name: "three-button portrait",
    size: [360, 640],
    hidden: { top: 32, right: 0, bottom: 0, left: 0 },
    revealed: { top: 32, right: 0, bottom: 48, left: 0 },
  },
  {
    name: "three-button landscape, right navigation",
    size: [640, 360],
    hidden: { top: 0, right: 0, bottom: 0, left: 44 },
    revealed: { top: 24, right: 48, bottom: 0, left: 44 },
  },
  {
    name: "three-button landscape, left navigation",
    size: [640, 360],
    hidden: { top: 0, right: 44, bottom: 0, left: 0 },
    revealed: { top: 24, right: 44, bottom: 0, left: 48 },
  },
  {
    name: "gesture portrait",
    size: [390, 844],
    hidden: { top: 34, right: 0, bottom: 0, left: 0 },
    revealed: { top: 34, right: 0, bottom: 24, left: 0 },
  },
  {
    name: "gesture landscape, left cutout",
    size: [844, 390],
    hidden: { top: 0, right: 0, bottom: 0, left: 44 },
    revealed: { top: 24, right: 0, bottom: 24, left: 44 },
  },
  {
    name: "gesture landscape, right cutout",
    size: [844, 390],
    hidden: { top: 0, right: 44, bottom: 0, left: 0 },
    revealed: { top: 24, right: 44, bottom: 24, left: 0 },
  },
];

const lessons = {
  alphabets: (metrics) => getFoundationsStageLayout(metrics, "letters", 1, 8),
  numbers: (metrics) => getFoundationsStageLayout(metrics, "numbers", 10, 8),
  words: (metrics) => getWordStageLayout(metrics, 8),
  colors: (metrics) => getVocabularyGridLayout(metrics, 8),
  animals: (metrics) => getAnimalStageLayout(metrics, 9),
  body: (metrics) => getVocabularyGridLayout(metrics, 8),
  days: (metrics) => getCalendarStageLayout(metrics, "days"),
  months: (metrics) => getCalendarStageLayout(metrics, "months"),
};

function controls(lesson, layout) {
  const targets = [["exit", layout.exitSize, layout.exitSize]];
  const scaled = (name, width, height) =>
    targets.push([
      name,
      width * layout.stage.scale,
      height * layout.stage.scale,
    ]);
  if (lesson === "alphabets" || lesson === "numbers") {
    scaled("navigation", layout.buttonWidth, layout.buttonHeight);
    scaled("picker", layout.tabWidth, layout.tabsHeight);
    if (lesson === "alphabets")
      scaled("discovery", layout.boardWidth, layout.boardHeight);
  } else if (lesson === "words") {
    scaled("previous", layout.buttonHeight, layout.buttonHeight);
    scaled("listen/next", layout.navigationButtonWidth, layout.buttonHeight);
    scaled("letters", layout.tile.size, layout.tile.size);
  } else {
    scaled("selector", layout.tileWidth, layout.tileHeight);
    if (lesson === "animals")
      scaled("listen/next", layout.buttonWidth, layout.buttonHeight);
    if (lesson === "days")
      scaled("focused day", layout.heroWidth, layout.heroHeight);
  }
  return targets;
}

for (const scenario of scenarios) {
  test(`${scenario.name}: all Learn stages survive hidden → revealed → hidden bars`, () => {
    const [width, height] = scenario.size;
    const initial = getLayoutMetrics(width, height, scenario.hidden);
    const snapshots = new Map();
    const states = [scenario.hidden, scenario.revealed, scenario.hidden];
    states.forEach((insets, step) => {
      const metrics = getLayoutMetrics(width, height, insets);
      const safeWidth = width - insets.left - insets.right;
      const safeHeight = height - insets.top - insets.bottom;
      assert.equal(metrics.safeWidth, safeWidth);
      assert.equal(metrics.safeHeight, safeHeight);
      assert.equal(metrics.deviceClass, initial.deviceClass);
      assert.equal(metrics.scale, initial.scale);
      assert.equal(metrics.orientation, initial.orientation);
      for (const edge of ["top", "right", "bottom", "left"])
        assert.ok(metrics.insets[edge] >= scenario.hidden[edge]);

      for (const [lesson, compose] of Object.entries(lessons)) {
        const layout = compose(metrics);
        const { stage } = layout;
        const note = `${scenario.name}, step ${step}, ${lesson}`;
        assert.ok(stage.scale > 0 && Number.isFinite(stage.scale), note);
        assert.ok(stage.width <= safeWidth + 0.001, note);
        assert.ok(stage.height <= safeHeight + 0.001, note);
        assert.ok(stage.left >= insets.left - 0.001, note);
        assert.ok(stage.top >= insets.top - 0.001, note);
        assert.ok(
          stage.left + stage.width <= width - insets.right + 0.001,
          note,
        );
        assert.ok(
          stage.top + stage.height <= height - insets.bottom + 0.001,
          note,
        );
        assert.ok(layout.exitInset + layout.exitSize <= safeWidth, note);
        assert.ok(layout.exitInset + layout.exitSize <= safeHeight, note);
        for (const [target, targetWidth, targetHeight] of controls(
          lesson,
          layout,
        )) {
          assert.ok(targetWidth >= 48 - 0.001, `${note}: ${target} width`);
          assert.ok(targetHeight >= 48 - 0.001, `${note}: ${target} height`);
          assert.ok(
            targetWidth <= safeWidth + 0.001,
            `${note}: ${target} fits width`,
          );
          assert.ok(
            targetHeight <= safeHeight + 0.001,
            `${note}: ${target} fits height`,
          );
        }

        // Ignore callable conversion helpers; compare the complete returned
        // geometry so restoring hidden insets cannot leave a stale layout.
        const geometry = JSON.parse(JSON.stringify(layout));
        if (step === 0) snapshots.set(lesson, geometry);
        if (step === 2) assert.deepEqual(geometry, snapshots.get(lesson), note);
      }
    });
  });
}
