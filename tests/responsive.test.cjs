require("../scripts/register-typescript.cjs");
const test = require("node:test");
const assert = require("node:assert/strict");
const {
  getLayoutMetrics,
  getStageMetrics,
  getWordStageLayout,
  getLetterTileMetrics,
  getGridColumns,
  createResponsiveTokens,
  responsiveConfig,
} = require("../theme/responsive.ts");

const matrix = [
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
  [844, 390],
];
const insetCases = [
  { top: 0, right: 0, bottom: 0, left: 0 },
  { top: 24, right: 0, bottom: 24, left: 0 },
  { top: 0, right: 20, bottom: 24, left: 44 },
  { top: 24, right: 44, bottom: 48, left: 20 },
];
const near = (actual, expected) =>
  assert.ok(Math.abs(actual - expected) < 0.001, `${actual} ~= ${expected}`);

test("the complete matrix has live-orientation-safe metrics and bounded scaling", () => {
  for (const [width, height] of matrix)
    for (const [w, h] of [
      [width, height],
      [height, width],
    ]) {
      for (const insets of insetCases) {
        const m = getLayoutMetrics(w, h, insets);
        assert.equal(m.orientation, w > h ? "landscape" : "portrait");
        assert.equal(m.shortSide, Math.min(w, h));
        assert.equal(m.longSide, Math.max(w, h));
        near(m.aspectRatio, w / h);
        assert.equal(m.safeWidth, w - insets.left - insets.right);
        assert.equal(m.safeHeight, h - insets.top - insets.bottom);
        assert.ok(m.scale >= 0.75 && m.scale <= 1.6);
        const swapped = getLayoutMetrics(h, w);
        assert.equal(m.deviceClass, swapped.deviceClass);
        assert.equal(m.scale, swapped.scale);
        const stage = getStageMetrics(m);
        assert.ok(stage.width <= m.safeWidth - stage.edge * 2 + 0.001);
        assert.ok(stage.height <= m.safeHeight - stage.edge * 2 + 0.001);
        assert.ok(stage.width <= responsiveConfig.maxContentWidth);
        near(
          stage.width / stage.reference.width,
          stage.height / stage.reference.height,
        );
        assert.ok(stage.left >= insets.left && stage.top >= insets.top);
        assert.ok(stage.left + stage.width <= w - insets.right + 0.001);
        assert.ok(stage.top + stage.height <= h - insets.bottom + 0.001);
      }
    }
});

test("device classes use full-window short side and retain boundary behavior", () => {
  for (const [shortSide, expected] of [
    [360, "phoneSmall"],
    [374, "phoneSmall"],
    [375, "phone"],
    [390, "phone"],
    [409, "phone"],
    [410, "phoneLarge"],
    [430, "phoneLarge"],
    [599, "phoneLarge"],
    [600, "tablet"],
    [1024, "tablet"],
  ]) {
    assert.equal(getLayoutMetrics(shortSide, 1600).deviceClass, expected);
    assert.equal(
      getLayoutMetrics(1600, shortSide, { left: 44, right: 20 }).deviceClass,
      expected,
    );
  }
});

