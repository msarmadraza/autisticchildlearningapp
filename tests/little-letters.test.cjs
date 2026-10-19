require("../scripts/register-typescript.cjs");
require.extensions[".png"] = (module, filename) => {
  module.exports = filename;
};
require.extensions[".webp"] = (module, filename) => {
  module.exports = filename;
};
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const {
  littleLetters,
  littleLetterLayout,
  nextLetterCue,
  letterWindow,
  letterLessonGlyphOffset,
} = require("../data/little-letters.ts");
const {
  letterArtBounds,
  letterArtOverrides,
  letterArtSheets,
} = require("../data/little-letter-art.ts");
const glyphs = require("../assets/little-letters/glyphs.json");
const { categories } = require("../data/learning.ts");

test("all 40 Urdu teaching forms have one lesson and their own illustration", () => {
  assert.deepEqual(
    littleLetters.map((item) => item.letter),
    Array.from("اآبپتٹثجچحخدڈذرڑزژسشصضطظعغفقکگلمنںوہھءیے"),
  );
  assert.equal(littleLetters.length, 40);
  assert.equal(new Set(littleLetters.map((item) => item.id)).size, 40);
  assert.equal(new Set(littleLetters.map((item) => item.art)).size, 40);
  assert.equal(categories[0].items, littleLetters);
  assert.deepEqual(
    categories.slice(1).map((item) => [item.id, item.items.length]),
    [
      ["numbers", 10],
    ["words", 12],
      ["colors", 8],
      ["animals", 9],
      ["body", 8],
      ["days", 7],
      ["months", 12],
    ],
  );
  for (const item of littleLetters) {
    assert.equal(item.picture, `letter-art:${item.art}`);
    assert.ok(item.urdu && item.roman && item.english);
    if (item.id === "hamza") assert.match(item.urdu, /[ءأؤئٔ]/u);
    else
      assert.ok(
        item.urdu.includes(item.letter),
        `${item.id} is present in its word`,
      );
    assert.equal("letters" in item, false, "no separate spelling blocks");
    assert.ok(glyphs[item.id].path.length > 20);
    assert.equal(glyphs[item.id].viewBox.split(" ").length, 4);
  }
});

test("every artwork crop is complete, valid and within a bundled atlas", () => {
  assert.equal(letterArtBounds.length, 40);
  for (const sheet of letterArtSheets) assert.ok(fs.existsSync(sheet.source));
  letterArtBounds.forEach((box, index) => {
    const sheet = letterArtSheets[box.sheet];
    assert.ok(
      box.x >= 0 && box.y >= 0 && box.width > 0 && box.height > 0,
      `crop ${index}`,
    );
    assert.ok(box.x + box.width <= sheet.width, `crop ${index} width`);
    assert.ok(box.y + box.height <= sheet.height, `crop ${index} height`);
  });
});

test("every letter uses its own bundled 3D learning object", () => {
  assert.deepEqual(
    Object.keys(letterArtOverrides).map(Number),
    Array.from({ length: 40 }, (_, index) => index),
  );
  Object.values(letterArtOverrides).forEach((source) =>
    assert.ok(fs.existsSync(source)),
  );
});

test("board, picture, Urdu word and touch controls fit phone and tablet sizes", () => {
  for (const [w, h] of [
    [320, 240],
    [480, 280],
    [568, 320],
    [640, 360],
    [740, 320],
    [844, 390],
    [932, 430],
    [1024, 600],
    [1024, 768],
    [1180, 820],
    [1366, 1024],
    [1920, 1080],
  ]) {
    const s = littleLetterLayout(w, h);
    assert.ok(s.contentWidth + s.edge * 2 <= w, `${w} scene width`);
    assert.ok(s.sceneHeight + s.edge * 2 <= h, `${w} scene height`);
    assert.ok(
      s.pictureSize + s.wordHeight + 28 <= s.boardHeight + 0.01,
      `${w} picture and word`,
    );
    assert.ok(s.controlHeight >= 48);
    assert.ok(s.tabsWidth <= s.boardWidth);
    assert.ok(s.tabWidth >= 44 && s.tabsHeight >= 44);
    assert.ok(
      s.controlHeight + Math.min(s.boardWidth * 0.31, 214) * 2 + 20 <=
        s.boardWidth,
      `${w} controls width`,
    );
  }
});

test("letter menu keeps all forty selections visible in a full, bounded window", () => {
  for (let count = 1; count <= 10; count++) {
    for (let active = 0; active < 40; active++) {
      const menu = letterWindow(active, count);
      assert.equal(menu.length, count);
      assert.ok(menu.includes(active));
      assert.equal(new Set(menu).size, count);
      menu.forEach((index, slot) => {
        assert.ok(index >= 0 && index < 40);
        assert.equal(index, menu[0] + slot);
      });
    }
  }
});

test("low-sitting letter shapes are lifted into both the board and menu tab", () => {
  for (const id of ["tay", "ttay", "say", "seen", "choti-ye", "bari-ye"]) {
    assert.ok(letterLessonGlyphOffset(id, 320, "board") < -35, `${id} board`);
    assert.ok(letterLessonGlyphOffset(id, 55, "tab") < -10, `${id} tab`);
  }
  assert.equal(letterLessonGlyphOffset("alif", 320, "board"), 0);
  assert.equal(letterLessonGlyphOffset("bari-ye", 320, "board", "web"), 0);
  const source = fs.readFileSync(require("node:path").join(__dirname, "..", "components", "LittleLettersActivity.tsx"), "utf8");
  assert.match(source, /letterLessonGlyphOffset\(\s*letter\.id/);
  assert.match(source, /letterLessonGlyphOffset\(\s*item\.id/);
});

test("future recordings retain the three-tap letter, word, spelling sequence", () => {
  let cue = null;
  const actual = [];
  for (let n = 0; n < 7; n++) actual.push((cue = nextLetterCue(cue)));
  assert.deepEqual(actual, [
    "letter",
    "word",
    "spelling",
    "letter",
    "word",
    "spelling",
    "letter",
  ]);
});
