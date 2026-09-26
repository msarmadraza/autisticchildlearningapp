require("../scripts/register-typescript.cjs");
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { littleBody, bodyActivityLayout } = require("../data/little-body.ts");
const { categories } = require("../data/learning.ts");

test("body lesson includes all eight labeled image assets", () => {
  assert.equal(littleBody.length, 8);
  assert.equal(new Set(littleBody.map((p) => p.id)).size, 8);
  assert.equal(categories.find((c) => c.id === "body").items, littleBody);
  for (const part of littleBody) {
    assert.ok(part.urdu && part.roman && part.english);
    assert.ok(
      fs.existsSync(
        path.join(__dirname, "../assets/little-body", part.id + ".png"),
      ),
    );
  }
});

test("boy and all eight touch targets fit landscape phones and tablets", () => {
  for (const [width, height] of [
    [568, 320],
    [667, 375],
    [844, 390],
    [1024, 600],
    [1280, 720],
    [1920, 1080],
  ]) {
    const l = bodyActivityLayout(width, height);
    assert.ok(l.boyWidth + l.gap + l.menuWidth <= width - l.edge * 2 + 0.01);
    assert.ok(l.menuHeight <= height - l.edge * 2 + 0.01);
    assert.ok(l.tileWidth * 4 + l.gap * 3 <= l.menuWidth + 0.01);
    assert.ok(l.tileWidth >= 44 && l.tileHeight >= 44);
    assert.ok(l.tileHeight - l.fontSize * 1.6 - 25 > 40);
    assert.ok(l.homeSize >= 44);
  }
});
