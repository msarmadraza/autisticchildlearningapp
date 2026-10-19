require("../scripts/register-typescript.cjs");
const test = require("node:test");
const assert = require("node:assert/strict");
const {
  littleWords,
  nextWordCue,
  spellingFocusSequence,
  wordAudioCue,
} = require("../data/little-words.ts");
const { categories } = require("../data/learning.ts");
const {
  getLayoutMetrics,
  getWordStageLayout,
} = require("../theme/responsive.ts");
const glyphs = require("../assets/little-letters/glyphs.json");

test("word boxes reconstruct each complete Urdu word and use available teaching glyphs", () => {
  assert.equal(
    categories.find((category) => category.id === "words").items,
    littleWords,
  );
  assert.equal(
    new Set(littleWords.map((word) => word.id)).size,
    littleWords.length,
  );
  assert.equal(littleWords.length, 12);
  assert.equal(
    littleWords.every(
      (word) =>
        word.picture.startsWith("letter-art:") ||
        word.picture.startsWith("learning-3d:"),
    ),
    true,
  );
  for (const word of littleWords) {
    assert.equal(
      word.letters.map((letter) => letter.letter).join(""),
      word.urdu,
    );
    assert.equal(word.letters.length, Array.from(word.urdu).length);
    word.letters.forEach((letter) => assert.ok(glyphs[letter.id]?.path));
  }
  assert.deepEqual(
    littleWords[0].letters.map((letter) => letter.letter),
    ["ا", "ن", "گ", "و", "ر"],
  );
  assert.deepEqual(wordAudioCue(littleWords[0], "spelling").letterIds, [
    "alif",
    "noon",
    "gaaf",
    "wao",
    "ray",
  ]);
  assert.equal(littleWords[0].id, "angoor");
  assert.equal(littleWords[1].id, "anda");
});

test("spelling focus advances through every letter once in spoken order", () => {
  assert.deepEqual(spellingFocusSequence(4), [0, 1, 2, 3]);
  assert.deepEqual(spellingFocusSequence(5), [0, 1, 2, 3, 4]);
  assert.deepEqual(spellingFocusSequence(0), []);
  assert.deepEqual(spellingFocusSequence(-2), []);
});

test("word cues start with the whole word and alternate with spelling", () => {
  let cue = null;
  const sequence = Array.from({ length: 6 }, () => (cue = nextWordCue(cue)));
  assert.deepEqual(sequence, [
    "word",
    "spelling",
    "word",
    "spelling",
    "word",
    "spelling",
  ]);
  assert.deepEqual(wordAudioCue(littleWords[0], "word"), {
    lessonId: "angoor",
    kind: "word",
    letterIds: ["alif", "noon", "gaaf", "wao", "ray"],
  });
});

test("all curriculum words use the shared stage and preserve generous Urdu line boxes", () => {
  for (const [width, height] of [
    [360, 640],
    [640, 360],
    [844, 390],
    [1024, 768],
    [1600, 900],
  ]) {
    for (const word of littleWords) {
      const layout = getWordStageLayout(
        getLayoutMetrics(width, height),
        word.letters.length,
      );
      const label = word.id + " " + width + "x" + height;
      assert.ok(layout.wordSize > 0, label);
      assert.ok(layout.wordLineHeight >= layout.wordSize * 1.703, label);
      assert.ok(layout.pictureSize <= layout.pictureWidth, label);
      assert.equal(
        layout.tile.rowCounts.reduce((sum, count) => sum + count, 0),
        word.letters.length,
        label,
      );
      assert.ok(
        layout.tile.rowWidth <=
          layout.boardWidth -
            layout.letterPadding * 2 -
            layout.borderWidth * 2 +
            0.001,
        label,
      );
      assert.ok(layout.buttonHeight * layout.stage.scale >= 48 - 0.001, label);
      assert.ok(
        layout.compositionHeight <= layout.stage.reference.height + 0.001,
        label,
      );
    }
  }
});
