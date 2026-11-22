const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = path.join(__dirname, "..");
const librarySource = fs.readFileSync(
  path.join(root, "components", "StoryMedia.tsx"),
  "utf8",
);
const screenSource = fs.readFileSync(
  path.join(root, "screens", "StoriesScreen.tsx"),
  "utf8",
);
const readerSource = fs.readFileSync(
  path.join(root, "screens", "StoryScreen.tsx"),
  "utf8",
);
const readerComponentsSource = fs.readFileSync(
  path.join(root, "components", "StoryReaders.tsx"),
  "utf8",
);
const dataSource = fs.readFileSync(
  path.join(root, "data", "stories.ts"),
  "utf8",
);

test("poems appear before video stories in separate sections", () => {
  const poemHeading = librarySource.indexOf('title="Poems"');
  const storyHeading = librarySource.indexOf('title="Stories"');

  assert.ok(poemHeading >= 0, "audio poem section exists");
  assert.ok(storyHeading >= 0, "video story section exists");
  assert.ok(poemHeading < storyHeading, "poems are rendered first");
  assert.match(librarySource, /item\.kind === "RHYME"/);
  assert.match(librarySource, /item\.kind === "STORY"/);
});

test("poems use portrait posters and stories use landscape media", () => {
  assert.match(librarySource, /aspectRatio=\{4 \/ 5\}/);
  assert.match(librarySource, /aspectRatio=\{16 \/ 9\}/);
  assert.match(librarySource, /HorizontalPoemShelf/);
  assert.match(librarySource, /audio-poems-carousel/);
  assert.match(librarySource, /storyColumns/);
  assert.match(librarySource, /audio-poem-\$\{story\.id\}/);
  assert.match(librarySource, /video-story-\$\{story\.id\}/);
});

test("the poem shelf ships with at least three swipeable poems", () => {
  const poemEntries = dataSource.match(/kind: "RHYME"/g) || [];

  assert.ok(poemEntries.length >= 3, "at least three poems are available");
  assert.match(librarySource, /horizontal/);
  assert.match(librarySource, /snapToInterval/);
  assert.match(librarySource, /Swipe left to hear more poems/);
});

test("story media layouts include loading empty error and long content support", () => {
  assert.match(librarySource, /"ready" \| "loading" \| "empty" \| "error"/);
  assert.match(librarySource, /story-media-\$\{state\}-state/);
  assert.match(
    librarySource,
    /fontScale >= storyTokens\.breakpoint\.largeFontScale/,
  );
  assert.doesNotMatch(librarySource, /numberOfLines=/);
});

test("the stories page and reader expose the selected media hierarchy", () => {
  assert.match(screenSource, /<StoryMediaLibrary/);
  assert.match(screenSource, /Stories & Poems/);
  assert.match(readerSource, /<VideoStoryPlayer/);
  assert.match(readerSource, /<AudioPoemPlayer/);
  assert.match(readerSource, /<StoryPager/);
});

test("reader presentation adapts orientation and keeps media branding unified", () => {
  assert.doesNotMatch(readerSource, /useActivityOrientation/);
  assert.match(readerSource, /scroll=\{!immersivePoem\}/);
  assert.match(readerSource, /immersive/);
  assert.match(readerComponentsSource, /spotifyCardImmersive/);
  assert.match(readerComponentsSource, /name="play-circle"/);
  assert.match(librarySource, /name="play-circle"/);
  assert.match(librarySource, /StoryScene/);
  assert.match(librarySource, /storyTokens\.color\.media/);
});

test("story reader is a compact YouTube-style 16:9 player", () => {
  assert.match(readerComponentsSource, /aspectRatio: 16 \/ 9/);
  assert.match(readerComponentsSource, /<VideoView/);
  assert.match(readerComponentsSource, /nativeControls/);
  assert.match(readerComponentsSource, /fullscreenOptions=/);
  assert.match(readerComponentsSource, /videoControlBar/);
  assert.match(readerComponentsSource, /play-skip-forward/);
});

test("poem reader is a compact Spotify-style accessible audio player", () => {
  assert.match(readerComponentsSource, /useAudioPlayer\(/);
  assert.match(readerComponentsSource, /spotifyCard/);
  assert.match(readerComponentsSource, /albumArt/);
  assert.match(readerComponentsSource, /accessibilityRole="adjustable"/);
  assert.match(readerComponentsSource, /Back 10 seconds/);
  assert.match(readerComponentsSource, /Forward 10 seconds/);
  assert.match(readerComponentsSource, /play-skip-back/);
  assert.match(readerComponentsSource, /play-skip-forward/);
});

test("simple readers remove transcripts vocabulary and duplicate progress UI", () => {
  assert.doesNotMatch(readerSource, /ReaderTranscript/);
  assert.doesNotMatch(readerSource, /DiscoveryCard/);
  assert.doesNotMatch(readerSource, /ProgressBar/);
  assert.doesNotMatch(readerComponentsSource, /BILINGUAL TRANSCRIPT/);
  assert.doesNotMatch(readerComponentsSource, /WORD DISCOVERY/);
  assert.doesNotMatch(readerComponentsSource, /waveform/);
});

test("compact readers still include loading empty error and long-content support", () => {
  assert.match(
    readerComponentsSource,
    /"ready" \| "loading" \| "empty" \| "error"/,
  );
  assert.match(readerComponentsSource, /CompactMediaStatus/);
  assert.match(readerComponentsSource, /state="loading"/);
  assert.match(readerComponentsSource, /state="empty"/);
  assert.match(readerComponentsSource, /state="error"/);
  assert.doesNotMatch(readerComponentsSource, /numberOfLines=/);
});
