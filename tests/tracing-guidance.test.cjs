require("../scripts/register-typescript.cjs");
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { tracingGuideArrows } = require("../data/tracing-guidance.ts");

test("animated preview shows one clear checkpoint at a time, then pauses", () => {
  const positions = [];
  for (const clock of [0, 560, 1120]) {
    const arrows = tracingGuideArrows({
      stepLength: 200,
      travel: 0,
      following: false,
      motion: true,
      clock,
    });
    assert.equal(arrows.length, 1);
    positions.push(arrows[0].travel);
  }
  assert.ok(positions[0] < positions[1] && positions[1] < positions[2]);
  assert.deepEqual(
    tracingGuideArrows({
      stepLength: 200,
      travel: 0,
      following: false,
      motion: true,
      clock: 1680,
    }),
    [],
  );
});

test("drawing guidance stays a single useful distance ahead and disappears near the end", () => {
  const arrows = tracingGuideArrows({
    stepLength: 240,
    travel: 80,
    following: true,
    motion: true,
    clock: 0,
  });
  assert.equal(arrows.length, 1);
  assert.ok(arrows[0].travel >= 106 && arrows[0].travel <= 132);
  assert.deepEqual(
    tracingGuideArrows({
      stepLength: 240,
      travel: 235,
      following: true,
      motion: true,
      clock: 0,
    }),
    [],
  );
});

test("reduced motion replaces blinking with three numbered checkpoints", () => {
  const arrows = tracingGuideArrows({
    stepLength: 180,
    travel: 20,
    following: false,
    motion: false,
    clock: 0,
  });
  assert.deepEqual(
    arrows.map((arrow) => arrow.number),
    [1, 2, 3],
  );
  assert.ok(arrows[0].travel < arrows[1].travel);
  assert.ok(arrows[1].travel < arrows[2].travel);
});

test("trace scene keeps scenery and Bhalu separate and exposes eight colors", () => {
  const root = path.join(__dirname, "..");
  const source = fs.readFileSync(
    path.join(root, "screens", "TraceScreen.tsx"),
    "utf8",
  );
  for (const file of ["trace-garden-background.webp", "trace-coach-bhalu.webp"]) {
    assert.ok(fs.existsSync(path.join(root, "assets", "tracing", file)));
    assert.match(source, new RegExp(file.replace(".", "\\.")));
  }
  assert.equal((source.match(/testID={`crayon-/g) || []).length, 1);
  assert.equal((source.match(/name: "/g) || []).length, 8);
  assert.doesNotMatch(source, /palette\s*&&/);
  assert.doesNotMatch(source, /backgroundWash|\bs\.canvas\b/);
  assert.match(source, /stroke="#263238"[\s\S]*strokeWidth=\{4\}/);
  assert.match(source, /stroke="#FFFFFF"[\s\S]*strokeWidth=\{2\.4\}/);
  assert.match(source, /fill=\{done \? ink : "#FFFFFF"\}/);
  assert.match(source, /tracingLayout\(width, height\)/);
  assert.match(source, /bottom: sizes.coachBottom/);
});

test("trace scene uses one interruptible Urdu teacher for guidance and celebration", () => {
  const root = path.join(__dirname, "..");
  const source = fs.readFileSync(
    path.join(root, "screens", "TraceScreen.tsx"),
    "utf8",
  );
  assert.match(source, /tracingLetterAudioSources/);
  assert.match(source, /tracingCoachAudioSources/);
  assert.match(source, /useRecordedLessonAudio/);
  assert.match(source, /"try-again"/);
  assert.match(source, /"step-done"/);
  assert.match(source, /"complete-new"/);
  assert.match(source, /"complete-again"/);
  assert.match(source, /stopAudio\(\);\s*back\(\)/);
});

test("trace scene restores the frontier star and preview cues after leaving the path", () => {
  const source = fs.readFileSync(
    path.join(__dirname, "..", "screens", "TraceScreen.tsx"),
    "utf8",
  );
  assert.match(
    source,
    /demo \|\| \(trace\.engaged && trace\.feedback === "tracing"\)/,
  );
  assert.match(
    source,
    /!trace\.engaged \|\| trace\.feedback === "resume"/,
  );
});
