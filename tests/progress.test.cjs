const test = require("node:test");
const assert = require("node:assert/strict");
const { spawnSync } = require("node:child_process");
const path = require("node:path");
const {
  finishActivity,
  initialProgress,
  localDay,
  restoreProgress,
  stickerOrder,
} = require("../data/progress.ts");

const fresh = () => structuredClone(initialProgress);

test("fresh and reset defaults start a clean, private, un-onboarded journey", () => {
  assert.deepEqual(initialProgress, {
    name: "Little Explorer",
    avatar: "bear",
    age: "3–4",
    onboarded: false,
    stars: 0,
    completed: [],
    stickers: [],
    sound: true,
    dashboardMusic: true,
    motion: true,
    dailyGoal: 5,
    activeDates: [],
    reviewPromptCount: 0,
    reviewPromptedDay: null,
  });
  assert.deepEqual(restoreProgress(null), initialProgress);
  assert.deepEqual(restoreProgress(undefined), initialProgress);
  assert.deepEqual(restoreProgress("broken saved data"), initialProgress);
});

test("a first completion earns its stars and one sticker without mutating input", () => {
  const before = fresh();
  Object.freeze(before.completed);
  Object.freeze(before.stickers);
  Object.freeze(before.activeDates);
  Object.freeze(before);
  const next = finishActivity(before, "lesson-alphabets");
  assert.equal(next.stars, 3);
  assert.deepEqual(next.completed, ["lesson-alphabets"]);
  assert.deepEqual(next.stickers, ["flower"]);
  assert.deepEqual(next.activeDates, [localDay()]);
  assert.deepEqual(before, initialProgress);
});

test("replaying an activity never farms stars or stickers", () => {
  const first = finishActivity(fresh(), "game-memory", 5);
  const replay = finishActivity(first, "game-memory", 500);
  assert.equal(replay.stars, 5);
  assert.deepEqual(replay.completed, ["game-memory"]);
  assert.deepEqual(replay.stickers, ["flower"]);
  assert.deepEqual(replay.activeDates, first.activeDates);
  assert.deepEqual(finishActivity(replay, "game-memory", 500), replay);
});

test("all first ten discoveries award distinct ordered garden friends", () => {
  let progress = fresh();
  for (let index = 0; index < stickerOrder.length; index++) {
    progress = finishActivity(progress, `activity-${index}`, 2);
    assert.equal(progress.stickers.length, index + 1);
    assert.equal(progress.stickers[index], stickerOrder[index]);
  }
  assert.deepEqual(progress.stickers, stickerOrder);
  assert.equal(progress.stars, stickerOrder.length * 2);
  assert.equal(new Set(progress.completed).size, stickerOrder.length);
});

test("new activities beyond the sticker collection still earn stars without duplicate stickers", () => {
  let progress = fresh();
  for (let index = 0; index < 25; index++)
    progress = finishActivity(progress, `activity-${index}`, 3);
  assert.equal(progress.stars, 75);
  assert.equal(progress.completed.length, 25);
  assert.deepEqual(progress.stickers, stickerOrder);
  assert.equal(progress.activeDates.length, 1);
});

test("a replay on a new local day records the visit but never gives duplicate rewards", () => {
  const before = {
    ...fresh(),
    stars: 3,
    completed: ["trace-alif"],
    stickers: ["flower"],
    activeDates: ["2001-01-01"],
  };
  const after = finishActivity(before, "trace-alif", 3);
  assert.equal(after.stars, 3);
  assert.deepEqual(after.completed, before.completed);
  assert.deepEqual(after.stickers, before.stickers);
  assert.deepEqual(after.activeDates, ["2001-01-01", localDay()]);
});

test("negative rewards never remove already earned stars", () => {
  const before = { ...fresh(), stars: 4 };
  const next = finishActivity(before, "new-activity", -30);
  assert.equal(next.stars, 4);
  assert.equal(next.completed.length, 1);
});

test("nonfinite rewards cannot poison star totals or prevent future valid rewards", () => {
  for (const reward of [NaN, Infinity, -Infinity]) {
    const before = { ...fresh(), stars: 4 };
    const after = finishActivity(before, "new-activity", reward);
    assert.equal(after.stars, 4);
    assert.ok(Number.isFinite(after.stars));
    assert.deepEqual(after.completed, ["new-activity"]);
    assert.deepEqual(after.stickers, ["flower"]);
    assert.equal(finishActivity(after, "another-activity", 3).stars, 7);
  }
});

