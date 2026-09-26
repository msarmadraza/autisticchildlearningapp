require("../scripts/register-typescript.cjs");
const test = require("node:test");
const assert = require("node:assert/strict");
const {
  littleWords,
  nextWordCue,
  spellingFocusSequence,
  wordAudioCue,
  wordActivityLayout,
} = require("../data/little-words.ts");
const { categories } = require("../data/learning.ts");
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
    ["ا", "ن", "ڈ", "ا"],
  );
  assert.deepEqual(wordAudioCue(littleWords[0], "spelling").letterIds, [
    "alif",
    "noon",
    "ddaal",
    "alif",
  ]);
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
    lessonId: "anda",
    kind: "word",
    letterIds: ["alif", "noon", "ddaal", "alif"],
  });
});

test("word header, separate letter panel and navigation fit landscape screens", () => {
  for (const [width, height] of [
    [320, 240],
    [480, 280],
    [568, 320],
    [640, 360],
    [844, 390],
    [932, 430],
    [1024, 600],
    [1024, 768],
    [1180, 820],
    [1600, 900],
    [1920, 1080],
  ]) {
    for (const word of littleWords) {
      const layout = wordActivityLayout(width, height, word.letters.length);
      const label = `${word.id} ${width}x${height}`;
      assert.ok(layout.contentWidth + layout.edge * 2 <= width, label);
      assert.ok(layout.sceneHeight + layout.edge * 2 <= height + 0.001, label);
      assert.ok(layout.pictureSize > 0 && layout.wordSize > 0, label);
      assert.ok(layout.pictureSize <= layout.topHeight, label);
      assert.ok(layout.wordHeight <= layout.topHeight + 0.001, label);
      assert.ok(
        layout.boardHeight +
          layout.letterPanelHeight +
          layout.controlHeight +
          layout.gap * 2 <=
          layout.sceneHeight + 0.001,
        label,
      );
      assert.ok(
        layout.tileSize + layout.letterPadding * 2 <=
          layout.letterPanelHeight + 0.001,
        label,
      );
      assert.ok(
        word.letters.length * layout.tileSize +
          (word.letters.length - 1) * layout.tileGap <=
          layout.letterInnerWidth + 0.001,
        label,
      );
      assert.ok(layout.controlHeight >= 48, label);
      assert.ok(
        layout.controlHeight +
          layout.navigationButtonWidth * 2 +
          layout.gap * 2 <=
          layout.boardWidth,
        label,
      );
      assert.ok(
        layout.boardLeft + layout.boardWidth <= layout.contentWidth + 0.001,
        label,
      );
    }
  }
});
