require("../scripts/register-typescript.cjs");
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { lessons } = require("../scripts/learn-audio-lessons.cjs");
const {
  learnAudioTimings,
  letterCueAtTime,
  wordCueAtTime,
  wordLetterAtTime,
} = require("../data/learn-audio.ts");

const root = path.join(__dirname, "..");

const localRecordingsDirectory = path.join(__dirname, "../assets/learn-audio");
const localRecordingsPresent = fs.existsSync(localRecordingsDirectory)
  && fs.readdirSync(localRecordingsDirectory, { recursive: true }).some((file) => file.endsWith(".wav"));

test("every remaining Learn item has a substantial Devi recording and alignment",
  { skip: !localRecordingsPresent && "Local recordings are absent" }, () => {
  assert.equal(lessons.length, 96);
  assert.deepEqual(
    Object.fromEntries(
      [...new Set(lessons.map((lesson) => lesson.category))].map((category) => [
        category,
        lessons.filter((lesson) => lesson.category === category).length,
      ]),
    ),
    { letters: 40, words: 12, colors: 8, animals: 9, body: 8, days: 7, months: 12 },
  );
  for (const lesson of lessons) {
    const directory = path.join(root, "assets", "learn-audio", lesson.category);
    const audio = path.join(directory, lesson.filename);
    const alignment = path.join(
      directory,
      "alignments",
      lesson.filename.replace(/\.(mp3|wav)$/, ".json"),
    );
    assert.ok(fs.statSync(audio).size > 10_000, `${lesson.category}/${lesson.id} audio`);
    assert.ok(fs.statSync(alignment).size > 500, `${lesson.category}/${lesson.id} alignment`);
    assert.match(lesson.romanText, /[.!]$/);
  }
});

test("colour narration uses consistent native Urdu synthesis settings", () => {
  const colors = lessons.filter((lesson) => lesson.category === "colors");
  assert.equal(colors.length, 8);
  for (const lesson of colors) {
    assert.match(lesson.text, /^[\u0600-\u06ff\u064B-\u065F]+۔ یہ /);
    assert.match(lesson.text, / رنگ ہے۔ اب آپ دہرائیں۔$/);
    assert.deepEqual(lesson.voiceSettings, {
      stability: 0.5,
      similarity_boost: 0.75,
      speed: 0.9,
    });
  }
});

test("month narration uses one stable native Urdu voice pattern", () => {
  const months = lessons.filter((lesson) => lesson.category === "months");
  assert.equal(months.length, 12);
  for (const lesson of months) {
    assert.match(lesson.text, /^[\u0600-\u06ff\u064B-\u065F]+۔ یہ /);
    assert.match(lesson.text, / کا مہینہ ہے۔ اب آپ دہرائیں۔$/);
    assert.deepEqual(lesson.voiceSettings, {
      stability: 0.5,
      similarity_boost: 0.75,
      speed: 0.9,
    });
  }
});

test("body cards use native Urdu clips extracted after the spoken introduction",
  { skip: !localRecordingsPresent && "Local recordings are absent" }, () => {
  const { littleBody } = require("../data/little-body.ts");
  const body = lessons.filter((lesson) => lesson.category === "body");
  assert.deepEqual(body.map((lesson) => lesson.id), littleBody.map((item) => item.id));
  for (const [index, lesson] of body.entries()) {
    assert.equal(lesson.text, `${littleBody[index].urdu}۔ یہ ${littleBody[index].urdu} ہے۔ اب آپ دہرائیں۔`);
    assert.doesNotMatch(lesson.text, /[A-Za-z]/);
    const directory = path.join(root, "assets", "learn-audio", "body");
    const bytes = fs.readFileSync(path.join(directory, lesson.filename));
    assert.equal(bytes.toString("ascii", 0, 4), "RIFF");
    assert.equal(bytes.toString("ascii", 8, 12), "WAVE");
    assert.equal(bytes.readUInt16LE(22), 1);
    assert.equal(bytes.readUInt32LE(24), 24000);
    const metadata = JSON.parse(fs.readFileSync(path.join(directory, "alignments", lesson.filename.replace(/\.wav$/, ".json")), "utf8"));
    assert.equal(metadata.alignment.characters.join(""), lesson.text);
    assert.equal(metadata.generation.settings.model_id, "eleven_v3");
    assert.ok(metadata.generation.masterStart > 0);
    assert.ok(metadata.generation.masterEnd > metadata.generation.masterStart);
    const durationMs = Math.round((bytes.length - 44) / 2 / 24000 * 1000);
    assert.equal(metadata.durationMs, durationMs);
    assert.equal(learnAudioTimings.body[lesson.id].durationMs, durationMs);
    assert.ok(metadata.alignment.character_start_times_seconds.every((time) => time >= 0 && time <= metadata.durationMs / 1000 + 0.001));
  }
});

