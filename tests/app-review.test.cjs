const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
require("../scripts/register-typescript.cjs");
const {
  REVIEW_MAX_PROMPTS,
  REVIEW_MIN_COMPLETIONS,
  daysBetween,
  markReviewPrompted,
  shouldRequestReview,
} = require("../data/app-review.ts");
const { initialProgress, restoreProgress } = require("../data/progress.ts");

const root = path.join(__dirname, "..");
const source = (file) => fs.readFileSync(path.join(root, file), "utf8");

const ready = (over = {}) => ({
  ...initialProgress,
  completed: ["lesson-colors", "lesson-letters", "game-memory"],
  ...over,
});

test("the prompt waits until the child has actually finished activities", () => {
  assert.equal(REVIEW_MIN_COMPLETIONS, 3);
  for (let done = 0; done < REVIEW_MIN_COMPLETIONS; done += 1) {
    const progress = {
      ...initialProgress,
      completed: Array.from({ length: done }, (_, i) => `activity-${i}`),
    };
    assert.equal(shouldRequestReview(progress, "2026-11-23"), false);
  }
  assert.equal(shouldRequestReview(ready(), "2026-11-23"), true);
});

test("a cold open with no progress never asks", () => {
  assert.equal(shouldRequestReview(initialProgress, "2026-11-23"), false);
});

test("Play's quota is respected: at most two asks for the life of the install", () => {
  assert.equal(REVIEW_MAX_PROMPTS, 2);
  assert.equal(
    shouldRequestReview(ready({ reviewPromptCount: 1 }), "2026-11-23"),
    true,
  );
  assert.equal(
    shouldRequestReview(ready({ reviewPromptCount: REVIEW_MAX_PROMPTS }), "2026-11-23"),
    false,
  );
  assert.equal(
    shouldRequestReview(ready({ reviewPromptCount: 7 }), "2026-11-23"),
    false,
  );
});

test("a second ask waits a full month", () => {
  const asked = ready({ reviewPromptCount: 1, reviewPromptedDay: "2026-11-01" });
  assert.equal(shouldRequestReview(asked, "2026-11-02"), false);
  assert.equal(shouldRequestReview(asked, "2026-11-30"), false);
  assert.equal(shouldRequestReview(asked, "2026-12-01"), true);
});

test("an unreadable stored day does not silence the prompt forever", () => {
  for (const day of ["", "not-a-day", "2026-13-99"]) {
    const progress = ready({ reviewPromptCount: 1, reviewPromptedDay: day });
    assert.equal(shouldRequestReview(progress, "2026-11-23"), true);
  }
});

test("a stored day in the future does not mute the prompt for years", () => {
  // Device clock moved backwards after a prompt was stamped.
  const progress = ready({ reviewPromptCount: 1, reviewPromptedDay: "2030-01-01" });
  assert.equal(shouldRequestReview(progress, "2026-11-23"), true);
});

test("daysBetween counts whole days and rejects junk", () => {
  assert.equal(daysBetween("2026-11-01", "2026-12-01"), 30);
  assert.equal(daysBetween("2026-11-23", "2026-11-23"), 0);
  assert.equal(daysBetween("2026-12-01", "2026-11-01"), -30);
  assert.equal(daysBetween("nope", "2026-11-01"), null);
  assert.equal(daysBetween("2026-11-01", "nope"), null);
});

test("daysBetween is not thrown off by a daylight-saving boundary", () => {
  // Midday anchoring keeps a 23- or 25-hour day from rounding to 0 or 2.
  assert.equal(daysBetween("2026-03-28", "2026-03-29"), 1);
  assert.equal(daysBetween("2026-10-24", "2026-10-25"), 1);
});

test("marking a prompt stamps the day and advances the count", () => {
  const patch = markReviewPrompted(ready({ reviewPromptCount: 1 }), "2026-11-23");
  assert.deepEqual(patch, { reviewPromptCount: 2, reviewPromptedDay: "2026-11-23" });
  // Once marked, the gate closes.
  assert.equal(
    shouldRequestReview({ ...ready(), ...patch }, "2026-11-23"),
    false,
  );
});

test("review state survives a restore and rejects corrupt values", () => {
  const restored = restoreProgress({
    ...initialProgress,
    reviewPromptCount: 1,
    reviewPromptedDay: "2026-10-02",
  });
  assert.equal(restored.reviewPromptCount, 1);
  assert.equal(restored.reviewPromptedDay, "2026-10-02");

  const junk = restoreProgress({
    reviewPromptCount: -4,
    reviewPromptedDay: "whenever",
  });
  assert.equal(junk.reviewPromptCount, 0);
  assert.equal(junk.reviewPromptedDay, null);

  const nonsense = restoreProgress({ reviewPromptCount: Number.NaN });
  assert.equal(nonsense.reviewPromptCount, 0);
});

test("the dashboard carries a rate button beside For Parents", () => {
  const home = source("screens/HomeScreen.tsx");
  assert.match(home, /testID="rate-app-button"/);
  assert.match(home, /control="rate"/);
  // Grouped with the parents button rather than the sound/rewards pair.
  const left = home.indexOf("actionRowLeft");
  const parents = home.indexOf('testID="parent-corner-button"');
  const rate = home.indexOf('testID="rate-app-button"');
  const right = home.indexOf("actionRowRight");
  assert.ok(left >= 0 && left < parents, "rate button shares the left group");
  assert.ok(parents < rate && rate < right, "rate button follows For Parents");
});

test("the rate button opens the store listing, not the quota-limited sheet", () => {
  const home = source("screens/HomeScreen.tsx");
  assert.match(home, /openStoreListing\(\)/);
  assert.doesNotMatch(home, /requestInAppReview/);
});

test("the automatic prompt fires only from the celebration screen, behind the gate", () => {
  const celebration = source("screens/CelebrationScreen.tsx");
  assert.match(celebration, /shouldRequestReview\(progress\)/);
  assert.match(celebration, /requestInAppReview\(\)/);
  assert.match(celebration, /markReviewPrompted\(progress\)/);

  // No other screen may ask on its own.
  const screens = fs
    .readdirSync(path.join(root, "screens"))
    .filter((f) => f.endsWith(".tsx") && f !== "CelebrationScreen.tsx");
  for (const file of screens) {
    assert.doesNotMatch(
      source(path.join("screens", file)),
      /requestInAppReview/,
      `${file} must not request a review on its own`,
    );
  }
});

test("the rate button art matches the shipped svg geometry", () => {
  const art = source("components/RateButtonArt.tsx");
  const svg = source("assets/dashboard/ui/rate-button.svg");
  const star = /M22 11\.4 24\.65 18\.16 31\.89 18\.59 26\.28 23\.19 28\.11 30\.21 22 26\.3 15\.89 30\.21 17\.72 23\.19 12\.11 18\.59 19\.35 18\.16Z/;
  assert.match(art, star);
  assert.match(svg, star);
  assert.match(art, /viewBox="0 0 44 44"/);
  assert.match(svg, /viewBox="0 0 44 44"/);
});
