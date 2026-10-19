require("../scripts/register-typescript.cjs");
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const {
  calculateBalloonAccuracy,
  clampUrduBalloonRound,
  createUrduBalloonWave,
  isTargetBalloon,
  URDU_BALLOON_HITS_TO_MASTER,
  URDU_BALLOON_MIN_CENTER_GAP,
  urduBalloonPopRounds,
} = require("../data/urdu-balloon-pop.ts");

const root = path.join(__dirname, "..");
const ioniconGlyphs = require(
  path.join(
    root,
    "node_modules",
    "@expo",
    "vector-icons",
    "build",
    "vendor",
    "react-native-vector-icons",
    "glyphmaps",
    "Ionicons.json",
  ),
);

const expectedLearningObjects = {
  ا: { word: "انار", accessibilityName: "pomegranate", icon: "nutrition" },
  ب: { word: "بلی", accessibilityName: "cat", icon: "paw" },
  پ: { word: "پتنگ", accessibilityName: "kite", icon: "paper-plane" },
  ت: { word: "تتلی", accessibilityName: "butterfly", icon: "flower" },
  ج: { word: "جہاز", accessibilityName: "airplane", icon: "airplane" },
  چ: { word: "چاند", accessibilityName: "moon", icon: "moon" },
  د: { word: "درخت", accessibilityName: "tree", icon: "leaf" },
  ر: { word: "ریل", accessibilityName: "train", icon: "train" },
  س: { word: "سیب", accessibilityName: "apple", icon: "nutrition" },
  ش: { word: "شیر", accessibilityName: "lion", icon: "paw" },
  ع: { word: "عینک", accessibilityName: "glasses", icon: "glasses" },
  غ: { word: "غزال", accessibilityName: "gazelle", icon: "paw" },
};

const expectedGoldenAssets = {
  alif: "pomegranate.png",
  bay: "cat.png",
  pay: "kite.png",
  tay: "butterfly.png",
  jeem: "airplane.png",
  chay: "moon.png",
  daal: "tree.png",
  ray: "train.png",
  seen: "apple.png",
  sheen: "lion.png",
  ain: "glasses.png",
  ghain: "gazelle.png",
};

function seededRandom(seed) {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(state, 1_664_525) + 1_013_904_223) >>> 0;
    return state / 0x1_0000_0000;
  };
}

test("Urdu Balloon Pop provides a complete, unambiguous letter journey", () => {
  assert.equal(urduBalloonPopRounds.length, 12);
  assert.equal(
    URDU_BALLOON_HITS_TO_MASTER,
    3,
    "each Urdu target needs three separately popped correct balloons",
  );
  assert.equal(
    new Set(urduBalloonPopRounds.map((round) => round.id)).size,
    urduBalloonPopRounds.length,
    "round ids stay unique",
  );
  assert.equal(
    new Set(urduBalloonPopRounds.map((round) => round.target)).size,
    urduBalloonPopRounds.length,
    "each round teaches a different Urdu target",
  );

  for (const round of urduBalloonPopRounds) {
    assert.equal(round.choices.length, 4, `${round.id} has four choices`);
    assert.equal(
      new Set(round.choices.map((choice) => choice.id)).size,
      4,
      `${round.id} choice ids are unique`,
    );
    assert.equal(
      new Set(round.choices.map((choice) => choice.letter)).size,
      4,
      `${round.id} letters are visually unambiguous choices`,
    );
    assert.equal(
      round.choices.filter((choice) => choice.letter === round.target).length,
      1,
      `${round.id} contains its target exactly once`,
    );

    for (const choice of round.choices) {
      assert.ok(choice.motion.delayMs >= 0, "spawn delays are non-negative");
      assert.ok(choice.motion.durationMs >= 5_000, "rise remains readable");
      assert.ok(choice.motion.swayPx > 0, "each balloon has gentle sway");
    }
  }
});

