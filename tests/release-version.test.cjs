const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

test("Expo and native Android release versions stay in sync", () => {
  const root = path.join(__dirname, "..");
  const config = JSON.parse(fs.readFileSync(path.join(root, "app.json"), "utf8"));
  const gradle = fs.readFileSync(path.join(root, "android", "app", "build.gradle"), "utf8");
  const versionName = config.expo.version.replace(/\./g, "\\.");
  assert.match(gradle, new RegExp(`^\\s*versionCode\\s+${config.expo.android.versionCode}\\s*$`, "m"));
  assert.match(gradle, new RegExp(`^\\s*versionName\\s+"${versionName}"\\s*$`, "m"));
});