test("restoration preserves valid settings and finite progress while removing duplicates", () => {
  const saved = {
    name: "Noor",
    avatar: "bird",
    age: "5–6",
    onboarded: true,
    stars: 14,
    completed: ["lesson-colors", "lesson-colors", "game-memory"],
    stickers: ["flower", "butterfly", "flower"],
    sound: false,
    motion: false,
    dailyGoal: 10,
    activeDates: ["2026-09-07", "2026-09-08", "2026-09-08"],
  };
  const restored = restoreProgress(saved);
  assert.deepEqual(restored, {
    ...saved,
    dashboardMusic: true,
    completed: ["lesson-colors", "game-memory"],
    stickers: ["flower", "butterfly"],
    activeDates: ["2026-09-07", "2026-09-08"],
    reviewPromptCount: 0,
    reviewPromptedDay: null,
  });
  assert.equal(saved.completed.length, 3);
  assert.notEqual(restored.completed, saved.completed);
  assert.notEqual(restored.stickers, saved.stickers);
  assert.notEqual(restored.activeDates, saved.activeDates);
});

test("restoration rejects malformed values without leaking unknown data into state", () => {
  const restored = restoreProgress({
    name: " ",
    onboarded: "yes",
    stars: Infinity,
    completed: ["lesson-colors", 12, null, {}],
    stickers: ["flower", "not-a-sticker", {}, 5],
    activeDates: ["yesterday", 23, null],
    dailyGoal: 999,
    unrecognized: { childAccount: "not persisted" },
  });
  assert.equal(restored.name, "Little Explorer");
  assert.equal(restored.onboarded, false);
  assert.equal(restored.stars, 0);
  assert.equal(restored.dailyGoal, 5);
  assert.deepEqual(restored.completed, ["lesson-colors"]);
  assert.deepEqual(restored.stickers, ["flower"]);
  assert.deepEqual(restored.activeDates, []);
  assert.equal("unrecognized" in restored, false);
});

test("restoration bounds names, clamps negative stars, and supports each available playtime", () => {
  assert.equal(restoreProgress({ name: "N".repeat(100) }).name.length, 24);
  assert.equal(restoreProgress({ stars: -20 }).stars, 0);
  assert.equal(restoreProgress({ stars: NaN }).stars, 0);
  for (const goal of [3, 5, 10])
    assert.equal(restoreProgress({ dailyGoal: goal }).dailyGoal, goal);
});

test("restoration rejects impossible calendar dates while preserving real leap days", () => {
  const restored = restoreProgress({
    activeDates: [
      "2026-99-99",
      "2026-00-01",
      "2026-13-01",
      "2026-09-00",
      "2026-09-32",
      "2026-04-31",
      "2026-02-29",
      "2024-02-30",
      "not-a-date",
      "2024-02-29",
      "2026-09-08",
      "2026-09-08",
      "2025-12-31",
    ],
  });
  assert.deepEqual(restored.activeDates, [
    "2024-02-29",
    "2026-09-08",
    "2025-12-31",
  ]);
});

test("saved JSON round trip retains earned progress, preferences, and idempotence", () => {
  const completed = finishActivity(
    { ...fresh(), name: "Noor", onboarded: true, dashboardMusic: false },
    "story-garden",
    4,
  );
  const restored = restoreProgress(JSON.parse(JSON.stringify(completed)));
  assert.deepEqual(restored, completed);
  assert.equal(restored.sound, true);
  assert.deepEqual(finishActivity(restored, "story-garden", 4), restored);
});

test("localDay pads calendar fields and handles a local year boundary", () => {
  assert.equal(localDay(new Date(2026, 0, 2, 0, 1)), "2026-01-02");
  assert.equal(localDay(new Date(2025, 11, 31, 23, 59)), "2025-12-31");
  assert.equal(localDay(new Date(2024, 1, 29, 12, 0)), "2024-02-29");
});

test("localDay uses the child’s local calendar day instead of UTC", () => {
  const modulePath = path.resolve(__dirname, "../data/progress.ts");
  const script = `const {localDay}=require(${JSON.stringify(modulePath)}); process.stdout.write(localDay(new Date('2026-09-07T20:30:00.000Z')));`;
  const result = spawnSync(process.execPath, ["-e", script], {
    encoding: "utf8",
    env: { ...process.env, TZ: "Asia/Karachi" },
  });
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.stdout, "2026-09-08");
});
