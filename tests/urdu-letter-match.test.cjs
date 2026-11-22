require("../scripts/register-typescript.cjs");
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const {
  clampUrduLetterMatchPage,
  createObjectOrder,
  isCorrectUrduLetterMatch,
  URDU_LETTER_MATCH_PAGE_TOTAL,
  URDU_LETTER_MATCH_PAIRS_PER_PAGE,
  URDU_LETTER_MATCH_TOTAL,
  urduLetterMatchPages,
} = require("../data/urdu-letter-match.ts");

const root = path.join(__dirname, "..");

const expectedCurriculum = [
  [
    ["ا", "انار", "pomegranate", "pomegranate"],
    ["ب", "بلی", "cat", "cat"],
    ["پ", "پتنگ", "kite", "kite"],
  ],
  [
    ["ت", "تتلی", "butterfly", "butterfly"],
    ["ج", "جہاز", "airplane", "airplane"],
    ["چ", "چاند", "moon", "moon"],
  ],
  [
    ["د", "درخت", "tree", "tree"],
    ["ر", "ریل", "train", "train"],
    ["س", "سیب", "apple", "apple"],
  ],
  [
    ["خ", "خرگوش", "rabbit", "rabbit"],
    ["ش", "شیر", "lion", "lion"],
    ["ہ", "ہاتھی", "elephant", "elephant"],
  ],
  [
    ["ط", "طوطا", "parrot", "parrot"],
    ["ب", "بطخ", "duck", "duck"],
    ["ن", "ناک", "nose", "nose"],
  ],
];

test("Urdu Letter Match ships five focused stages of three exact pairs", () => {
  assert.equal(URDU_LETTER_MATCH_PAGE_TOTAL, 5);
  assert.equal(URDU_LETTER_MATCH_PAIRS_PER_PAGE, 3);
  assert.equal(URDU_LETTER_MATCH_TOTAL, 15);
  assert.equal(urduLetterMatchPages.length, 5);

  assert.deepEqual(
    urduLetterMatchPages.map((page) =>
      page.pairs.map((pair) => [
        pair.letter,
        pair.word,
        pair.objectKey,
        pair.accessibilityName,
      ]),
    ),
    expectedCurriculum,
  );

  assert.deepEqual(
    urduLetterMatchPages.map((page) => page.stage),
    [1, 2, 3, 4, 5],
    "stages progress in child-friendly order",
  );
  for (const page of urduLetterMatchPages) {
    assert.equal(page.pairs.length, 3, `${page.id} contains three pairs`);
    assert.ok(page.title.trim(), `${page.id} has an Urdu stage label`);
  }
});

test("every card and learning concept is unique and accessible", () => {
  const pairs = urduLetterMatchPages.flatMap((page) => page.pairs);
  for (const field of [
    "id",
    "letterId",
    "objectId",
    "word",
    "objectKey",
    "accessibilityName",
  ]) {
    assert.equal(
      new Set(pairs.map((pair) => pair[field])).size,
      pairs.length,
      `${field} values remain unique across all fifteen pairs`,
    );
  }

  assert.equal(
    pairs.filter((pair) => pair.letter === "ب").length,
    2,
    "Bay is intentionally revisited for both cat and duck",
  );

  for (const pair of pairs) {
    assert.ok(
      pair.word.startsWith(pair.letter),
      `${pair.word} begins with its taught letter ${pair.letter}`,
    );
    assert.match(
      pair.accessibilityName,
      /^[a-z][a-z-]*$/,
      `${pair.id} has a concise English screen-reader name`,
    );
  }
});

test("object order is deterministic, complete and never starts pre-matched", () => {
  for (const page of urduLetterMatchPages) {
    const lowOrder = createObjectOrder(page, () => 0);
    const lowReplay = createObjectOrder(page, () => 0);
    const highOrder = createObjectOrder(page, () => 0.999_999);

    assert.deepEqual(
      lowOrder,
      lowReplay,
      "an injected RNG makes replays stable",
    );
    assert.notDeepEqual(
      lowOrder.map((pair) => pair.id),
      highOrder.map((pair) => pair.id),
      "the two safe three-card derangements are both reachable",
    );
    assert.deepEqual(
      lowOrder.map((pair) => pair.id).sort(),
      page.pairs.map((pair) => pair.id).sort(),
      `${page.id} keeps every object exactly once`,
    );
    assert.deepEqual(
      highOrder.map((pair) => pair.id).sort(),
      page.pairs.map((pair) => pair.id).sort(),
      `${page.id} keeps every object in its alternate order`,
    );

    for (const order of [lowOrder, highOrder]) {
      order.forEach((object, index) => {
        assert.notEqual(
          object.id,
          page.pairs[index].id,
          `${page.id} object ${index + 1} does not begin opposite its answer`,
        );
      });
    }
  }
});