test("every Urdu target introduces a familiar golden learning object", () => {
  assert.equal(
    Object.keys(expectedLearningObjects).length,
    urduBalloonPopRounds.length,
  );
  assert.equal(
    new Set(urduBalloonPopRounds.map((round) => round.object.word)).size,
    urduBalloonPopRounds.length,
    "each target has its own concrete Urdu example word",
  );
  assert.equal(
    new Set(urduBalloonPopRounds.map((round) => round.object.accessibilityName))
      .size,
    urduBalloonPopRounds.length,
    "screen-reader object names are specific rather than generic",
  );

  for (const round of urduBalloonPopRounds) {
    assert.deepEqual(
      round.object,
      expectedLearningObjects[round.target],
      `${round.target} uses its reviewed learning-object mapping`,
    );
    assert.ok(round.object.word.trim(), `${round.target} has an Urdu word`);
    assert.ok(
      round.object.word.startsWith(round.target),
      `${round.object.word} begins with ${round.target}`,
    );
    assert.ok(
      round.object.accessibilityName.trim(),
      `${round.target} has an accessible English object name`,
    );
    assert.ok(
      Object.hasOwn(ioniconGlyphs, round.object.icon),
      `${round.object.icon} exists in the installed Ionicons glyph map`,
    );
    const assetPath = path.join(
      root,
      "assets",
      "balloon-pop",
      "golden-objects",
      expectedGoldenAssets[round.id],
    );
    assert.ok(fs.existsSync(assetPath), `${round.id} has custom golden art`);
    assert.ok(
      fs.statSync(assetPath).size > 10_000,
      `${round.id} golden art is a real image asset`,
    );
  }

  assert.equal(
    urduBalloonPopRounds.find((round) => round.target === "س").object.word,
    "سیب",
    "Seen explicitly teaches سیب",
  );
});

test("Urdu Balloon Pop helpers clamp progress and score taps deterministically", () => {
  assert.equal(clampUrduBalloonRound(undefined), 0);
  assert.equal(clampUrduBalloonRound(Number.NaN), 0);
  assert.equal(clampUrduBalloonRound(-8), 0);
  assert.equal(clampUrduBalloonRound(3.9), 3);
  assert.equal(clampUrduBalloonRound(999), urduBalloonPopRounds.length - 1);

  const round = urduBalloonPopRounds[0];
  const answer = round.choices.find((choice) => choice.letter === round.target);
  const distractor = round.choices.find(
    (choice) => choice.letter !== round.target,
  );
  assert.ok(answer);
  assert.ok(distractor);
  assert.equal(isTargetBalloon(round, answer.id), true);
  assert.equal(isTargetBalloon(round, distractor.id), false);
  assert.equal(isTargetBalloon(round, "missing-choice"), false);

  assert.equal(calculateBalloonAccuracy(0, 0), 100);
  assert.equal(calculateBalloonAccuracy(3, 1), 75);
  assert.equal(calculateBalloonAccuracy(8, 2), 80);
});

test("random balloon waves keep every choice once while changing the answer lane", () => {
  const round = urduBalloonPopRounds[4];
  const first = createUrduBalloonWave(round, seededRandom(11));
  const firstReplay = createUrduBalloonWave(round, seededRandom(11));
  const second = createUrduBalloonWave(round, seededRandom(97));
  const expectedIds = round.choices.map((choice) => choice.id).sort();

  assert.deepEqual(
    first,
    firstReplay,
    "an injected seed makes a wave replayable",
  );
  assert.notDeepEqual(
    first,
    second,
    "different random streams create new waves",
  );
  assert.deepEqual(
    first.map((item) => item.choice.id).sort(),
    expectedIds,
    "the first wave contains every authored choice exactly once",
  );
  assert.deepEqual(
    second.map((item) => item.choice.id).sort(),
    expectedIds,
    "the second wave also contains every authored choice exactly once",
  );

  const answerLane = (wave) =>
    wave.find((item) => item.choice.letter === round.target).laneIndex;
  assert.notEqual(
    answerLane(first),
    answerLane(second),
    "the target is not locked to one lane",
  );
  assert.equal(
    first.filter((item) => item.choice.letter === round.target).length,
    1,
  );
});

