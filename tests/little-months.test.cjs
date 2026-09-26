require("../scripts/register-typescript.cjs");
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const {
  littleMonths,
  monthsActivityLayout,
} = require("../data/little-months.ts");
const { categories } = require("../data/learning.ts");

test("the months lesson includes all twelve Urdu months and bundled illustrations", () => {
  assert.equal(categories[7].id, "months");
  assert.equal(categories[7].items, littleMonths);
  assert.deepEqual(
    littleMonths.map((m) => m.urdu),
    [
      "جنوری",
      "فروری",
      "مارچ",
      "اپریل",
      "مئی",
      "جون",
      "جولائی",
      "اگست",
      "ستمبر",
      "اکتوبر",
      "نومبر",
      "دسمبر",
    ],
  );
  assert.equal(new Set(littleMonths.map((m) => m.id)).size, 12);
  for (const month of littleMonths) {
    assert.ok(
      fs.existsSync(
        path.join(__dirname, "../assets/little-months", month.id + ".png"),
      ),
    );
  }
});

test("all twelve month cards fit in four columns and three rows with readable art", () => {
  for (const [width, height] of [
    [568, 320],
    [667, 375],
    [844, 390],
    [1024, 600],
    [1280, 720],
    [1920, 1080],
  ]) {
    const l = monthsActivityLayout(width, height);
    assert.ok(l.mascotWidth + l.gap + l.menuWidth <= width - l.edge * 2 + 0.01);
    assert.ok(l.menuHeight <= height - l.edge * 2 + 0.01);
    assert.ok(l.tileWidth * 4 + l.gap * 3 <= l.menuWidth);
    assert.ok(l.tileWidth * 5 + l.gap * 4 > l.menuWidth);
    assert.ok(l.tileHeight * 3 + l.gap * 2 <= l.menuHeight + 0.01);
    assert.ok(l.tileWidth >= 44 && l.tileHeight >= 44 && l.homeSize >= 44);
    assert.ok(l.tileHeight - l.captionHeight - l.cardPadding * 2 - 7 >= 38);
    assert.ok(l.mascotSize <= l.contentHeight);
  }
});
