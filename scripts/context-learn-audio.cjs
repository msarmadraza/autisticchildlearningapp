const fs = require('node:fs/promises');
const path = require('node:path');
const readline = require('node:readline');
require('./register-typescript.cjs');
const { lessons: allLessons, introductions } = require('./learn-audio-lessons.cjs');
const root = path.resolve(__dirname, '..');
const sampleRate = 24000;
const voiceId = 'MF4J4IDTRo0AxOO4dpFR';
const settings = { model_id: 'eleven_v3', language_code: 'ur', seed: 9272026,
  voice_settings: { stability: 0.5, similarity_boost: 0.75, speed: 0.9 } };
function categoryDirectory(category) {
  if (category?.startsWith('game-') || category?.startsWith('trace-')) {
    const definition = require('./feature-audio-groups.cjs').groups[category];
    if (!definition) throw new Error('Unsupported feature audio group: ' + category);
    return definition.directory;
  }
  if (category === 'numbers') return path.join(root, 'output', 'numbers-v3-context');
  if (!introductions[category]) throw new Error('Unsupported Learn category: ' + category);
  return path.join(root, 'output', category === 'letters' ? 'letters-v3-all-40' : category === 'body' ? 'body-v3-context' : 'learn-v3-context/' + category);
}
function wav(pcm) {
  if (!pcm.length || pcm.length % 2) throw new Error('Invalid 16-bit PCM.');
  const header = Buffer.alloc(44);
  header.write('RIFF', 0); header.writeUInt32LE(pcm.length + 36, 4);
  header.write('WAVEfmt ', 8); header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20); header.writeUInt16LE(1, 22);
  header.writeUInt32LE(sampleRate, 24); header.writeUInt32LE(sampleRate * 2, 28);
  header.writeUInt16LE(2, 32); header.writeUInt16LE(16, 34);
  header.write('data', 36); header.writeUInt32LE(pcm.length, 40);
  return Buffer.concat([header, pcm]);
}
function slice(pcm, start, end) {
  return pcm.subarray(Math.max(0, Math.floor(start * sampleRate)) * 2,
    Math.min(pcm.length / 2, Math.ceil(end * sampleRate)) * 2);
}
function quietGaps(pcm) {
  const gaps = []; let start = null;
  for (let sample = 0; sample < pcm.length / 2; sample += 240) {
    const count = Math.min(240, pcm.length / 2 - sample); let squares = 0;
    for (let index = 0; index < count; index++) {
      const value = pcm.readInt16LE((sample + index) * 2) / 32768; squares += value * value;
    }
    const quiet = Math.sqrt(squares / count) < 0.004;
    if (quiet && start === null) start = sample / sampleRate;
    if (!quiet && start !== null) {
      const end = sample / sampleRate;
      if (end - start >= 0.12) gaps.push({ start, end });
      start = null;
    }
  }
  if (start !== null && pcm.length / (sampleRate * 2) - start >= 0.12) gaps.push({ start, end: pcm.length / (sampleRate * 2) });
  return gaps;
}
async function readKey() {
  if (process.env.ELEVENLABS_API_KEY) return process.env.ELEVENLABS_API_KEY.trim();
  if (process.stdin.isTTY) throw new Error('Provide ELEVENLABS_API_KEY or pipe the key via stdin.');
  const input = readline.createInterface({ input: process.stdin, terminal: false });
  for await (const line of input) { input.close(); return line.trim(); }
  throw new Error('No API key.');
}
async function generateContextAudio(category, options = {}) {
  const directory = options.outputDirectory || categoryDirectory(category);
  const definition = options.definition || (category === 'numbers' ? require('./number-audio-lessons.cjs')
    : category.startsWith('game-') || category.startsWith('trace-') ? require('./feature-audio-groups.cjs').groups[category] : null);
  const introduction = definition?.introduction || introductions[category];
  const lessons = (definition?.lessons || allLessons.filter(item => item.category === category)).map((item, index) => ({ ...item, index: index + 1, name: item.name || item.text.split('۔')[0], word: item.word || item.text.split('۔')[0] }));
  const text = introduction + '\n\n' + lessons.map(item => item.text).join('\n\n');
  if (!lessons.length || text.length > 5000) throw new Error('Invalid category script size.');
  await fs.mkdir(path.join(directory, 'clips'), { recursive: true });
  await fs.writeFile(path.join(directory, 'script.json'), JSON.stringify({ voiceId, introduction, lessons, text, settings }, null, 2) + '\n');
  if ((options.dryRun || process.argv.includes('--dry-run'))) {
    console.log(JSON.stringify({ lessons: lessons.length, characters: text.length, voiceId, settings }, null, 2)); return;
  }
  let source, pcm;
  try {
    source = JSON.parse(await fs.readFile(path.join(directory, 'master-alignment.json'), 'utf8'));
    if (source.text !== text || source.voiceId !== voiceId || JSON.stringify(source.settings) !== JSON.stringify(settings)) throw new Error('Saved master settings differ. Use another output directory.');
    pcm = await fs.readFile(path.join(directory, 'master.pcm'));
    console.log(category + ': using the saved master; no synthesis request.');
  } catch (error) {
    if (error.code !== 'ENOENT' || (options.splitOnly || process.argv.includes('--split-only'))) throw error;
    const key = options.key || await readKey();
    if (!key?.startsWith('sk_')) throw new Error('Full ElevenLabs secret key required.');
    console.log(`Generating ${category} continuous master: ${lessons.length} lessons, ${text.length} characters, plus the approved spoken introduction.`);
    const response = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}/with-timestamps?output_format=pcm_24000`, {
      method: 'POST', signal: AbortSignal.timeout(600000),
      headers: { 'xi-api-key': key, 'Content-Type': 'application/json' }, body: JSON.stringify({ text, ...settings }),
    });
    if (!response.ok) {
      let detail = ''; try { const result = await response.json(); detail = result.detail?.code || result.detail?.status || result.detail?.message || ''; } catch {}
      throw new Error(`ElevenLabs HTTP ${response.status}: ${detail}. No automatic paid retries.`);
    }
    const result = await response.json();
    if (!result.audio_base64) throw new Error('No audio returned.');
    pcm = Buffer.from(result.audio_base64, 'base64');
    source = { voiceId, text, settings, requestId: response.headers.get('request-id'),
      alignment: result.alignment, normalized_alignment: result.normalized_alignment };
    await fs.writeFile(path.join(directory, 'master.pcm'), pcm);
    await fs.writeFile(path.join(directory, 'master-with-introduction.wav'), wav(pcm));
    await fs.writeFile(path.join(directory, 'master-alignment.json'), JSON.stringify(source, null, 2));
    console.log(`Master saved: ${(pcm.length / (sampleRate * 2)).toFixed(2)} seconds.`);
  }
  const alignment = source.alignment;
  if (!alignment || alignment.characters.join('') !== text) throw new Error('Master retained. Original-text alignment differs; review before cutting.');
  const starts = alignment.character_start_times_seconds, ends = alignment.character_end_times_seconds;
  let offset = introduction.length + 2;
  const masterDuration = pcm.length / (sampleRate * 2);
  const ranges = lessons.map((item, index) => {
    const start = starts[offset];
    let end = ends[offset + item.text.length - 1];
    const unalignedTail = start === end && index === lessons.length - 1 && definition?.allowUnalignedTail && masterDuration > start + 0.3;
    if (unalignedTail) end = masterDuration;
    if (!Number.isFinite(start) || !Number.isFinite(end) || start >= end) throw new Error(`Invalid alignment for ${item.id}`);
    const entry = { ...item, characterOffset: offset, alignedStart: start, alignedEnd: end, unalignedTail: Boolean(unalignedTail) };
    offset += item.text.length + 2; return entry;
  });
  const measuredGaps = quietGaps(pcm);
  // A generated master can end with silence plus a tiny codec/noise tail.
  // That silence is not another lesson boundary.
  const tailGap = measuredGaps.find(gap => masterDuration - gap.end < 0.05 && gap.end - gap.start >= 0.2);
  const lastSpeechEnd = tailGap ? tailGap.start : masterDuration;
  const gaps = measuredGaps.filter(gap => gap !== tailGap);
  const longGaps = gaps.filter(gap => gap.end - gap.start >= 0.5);
  const boundaries = ranges.map((item, index) => {
    const previous = index ? ranges[index - 1].alignedEnd : ends[introduction.length - 1];
    const target = (previous + item.alignedStart) / 2;
    // A full lesson paragraph ends with a much longer pause than its sentences.
    // When there are exactly eight substantial gaps, match them in order, then
    // cross-check against alignment. This tolerates the observed gradual timing
    // drift without mistakenly choosing a short pause inside the previous lesson.
    if (longGaps.length === ranges.length) {
      const selected = longGaps[index];
      const distance = Math.abs((selected.start + selected.end) / 2 - target);
      if (distance > 1.5) throw new Error(`Pause/alignment disagreement before ${item.id}; inspect the master.`);
      return { ...selected, distance, target, method: 'Ordered paragraph pause cross-checked against text timestamps' };
    }
    const candidates = gaps.map(gap => ({ ...gap, distance: Math.abs((gap.start + gap.end) / 2 - target) }));
    // Prefer substantial pauses as in the approved B sample, falling back only
    // when there is a shorter quiet gap close to the expected lesson boundary.
    const long = candidates.filter(g => g.end - g.start >= 0.5 && g.distance <= (definition?.boundaryTolerance ?? 1));
    const eligible = long.length ? long : candidates.filter(g => g.distance <= 0.65);
    const best = eligible.sort((a, b) => a.distance - b.distance)[0];
    if (!best) throw new Error(`No clear gap before ${item.id}. Master retained for boundary review.`);
    return { ...best, target };
  });
  for (let i = 1; i < boundaries.length; i++) {
    if (boundaries[i].start <= boundaries[i - 1].end) throw new Error(`Ambiguous lesson boundary: ${ranges[i].id}`);
  }
  const manifest = { status: 'Generated; waveform boundaries verified; pronunciation requires listening review.',
    voice: { id: voiceId, name: 'Devi - Encouraging and Motivating', gender: 'female' }, settings,
    sampleRate, masterSeconds: pcm.length / (sampleRate * 2), introductionRemovedSeconds: boundaries[0].end - 0.12, clips: [] };
  for (const [index, item] of ranges.entries()) {
    const lead = boundaries[index]; const next = boundaries[index + 1];
    const start = lead.end - Math.min(0.12, (lead.end - lead.start) / 3);
    const end = next ? next.start + Math.min(0.18, (next.end - next.start) / 3) : Math.min(masterDuration, lastSpeechEnd + 0.18);
    if (end <= start) throw new Error(`Empty clip: ${item.id}`);
    const audio = slice(pcm, start, end);
    await fs.writeFile(path.join(directory, 'clips', item.filename), wav(audio));
    const first = item.characterOffset, last = first + item.text.length;
    // Long generations can drift relative to their character timestamps.
    // Anchor each paragraph to the measured speech onset and offset rather than
    // clamping early character times to zero, which hides initial letter cues.
    const speechStart = lead.end;
    const speechEnd = next ? next.start : lastSpeechEnd;
    const scale = (speechEnd - speechStart) / (item.alignedEnd - item.alignedStart);
    const localTime = time => Math.min(audio.length / (sampleRate * 2), Math.max(0,
      speechStart + (time - item.alignedStart) * scale - start));
    const localAlignment = {
      characters: alignment.characters.slice(first, last),
      character_start_times_seconds: item.unalignedTail
        ? alignment.characters.slice(first, last).map((_, index) => speechStart - start + index / item.text.length * (speechEnd - speechStart))
        : starts.slice(first, last).map(localTime),
      character_end_times_seconds: item.unalignedTail
        ? alignment.characters.slice(first, last).map((_, index) => speechStart - start + (index + 1) / item.text.length * (speechEnd - speechStart))
        : ends.slice(first, last).map(localTime),
    };
    await fs.writeFile(path.join(directory, 'clips', item.filename.replace('.wav', '.json')),
      JSON.stringify({ id: item.id, glyph: item.glyph, name: item.name, word: item.word, text: item.text,
        masterStart: start, masterEnd: end, alignment: localAlignment,
        note: item.unalignedTail ? 'The API returned collapsed timestamps for this final cue. Character timings are estimated evenly within its measured speech boundaries; they are not verified word alignment.' : 'Approximate character timing scaled between measured paragraph speech boundaries. Audio is unchanged; cutting uses quiet gaps.' }, null, 2));
    manifest.clips.push({ ...item, start, end, durationSeconds: audio.length / (sampleRate * 2),
      file: `clips/${item.filename}`, gapBefore: lead, gapAfter: next || null });
    console.log(`${category}: split ${index + 1}/${lessons.length}: ${item.id} (${(audio.length / (sampleRate * 2)).toFixed(2)}s)`);
  }
  await fs.writeFile(path.join(directory, category === 'letters' ? 'all-40-letters.wav' : category === 'body' ? 'all-body-parts.wav' : 'all-' + category + '.wav'), wav(slice(pcm, manifest.clips[0].start, pcm.length / (sampleRate * 2))));
  await fs.writeFile(path.join(directory, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n');
  console.log(category + ': complete, ' + lessons.length + ' split clips.');
  return manifest;
}
module.exports = { generateContextAudio, categoryDirectory, readKey };
if (require.main === module) {
  const category = process.argv.find(arg => arg.startsWith('--category='))?.slice(11);
  generateContextAudio(category).catch(error => { console.error(error.message); process.exitCode = 1; });
}
