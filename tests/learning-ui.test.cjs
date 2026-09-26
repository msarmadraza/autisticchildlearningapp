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
