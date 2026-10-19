const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
require("../scripts/register-typescript.cjs");
const { getLevelStatus } = require("../data/level.ts");

const root = path.join(__dirname, "..");
const source = (file) => fs.readFileSync(path.join(root, file), "utf8");

test("level progress starts at 30 percent and rolls into later levels", () => {
  assert.deepEqual(getLevelStatus(0), {
    level: 1,
    label: "Little Learner",
    progress: 0.3,
    percent: 30,
  });
  assert.equal(getLevelStatus(4).percent, 50);
  assert.deepEqual(getLevelStatus(14), {
    level: 2,
    label: "Word Explorer",
    progress: 0,
    percent: 0,
  });
  assert.deepEqual(getLevelStatus(500), {
    level: 26,
    label: "Urdu Champion",
    progress: 0.3,
    percent: 30,
  });
  assert.equal(getLevelStatus(-20).percent, 30);
  assert.equal(getLevelStatus(Number.NaN).percent, 30);
});

test("home removes the greeting, large progress card, language pill and duplicate CTA", () => {
  const home = source("screens/HomeScreen.tsx");
  assert.doesNotMatch(home, /ASSALAM-O-ALAIKUM|Ready to learn/);
  assert.doesNotMatch(home, /progressCard|languagePill|Start a tiny lesson/);
  assert.match(home, /<AdventureHero/);
  assert.match(home, /Pick a happy path/);
});

test("top bar uses level profile, sound and safety without the old star control", () => {
  const app = source("App.tsx");
  assert.match(app, /<LevelProfileButton/);
  assert.doesNotMatch(app, /starPill|stars\. Open your garden/);
  assert.match(app, /volume-high-outline/);
  assert.match(app, /shield-checkmark-outline/);
  const actionsStart = app.indexOf('testID="dashboard-topbar-actions"');
  const actionsEnd = app.indexOf("</View>", actionsStart);
  const actions = app.slice(actionsStart, actionsEnd);
  assert.ok(actions.indexOf('label="Parent corner"') < actions.indexOf('label={'));
  assert.ok(actions.indexOf('label={') < actions.indexOf("<LevelProfileButton"));
});

test("dashboard components keep text and decorative art in separate measurable regions", () => {
  const dashboard = source("components/Dashboard.tsx");
  assert.match(dashboard, /dashboard-hero-copy/);
  assert.match(dashboard, /dashboard-hero-art/);
  assert.match(dashboard, /height: minHeight/);
  assert.match(dashboard, /showMascot = width >= 280/);
  assert.match(dashboard, /adventure-garden-background\.jpg/);
  assert.match(dashboard, /roomy \? 118/);
  assert.match(dashboard, /flexShrink: 1/);
  assert.doesNotMatch(dashboard, /numberOfLines=/);
});

test("native taps do not grow inside unbounded scrolling cards", () => {
  const ui = source("components/ui.tsx");
  assert.match(ui, /flexGrow: outside\.flex !== undefined \? 1 : 0/);
  const home = source("screens/HomeScreen.tsx");
  for (const route of ["learn", "trace", "games", "stories"]) {
    assert.match(home, new RegExp(`route: "${route}"`));
  }
});

test("home uses one column in portrait and a two-by-two menu in landscape", () => {
  const home = source("screens/HomeScreen.tsx");
  assert.match(home, /const twoColumns = width > height && contentWidth >= 270/);
  assert.match(home, /denseLandscape/);
  assert.match(home, /flexWrap: "wrap"/);
  assert.match(home, /dense=\{denseLandscape\}/);
});

test("profile avatar exposes real progress semantics", () => {
  const avatar = source("components/LevelAvatar.tsx");
  assert.match(avatar, /accessibilityRole=.*progressbar/);
  assert.match(avatar, /accessibilityValue/);
  assert.match(avatar, /strokeDashoffset/);
});

test("dashboard supplies loading, empty, error and long-content support", () => {
  const app = source("App.tsx");
  const home = source("screens/HomeScreen.tsx");
  const dashboard = source("components/Dashboard.tsx");
  assert.match(app, /variant="loading"/);
  assert.match(app, /variant="error"/);
  assert.match(home, /variant="empty"/);
  assert.match(home, /flexWrap: "wrap"/);
});
