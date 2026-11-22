// Install cached, user-reviewed takes. This script makes no synthesis requests.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const { execFileSync } = require('node:child_process');
const { lessons } = require('./learn-audio-lessons.cjs');
const { lessons: numbers } = require('./number-audio-lessons.cjs');
const { categoryDirectory } = require('./context-learn-audio.cjs');
const { verifyContextAudio } = require('./context-learn-audio-assets.cjs');

const root = path.resolve(__dirname, '..');
const review = path.join(root, 'output/pronunciation-review-2026-11-05');
const round2 = path.join(root, 'output/pronunciation-review-2026-11-05-round-2');
const revision = path.join(root, 'output/approved-urdu-pronunciations-2026-11-05');
const selected = [
  ['letters', 'ain', 'B'], ['letters', 'bari-ye', 'B'], ['letters', 'tay', 'B'],
  ['words', 'titli', 'B'], ['numbers', 'number-3', 'B'], ['colors', 'blue', 'B'], ['days', 'monday', 'B'],
  ['letters', 'ghain', 'D'], ['letters', 'ray', 'D'], ['letters', 'jeem', 'D'],
].map(([category, id, variant]) => ({ category, id, variant, lesson: [...lessons, ...numbers].find(l => l.category === category && l.id === id) }));
const json = file => JSON.parse(fs.readFileSync(file, 'utf8'));
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const slash = value => value.replaceAll('\\', '/');
function preserve(file) {
  const destination = path.join(revision, 'previous', path.relative(root, file));
  fs.mkdirSync(path.dirname(destination), { recursive: true });
  if (!fs.existsSync(destination)) fs.copyFileSync(file, destination);
}
function wav(pcm) {
  const header = Buffer.alloc(44);
  header.write('RIFF'); header.writeUInt32LE(pcm.length + 36, 4); header.write('WAVEfmt ', 8);
  header.writeUInt32LE(16, 16); header.writeUInt16LE(1, 20); header.writeUInt16LE(1, 22);
  header.writeUInt32LE(24000, 24); header.writeUInt32LE(48000, 28); header.writeUInt16LE(2, 32); header.writeUInt16LE(16, 34);
  header.write('data', 36); header.writeUInt32LE(pcm.length, 40);
  return Buffer.concat([header, pcm]);
}
function edgeRms(bytes, tail) {
  const offset = tail ? bytes.length - 960 : 44;
  let sum = 0;
  for (let i = 0; i < 480; i++) sum += (bytes.readInt16LE(offset + i * 2) / 32768) ** 2;
  return Math.sqrt(sum / 480);
}
function readApproved(item) {
  if (item.variant === 'D') {
    const directory = path.join(round2, 'd');
    const metadata = json(path.join(directory, item.id + '.json'));
    const sourceDirectory = item.id === 'ghain' ? 'd-ghain-respelling' : 'd-' + item.id;
    const manifest = json(path.join(round2, 'masters', sourceDirectory, 'manifest.json'));
    return { bytes: fs.readFileSync(path.join(directory, item.id + '.wav')), alignment: metadata.alignment,
      text: metadata.text, start: metadata.masterStart, end: metadata.masterEnd, voice: manifest.voice, settings: manifest.settings,
      source: slash(path.relative(root, path.join(directory, item.id + '.wav'))), note: metadata.note };
  }
  const directory = path.join(review, 'b-vowelled');
  const manifest = json(path.join(directory, 'manifest.json'));
  const clip = manifest.clips.find(c => c.category === item.category && c.id === item.id);
  const master = json(path.join(directory, 'master-alignment.json'));
  const script = json(path.join(directory, 'script.json'));
  let offset = script.introduction.length + 2;
  for (const lesson of script.lessons) { if (lesson.id === item.id && lesson.category === item.category) break; offset += lesson.text.length + 2; }
  assert.equal(master.text.slice(offset, offset + clip.text.length), clip.text);
  const original = master.alignment;
  const first = original.character_start_times_seconds[offset];
  const last = original.character_end_times_seconds[offset + clip.text.length - 1];
  const speechStart = clip.gapBefore.end;
  const speechEnd = clip.gapAfter ? clip.gapAfter.start : clip.end;
  const duration = clip.durationSeconds;
  let alignment, note;
  if (last > first) {
    const scale = (speechEnd - speechStart) / (last - first);
    const local = time => Math.min(duration, Math.max(0, speechStart + (time - first) * scale - clip.start));
    alignment = { characters: [...clip.text], character_start_times_seconds: original.character_start_times_seconds.slice(offset, offset + clip.text.length).map(local),
      character_end_times_seconds: original.character_end_times_seconds.slice(offset, offset + clip.text.length).map(local) };
    note = 'API character timestamps scaled to measured paragraph speech boundaries, as for the existing Learn recordings.';
  } else {
    // The final Monday cue has no timed highlights. Preserve its audio, record
    // the missing API times explicitly, and use estimates only for metadata.
    assert.equal(Object.keys(item.lesson.markers).length, 0, 'Missing API timing is not allowed for a highlighted lesson');
    alignment = { characters: [...clip.text], character_start_times_seconds: [...clip.text].map((_, i) => speechStart - clip.start + i / clip.text.length * (speechEnd - speechStart)),
      character_end_times_seconds: [...clip.text].map((_, i) => speechStart - clip.start + (i + 1) / clip.text.length * (speechEnd - speechStart)) };
    note = 'API timestamps collapsed for this cue. Character times are estimated within measured speech boundaries; this lesson uses duration-only playback and has no timed highlights.';
  }
  return { bytes: fs.readFileSync(path.join(directory, clip.file)), alignment, text: clip.text, start: clip.start, end: clip.end,
    voice: manifest.voice, settings: manifest.settings, source: slash(path.relative(root, path.join(directory, clip.file))), note };
}
function nativeAlignment(source, transcript) {
  const original = [...source.text], native = [...transcript];
  assert.equal(source.alignment.characters.join(''), source.text);
  // Match unchanged text exactly. Only characters within alternate letter
  // names and diacritics need interpolation. Word/count onsets keep the API's
  // times; the UI continues to use the native Urdu lesson transcript.
  const dp = Array.from({ length: original.length + 1 }, () => new Uint16Array(native.length + 1));
  for (let i = original.length - 1; i >= 0; i--) for (let j = native.length - 1; j >= 0; j--)
    dp[i][j] = original[i] === native[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
  const matches = [[-1, -1]];
  let i = 0, j = 0;
  while (i < original.length && j < native.length) {
    if (original[i] === native[j]) { matches.push([i++, j++]); }
    else if (dp[i + 1][j] >= dp[i][j + 1]) i++;
    else j++;
  }
  matches.push([original.length, native.length]);
  const starts = [], ends = [], a = source.alignment;
  for (let p = 1; p < matches.length; p++) {
    const [previousI, previousJ] = matches[p - 1], [nextI, nextJ] = matches[p];
    const sourceStart = previousI + 1, count = nextJ - previousJ - 1;
    const start = sourceStart < nextI ? a.character_start_times_seconds[sourceStart]
      : nextI < original.length ? a.character_start_times_seconds[nextI] : a.character_end_times_seconds.at(-1);
    const end = sourceStart < nextI ? a.character_end_times_seconds[nextI - 1] : start;
    for (let n = 0; n < count; n++) {
      starts[previousJ + 1 + n] = start + n / count * (end - start);
      ends[previousJ + 1 + n] = start + (n + 1) / count * (end - start);
    }
    if (nextI < original.length) { starts[nextJ] = a.character_start_times_seconds[nextI]; ends[nextJ] = a.character_end_times_seconds[nextI]; }
  }
  assert.equal(starts.length, native.length); assert.equal(ends.length, native.length);
  assert.ok(starts.every((time, index) => Number.isFinite(time) && time >= 0 && (!index || time >= starts[index - 1] - 0.001)));
  return { characters: native, character_start_times_seconds: starts, character_end_times_seconds: ends };
}
async function main() {
  fs.mkdirSync(revision, { recursive: true });
  const compressionBefore = json(path.join(root, 'data/runtime-audio-compression.json'));
  const fingerprints = new Map(compressionBefore.entries.flatMap(entry => [entry.master, entry.packaged]).map(file => [file, hash(fs.readFileSync(path.join(root, file)))]));
  const previousTimings = json(path.join(root, 'data/learn-audio-timings.json'));
  const previousNumberTimings = json(path.join(root, 'data/little-number-audio-timings.json'));
  const staged = selected.map(item => {
    assert.ok(item.lesson);
    const source = readApproved(item);
    assert.equal(source.voice.id, 'MF4J4IDTRo0AxOO4dpFR');
    assert.equal(source.settings.model_id, 'eleven_v3');
    assert.equal(source.bytes.toString('ascii', 0, 4), 'RIFF');
    assert.equal(source.bytes.readUInt32LE(24), 24000);
    assert.equal(source.bytes.readUInt16LE(22), 1);
    assert.ok(edgeRms(source.bytes, false) < 0.004, item.id + ': opening boundary intersects speech');
    const originalHash = hash(source.bytes);
    const tailPaddingSeconds = edgeRms(source.bytes, true) > 0.004 ? 0.18 : 0;
    const bytes = tailPaddingSeconds ? wav(Buffer.concat([source.bytes.subarray(44), Buffer.alloc(8640)])) : source.bytes;
    const durationMs = Math.round((bytes.length - 44) / 48);
    const alignment = nativeAlignment(source, item.lesson.text);
    for (const value of Object.values(item.lesson.markers).flat()) {
      const time = alignment.character_start_times_seconds[value];
      assert.ok(Number.isFinite(time) && time > 0 && time * 1000 < durationMs, item.id + ': invalid highlight onset');
    }
    const asset = path.join(root, 'assets', item.category === 'numbers' ? 'little-numbers/audio' : 'learn-audio/' + item.category, item.lesson.filename);
    const metadata = { category: item.category, id: item.id, romanText: item.lesson.romanText,
      synthesisText: source.text, transcript: item.lesson.text, alignment, durationMs,
      alignmentNote: source.note + ' Native transcript remapped to pronunciation aliases; individual alias character times are approximate.',
      generation: { method: 'introduction-first continuous recording, split at quiet gaps', voice: source.voice, settings: source.settings,
        masterStart: source.start, masterEnd: source.end, revision: { approvedVariant: item.variant, approvedDate: '2026-11-05', source: source.source,
          approvedSourceSha256: originalHash, installedSha256: hash(bytes), tailPaddingSeconds } } };
    return { ...item, source, asset, metadata, bytes, durationMs, originalHash, tailPaddingSeconds };
  });
  // Stage and validate every approved source before changing any installed file.
  for (const item of staged) {
    const directory = path.join(revision, 'staged', item.category);
    fs.mkdirSync(directory, { recursive: true });
    fs.writeFileSync(path.join(directory, item.lesson.filename), item.bytes);
    fs.writeFileSync(path.join(directory, item.lesson.filename.replace('.wav', '.json')), JSON.stringify(item.metadata, null, 2) + '\n');
  }
  for (const file of ['data/learn-audio-timings.json', 'data/little-number-audio-timings.json', 'data/learn-audio-sources.ts', 'data/little-number-audio-sources.ts', 'data/runtime-audio-compression.json']) preserve(path.join(root, file));
  for (const item of staged) {
    const assetAlignment = path.join(path.dirname(item.asset), 'alignments', item.lesson.filename.replace('.wav', '.json'));
    preserve(item.asset); preserve(assetAlignment);
    preserve(path.join(root, slash(path.relative(root, item.asset)).replace('assets/', 'assets/compressed-audio/').replace('.wav', '.mp3')));
    fs.writeFileSync(item.asset, item.bytes);
    fs.writeFileSync(assetAlignment, JSON.stringify(item.metadata, null, 2) + '\n');
  }
  for (const category of new Set(staged.map(item => item.category))) {
    const directory = categoryDirectory(category);
    const manifestPath = path.join(directory, 'manifest.json');
    const manifest = json(manifestPath); preserve(manifestPath);
    for (const item of staged.filter(item => item.category === category)) {
      const index = manifest.clips.findIndex(clip => clip.id === item.id), prior = manifest.clips[index];
      assert.ok(index >= 0);
      const file = path.join(directory, 'clips', item.lesson.filename);
      preserve(file); preserve(file.replace('.wav', '.json'));
      fs.writeFileSync(file, item.bytes);
      fs.writeFileSync(file.replace('.wav', '.json'), JSON.stringify({ id: item.id, text: item.lesson.text, synthesisText: item.source.text,
        masterStart: item.source.start, masterEnd: item.source.end, alignment: item.metadata.alignment, note: item.metadata.alignmentNote }, null, 2) + '\n');
      manifest.clips[index] = { ...prior, text: item.lesson.text, synthesisText: item.source.text, start: item.source.start, end: item.source.end,
        durationSeconds: item.durationMs / 1000, revision: item.metadata.generation.revision };
    }
    const pcm = [];
    for (const clip of manifest.clips) { if (pcm.length) pcm.push(Buffer.alloc(16800)); pcm.push(fs.readFileSync(path.join(directory, clip.file)).subarray(44)); }
    const allFilename = category === 'letters' ? 'all-40-letters.wav' : 'all-' + category + '.wav';
    preserve(path.join(directory, allFilename));
    fs.writeFileSync(path.join(directory, allFilename), wav(Buffer.concat(pcm)));
    manifest.pageCompilation = { method: 'Concatenation of current installed lesson clips, including reviewed B/D revisions.', seconds: Buffer.concat(pcm).length / 48000 };
    fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + '\n');
    await verifyContextAudio(category);
  }
  for (const script of ['build-learn-audio-data.cjs', 'build-little-number-audio-timings.cjs', 'compress-runtime-audio.cjs', 'package-learn-audio.cjs'])
    execFileSync(process.execPath, ['scripts/' + script], { cwd: root, stdio: 'inherit', windowsHide: true });
  const allowed = new Set(staged.flatMap(item => {
    const master = slash(path.relative(root, item.asset));
    return [master, master.replace('assets/', 'assets/compressed-audio/').replace('.wav', '.mp3')];
  }));
  const changed = [...fingerprints].filter(([file, before]) => before !== hash(fs.readFileSync(path.join(root, file)))).map(([file]) => file);
  assert.ok(changed.every(file => allowed.has(file)), 'An unrelated audio file changed');
  assert.ok(staged.every(item => fs.readFileSync(item.asset).equals(item.bytes)), 'Installed source differs from approved audio');
  const currentTimings = json(path.join(root, 'data/learn-audio-timings.json'));
  for (const [category, timings] of Object.entries(previousTimings)) for (const [id, timing] of Object.entries(timings))
    if (!selected.some(item => item.category === category && item.id === id)) assert.deepEqual(currentTimings[category][id], timing, category + '/' + id);
  const numberTimings = json(path.join(root, 'data/little-number-audio-timings.json'));
  previousNumberTimings.forEach((timing, index) => { if (index !== 2) assert.deepEqual(numberTimings[index], timing); });
  const report = { status: 'installed', reviewedOn: '2026-11-05', selections: staged.map(item => ({ category: item.category, id: item.id,
    variant: item.variant, source: item.source.source, approvedSourceSha256: item.originalHash, installedSha256: hash(item.bytes), tailPaddingSeconds: item.tailPaddingSeconds })),
    changedAudioFiles: changed, unrelatedAudioFilesUnchanged: fingerprints.size - changed.length, unrelatedTimingsUnchanged: true,
    note: 'D selected explicitly for ghain, ray and jeem. B used for the other previously accepted pronunciations. Monday retains the reviewed speech with 180ms trailing silence.' };
  fs.writeFileSync(path.join(revision, 'installation.json'), JSON.stringify(report, null, 2) + '\n');
  console.log(JSON.stringify({ status: report.status, installedLessons: staged.length, changedAudioFiles: changed.length, unrelatedAudioFilesUnchanged: report.unrelatedAudioFilesUnchanged, unrelatedTimingsUnchanged: true }));
}
main().catch(error => { console.error(error.stack || error.message); process.exitCode = 1; });