test("random balloon waves remain separated and vary their entry motion", () => {
  for (const seed of [3, 29, 4_201, 982_451]) {
    const wave = createUrduBalloonWave(
      urduBalloonPopRounds[seed % urduBalloonPopRounds.length],
      seededRandom(seed),
    );
    const positions = wave.map((item) => item.xRatio);

    assert.deepEqual(
      wave.map((item) => item.laneIndex),
      [0, 1, 2, 3],
      "render order follows safe left-to-right lanes",
    );
    assert.ok(positions[0] >= 0.1 && positions[3] <= 0.89);
    for (let index = 1; index < positions.length; index += 1) {
      assert.ok(
        positions[index] - positions[index - 1] >=
          URDU_BALLOON_MIN_CENTER_GAP - Number.EPSILON,
        `seed ${seed} keeps adjacent balloon centres apart`,
      );
    }

    for (const item of wave) {
      assert.ok(item.sizeScale >= 0.75 && item.sizeScale <= 0.88);
      assert.ok(item.startDepthRatio >= 0.3 && item.startDepthRatio <= 1.34);
      assert.ok(item.motion.delayMs >= 0 && item.motion.delayMs <= 600);
      assert.ok(item.motion.durationMs >= 6_200);
      assert.ok(item.motion.swayPx >= 9 && item.motion.swayPx <= 25);
      assert.ok(item.motion.swayDurationMs >= 1_150);
    }

    assert.ok(new Set(wave.map((item) => item.sizeScale)).size >= 3);
    assert.ok(new Set(wave.map((item) => item.startDepthRatio)).size >= 3);
    assert.ok(new Set(wave.map((item) => item.motion.delayMs)).size >= 3);
    assert.ok(new Set(wave.map((item) => item.motion.durationMs)).size >= 3);
    assert.ok(new Set(wave.map((item) => item.motion.swayPx)).size >= 3);

    const gaps = positions
      .slice(1)
      .map((position, index) =>
        Math.round((position - positions[index]) * 1_000),
      );
    assert.ok(
      new Set(gaps).size >= 2,
      "lane centres are deliberately irregular rather than symmetric",
    );
  }
});

test("each target gets a golden intro before balloons rise from below", () => {
  const component = fs.readFileSync(
    path.join(root, "components", "UrduBalloonPopGame.tsx"),
    "utf8",
  );

  assert.match(component, /useState<GamePhase>\("intro"\)/);
  assert.match(component, /testID="balloon-pop-target-intro"/);
  assert.match(component, /testID="balloon-pop-target"/);
  assert.match(component, /createUrduBalloonWave\(round\)/);
  assert.match(
    component,
    /new Animated\.Value\(fieldHeight \+ 18 \+ size \* startDepthRatio\)/,
    "the very first painted frame begins below the clipped field",
  );
  assert.match(
    component,
    /fieldHeight \+\s*18 \+\s*size \* startDepthRatio \+/,
    "every recycled ascent also begins below the clipped field",
  );
  assert.doesNotMatch(
    component,
    /const shift = \(roundIndex \+ waveIndex\)/,
    "waves no longer repeat a deterministic rotation",
  );
});

test("a moving balloon keeps its touch box aligned and responds on first touch", () => {
  const component = fs.readFileSync(
    path.join(root, "components", "UrduBalloonPopGame.tsx"),
    "utf8",
  );
  const balloon = component.slice(
    component.indexOf("function FloatingBalloon"),
    component.indexOf("function GoldenLearningObject"),
  );
  assert.match(balloon, /top: Animated\.add\(fieldTop, rise\)/);
  assert.match(balloon, /onPressIn=\{handlePress\}/);
  assert.match(balloon, /hitSlop=\{12\}/);
  assert.doesNotMatch(balloon, /translateY: rise/);
});