test("matching and page helpers handle correct, wrong and boundary input", () => {
  const pairs = urduLetterMatchPages.flatMap((page) => page.pairs);
  for (const pair of pairs) {
    assert.equal(
      isCorrectUrduLetterMatch(pair.letterId, pair.objectId),
      true,
      `${pair.letter} matches ${pair.word}`,
    );
    for (const wrong of pairs.filter((candidate) => candidate.id !== pair.id)) {
      assert.equal(
        isCorrectUrduLetterMatch(pair.letterId, wrong.objectId),
        false,
        `${pair.letter} does not match ${wrong.word}`,
      );
    }
  }
  assert.equal(isCorrectUrduLetterMatch("missing", "missing"), false);

  assert.equal(clampUrduLetterMatchPage(undefined), 0);
  assert.equal(clampUrduLetterMatchPage(null), 0);
  assert.equal(clampUrduLetterMatchPage(Number.NaN), 0);
  assert.equal(clampUrduLetterMatchPage(-9), 0);
  assert.equal(clampUrduLetterMatchPage(1.9), 1);
  assert.equal(clampUrduLetterMatchPage(999), 4);
});

test("all fifteen matching objects have substantial custom image assets", () => {
  const objectDir = path.join(root, "assets", "letter-match", "objects");
  const expectedFiles = expectedCurriculum
    .flat()
    .map(([, , objectKey]) => `${objectKey}.png`);

  assert.deepEqual(
    fs
      .readdirSync(objectDir)
      .filter((file) => file.endsWith(".png"))
      .sort(),
    [...expectedFiles].sort(),
    "the object folder contains exactly the reviewed fifteen-picture set",
  );
  for (const file of expectedFiles) {
    const assetPath = path.join(objectDir, file);
    assert.ok(fs.existsSync(assetPath), `${file} exists`);
    assert.ok(
      fs.statSync(assetPath).size > 10_000,
      `${file} is a real image rather than a placeholder`,
    );
  }

  const backgroundPath = path.join(
    root,
    "assets",
    "letter-match",
    "quiet-hills-background.png",
  );
  assert.ok(fs.existsSync(backgroundPath), "the quiet game background exists");
  assert.ok(
    fs.statSync(backgroundPath).size > 100_000,
    "the quiet game background is a substantial generated image",
  );
});