test("every 2–8 letter word fits the whole matrix, all insets, and large display sizes", () => {
  for (const [width, height] of matrix)
    for (const [w, h] of [
      [width, height],
      [height, width],
    ]) {
      // Display-size accessibility reduces the viewport in dp; font scaling is
      // separately capped by Text's maxFontSizeMultiplier, below.
      for (const displaySize of [1, 1.15])
        for (const insets of insetCases)
          for (let count = 2; count <= 8; count++) {
            const m = getLayoutMetrics(
              w / displaySize,
              h / displaySize,
              insets,
            );
            const l = getWordStageLayout(m, count);
            const note = `${w}x${h}, display ${displaySize}, ${count} letters, ${JSON.stringify(insets)}`;
            assert.ok(l.stage.width <= m.safeWidth + 0.001, note);
            assert.ok(l.stage.height <= m.safeHeight + 0.001, note);
            assert.ok(
              l.compositionHeight <= l.stage.reference.height + 0.001,
              note,
            );
            assert.ok(l.tile.rows <= 2, note);
            assert.equal(
              l.tile.rowCounts.reduce((sum, n) => sum + n, 0),
              count,
              note,
            );
            assert.ok(
              l.tile.rowWidth + l.letterPadding * 2 + l.borderWidth * 2 <=
                l.boardWidth + 0.001,
              note,
            );
            assert.ok(
              l.tile.height + l.letterPadding * 2 + l.borderWidth * 2 <=
                l.panelHeight + 0.001,
              note,
            );
            assert.ok(l.tile.size * l.stage.scale >= 48 - 0.001, note);
            assert.ok(l.buttonHeight * l.stage.scale >= 48 - 0.001, note);
            assert.ok(
              l.navigationButtonWidth * l.stage.scale >= 48 - 0.001,
              note,
            );
            assert.ok(l.exitSize >= 48, note);
            assert.ok(
              l.buttonHeight + l.navigationButtonWidth * 2 + l.navGap * 2 <=
                l.boardWidth + 0.001,
              note,
            );
            assert.ok(
              l.pictureSize <= l.pictureWidth &&
                l.pictureWidth <= l.cardHeight - l.padding * 2,
              note,
            );
            if (l.guideVisible && !l.stacked) {
              assert.ok(
                l.guideWidth + l.sceneGap + l.boardWidth <=
                  l.stage.reference.width + 0.001,
                note,
              );
              assert.ok(l.guideHeight <= l.stage.reference.height, note);
            }
            assert.ok(
              l.wordSize > 0 && l.wordLineHeight >= l.wordSize * 1.703,
              note,
            );
            const effectiveFontMultiplier = Math.min(
              1.3,
              l.maxFontSizeMultiplier,
            );
            assert.equal(effectiveFontMultiplier, 1.2);
            assert.ok(
              l.wordLineHeight * effectiveFontMultiplier <=
                l.cardHeight - l.padding * 2 - l.borderWidth * 2 + 0.001,
              note,
            );
          }
    }
});

test("tile widths fit exact capacity boundaries and retain row order for wrapping", () => {
  const fits = getLetterTileMetrics(48 * 8 + 6 * 7, 8);
  assert.equal(fits.rows, 1);
  assert.equal(fits.columns, 8);
  near(fits.size, 48);
  const wraps = getLetterTileMetrics(48 * 8 + 6 * 7 - 1, 8);
  assert.deepEqual(wraps.rowCounts, [7, 1]);
  assert.ok(wraps.size >= 48);
  const twoRows = getLetterTileMetrics(240, 8);
  assert.deepEqual(twoRows.rowCounts, [4, 4]);
  assert.ok(twoRows.rowWidth <= 240);
  assert.deepEqual(getLetterTileMetrics(300, 0).rowCounts, []);
});

test("spacing, font caps, minimum buttons and grid counts share one token system", () => {
  for (const scale of [0.75, 1, 1.6, -100, Infinity, NaN]) {
    const t = createResponsiveTokens(scale);
    assert.ok(t.button.height >= 48);
    assert.ok(t.fontScale >= 0.9 && t.fontScale <= 1.25);
    assert.ok(t.fs(100) <= 125);
    assert.ok(t.s(12) >= 0 && t.radii.card > 0);
  }
  assert.equal(getGridColumns(360), 1);
  assert.equal(getGridColumns(600), 2);
  assert.equal(getGridColumns(834), 3);
  assert.equal(getGridColumns(1600), 4);
  assert.equal(getGridColumns(0), 1);
});

test("invalid transient dimensions and inset inputs never yield NaN or negative metrics", () => {
  for (const [width, height] of [
    [0, 0],
    [-1, 390],
    [NaN, Infinity],
    [360, 0],
    [0, 640],
  ]) {
    const m = getLayoutMetrics(width, height, {
      top: NaN,
      right: Infinity,
      left: -5,
      bottom: 9999,
    });
    const stage = getStageMetrics(m);
    for (const value of [
      m.width,
      m.height,
      m.shortSide,
      m.longSide,
      m.aspectRatio,
      m.safeWidth,
      m.safeHeight,
      m.scale,
      stage.scale,
      stage.width,
      stage.height,
      stage.edge,
    ])
      assert.ok(Number.isFinite(value) && value >= 0);
  }
});
