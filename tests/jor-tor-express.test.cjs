require("../scripts/register-typescript.cjs");
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const {
  isCorrectJorTorChoice,
  jorTorRounds,
  jorTorStars,
} = require("../data/jor-tor-express.ts");

const root = path.join(__dirname, "..");

test("the missing-letter game ships eight valid progressive Urdu words", () => {
  assert.equal(jorTorRounds.length, 8);
  assert.equal(new Set(jorTorRounds.map((round) => round.id)).size, 8);
  assert.equal(jorTorRounds.some((round) => round.id === "gul"), false);
  assert.equal(jorTorRounds.some((round) => round.id === "baagh"), false);
  assert.deepEqual(
    new Set(jorTorRounds.map((round) => round.skill)),
    new Set(["starter", "middle", "ending", "aspirated"]),
  );

  for (const round of jorTorRounds) {
    const letters = Array.from(round.word);
    const answer = letters[round.missingIndex];
    assert.ok(answer, `${round.id} has an in-bounds missing index`);
    assert.equal(round.choices.length, 3, `${round.id} has three choices`);
    assert.equal(
      new Set(round.choices.map((choice) => choice.character)).size,
      3,
      `${round.id} choices are visually distinct`,
    );
    assert.equal(
      new Set(round.choices.map((choice) => choice.id)).size,
      3,
      `${round.id} has unique tappable choice ids`,
    );
    assert.equal(
      round.choices.filter((choice) => choice.character === answer).length,
      1,
      `${round.id} contains the answer exactly once`,
    );
    assert.ok(round.picture.length > 0, `${round.id} has a picture cue`);
  }
});

test("missing-letter answers and mastery rewards are deterministic", () => {
  for (const round of jorTorRounds) {
    const answer = Array.from(round.word)[round.missingIndex];
    const correct = round.choices.find((choice) => choice.character === answer);
    const wrong = round.choices.find((choice) => choice.character !== answer);
    assert.equal(isCorrectJorTorChoice(round, correct), true);
    assert.equal(isCorrectJorTorChoice(round, wrong), false);
  }

  assert.equal(jorTorStars(0), 0);
  assert.equal(jorTorStars(3), 1);
  assert.equal(jorTorStars(6), 2);
  assert.equal(jorTorStars(8), 3);
});

test("the game is picture-led, low-text, animated, and no longer a train", () => {
  const component = fs.readFileSync(
    path.join(root, "components", "JorTorExpressGame.tsx"),
    "utf8",
  );

  assert.match(component, /jor-tor-missing-slot/);
  assert.match(component, /jor-tor-choice-/);
  assert.match(component, /isCorrectJorTorChoice/);
  assert.match(component, /Animated\.sequence/);
  assert.match(component, /setTimeout\(advanceRound/);
  assert.match(component, /<Picture value=\{round\.picture\}/);
  assert.match(component, /meadow-background\.webp/);
  assert.match(component, /blurRadius=\{5\}/);
  assert.match(component, /درست حرف منتخب کریں/);
  assert.doesNotMatch(component, /TrainEngine|games-goggles|<Mascot/);
  assert.doesNotMatch(component, /BUILD URDU WORDS|لفظ بنائیں/);
});

test("the replacement stays wired to the existing route and progress id", () => {
  const app = fs.readFileSync(path.join(root, "App.tsx"), "utf8");
  const games = fs.readFileSync(
    path.join(root, "screens", "GamesScreen.tsx"),
    "utf8",
  );
  const wrapper = fs.readFileSync(
    path.join(root, "screens", "JorTorGameScreen.tsx"),
    "utf8",
  );

  assert.match(app, /jorTor:\s*JorTorGameScreen/);
  assert.match(games, /FIND THE MISSING LETTER/);
  assert.match(games, /حرف ڈھونڈو/);
  assert.doesNotMatch(games, /game-card-train\.png/);
  assert.ok(
    games.indexOf('navigate("balloonPop")') <
      games.indexOf('navigate("jorTor")'),
    "the replacement keeps its featured placement",
  );
  assert.ok(
    games.indexOf('navigate("jorTor")') <
      games.indexOf('navigate("game", { type: "match" })'),
    "the replacement remains ahead of the older games",
  );
  assert.match(wrapper, /game-jor-tor/);
  assert.match(wrapper, /Harf Dhundo/);
});
