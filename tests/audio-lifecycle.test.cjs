const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const components = path.join(__dirname, "..", "components");

test("startup loading screen never creates an audio player", () => {
  const source = fs.readFileSync(path.join(components, "PreAppLoadingScreen.tsx"), "utf8");
  assert.doesNotMatch(source, /expo-audio|useAudioPlayer|setAudioModeAsync/);
  assert.doesNotMatch(source, /audioPlayer\.|nanu-loading-theme\.mp3|loading-sound-toggle/);
});

test("hook-managed lesson and story audio does not pause from unmount cleanup", () => {
  for (const file of [
    "useRecordedLessonAudio.ts",
    "LittleNumbersActivity.tsx",
    "StoryReaders.tsx",
  ]) {
    const source = fs.readFileSync(path.join(components, file), "utf8");
    assert.match(source, /useAudioPlayer\(/, file);
    assert.doesNotMatch(source, /return\s*\(\)\s*=>\s*(?:\{\s*)?player\.pause\(\)/, file);
    assert.doesNotMatch(source, /useLayoutEffect\(\s*\(\)\s*=>\s*\(\)\s*=>\s*\{\s*player\.pause\(\)/, file);
  }
});
