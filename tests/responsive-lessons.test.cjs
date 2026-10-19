require("../scripts/register-typescript.cjs");
const test = require("node:test");
const assert = require("node:assert/strict");
const { getLayoutMetrics } = require("../theme/responsive.ts");
const {
  getFoundationsStageLayout,
  getLetterLibraryLayout,
} = require("../theme/responsive-foundations.ts");
const {
  getCalendarStageLayout,
  getCalendarRows,
} = require("../theme/responsive-calendar.ts");
const {
  getVocabularyGridLayout,
  getAnimalStageLayout,
} = require("../theme/responsive-vocabulary.ts");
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
const safeInsets = [
  {},
  { top: 24, bottom: 24 },
  { left: 44, right: 20, bottom: 24 },
  { top: 24, right: 44, bottom: 48, left: 20 },
];
function* matrix() {
  for (const [w, h] of devices)
    for (const [width, height] of [
      [w, h],
      [h, w],
    ])
      for (const display of [1, 1.15])
        for (const inset of safeInsets)
          yield getLayoutMetrics(width / display, height / display, inset);
}
function inside(l, m) {
  assert.ok(l.stage.width <= m.safeWidth + 0.001);
  assert.ok(l.stage.height <= m.safeHeight + 0.001);
}

test("letters, library and all ten counting grids fit safe bounds and48dp targets", () => {
  for (const m of matrix()) {
    const picker = getLetterLibraryLayout(m);
    assert.ok(picker.tileSize >= 48);
    assert.ok(picker.width <= m.safeWidth);
    for (const kind of ["letters", "numbers"])
      for (let count = 1; count <= 10; count++) {
        const l = getFoundationsStageLayout(m, kind, count, 8);
        const note = JSON.stringify({
          w: m.width,
          h: m.height,
          insets: m.insets,
          kind,
          count,
        });
        inside(l, m);
        assert.ok(
          l.compositionHeight <= l.stage.reference.height + 0.001,
          note,
        );
        assert.ok(l.buttonHeight * l.stage.scale >= 48 - 0.001, note);
        assert.ok(l.tabWidth * l.stage.scale >= 48 - 0.001, note);
        assert.ok(l.tabsHeight * l.stage.scale >= 48 - 0.001, note);
        assert.ok(l.buttonWidth * l.stage.scale >= 48 - 0.001, note);
        if (kind === "letters") {
          assert.ok(l.boardHeight * l.stage.scale >= 48 - 0.001, note);
          assert.ok(l.toolbarHeight * l.stage.scale >= l.exitSize, note);
          if (l.boardHeight * l.stage.scale >= 120)
            assert.ok(l.wordSize * l.stage.scale >= 16 - 0.001, note);
          assert.ok(
            l.stage.top - m.insets.top + l.toolbarHeight * l.stage.scale >=
              l.exitInset + l.exitSize,
            note,
          );
        }
        if (kind === "numbers")
          assert.ok(l.countLayout.itemSize * l.stage.scale >= 48 - 0.001, note);
      }
  }
});

test("calendar rows retain all chronological items and selectable focus", () => {
  assert.deepEqual(
    getCalendarRows(12, 4).flat(),
    Array.from({ length: 12 }, (_, i) => i),
  );
  for (let selected = 0; selected < 7; selected++)
    assert.deepEqual(
      getCalendarRows(7, 3, selected).flat(),
      Array.from({ length: 7 }, (_, i) => i).filter((i) => i !== selected),
    );
  for (const m of matrix())
    for (const lesson of ["days", "months"]) {
      const l = getCalendarStageLayout(m, lesson);
      const note = JSON.stringify({
        w: m.width,
        h: m.height,
        insets: m.insets,
        lesson,
      });
      inside(l, m);
      assert.ok(l.tileWidth * l.stage.scale >= 48 - 0.001, note);
      assert.ok(l.tileHeight * l.stage.scale >= 48 - 0.001, note);
      assert.ok(
        l.boardHeight +
          (l.stacked && l.guideVisible ? l.guideHeight + l.sceneGap : 0) <=
          l.stage.reference.height + 0.001,
        note,
      );
      assert.ok(
        l.compactFontSize * 1.8 * 1.2 + (l.padding + l.borderWidth) * 2 <=
          l.tileHeight,
        note,
      );
    }
});

test("vocabulary grids and animal controls retain safe viewports and48dp targets", () => {
  for (const m of matrix()) {
    for (const count of [8]) {
      const l = getVocabularyGridLayout(m, count);
      inside(l, m);
      assert.ok(l.tileWidth * l.stage.scale >= 48 - 0.001);
      assert.ok(l.tileHeight * l.stage.scale >= 48 - 0.001);
      assert.ok(
        l.gridHeight + (l.stacked ? l.guideHeight + l.sceneGap : 0) <=
          l.stage.reference.height + 0.001,
      );
    }
    const l = getAnimalStageLayout(m, 9);
    const note = JSON.stringify({ w: m.width, h: m.height, insets: m.insets });
    inside(l, m);
    assert.ok(l.tileWidth * l.stage.scale >= 48 - 0.001, note);
    assert.ok(l.tileHeight * l.stage.scale >= 48 - 0.001, note);
    assert.ok(l.buttonHeight * l.stage.scale >= 48 - 0.001, note);
    assert.ok(l.buttonWidth * l.stage.scale >= 48 - 0.001, note);
    if (l.stacked)
      assert.ok(
        l.guideHeight +
          l.menuHeight +
          l.cardHeight +
          l.buttonHeight +
          l.gap +
          l.sceneGap * 2 <=
          l.stage.reference.height + 0.001,
        note,
      );
  }
});
