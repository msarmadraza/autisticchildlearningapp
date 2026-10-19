const test = require("node:test");
const assert = require("node:assert/strict");
const crypto = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");

const root = path.join(__dirname, "..");
const lessonIds = [
  "alphabets",
  "numbers",
  "words",
  "colors",
  "animals",
  "body",
  "days",
  "months",
];
const assetFolders = {
  alphabets: "little-letters",
  numbers: "little-numbers",
  words: "little-words",
  colors: "little-colors",
  animals: "little-animals",
  body: "little-body",
  days: "little-days",
  months: "little-months",
};
const backgroundFiles = {
  alphabets: "lesson-background-v3.png",
  numbers: "lesson-background-v3.png",
  words: "lesson-background-v4.png",
  colors: "lesson-background-v5.png",
  animals: "lesson-background-v5.png",
  body: "lesson-background-v3.png",
  days: "lesson-background-v3.png",
  months: "lesson-background-v3.png",
};

test("every Learn lesson has its own content-specific background asset", () => {
  const hashes = lessonIds.map((id) => {
    const file = path.join(
      root,
      "assets",
      assetFolders[id],
      backgroundFiles[id],
    );
    assert.ok(fs.existsSync(file), `${id} background exists`);
    return crypto
      .createHash("sha256")
      .update(fs.readFileSync(file))
      .digest("hex");
  });
  assert.equal(new Set(hashes).size, lessonIds.length);
});

test("lesson backgrounds and exit controls are wired through shared UI", () => {
  const backgroundSource = fs.readFileSync(
    path.join(root, "components", "CalmLearningBackground.tsx"),
    "utf8",
  );
  for (const id of lessonIds) {
    assert.match(backgroundSource, new RegExp(`\\b${id}: require`));
  }

  for (const component of [
    "LittleLettersActivity.tsx",
    "LittleNumbersActivity.tsx",
    "LittleWordsActivity.tsx",
    "LittleColorsActivity.tsx",
    "LittleAnimalsActivity.tsx",
    "LittleBodyActivity.tsx",
    "LittleDaysActivity.tsx",
    "LittleMonthsActivity.tsx",
  ]) {
    const source = fs.readFileSync(
      path.join(root, "components", component),
      "utf8",
    );
    assert.match(
      source,
      /<LessonExitButton\b/,
      `${component} has the shared exit`,
    );
  }
});

test("lesson artwork fills the landscape safe-area edges", () => {
  const stage = fs.readFileSync(
    path.join(root, "components", "ActivityStage.tsx"),
    "utf8",
  );
  const background = fs.readFileSync(
    path.join(root, "components", "CalmLearningBackground.tsx"),
    "utf8",
  );
  assert.match(stage, /fullBleed/);
  assert.match(stage, /FullBleedLearningBackgroundContext\.Provider/);
  assert.match(background, /if \(providedByStage && !fullBleed\) return null/);
  for (const component of [
    "LittleLettersActivity.tsx",
    "LittleNumbersActivity.tsx",
    "LittleWordsActivity.tsx",
    "LittleColorsActivity.tsx",
    "LittleAnimalsActivity.tsx",
    "LittleBodyActivity.tsx",
    "LittleDaysActivity.tsx",
    "LittleMonthsActivity.tsx",
  ]) {
    const text = fs.readFileSync(
      path.join(root, "components", component),
      "utf8",
    );
    assert.match(text, /backgroundColor: "transparent"/);
  }
});

test("trace and game artwork use one full-screen image across safe-area edges", () => {
  const stage = fs.readFileSync(
    path.join(root, "components", "ActivityStage.tsx"),
    "utf8",
  );
  assert.match(stage, /FullBleedActivityBackground\.Provider/);
  for (const theme of ["trace", "balloon-pop", "jor-tor", "letter-match"]) {
    assert.match(stage, new RegExp(`(?:"${theme}"|${theme}): require`));
  }
  for (const component of [
    "TraceScreen.tsx",
    "UrduBalloonPopGame.tsx",
    "JorTorExpressGame.tsx",
    "UrduLetterMatchGame.tsx",
  ]) {
    const folder = component === "TraceScreen.tsx" ? "screens" : "components";
    const source = fs.readFileSync(path.join(root, folder, component), "utf8");
    assert.match(source, /useFullBleedActivityBackground/);
    assert.match(source, /!fullBleedBackground &&/);
    assert.match(source, /<Image/);
  }
  const loader = fs.readFileSync(
    path.join(root, "components", "ActivityLoadingScreen.tsx"),
    "utf8",
  );
  assert.match(loader, /fullBleedBackground && styles\.transparentRoot/);
});

test("the color lesson saves completion after every color is explored", () => {
  const source = fs.readFileSync(
    path.join(root, "components", "LittleColorsActivity.tsx"),
    "utf8",
  );
  assert.match(source, /visited\.current\.size === littleColors\.length/);
  assert.match(source, /finishActivity\(progress, "lesson-colors", 3\)/);
});

test("the animal lesson omits the old page heading", () => {
  const source = fs.readFileSync(
    path.join(root, "components", "LittleAnimalsActivity.tsx"),
    "utf8",
  );
  assert.doesNotMatch(source, />\s*جانور اور پرندے\s*</);
});

test("the Learning Hub keeps menu cards concise and uncluttered", () => {
  const source = fs.readFileSync(
    path.join(root, "components", "LearningHub.tsx"),
    "utf8",
  );
  const cardSource = source.slice(
    source.indexOf("export function LessonCategoryCard"),
    source.indexOf("export default function LearningHub"),
  );

  assert.doesNotMatch(cardSource, /lesson\.description/);
  assert.doesNotMatch(cardSource, />\s*Start\s*</);
  assert.doesNotMatch(cardSource, /cardAction/);
  assert.doesNotMatch(cardSource, /name=\{lesson\.done/);
  assert.match(cardSource, /lesson\.urdu/);
  assert.doesNotMatch(source, /ContinueLessonCard/);
  assert.doesNotMatch(source, /learning-continue-card/);
});

test("the Learning Hub defines loading, empty, error, and long-content layouts", () => {
  const source = fs.readFileSync(
    path.join(root, "components", "LearningHub.tsx"),
    "utf8",
  );

  assert.match(source, /state: "loading" \| "empty" \| "error"/);
  assert.match(source, /learning-loading-state/);
  assert.match(source, /learning-\$\{state\}-state/);
  assert.match(source, /getLearningHubLayout/);
  assert.match(source, /responsive\.fontScale/);
  assert.match(source, /columns === 1/);
  assert.doesNotMatch(source, /numberOfLines=/);
});
