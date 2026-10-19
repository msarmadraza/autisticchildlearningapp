require("../scripts/register-typescript.cjs");
const test = require("node:test");
const assert = require("node:assert/strict");
const {
  getLayoutMetrics,
  responsiveConfig,
} = require("../theme/responsive.ts");
const {
  getLearningHubLayout,
  getLearnQuizLayout,
} = require("../theme/responsive-learn.ts");

const devices = [
  [360, 640],
  [360, 800],
  [390, 844],
  [412, 915],
  [430, 932],
  [600, 1024],
  [768, 1024],
  [800, 1280],
  [834, 1194],
  [1024, 1366],
  [1600, 900],
  [720, 720],
];
const insets = [
  {},
  { top: 24, bottom: 24 },
  { left: 44, right: 20, bottom: 24 },
  { top: 24, right: 44, bottom: 48, left: 20 },
];

test("matching games fit the complete Learn matrix with minimum touch targets", () => {
  for (const [w, h] of devices)
    for (const [width, height] of [
      [w, h],
      [h, w],
    ])
      for (const displaySize of [1, 1.15])
        for (const inset of insets) {
          const metrics = getLayoutMetrics(
            width / displaySize,
            height / displaySize,
            inset,
          );
          const l = getLearnQuizLayout(metrics);
          const note = JSON.stringify({ width, height, displaySize, inset });
          assert.ok(l.stage.width <= metrics.safeWidth + 0.001, note);
          assert.ok(l.stage.height <= metrics.safeHeight + 0.001, note);
          assert.ok(l.choiceSize * l.stage.scale >= 48 - 0.001, note);
          assert.ok(l.buttonHeight * l.stage.scale >= 48 - 0.001, note);
          assert.ok(l.buttonWidth * l.stage.scale >= 48 - 0.001, note);
          assert.ok(l.exitSize >= 48, note);
          assert.ok(
            l.bodyHeight + l.buttonHeight + l.gap + l.padding * 2 <=
              l.stage.reference.height + 0.001,
            note,
          );
          assert.ok(
            l.choiceSize * 3 + l.gap * 2 <=
              (l.stacked
                ? l.innerWidth
                : l.innerWidth - l.promptWidth - l.gap) +
                0.001,
            note,
          );
          assert.ok(
            l.pictureSize + l.urduLineHeight * 1.2 + l.iconSize <=
              l.promptHeight + 0.001,
            note,
          );
          assert.equal(l.maxFontSizeMultiplier, 1.2);
          assert.ok(l.urduLineHeight >= l.urduSize * 1.8 - 0.001);
        }
});

test("Learn shelves reflow from measured safe width without percentage gaps", () => {
  for (const [w, h] of devices)
    for (const [width, height] of [
      [w, h],
      [h, w],
    ])
      for (const inset of insets)
        for (const fontScale of [1, 1.2, 1.3]) {
          const m = getLayoutMetrics(width, height, inset);
          const l = getLearningHubLayout(m.safeWidth, m.scale, fontScale);
          assert.ok(l.columns >= 1 && l.columns <= 4);
          assert.ok(l.contentWidth <= responsiveConfig.maxContentWidth);
          assert.ok(
            l.cardWidth * l.columns + l.gap * (l.columns - 1) <=
              l.gridWidth + 0.001,
          );
          assert.ok(l.cardWidth >= 48 && l.cardHeight >= 48);
          assert.equal(l.maxFontSizeMultiplier, 1.2);
        }
  assert.equal(getLearningHubLayout(360, 1, 1).columns, 2);
  assert.equal(getLearningHubLayout(360, 1, 1.3).columns, 1);
});
