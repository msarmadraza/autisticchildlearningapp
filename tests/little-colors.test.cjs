require("../scripts/register-typescript.cjs");
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const {
  littleColors,
  colorActivityLayout,
} = require("../data/little-colors.ts");
const { categories } = require("../data/learning.ts");

test("the colour lesson keeps the eight learning colours in display order", () => {
  assert.equal(
    categories.find((category) => category.id === "colors").items,
    littleColors,
  );
  assert.deepEqual(
    littleColors.map((item) => item.id),
    ["red", "yellow", "purple", "pink", "orange", "green", "blue", "brown"],
  );
  assert.deepEqual(
    littleColors.map((item) => item.urdu),
    ["سرخ", "پیلا", "جامنی", "گلابی", "نارنجی", "سبز", "نیلا", "بھورا"],
  );
  for (const item of littleColors) assert.match(item.accent, /^#[0-9A-F]{6}$/i);
});

test("the colour lesson uses separate scene art, mascot art, and object menu cards", () => {
  const source = fs.readFileSync(
    path.join(__dirname, "..", "components", "LittleColorsActivity.tsx"),
    "utf8",
  );
  assert.match(source, /testID="color-guide-bear"/);
  assert.match(source, /testID={`color-card-\${item\.id}`}/);
  assert.match(source, /colorsAudioSources\[selected\]/);
  assert.match(source, /useRecordedLessonAudio/);
  assert.doesNotMatch(source, /-provided\.png/);

  for (const id of littleColors.map((item) => item.id)) {
    assert.ok(
      fs.existsSync(
        path.join(
          __dirname,
          "..",
          "assets",
          "little-colors",
          `object-${id}-v2.png`,
        ),
      ),
      `${id} object cutout exists`,
    );
  }
  assert.ok(
    fs.existsSync(
      path.join(
        __dirname,
        "..",
        "assets",
        "little-colors",
        "guide-bear-artist-v2.png",
      ),
    ),
    "separate artist mascot exists",
  );
});

test("the responsive four by two colour grid fits landscape screens", () => {
  for (const [width, height] of [
    [320, 240],
    [568, 320],
    [640, 360],
    [844, 390],
    [1024, 600],
    [1280, 720],
    [1920, 1080],
  ]) {
    const layout = colorActivityLayout(width, height);
    const label = `${width}x${height}`;
    assert.ok(layout.tileWidth >= 44, `${label} touch width`);
    assert.ok(layout.tileHeight >= 44, `${label} touch height`);
    assert.ok(
      layout.gridWidth + layout.guideWidth + layout.gap + layout.gridShift <=
        layout.contentWidth + 0.001,
      `${label} scene width`,
    );
    assert.ok(
      layout.gridHeight + layout.edge * 2 <= height + 0.001,
      `${label} scene height`,
    );
    assert.ok(
      layout.sceneWidth <= layout.contentWidth + 0.001,
      `${label} full scene width`,
    );
    assert.ok(
      layout.sceneHeight + layout.edge * 2 <= height + 0.001,
      `${label} full scene height`,
    );
    assert.equal(layout.gridWidth, layout.tileWidth * 4 + layout.gap * 3);
    assert.equal(layout.gridHeight, layout.tileHeight * 2 + layout.gap);
  }
});

test("the large rainbow-room composition follows the supplied card and mascot alignment", () => {
  const layout = colorActivityLayout(1672, 941);
  const sceneLeft = (1672 - layout.sceneWidth) / 2 - layout.sceneShift;
  const gridLeft = sceneLeft + layout.guideWidth + layout.gap;
  const gridTop =
    (941 - layout.sceneHeight) / 2 +
    (layout.sceneHeight - layout.gridHeight) / 2 -
    layout.sceneLift;

  assert.ok(layout.tileWidth >= 258 && layout.tileWidth <= 265);
  assert.ok(layout.tileHeight >= 343 && layout.tileHeight <= 352);
  assert.ok(gridLeft >= 482 && gridLeft <= 490);
  assert.ok(gridTop >= 94 && gridTop <= 102);
  assert.ok(layout.homeSize >= 74);
  assert.ok(layout.guideWidth * 1.175 >= 489);
  assert.ok(layout.mascotLift >= 15);
});
