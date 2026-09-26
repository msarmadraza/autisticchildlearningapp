require("../scripts/register-typescript.cjs");
const test = require("node:test");
const assert = require("node:assert/strict");
const {
  littleNumbers,
  numberWindow,
  numberActivityLayout,
  countingGrid,
} = require("../data/little-numbers.ts");
const { categories } = require("../data/learning.ts");

test("counting lessons teach exactly one through ten with Urdu numerals and names", () => {
  assert.equal(
    categories.find((category) => category.id === "numbers").items,
    littleNumbers,
  );
  assert.deepEqual(
    littleNumbers.map((item) => item.value),
    [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
  );
  assert.deepEqual(
    littleNumbers.map((item) => item.urduNumeral),
    ["۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹", "۱۰"],
  );
  assert.deepEqual(
    littleNumbers.map((item) => item.urdu),
    ["ایک", "دو", "تین", "چار", "پانچ", "چھ", "سات", "آٹھ", "نو", "دس"],
  );
  assert.equal(new Set(littleNumbers.map((item) => item.id)).size, 10);
  for (const item of littleNumbers) {
    assert.equal(item.picture, `number-count:${item.value}`);
    assert.equal(item.letter, item.urduNumeral);
    assert.equal(item.digit, String(item.value));
    assert.ok(item.roman && item.english);
    assert.match(item.accent, /^#[0-9A-F]{6}$/i);
    assert.equal(
      item.color,
      undefined,
      "counting pictures should not become color tiles",
    );
  }
});

test("responsive menus fill every slot and keep the current lesson visible at both ends", () => {
  assert.deepEqual(numberWindow(0, 7), [0, 1, 2, 3, 4, 5, 6]);
  assert.deepEqual(numberWindow(9, 7), [3, 4, 5, 6, 7, 8, 9]);
  for (let capacity = 1; capacity <= 10; capacity++) {
    for (let active = 0; active < 10; active++) {
      const menu = numberWindow(active, capacity);
      assert.equal(menu.length, capacity);
      assert.ok(menu.includes(active));
      assert.equal(new Set(menu).size, capacity);
      menu.forEach((lesson, slot) => {
        assert.ok(lesson >= 0 && lesson < 10);
        assert.equal(lesson, menu[0] + slot);
      });
    }
  }
  assert.deepEqual(numberWindow(0), numberWindow(9));
});

test("each lesson has a distinct cartoon object and an accessible object name", () => {
  assert.equal(new Set(littleNumbers.map((item) => item.artIndex)).size, 10);
  for (const item of littleNumbers) {
    assert.ok(item.artIndex >= 0 && item.artIndex < 40);
    assert.ok(item.objectSingular && item.objectPlural);
    assert.doesNotMatch(item.objectSingular, /object/);
  }
});

test("counting grid displays every object once in rows of at most five", () => {
  for (let value = 1; value <= 10; value++) {
    const grid = countingGrid(value, 580, 310);
    assert.deepEqual(
      grid.rows.flat(),
      Array.from({ length: value }, (_, n) => n),
    );
    assert.equal(grid.rows.length, value > 5 ? 2 : 1);
    assert.ok(grid.rows.every((row) => row.length <= 5));
    if (value > 5) assert.equal(grid.rows[0].length, 5);
  }
});

test("menu, board, controls and ten countable objects fit phone, tablet and desktop", () => {
  for (const [width, height] of [
    [568, 320],
    [640, 360],
    [740, 320],
    [844, 390],
    [932, 430],
    [1024, 600],
    [1024, 768],
    [1180, 820],
    [1600, 900],
    [1920, 1080],
  ]) {
    const layout = numberActivityLayout(width, height);
    assert.equal(
      numberWindow(0, layout.visibleCount).length,
      layout.visibleCount,
    );
    assert.ok(layout.tabsWidth >= layout.boardWidth - 25);
    if (width >= 1024) assert.equal(layout.visibleCount, 10);
    const label = `${width}x${height}`;
    assert.ok(
      layout.contentWidth + layout.edge * 2 <= width,
      `${label} scene width`,
    );
    assert.ok(
      layout.sceneHeight + layout.edge * 2 <= height,
      `${label} scene height`,
    );
    assert.ok(
      layout.tabsWidth <= layout.boardWidth + 0.001,
      `${label} menu width`,
    );
    assert.ok(
      layout.tabWidth >= 44 && layout.tabsHeight >= 44,
      `${label} tab touch area`,
    );
    assert.ok(layout.controlHeight >= 48, `${label} controls`);
    assert.ok(
      layout.numeralWidth + layout.countWidth + layout.boardPadding * 2 <=
        layout.boardWidth + 0.001,
      `${label} board width`,
    );
    assert.ok(
      layout.countHeight + layout.wordHeight + layout.boardPadding * 2 <=
        layout.boardHeight + 0.001,
      `${label} board height`,
    );
    for (let value = 1; value <= 10; value++) {
      const grid = countingGrid(value, layout.countWidth, layout.countHeight);
      assert.ok(grid.itemSize > 0, `${label} object size`);
      for (const row of grid.rows) {
        assert.ok(
          row.length * grid.itemSize + (row.length - 1) * grid.gap <=
            layout.countWidth + 0.001,
          `${label} ${value} objects row fits`,
        );
      }
      assert.ok(
        grid.rows.length * grid.itemSize + (grid.rows.length - 1) * grid.gap <=
          layout.countHeight + 0.001,
        `${label} ${value} objects height fits`,
      );
    }
  }
});
