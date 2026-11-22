require("../scripts/register-typescript.cjs");
const test = require("node:test");
const assert = require("node:assert/strict");
const { getGameHeaderLayout } = require("../components/game-header-layout.ts");
const { getJorTorLayout } = require("../components/jor-tor-layout.ts");
const { getLetterMatchLayout } = require("../components/letter-match-layout.ts");
const { getBalloonTrack } = require("../components/balloon-track-layout.ts");
const { jorTorRounds } = require("../data/jor-tor-express.ts");
const {
  createUrduBalloonWave,
  urduBalloonPopRounds,
} = require("../data/urdu-balloon-pop.ts");

const windowSizes = [
  [220, 460],
  [240, 260],
  [280, 360],
  [320, 568],
  [360, 700],
  [412, 820],
  [500, 320],
  [568, 320],
  [600, 400],
  [610, 390],
  [640, 360],
  [844, 390],
  [600, 900],
  [800, 1280],
  [1280, 800],
];

test("all Missing Letter words and answer choices fit portrait and split layouts", () => {
  const maxLetters = Math.max(...jorTorRounds.map(({ word }) => Array.from(word).length));
  for (const [width, height] of windowSizes) {
    const layout = getJorTorLayout(width, height, jorTorRounds.length, maxLetters);
    const border = 8;
    const innerWidth = layout.stacked
      ? layout.stageWidth - border - layout.puzzlePadding * 2
      : Math.min(720, layout.stageWidth - layout.podWidth - (layout.compact ? 14 : 30)) -
        border -
        layout.puzzlePadding * 2;
    assert.equal(layout.stacked, width < 560 || height > width);
    assert.ok(layout.stageWidth <= width);
    assert.ok(layout.podWidth >= 48);
    assert.ok(layout.pictureSize <= layout.podWidth);
    assert.ok(layout.optionSize >= 48, `${width}x${height}: choices must remain tappable`);
    for (const round of jorTorRounds) {
      const letters = Array.from(round.word).length;
      const letterWidth = letters * layout.letterSize + (letters - 1) * layout.wordGap;
      const optionWidth = round.choices.length * layout.optionSize + (round.choices.length - 1) * layout.choiceGap;
      assert.ok(letterWidth <= innerWidth + 0.001, `${width}x${height}: ${round.word} fits`);
      assert.ok(optionWidth <= innerWidth + 0.001, `${width}x${height}: all choices fit`);
    }
  }
  const phoneLandscape = getJorTorLayout(844, 390, jorTorRounds.length, maxLetters);
  assert.equal(phoneLandscape.stacked, false);
  assert.equal(phoneLandscape.letterSize, 70);
  assert.equal(phoneLandscape.optionSize, 76);
});

test("Letter Match cards, glyphs and drag endpoints stay inside the resized board", () => {
  for (const [width, height] of windowSizes) {
    const total = 5;
    const header = getGameHeaderLayout(width, height, total);
    const layout = getLetterMatchLayout(width, height, total);
    assert.ok(layout.boardWidth + layout.outerGap * 2 <= width);
    assert.ok(header.height + layout.matchHeight + layout.boardPadding * 2 + layout.outerGap <= height + 0.001);
    assert.ok(layout.glyphSize <= layout.letterCardWidth - 10);
    assert.ok(layout.imageSize <= layout.objectCardWidth);
    assert.ok(layout.imageSize <= layout.cardHeight);
    assert.ok(layout.cardHeight + layout.rowGap >= 48, "48dp drag handles have separate rows");
    assert.ok(layout.leftAnchor + 48 < layout.rightAnchor, "the connector path separates the touch handle from the destination");
    assert.ok(layout.rightAnchor + layout.objectCardWidth <= layout.matchWidth);
  }
});

test("narrow Balloon Pop lanes keep moving 48dp hitboxes on screen and separated", () => {
  let seed = 17641;
  const random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2 ** 32);
  for (const width of [220, 240, 280, 360, 412, 500]) {
    const fieldLeft = 8;
    const fieldWidth = width - 16;
    for (const round of urduBalloonPopRounds) {
      const wave = createUrduBalloonWave(round, random);
      const ratios = wave.map(({ xRatio }) => xRatio);
      const tracks = wave.map(({ sizeScale }, index) =>
        getBalloonTrack(fieldLeft, fieldWidth, ratios, index, 76 * sizeScale),
      );
      for (let index = 0; index < tracks.length; index++) {
        const { size, left, horizontalTravel } = tracks[index];
        assert.ok(size >= 48);
        assert.ok(left - horizontalTravel >= fieldLeft);
        assert.ok(left + size + horizontalTravel <= width - fieldLeft);
        if (index) {
          const previous = tracks[index - 1];
          assert.ok(previous.left + previous.size + previous.horizontalTravel <= left - horizontalTravel + 0.001);
        }
      }
    }
  }
  assert.deepEqual(getBalloonTrack(15, 814, [0.12, 0.35, 0.61, 0.85], 1, 90), {
    size: 90,
    left: 15 + 0.35 * 814 - 45,
    horizontalTravel: undefined,
  });
});
