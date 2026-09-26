require("../scripts/register-typescript.cjs");
const test = require("node:test");
const assert = require("node:assert/strict");
const {
  isLandscapeActivity,
  activitySizes,
} = require("../data/activity-layout.ts");
const { categories } = require("../data/learning.ts");

test("tracing, learning, and dedicated games request landscape", () => {
  for (const route of [
    "trace",
    "lesson",
    "jorTor",
    "balloonPop",
    "letterMatch",
  ])
    assert.equal(isLandscapeActivity(route), true);
  for (const route of [
    "home",
    "learn",
    "games",
    "game",
    "stories",
    "story",
    "speak",
    "garden",
    "profile",
    "parents",
    "celebration",
    "sleep",
  ])
    assert.equal(isLandscapeActivity(route), false, route);
  assert.equal(categories.length, 8);
});

test("tracing and three matching choices leave room for controls on phones and tablets", () => {
  for (const [width, height] of [
    [568, 320],
    [640, 360],
    [740, 320],
    [844, 390],
    [932, 430],
    [1024, 768],
    [1440, 900],
  ]) {
    const { canvas, picture, choice } = activitySizes(width, height);
    assert.ok(canvas + 184 <= width, `canvas and controls: ${width}`);
    assert.ok(canvas + 24 <= height, `canvas height: ${height}`);
    assert.ok(picture + 110 <= height, `picture height: ${height}`);
    assert.ok(choice >= 48, "choices remain touch sized");
    assert.ok(
      choice * 3 + 20 + 22 + Math.min(picture * 0.7, 175) + 144 <= width,
      `quiz fits: ${width}`,
    );
  }
});
