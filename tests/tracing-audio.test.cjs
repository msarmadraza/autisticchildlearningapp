require("../scripts/register-typescript.cjs");
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { tracingLetters } = require("../data/tracing-letters.ts");
const {
  tracingAudioLessons,
} = require("../scripts/tracing-audio-lessons.cjs");

const root = path.join(__dirname, "..");

test("every tracing letter has one native-Urdu teacher introduction", () => {
  const letters = tracingAudioLessons.filter(
    (lesson) => lesson.group === "letters",
  );
  assert.equal(letters.length, tracingLetters.length);
  assert.deepEqual(
    letters.map((lesson) => lesson.id),
    tracingLetters.map((letter) => letter.id),
  );
  for (const lesson of letters) {
    const spokenUrdu = lesson.text.replace(/^\[[^\]]+\]\s*/, "");
    assert.match(spokenUrdu, /^[\u0600-\u06ff\u064B-\u065F]/);
    assert.match(
      spokenUrdu,
      / سنہری ستارے سے شروع (?:کریں|کرو)، اور تیر کے ساتھ (?:چلیں|چلو)۔$/,
    );
    assert.doesNotMatch(spokenUrdu, /[A-Za-z]/);
    assert.match(lesson.romanText, /\.$/);
  }
});

test("the eight reviewed pronunciations use explicit full-Urdu phonetics", () => {
  const expected = {
    say: "ثَے",
    jeem: "جِیم",
    zhay: "ژَے",
    suad: "صَاد",
    zuad: "ضَاد",
    toay: "طُوئے",
    ain: "عَیْن",
    ghain: "غَیْن",
  };
  for (const [id, pronunciation] of Object.entries(expected)) {
    const lesson = tracingAudioLessons.find(
      (entry) => entry.group === "letters" && entry.id === id,
    );
    assert.ok(lesson, id);
    assert.match(
      lesson.text,
      new RegExp(`^${pronunciation}۔ یہ حرف ${pronunciation} ہے۔`),
    );
    assert.match(
      lesson.text,
      / آؤ، اسے لکھیں۔ سنہری ستارے سے شروع کرو، اور تیر کے ساتھ چلو۔$/,
    );
    assert.doesNotMatch(
      lesson.text.replace(/^\[[^\]]+\]\s*/, ""),
      /[A-Za-z]/,
    );
  }
});

test("teacher cues are stable, encouraging, and backed by generated recordings", () => {
  const coachIds = tracingAudioLessons
    .filter((lesson) => lesson.group === "coach")
    .map((lesson) => lesson.id);
  assert.deepEqual(coachIds, [
    "step-done",
    "try-again",
    "watch",
    "complete-new",
    "complete-again",
  ]);

  const localRecordingsPresent = tracingAudioLessons.some(({ group, filename }) =>
    fs.existsSync(path.join(root, "assets", "tracing", "audio", group, filename)),
  );
  for (const lesson of tracingAudioLessons) {
    assert.deepEqual(lesson.voiceSettings, {
      stability: 0.5,
      similarity_boost: 0.75,
      speed: 0.9,
    });
    const directory = path.join(
      root,
      "assets",
      "tracing",
      "audio",
      lesson.group,
    );
    const audio = path.join(directory, lesson.filename);
    const alignment = path.join(
      directory,
      "alignments",
      lesson.filename.replace(/\.(mp3|wav)$/i, ".json"),
    );
    if (localRecordingsPresent) {
      assert.ok(fs.statSync(audio).size > 10_000, `${lesson.group}/${lesson.id}`);
      const bytes = fs.readFileSync(audio);
      assert.equal(bytes.toString("ascii", 0, 4), "RIFF");
      assert.equal(bytes.readUInt32LE(24), 24000);
    }
    assert.ok(fs.statSync(alignment).size > 500, `${lesson.group}/${lesson.id}`);
    const metadata = JSON.parse(fs.readFileSync(alignment, "utf8"));
    assert.equal(metadata.alignment.characters.join(""), lesson.text);
    assert.equal(metadata.generation.settings.model_id, "eleven_v3");
    assert.equal(metadata.generation.voice.gender, "female");
    assert.ok(metadata.generation.masterStart > 0);
  }
});
