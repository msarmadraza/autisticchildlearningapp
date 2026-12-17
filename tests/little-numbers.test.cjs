require("../scripts/register-typescript.cjs");
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const {
  littleNumbers,
  numberWindow,
  numberActivityLayout,
  countingGrid,
  littleNumberAudioTimings,
  countedNumberAtTime,
} = require("../data/little-numbers.ts");
const { categories } = require("../data/learning.ts");

const localRecordingsDirectory = path.join(__dirname, "../assets/little-numbers/audio");
const localRecordingsPresent = fs.existsSync(localRecordingsDirectory)
  && fs.readdirSync(localRecordingsDirectory, { recursive: true }).some((file) => file.endsWith(".wav"));

test("counting lessons teach exactly one through ten with Urdu numerals and names", () => {
  assert.equal(
    categories.find((category) => category.id === "numbers").items,
    littleNumbers,
  );
  assert.deepEqual(
    littleNumbers.map((item) => item.value),
    [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
  );
  assert.deepEqual(
    littleNumbers.map((item) => item.urduNumeral),
    ["۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹", "۱۰"],
  );
  assert.deepEqual(
    littleNumbers.map((item) => item.urdu),
    ["ایک", "دو", "تین", "چار", "پانچ", "چھ", "سات", "آٹھ", "نو", "دس"],
  );
  assert.equal(new Set(littleNumbers.map((item) => item.id)).size, 10);
  for (const item of littleNumbers) {
    assert.equal(item.picture, `number-count:${item.value}`);
    assert.equal(item.letter, item.urduNumeral);
    assert.equal(item.digit, String(item.value));
    assert.ok(item.roman && item.english);
    assert.match(item.accent, /^#[0-9A-F]{6}$/i);
    assert.equal(
      item.color,
      undefined,
      "counting pictures should not become color tiles",
    );
  }
});

test("responsive menus fill every slot and keep the current lesson visible at both ends", () => {
  assert.deepEqual(numberWindow(0, 7), [0, 1, 2, 3, 4, 5, 6]);
  assert.deepEqual(numberWindow(9, 7), [3, 4, 5, 6, 7, 8, 9]);
  for (let capacity = 1; capacity <= 10; capacity++) {
    for (let active = 0; active < 10; active++) {
      const menu = numberWindow(active, capacity);
      assert.equal(menu.length, capacity);
      assert.ok(menu.includes(active));
      assert.equal(new Set(menu).size, capacity);
      menu.forEach((lesson, slot) => {
        assert.ok(lesson >= 0 && lesson < 10);
        assert.equal(lesson, menu[0] + slot);
      });
    }
  }
  assert.deepEqual(numberWindow(0), numberWindow(9));
});

test("each lesson has a distinct cartoon object and an accessible object name", () => {
  assert.equal(new Set(littleNumbers.map((item) => item.artIndex)).size, 10);
  for (const item of littleNumbers) {
    assert.ok(item.artIndex >= 0 && item.artIndex < 40);
    assert.ok(item.objectSingular && item.objectPlural);
    assert.doesNotMatch(item.objectSingular, /object/);
  }
});

test("counting grid displays every object once in rows of at most five", () => {
  for (let value = 1; value <= 10; value++) {
    const grid = countingGrid(value, 580, 310);
    assert.deepEqual(
      grid.rows.flat(),
      Array.from({ length: value }, (_, n) => n),
    );
    assert.equal(grid.rows.length, value > 5 ? 2 : 1);
    assert.ok(grid.rows.every((row) => row.length <= 5));
    if (value > 5) assert.equal(grid.rows[0].length, 5);
  }
});

test("recorded count timings advance one object at each spoken number", () => {
  assert.equal(littleNumberAudioTimings.length, 10);
  littleNumberAudioTimings.forEach((timing, index) => {
    const value = index + 1;
    assert.equal(timing.countStartsMs.length, value);
    assert.ok(timing.countStartsMs.every((start) => Number.isFinite(start)));
    assert.ok(
      timing.countStartsMs.every(
        (start, countIndex) =>
          countIndex === 0 || start > timing.countStartsMs[countIndex - 1],
      ),
    );
    assert.ok(timing.durationMs > timing.countStartsMs[value - 1]);
    assert.equal(countedNumberAtTime(index, timing.countStartsMs[0] - 1), 0);
    timing.countStartsMs.forEach((start, countIndex) => {
      assert.equal(countedNumberAtTime(index, start), countIndex + 1);
    });
    assert.equal(countedNumberAtTime(index, timing.durationMs), value);
  });
  assert.equal(countedNumberAtTime(-1, 1000), 0);
  assert.equal(countedNumberAtTime(0, Number.NaN), 0);
});

test("number narration uses native Urdu contextual clips with count markers after the invitation",
  { skip: !localRecordingsPresent && "Local recordings are absent" }, () => {
  const { lessons } = require("../scripts/number-audio-lessons.cjs");
  const root = path.join(__dirname, "..");
  const sources = fs.readFileSync(path.join(root, "data", "little-number-audio-sources.ts"), "utf8");
  const preload = fs.readFileSync(path.join(root, "data", "activity-preload.ts"), "utf8");
  assert.match(preload, /\.\/little-number-audio-sources/);
  assert.equal(lessons.length, 10);
  for (const [index, lesson] of lessons.entries()) {
    assert.doesNotMatch(lesson.text, /[A-Za-z]/);
    assert.equal(lesson.id, littleNumbers[index].id);
    assert.ok(sources.includes(`compressed-audio/little-numbers/audio/${lesson.filename.replace(/\.wav$/, ".mp3")}`));
    const audioDirectory = path.join(root, "assets", "little-numbers", "audio");
    const bytes = fs.readFileSync(path.join(audioDirectory, lesson.filename));
    assert.equal(bytes.toString("ascii", 0, 4), "RIFF");
    assert.equal(bytes.readUInt16LE(22), 1);
    assert.equal(bytes.readUInt32LE(24), 24000);
    const metadata = JSON.parse(fs.readFileSync(path.join(audioDirectory, "alignments", lesson.filename.replace(/\.wav$/, ".json")), "utf8"));
    assert.equal(metadata.alignment.characters.join(""), lesson.text);
    assert.equal(metadata.generation.settings.model_id, "eleven_v3");
    assert.equal(metadata.generation.voice.gender, "female");
    assert.ok(metadata.generation.masterStart > 0);
    const invitation = "آؤ، مل کر گنتے ہیں۔ ";
    assert.ok(lesson.markers.countStarts[0] >= lesson.text.indexOf(invitation) + invitation.length);
    assert.equal(lesson.markers.countStarts.length, index + 1);
    lesson.markers.countStarts.forEach((character, count) => {
      assert.ok(lesson.text.slice(character).startsWith(`${littleNumbers[count].urdu}۔`));
      assert.equal(littleNumberAudioTimings[index].countStartsMs[count], Math.round(metadata.alignment.character_start_times_seconds[character] * 1000));
    });
    assert.equal(littleNumberAudioTimings[index].durationMs, Math.round((bytes.length - 44) / 48000 * 1000));
  }
});

test("number navigation stops the current narration before replacing its audio", () => {
  const activitySource = fs.readFileSync(
    path.join(__dirname, "..", "components", "LittleNumbersActivity.tsx"),
    "utf8",
  );

  assert.match(activitySource, /useAudioPlayer\(null,/);
  assert.doesNotMatch(
    activitySource,
    /useAudioPlayer\(numberAudioSources\[index\]/,
  );
  assert.match(
    activitySource,
    /player\.pause\(\);\s*setCounted\(0\);\s*player\.replace\(numberAudioSources\[index\]\)/,
  );
});

test("menu, board, controls and ten countable objects fit phone, tablet and desktop", () => {
  for (const [width, height] of [
    [568, 320],
    [640, 360],
    [740, 320],
    [844, 390],
    [932, 430],
    [1024, 600],
    [1024, 768],
    [1180, 820],
    [1600, 900],
    [1920, 1080],
  ]) {
    const layout = numberActivityLayout(width, height);
    assert.equal(
      numberWindow(0, layout.visibleCount).length,
      layout.visibleCount,
    );
    assert.ok(layout.tabsWidth >= layout.boardWidth - 25);
    if (width >= 1024) assert.equal(layout.visibleCount, 10);
    const label = `${width}x${height}`;
    assert.ok(
      layout.contentWidth + layout.edge * 2 <= width,
      `${label} scene width`,
    );
    assert.ok(
      layout.sceneHeight + layout.edge * 2 <= height,
      `${label} scene height`,
    );
    assert.ok(
      layout.tabsWidth <= layout.boardWidth + 0.001,
      `${label} menu width`,
    );
    assert.ok(
      layout.tabWidth >= 44 && layout.tabsHeight >= 44,
      `${label} tab touch area`,
    );
    assert.ok(layout.controlHeight >= 48, `${label} controls`);
    assert.ok(
      layout.numeralWidth + layout.countWidth + layout.boardPadding * 2 <=
        layout.boardWidth + 0.001,
      `${label} board width`,
    );
    assert.ok(
      layout.countHeight + layout.wordHeight + layout.boardPadding * 2 <=
        layout.boardHeight + 0.001,
      `${label} board height`,
    );
    for (let value = 1; value <= 10; value++) {
      const grid = countingGrid(value, layout.countWidth, layout.countHeight);
      assert.ok(grid.itemSize > 0, `${label} object size`);
      for (const row of grid.rows) {
        assert.ok(
          row.length * grid.itemSize + (row.length - 1) * grid.gap <=
            layout.countWidth + 0.001,
          `${label} ${value} objects row fits`,
        );
      }
      assert.ok(
        grid.rows.length * grid.itemSize + (grid.rows.length - 1) * grid.gap <=
          layout.countHeight + 0.001,
        `${label} ${value} objects height fits`,
      );
    }
  }
});
