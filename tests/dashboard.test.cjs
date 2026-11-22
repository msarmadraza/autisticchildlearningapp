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

test("home is a full-bleed winter backdrop with no boxed hero card", () => {
  const home = source("screens/HomeScreen.tsx");
  assert.doesNotMatch(home, /ASSALAM-O-ALAIKUM|Ready to learn/);
  assert.doesNotMatch(home, /progressCard|languagePill|Start a tiny lesson/);
  assert.doesNotMatch(home, /AdventureHero/);
  assert.match(home, /<WinterBackdrop/);
  assert.match(home, /<WinterMascot/);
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

test("dashboard renders a full-bleed winter background with a mascot and bordered tiles", () => {
  const dashboard = source("components/Dashboard.tsx");
  assert.match(dashboard, /dashboard-winter-backdrop/);
  assert.match(dashboard, /winter-background\.webp/);
  assert.match(dashboard, /winter-mascot-standee\.webp/);
  assert.match(dashboard, /export function SnowfallOverlay/);
  assert.match(dashboard, /export function WinterBackdrop/);
  assert.match(dashboard, /export function WinterMascot/);
  assert.match(dashboard, /export function WinterTile/);
  assert.doesNotMatch(dashboard, /numberOfLines=/);
});

test("native taps do not grow inside unbounded scrolling cards", () => {
  const ui = source("components/ui.tsx");
  assert.match(ui, /flexGrow: outside\.flex !== undefined \? 1 : 0/);
  const home = source("screens/HomeScreen.tsx");
  for (const route of ["learn", "trace", "stories", "balloonPop", "jorTor", "letterMatch", "game"]) {
    assert.match(home, new RegExp(`route: "${route}"`));
  }
});

test("home locks to landscape and lays out a responsive nine-tile grid", () => {
  const home = source("screens/HomeScreen.tsx");
  const app = source("App.tsx");
  assert.match(home, /flexWrap: "wrap"/);
  assert.match(home, /winterTiles\.length/);
  assert.match(home, /TILE_COLUMNS = 5/);
  assert.match(app, /route\.name === "home"/);
  assert.match(app, /\{!homeBackdrop && \(/);
  assert.match(app, /!homeBackdrop && \(!tabletSized/);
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
