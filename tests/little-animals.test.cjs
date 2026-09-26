require("../scripts/register-typescript.cjs");
const test = require("node:test");
const assert = require("node:assert/strict");
const {
  animalActivityLayout,
  littleAnimals,
  nextAnimal,
} = require("../data/little-animals.ts");

test("all animal choices and actions fit landscape phone and tablet screens", () => {
  for (const [w, h] of [
    [568, 320],
    [667, 375],
    [844, 390],
    [1024, 600],
    [1280, 720],
    [1920, 1080],
  ]) {
    const l = animalActivityLayout(w, h);
    assert.ok(
      l.guideWidth + l.mainWidth + l.menuWidth + l.gap * 2 <=
        w - l.edge * 2 + 0.01,
    );
    assert.ok(l.topInset + l.bodyHeight + l.gap <= h - l.edge * 2 + 0.01);
    assert.ok(
      l.tileHeight >= 44 && l.tileWidth >= 44,
      `${w}x${h} menu touch targets`,
    );
    assert.equal(l.columns, 1);
    assert.equal(l.tileWidth, l.menuWidth);
    assert.ok(l.menuHeight <= l.bodyHeight);
    assert.ok(
      l.menuContentHeight >= l.tileHeight * littleAnimals.length,
      `${w}x${h} menu content height`,
    );
    assert.ok(l.cardHeight > 100 && l.buttonHeight >= 44);
  }
});

test("reference proportions keep the feature card compact and selector readable", () => {
  const l = animalActivityLayout(1672, 941);
  assert.ok(l.mainWidth / l.cardHeight < 1.35, "feature card is not stretched");
  assert.ok(l.menuWidth >= 300, "selector matches the wide reference rail");
  assert.ok(l.guideWidth >= 350, "mascot receives the reference-sized column");
});

test("Next visits each animal and loops back to the first picture", () => {
  let index = 0;
  const seen = new Set();
  for (let n = 0; n < littleAnimals.length; n++) {
    seen.add(littleAnimals[index].id);
    index = nextAnimal(index);
  }
  assert.equal(seen.size, littleAnimals.length);
  assert.equal(index, 0);
});