test("Urdu Balloon Pop uses recorded Urdu cues and leaves the mascot out", () => {
  const component = fs.readFileSync(
    path.join(root, "components", "UrduBalloonPopGame.tsx"),
    "utf8",
  );
  const wrapper = fs.readFileSync(
    path.join(root, "screens", "BalloonPopGameScreen.tsx"),
    "utf8",
  );

  assert.match(component, /useRecordedGameAudio/);
  assert.match(component, /gameAudioSources/);
  assert.match(wrapper, /soundEnabled=\{progress\.sound\}/);
  for (const source of [component, wrapper]) {
    assert.doesNotMatch(source, /expo-speech|Speech\.speak/i);
    assert.doesNotMatch(source, /\bmascot(?:Source|Wrap|Glow|Size)?\b/i);
    assert.doesNotMatch(source, /assets[\\/][^"']*mascots?[\\/]/i);
    assert.doesNotMatch(source, /\bBhalu\b/i);
  }
});

test("the golden learning object rises and receives a centered focus reveal", () => {
  const component = fs.readFileSync(
    path.join(root, "components", "UrduBalloonPopGame.tsx"),
    "utf8",
  );
  const risingId = 'testID="balloon-pop-learning-object"';
  const focusId = 'testID="balloon-pop-object-focus"';

  assert.match(component, /round\.object\.icon/);
  assert.match(component, /round\.object\.word/);
  assert.ok(
    component.includes(risingId),
    "the rising object has a stable test id",
  );
  assert.ok(
    component.includes(focusId),
    "the centered reveal has a stable test id",
  );

  const risingContract = component.slice(
    component.indexOf(risingId),
    component.indexOf(risingId) + 3_000,
  );
  const focusContract = component.slice(
    component.indexOf(focusId),
    component.indexOf(focusId) + 3_000,
  );
  assert.match(risingContract, /opacity/);
  assert.match(risingContract, /transform/);
  assert.match(focusContract, /opacity/);
  assert.match(focusContract, /transform/);
});

test("play balloons keep rounded ties while the reference letter uses a clean card", () => {
  const component = fs.readFileSync(
    path.join(root, "components", "UrduBalloonPopGame.tsx"),
    "utf8",
  );

  assert.match(component, /styles\.balloonNeck/);
  assert.match(component, /styles\.introLetterCard/);
  assert.match(component, /styles\.targetBadge/);
  assert.doesNotMatch(component, /styles\.(?:intro|target)(?:Neck|Tie|Spark)/);
  assert.doesNotMatch(
    component,
    /balloonShine|introBalloonShine|targetHighlight/,
  );
  assert.doesNotMatch(component, /styles\.(?:balloon|intro|target)Knot/);
});

test("Urdu Balloon Pop is the first landscape game and uses its local art", () => {
  const app = fs.readFileSync(path.join(root, "App.tsx"), "utf8");
  const routes = fs.readFileSync(
    path.join(root, "context", "types.ts"),
    "utf8",
  );
  const games = fs.readFileSync(
    path.join(root, "screens", "GamesScreen.tsx"),
    "utf8",
  );
  const wrapperPath = path.join(root, "screens", "BalloonPopGameScreen.tsx");
  const backgroundPath = path.join(
    root,
    "assets",
    "balloon-pop",
    "sky-playground-background.webp",
  );

  assert.match(routes, /["']balloonPop["']/);
  assert.match(app, /balloonPop:\s*BalloonPopGameScreen/);
  assert.ok(fs.existsSync(wrapperPath), "the game has a route wrapper");
  assert.ok(
    fs.existsSync(backgroundPath),
    "the generated playground art exists",
  );

  const wrapper = fs.readFileSync(wrapperPath, "utf8");
  assert.match(wrapper, /UrduBalloonPopGame/);
  assert.match(wrapper, /game-balloon-pop/);
  assert.match(wrapper, /sky-playground-background\.webp/);
  assert.doesNotMatch(wrapper, /expo-(?:av|audio|speech)/i);

  const balloonCard = games.indexOf('navigate("balloonPop")');
  const jorTorCard = games.indexOf('navigate("jorTor")');
  const matchingCard = games.indexOf('navigate("game", { type: "match" })');
  assert.ok(balloonCard >= 0, "the Balloon Pop card is available");
  assert.ok(balloonCard < jorTorCard, "Balloon Pop is the first game card");
  assert.ok(jorTorCard < matchingCard, "Jor-Tor remains ahead of older games");
});
