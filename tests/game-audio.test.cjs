require("../scripts/register-typescript.cjs");
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const { gameAudioLessons } = require("../scripts/game-audio-lessons.cjs");
const { urduBalloonPopRounds } = require("../data/urdu-balloon-pop.ts");
const { jorTorRounds } = require("../data/jor-tor-express.ts");
const { urduLetterMatchPages } = require("../data/urdu-letter-match.ts");
const { matchRounds, memoryFriends } = require("../data/learning.ts");

const root = path.join(__dirname, "..");
const lessons = (group) =>
  gameAudioLessons.filter((lesson) => lesson.group === group);

const localRecordingsDirectory = path.join(__dirname, "../assets/game-audio");
const localRecordingsPresent = fs.existsSync(localRecordingsDirectory)
  && fs.readdirSync(localRecordingsDirectory, { recursive: true }).some((file) => file.endsWith(".wav"));

test("all five games have complete native-Urdu recorded cue coverage", () => {
  assert.equal(gameAudioLessons.length, 82);
  assert.deepEqual(
    Object.fromEntries(
      [...new Set(gameAudioLessons.map((lesson) => lesson.group))].map(
        (group) => [group, lessons(group).length],
      ),
    ),
    {
      common: 4,
      "balloon-pop": 25,
      "jor-tor": 25,
      "letter-match": 17,
      "picture-pals": 5,
      "peekaboo-pairs": 6,
    },
  );

  for (const round of urduBalloonPopRounds) {
    assert.ok(
      lessons("balloon-pop").some((item) => item.id === `${round.id}-prompt`),
    );
    assert.ok(
      lessons("balloon-pop").some((item) => item.id === `${round.id}-object`),
    );
  }
  for (const round of jorTorRounds) {
    for (const kind of ["prompt", "hint", "success"]) {
      assert.ok(
        lessons("jor-tor").some((item) => item.id === `${round.id}-${kind}`),
      );
    }
  }
  for (const pair of urduLetterMatchPages.flatMap((page) => page.pairs)) {
    assert.ok(
      lessons("letter-match").some((item) => item.id === `${pair.id}-hint`),
    );
  }
  assert.equal(
    lessons("picture-pals").filter((item) => item.id.endsWith("-prompt"))
      .length,
    matchRounds.length,
  );
  assert.equal(
    lessons("peekaboo-pairs").filter((item) => item.id.endsWith("-word"))
      .length,
    memoryFriends.length,
  );
});

test("game speech is full Urdu with stable Devi voice settings", () => {
  const ids = new Set();
  const sourcePaths = new Set();
  for (const lesson of gameAudioLessons) {
    const spokenUrdu = lesson.text.replace(/^\[[^\]]+\]\s*/, "");
    assert.match(
      spokenUrdu,
      /^[\u0600-\u06ff]/,
      `${lesson.group}/${lesson.id}`,
    );
    assert.doesNotMatch(spokenUrdu, /[A-Za-z]/, `${lesson.group}/${lesson.id}`);
    assert.match(spokenUrdu, /[۔!]$/, `${lesson.group}/${lesson.id}`);
    assert.match(lesson.romanText, /[.!]$/);
    assert.deepEqual(lesson.voiceSettings, {
      stability: 0.5,
      similarity_boost: 0.75,
      speed: 0.9,
    });
    assert.equal(lesson.seed, 9272026);
    assert.equal(ids.has(`${lesson.group}/${lesson.id}`), false);
    ids.add(`${lesson.group}/${lesson.id}`);
    assert.equal(sourcePaths.has(lesson.path.join(".")), false);
    sourcePaths.add(lesson.path.join("."));
  }
});

test("every authored game cue has generated audio and exact alignment",
  { skip: !localRecordingsPresent && "Local recordings are absent" }, () => {
  for (const lesson of gameAudioLessons) {
    const directory = path.join(root, "assets", "game-audio", lesson.group);
    const audioPath = path.join(directory, lesson.filename);
    const alignmentPath = path.join(
      directory,
      "alignments",
      lesson.filename.replace(/\.(mp3|wav)$/i, ".json"),
    );
    assert.ok(
      fs.statSync(audioPath).size > 9_000,
      `${lesson.group}/${lesson.id}`,
    );
    const alignment = JSON.parse(fs.readFileSync(alignmentPath, "utf8"));
    const bytes = fs.readFileSync(audioPath);
    assert.equal(bytes.toString("ascii", 0, 4), "RIFF");
    assert.equal(bytes.readUInt32LE(24), 24000);
    assert.equal(alignment.generation.settings.model_id, "eleven_v3");
    assert.equal(alignment.generation.voice.gender, "female");
    assert.ok(alignment.generation.masterStart > 0);
    assert.equal(alignment.synthesisText, lesson.text);
    assert.equal(
      (alignment.alignment || alignment.normalized_alignment).characters.join(
        "",
      ),
      lesson.text,
    );
  }
});

test("games use one recorded player and no runtime synthetic speech", () => {
  const gameFiles = [
    "components/UrduBalloonPopGame.tsx",
    "components/JorTorExpressGame.tsx",
    "components/UrduLetterMatchGame.tsx",
    "screens/GameScreen.tsx",
  ].map((file) => fs.readFileSync(path.join(root, file), "utf8"));
  for (const source of gameFiles) {
    assert.match(source, /gameAudioSources/);
    assert.match(source, /useRecordedGameAudio/);
    assert.doesNotMatch(source, /expo-speech|Speech\.speak/);
  }

  const hook = fs.readFileSync(
    path.join(root, "components", "useRecordedGameAudio.ts"),
    "utf8",
  );
  const player = fs.readFileSync(
    path.join(root, "components", "useRecordedLessonAudio.ts"),
    "utf8",
  );
  assert.match(hook, /useRecordedLessonAudio/);
  assert.match(hook, /token:\s*current\.token \+ 1/);
  assert.match(player, /player\.pause\(\)/);
  assert.match(player, /player\.replace\(source\)/);
  assert.match(player, /cancelPendingStart/);
});
