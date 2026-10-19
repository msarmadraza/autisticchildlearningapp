const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = path.join(__dirname, "..");
const source = (file) => fs.readFileSync(path.join(root, file), "utf8");

test("playroom gallery preserves every game destination", () => {
  const screen = source("screens/GamesScreen.tsx");
  assert.match(screen, /navigate\("balloonPop"\)/);
  assert.match(screen, /navigate\("jorTor"\)/);
  assert.match(screen, /navigate\("letterMatch"\)/);
  assert.match(screen, /navigate\("game", \{ type: "match" \}\)/);
  assert.match(screen, /navigate\("game", \{ type: "memory" \}\)/);
});

test("playroom gallery includes accessible states and long-content reflow", () => {
  const gallery = source("components/GamesGallery.tsx");
  assert.match(gallery, /state: "loading" \| "empty" \| "error"/);
  assert.match(gallery, /games-loading-state/);
  assert.match(gallery, /games-\$\{state\}-state/);
  assert.match(gallery, /fontScale >= gamesTokens\.breakpoint\.largeFontScale/);
  assert.match(gallery, /singleColumn/);
  assert.doesNotMatch(gallery, /numberOfLines=/);
  assert.match(gallery, /accessibilityRole="header"/);
});

test("featured game uses the generated project artwork", () => {
  const gallery = source("components/GamesGallery.tsx");
  const asset = path.join(
    root,
    "assets",
    "games",
    "playroom-balloon-hero-with-letters.webp",
  );
  assert.ok(fs.existsSync(asset));
  assert.match(gallery, /playroom-balloon-hero-with-letters\.webp/);
  assert.doesNotMatch(gallery, /FEATURED ADVENTURE/);
});

test("all secondary games use approved generated artwork", () => {
  const gallery = source("components/GamesGallery.tsx");
  const assets = [
    "missing-letter-thumbnail-with-letters.webp",
    "letter-match-thumbnail-with-letters.webp",
    "picture-pals-thumbnail.webp",
    "peekaboo-pairs-thumbnail.webp",
  ];
  assets.forEach((assetName) => {
    assert.ok(fs.existsSync(path.join(root, "assets", "games", assetName)));
    assert.match(gallery, new RegExp(assetName.replace(".", "\\.")));
  });
  assert.doesNotMatch(gallery, /missingTopLeft|missingChoiceMiddle/);
});

test("game design tokens retain brand colors and accessible touch size", () => {
  const tokens = source("theme/games.ts");
  assert.match(tokens, /purple: "#7026E9"/);
  assert.match(tokens, /ink: "#121B46"/);
  assert.match(tokens, /touch: 48/);
});
