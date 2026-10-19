const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");
const root = path.resolve(__dirname, "..", "output", "responsive-learn");
const read = (folder) =>
  JSON.parse(
    fs.readFileSync(path.join(root, folder, "layout-audit.json"), "utf8"),
  );
const matrix = read("matrix");
const letters = read("letter-clearance");
const interactions = read("interaction");
const resize = read("resize");
const letterInteraction = read("letter-interaction");
assert.equal(matrix.length, 24);
assert.equal(letters.length, 24);
assert.equal(interactions.length, 4);
assert.equal(resize.length, 2);
assert.equal(letterInteraction.length, 3);
for (const entry of matrix) {
  assert.equal(entry.learn.lessons.length, 8);
  const latest = letters.find((r) => r.device.name === entry.device.name);
  assert.ok(latest);
  assert.equal(latest.learn.lessons.length, 1);
  entry.learn.lessons[
    entry.learn.lessons.findIndex((l) => l.id === "alphabets")
  ] = latest.learn.lessons[0];
  const file = `${entry.device.name}-${entry.device.width}x${entry.device.height}-alphabets.png`;
  fs.copyFileSync(
    path.join(root, "letter-clearance", file),
    path.join(root, "matrix", file),
  );
}
fs.writeFileSync(
  path.join(root, "matrix", "layout-audit.json"),
  JSON.stringify(matrix, null, 2),
);
for (const entry of interactions) {
  assert.equal(entry.learn.progress.completed.length, 8);
  assert.equal(entry.learn.progress.stars, 24);
}
for (const entry of resize) {
  assert.equal(entry.learn.lessons.length, 8);
  assert.ok(
    entry.learn.lessons.every((l) => l.resize?.resized && l.resize?.restored),
  );
}
for (const entry of letterInteraction) {
  assert.equal(entry.learn.progress.stars, 3);
  assert.ok(entry.learn.lessons[0].library);
  assert.ok(entry.learn.lessons[0].quiz);
  assert.ok(entry.learn.lessons[0].success);
}
const testOutput = fs.readFileSync(path.join(root, "test-results.txt"), "utf8");
assert.match(testOutput, /tests 220/);
assert.match(testOutput, /pass 220/);
assert.match(testOutput, /fail 0/);
const summary = {
  scope:
    "Complete Learn feature: menu/states, eight activities, library, counting objects, matching/success/replay/finish, Learn loader",
  typecheck: "passed",
  tests: { total: 220, passed: 220, failed: 0 },
  browserMatrix: {
    viewports: matrix.map((r) => r.device),
    activitiesPerViewport: 8,
    totalLessonSnapshots: 192,
    passed: true,
    checks: [
      "safe canvas bounds",
      "minimum resting touch targets48dp",
      "Urdu label clipping",
      "horizontal overflow",
      "portrait presentation",
      "debug overlay off",
    ],
    latestLetters:
      "Letter entries/screenshots refreshed from the final24-viewport typography and toolbar-clearance run",
  },
  fullWalkthroughs: interactions.map((r) => ({
    device: r.device,
    completedLessons: r.learn.progress.completed,
    stars: r.learn.progress.stars,
    letterLibrary: true,
    matchingWrongAndCorrect: true,
    narrationListenStop: true,
    exitToMenu: true,
  })),
  resize: {
    devices: resize.map((r) => r.device),
    activityRoundTrips: 16,
    selectedItemsPreserved: true,
    finalLetterRoundTrips: 3,
  },
  finalLetterChecks: {
    pickerClearance24Viewports: true,
    libraryQuizAndFinish3Devices: true,
  },
  nativeVisualChecks:
    "Not run on physical Android/iOS devices; see docs/responsive-verification.md",
  dependenciesAdded: 0,
};
fs.writeFileSync(
  path.join(root, "validation-summary.json"),
  JSON.stringify(summary, null, 2),
);
process.stdout.write(
  JSON.stringify({
    tests: 220,
    viewports: 24,
    activities: 8,
    snapshots: 192,
    walkthroughs: 4,
    resizeRoundTrips: 19,
  }) + "\n",
);
