require("../scripts/register-typescript.cjs");
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const {
  dayCardFrame,
  littleDays,
  daysActivityLayout,
} = require("../data/little-days.ts");
const { categories } = require("../data/learning.ts");

test("the seventh category teaches all seven Urdu weekdays in order", () => {
  assert.equal(categories[6].id, "days");
  assert.equal(categories[6].items, littleDays);
  assert.deepEqual(
    littleDays.map((d) => d.urdu),
    ["پیر", "منگل", "بدھ", "جمعرات", "جمعہ", "ہفتہ", "اتوار"],
  );
  assert.equal(new Set(littleDays.map((d) => d.id)).size, 7);
  assert.equal(littleDays[4].picture, "🕌");
  for (const day of littleDays) {
    assert.ok(
      fs.existsSync(
        path.join(__dirname, "../assets/little-days", day.id + ".png"),
      ),
    );
  }
  assert.ok(
    fs.existsSync(path.join(__dirname, "../assets/little-days/background.png")),
  );
});

test("four plus three weekday cards and Bhalu fit landscape devices", () => {
  for (const [width, height] of [
    [568, 320],
    [667, 375],
    [844, 390],
    [1024, 600],
    [1280, 720],
    [1920, 1080],
  ]) {
    const l = daysActivityLayout(width, height);
    assert.ok(l.mascotWidth + l.gap + l.menuWidth <= width - l.edge * 2 + 0.01);
    assert.ok(l.menuHeight <= height - l.edge * 2 + 0.01);
    assert.ok(l.tileWidth * 4 + l.gap * 3 <= l.menuWidth);
    assert.ok(l.tileWidth * 5 + l.gap * 4 > l.menuWidth);
    assert.ok(l.tileWidth >= 44 && l.tileHeight >= 44 && l.homeSize >= 44);
    assert.ok(l.tileHeight - l.fontSize * 1.6 - 25 > 40);
    assert.ok(l.mascotSize <= l.contentHeight);
  }
});

test("one focused day and six compact days fit and swap positions", () => {
  for (const [width, height] of [
    [568, 320],
    [667, 375],
    [844, 390],
    [1024, 600],
    [1280, 720],
    [1920, 1080],
  ]) {
    const l = daysActivityLayout(width, height);
    assert.ok(l.boardWidth <= l.contentWidth + 0.01);
    assert.ok(l.boardHeight <= l.contentHeight + 0.01);
    assert.ok(l.heroWidth > l.compactCardWidth);
    assert.ok(l.heroHeight > l.compactCardHeight);
    for (let selected = 0; selected < littleDays.length; selected += 1) {
      const frames = littleDays.map((_, index) =>
        dayCardFrame(l, index, selected),
      );
      assert.deepEqual(frames[selected], {
        left: 0,
        top: 0,
        width: l.heroWidth,
        height: l.heroHeight,
      });
      assert.equal(
        frames.filter(
          (frame) =>
            frame.width === l.compactCardWidth &&
            frame.height === l.compactCardHeight,
        ).length,
        6,
      );
      for (const frame of frames) {
        assert.ok(frame.left >= 0 && frame.top >= 0);
        assert.ok(frame.left + frame.width <= l.boardWidth + 0.01);
        assert.ok(frame.top + frame.height <= l.boardHeight + 0.01);
      }
    }
  }
});