test("the full Letter Match game is wired into its component, screen and card", () => {
  const componentPath = path.join(
    root,
    "components",
    "UrduLetterMatchGame.tsx",
  );
  const screenPath = path.join(root, "screens", "LetterMatchGameScreen.tsx");
  assert.ok(fs.existsSync(componentPath), "the full game component exists");
  assert.ok(fs.existsSync(screenPath), "the route wrapper screen exists");

  const component = fs.readFileSync(componentPath, "utf8");
  const screen = fs.readFileSync(screenPath, "utf8");
  const routes = fs.readFileSync(
    path.join(root, "context", "types.ts"),
    "utf8",
  );
  const app = fs.readFileSync(path.join(root, "App.tsx"), "utf8");
  const games = fs.readFileSync(
    path.join(root, "screens", "GamesScreen.tsx"),
    "utf8",
  );

  assert.match(component, /urduLetterMatchPages/);
  assert.match(component, /createObjectOrder/);
  assert.match(component, /isCorrectUrduLetterMatch/);
  assert.match(component, /testID=["']urdu-letter-match-game["']/);
  assert.match(component, /testID=["']letter-match-board["']/);
  assert.match(component, /letter-match-letter-\$\{pair\.id\}/);
  assert.match(component, /letter-match-object-\$\{pair\.id\}/);
  assert.match(component, /testID=["']letter-match-feedback["']/);
  assert.match(component, /testID=["']letter-match-complete["']/);
  assert.match(component, /soundTestID=["']letter-match-sound["']/);
  assert.match(component, /hintTestID=["']letter-match-hint["']/);
  assert.match(component, /URDU_LETTER_MATCH_PAGE_TOTAL/);
  assert.match(component, /pair\.word/);
  assert.match(component, /pair\.accessibilityName/);
  assert.match(component, /\bSvg\b/);
  assert.match(component, /\bPath\b/);
  assert.match(component, /matchedPairs/);
  assert.match(
    component,
    /Haptics|Vibration/,
    "wrong answers have gentle tactile feedback",
  );
  assert.match(
    component,
    /#(?:[A-Fa-f0-9]{6})|green|red/,
    "the component contains visible answer-state styling",
  );

  assert.match(screen, /UrduLetterMatchGame/);
  assert.match(screen, /game-letter-match/);
  assert.match(routes, /["']letterMatch["']/);
  assert.match(app, /letterMatch:\s*LetterMatchGameScreen/);
  assert.match(games, /navigate\(["']letterMatch["']\)/);
  assert.match(games, /حرف ملاؤ/);
  assert.match(games, /Urdu Letter Match/i);
});

test("letter matching uses a live arrow drag from letters on the left to pictures on the right", () => {
  const component = fs.readFileSync(
    path.join(root, "components", "UrduLetterMatchGame.tsx"),
    "utf8",
  );

  const usesPanResponder = /PanResponder\.create\s*\(/.test(component);
  const usesResponderCallbacks = [
    "onResponderGrant",
    "onResponderMove",
    "onResponderRelease",
  ].every((callback) => component.includes(callback));

  assert.ok(
    usesPanResponder || usesResponderCallbacks,
    "the connector is controlled by a continuous native drag responder",
  );
  assert.match(
    component,
    /testID=\{`letter-match-(?:drag-)?(?:arrow|handle)-\$\{pair\.(?:id|letterId)\}`\}/,
    "every letter exposes a visible, individually testable arrow handle",
  );
  assert.match(
    component,
    /\b(?:activeDrag|dragConnector|dragLine|dragPoint|dragState)\b/,
    "the component retains live drag-connector state while the child moves",
  );
  assert.match(
    component,
    /\b(?:moveX|moveY|locationX|locationY|pageX|pageY)\b/,
    "the connector follows live pointer coordinates",
  );
  assert.match(
    component,
    /letterColumn\s*:\s*\{[\s\S]{0,160}?\bleft\s*:\s*0\b/,
    "Urdu letter cards are anchored to the left side",
  );
  assert.match(
    component,
    /objectColumn\s*:\s*\{[\s\S]{0,160}?\bright\s*:\s*0\b/,
    "picture cards are anchored to the right side",
  );
});

test("the active matching scene is mascot-free, copy-light and has no white board panel", () => {
  const component = fs.readFileSync(
    path.join(root, "components", "UrduLetterMatchGame.tsx"),
    "utf8",
  );

  assert.doesNotMatch(
    component,
    /import\s+Mascot\b|<Mascot\b/,
    "the mascot is removed from both play and completion scenes",
  );
  assert.doesNotMatch(
    component,
    />\s*حرف ملاؤ\s*</,
    "the play scene does not display a title",
  );
  assert.doesNotMatch(
    component,
    /LETTER\s*&amp;\s*PICTURE|حرف کو صحیح تصویر سے ملائیں/,
    "the play scene does not display an instruction sentence or subtitle",
  );
  assert.doesNotMatch(
    component,
    /styles\.objectWord|styles\.objectEnglish|displayEnglishName/,
    "picture cards stay image-only without visible Urdu or English labels",
  );
  assert.match(
    component,
    /left: columnInset[\s\S]*right: columnInset/,
    "the two card columns use an inward responsive inset",
  );

  const boardStyle = component.match(/\n\s*board\s*:\s*\{([\s\S]*?)\n\s*\},/);
  assert.ok(boardStyle, "the matching board keeps a dedicated layout style");
  assert.doesNotMatch(
    boardStyle[1],
    /backgroundColor\s*:\s*["'](?:white|#(?:FFF|FFFFFF)(?:[A-Fa-f0-9]{2})?)["']/i,
    "there is no large white panel behind all six cards",
  );
});