test("letter and word visuals follow recorded character timestamps", () => {
  for (const lesson of lessons.filter((entry) => entry.category === "letters")) {
    const timing = learnAudioTimings.letters[lesson.id];
    assert.ok(timing.wordStart > 0 && timing.wordStart < timing.durationMs);
    assert.equal(timing.spellingStart, undefined);
    assert.equal(timing.finalWordStart, undefined);
    assert.equal(letterCueAtTime(lesson.id, 0), "letter");
    assert.equal(letterCueAtTime(lesson.id, timing.wordStart), "word");
    assert.equal(letterCueAtTime(lesson.id, timing.durationMs), "word");
  }
  for (const lesson of lessons.filter((entry) => entry.category === "words")) {
    const timing = learnAudioTimings.words[lesson.id];
    assert.ok(timing.letterStarts.length >= 2);
    assert.ok(timing.spellingStart <= timing.letterStarts[0]);
    assert.ok(timing.letterStarts.every((start, index) => index === 0 || start > timing.letterStarts[index - 1]));
    assert.ok(timing.letterStarts.at(-1) < timing.finalWordStart);
    assert.equal(wordCueAtTime(lesson.id, 0), "word");
    timing.letterStarts.forEach((start, index) => {
      assert.equal(wordCueAtTime(lesson.id, start), "spelling");
      assert.equal(wordLetterAtTime(lesson.id, start), index);
    });
    assert.equal(wordLetterAtTime(lesson.id, timing.finalWordStart), null);
  }
});

test("every non-number Learn clip is native Urdu and follows the context-first recording method",
  { skip: !localRecordingsPresent && "Local recordings are absent" }, () => {
  const sourceMap = fs.readFileSync(path.join(root, "data", "learn-audio-sources.ts"), "utf8");
  for (const lesson of lessons) {
    assert.doesNotMatch(lesson.text, /[A-Za-z]/, `${lesson.category}/${lesson.id}`);
    const directory = path.join(root, "assets", "learn-audio", lesson.category);
    const audio = fs.readFileSync(path.join(directory, lesson.filename));
    assert.equal(audio.toString("ascii", 0, 4), "RIFF");
    assert.ok(sourceMap.includes(`../assets/compressed-audio/learn-audio/${lesson.category}/${lesson.filename.replace(/\.wav$/, ".mp3")}`));
    const metadata = JSON.parse(fs.readFileSync(path.join(directory, "alignments", lesson.filename.replace(/\.wav$/, ".json")), "utf8"));
    assert.equal(metadata.alignment.characters.join(""), lesson.text);
    assert.equal(metadata.generation.settings.model_id, "eleven_v3");
    assert.equal(metadata.generation.voice.gender, "female");
    assert.ok(metadata.generation.masterStart > 0);
    assert.equal(metadata.durationMs, Math.round((audio.length - 44) / 48000 * 1000));
  }
});

test("all Learn activities share the stop-before-replace recorded player", () => {
  const hook = fs.readFileSync(
    path.join(root, "components", "useRecordedLessonAudio.ts"),
    "utf8",
  );
  assert.match(hook, /player\.pause\(\);\s*if \(source !== null\)/);
  assert.match(hook, /player\.replace\(source\)/);

  for (const component of [
    "LittleLettersActivity.tsx",
    "LittleWordsActivity.tsx",
    "LittleColorsActivity.tsx",
    "LittleAnimalsActivity.tsx",
    "LittleBodyActivity.tsx",
    "LittleDaysActivity.tsx",
    "LittleMonthsActivity.tsx",
  ]) {
    const source = fs.readFileSync(path.join(root, "components", component), "utf8");
    assert.match(source, /useRecordedLessonAudio/);
    assert.doesNotMatch(source, /expo-speech/);
  }
});
