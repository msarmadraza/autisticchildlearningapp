const fs = require('node:fs/promises');
const path = require('node:path');
const { lessons } = require('./learn-audio-lessons.cjs');
const root = path.resolve(__dirname, '..');
const { categoryDirectory } = require('./context-learn-audio.cjs');
const titles = { letters: 'Letters', words: 'Words', colors: 'Colours', animals: 'Animals', body: 'Body parts', days: 'Weekdays', months: 'Months', numbers: 'Numbers' };

async function verifyContextAudio(category, { install = false, ids = null } = {}) {
  const directory = categoryDirectory(category);
  const definition = category.startsWith('game-') || category.startsWith('trace-') ? require('./feature-audio-groups.cjs').groups[category] : null;
  const title = definition?.title || titles[category];
  const allFilename = category === 'letters' ? 'all-40-letters.wav' : category === 'body' ? 'all-body-parts.wav' : 'all-' + category + '.wav';
  const manifest = JSON.parse(await fs.readFile(path.join(directory, 'manifest.json'), 'utf8'));
  const expected = definition?.lessons || (category === 'numbers' ? require('./number-audio-lessons.cjs').lessons : lessons.filter(item => item.category === category));
  if (JSON.stringify(manifest.clips.map(clip => clip.id)) !== JSON.stringify(expected.map(item => item.id))) throw new Error('Context clip coverage or order differs from the app.');
  const reports = [];
  const artifacts = [];
  for (const [index, clip] of manifest.clips.entries()) {
    const lesson = expected[index];
    if (clip.text !== lesson.text || clip.filename !== lesson.filename) throw new Error(`Context script mismatch: ${clip.id}`);
    const bytes = await fs.readFile(path.join(directory, clip.file));
    if (bytes.toString('ascii', 0, 4) !== 'RIFF' || bytes.toString('ascii', 8, 12) !== 'WAVE' || bytes.readUInt32LE(4) !== bytes.length - 8 || bytes.readUInt32LE(40) !== bytes.length - 44) throw new Error(`Invalid WAV: ${clip.id}`);
    const rate = bytes.readUInt32LE(24), samples = (bytes.length - 44) / 2;
    if (rate !== 24000 || bytes.readUInt16LE(22) !== 1 || bytes.readUInt16LE(34) !== 16) throw new Error(`Unexpected WAV format: ${clip.id}`);
    let squares = 0, peak = 0;
    for (let sample = 0; sample < samples; sample++) { const value = bytes.readInt16LE(44 + sample * 2) / 32768; squares += value * value; peak = Math.max(peak, Math.abs(value)); }
    const edgeRms = start => {
      let sum = 0;
      for (let i = start; i < start + 480; i++) { const value = bytes.readInt16LE(44 + i * 2) / 32768; sum += value * value; }
      return Math.sqrt(sum / 480);
    };
    const duration = samples / rate, rms = Math.sqrt(squares / samples);
    if (duration < (definition?.minimumClipSeconds ?? 1) || rms < 0.001 || Math.abs(duration - clip.durationSeconds) > 0.001) throw new Error(`Empty or invalid ${category} audio: ${clip.id}`);
    const startRms = edgeRms(0), endRms = edgeRms(samples - 480);
    if (startRms > 0.004 || (index < expected.length - 1 && endRms > 0.004)) throw new Error(`Context cut intersects speech: ${clip.id}`);
    const metadata = JSON.parse(await fs.readFile(path.join(directory, 'clips', clip.filename.replace('.wav', '.json')), 'utf8'));
    if (metadata.alignment.characters.join('') !== lesson.text || metadata.masterStart <= 0) throw new Error(`Context transcript or introduction trim mismatch: ${clip.id}`);
    reports.push({ id: clip.id, filename: clip.filename, seconds: duration, rms, peak, start20msRms: startRms, end20msRms: endRms });
    artifacts.push({ lesson, bytes, alignment: {
      category, group: lesson.group, id: lesson.id, romanText: lesson.romanText, synthesisText: lesson.text,
      alignment: metadata.alignment, alignmentNote: metadata.note, durationMs: Math.round(duration * 1000),
      generation: { method: 'introduction-first continuous recording, split at quiet gaps', voice: manifest.voice, settings: manifest.settings, masterStart: metadata.masterStart, masterEnd: metadata.masterEnd, revision: clip.revision },
    } });
  }
  const report = { status: 'passed', coverage: reports.length, checks: 'App order, native Urdu transcripts, 24kHz mono WAV integrity, non-silent clips, durations and quiet cut boundaries.', pronunciation: 'The complete set has not been assessed by listening.', estimatedTailAlignments: manifest.clips.filter(clip => clip.unalignedTail).map(clip => clip.id), clips: reports };
  await fs.writeFile(path.join(directory, 'verification.json'), JSON.stringify(report, null, 2) + '\n');
  const cards = manifest.clips.map(clip => '<article><span>' + clip.index + ' · ' + clip.id + '</span><h2 lang="ur" dir="rtl">' + clip.name + '</h2><audio controls preload="none" src="' + clip.file + '"></audio><a href="' + clip.file + '" download>Download WAV · ' + clip.durationSeconds.toFixed(1) + 's</a></article>').join('');
  const page = '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' + title + ' audio</title><style>*{box-sizing:border-box}body{margin:0;background:#f4f6f1;color:#173a30;font:16px system-ui,sans-serif}main{max-width:1100px;margin:auto;padding:36px 20px 60px}h1{font-size:36px}p,span{color:#52675f}.full{padding:24px;background:#e2eade;border-radius:16px;margin:24px 0}.full audio,article audio{width:100%}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:16px}article{background:white;border:1px solid #dde4d9;border-radius:16px;padding:22px;text-align:center;min-width:0}span{font-size:12px}h2{font:36px serif;margin:20px 0}a{display:inline-block;margin-top:12px;font-size:13px;color:#235744}footer{margin-top:30px;color:#52675f}</style><main><a href="/">All Learn pages</a><h1>' + title + ' · ' + expected.length + ' Urdu lessons</h1><p>Female voice · Eleven v3 · introduction-first recording. Each lesson is a separate clip; the spoken introduction is removed.</p><section class="full"><strong>Complete page recording</strong><p><audio controls preload="metadata" src="' + allFilename + '"></audio></p></section><section class="grid">' + cards + '</section><footer>Audio files and quiet cut boundaries verified. Pronunciation review is pending.</footer></main><script>document.addEventListener("play",e=>{if(e.target.tagName==="AUDIO")document.querySelectorAll("audio").forEach(a=>{if(a!==e.target)a.pause()})},true)</script></html>';
  await fs.writeFile(path.join(directory, 'listen.html'), page);
  await fs.writeFile(path.join(directory, 'README.md'), '# ' + title + ' narration\n\n' + expected.length + ' Urdu lessons. Female voice: Devi. Model: eleven_v3; language ur; stability 0.5; similarity 0.75; speed 0.9. One continuous recording with an Urdu introduction, removed before splitting into separate lessons.\n\nAll clips passed app coverage, transcript, WAV, duration, non-silent audio and quiet cut-boundary checks. Pronunciation has not been assessed by listening. Word lessons retain spoken spelling; the app uses the local character timestamps to highlight letters.\n\nMaster: ' + manifest.masterSeconds.toFixed(2) + ' seconds. Introduction removed: ' + manifest.introductionRemovedSeconds.toFixed(2) + ' seconds.\n');
  if (install) {
    const assets = definition?.assetDirectory || (category === 'numbers' ? path.join(root, 'assets', 'little-numbers', 'audio') : path.join(root, 'assets', 'learn-audio', category));
    await fs.mkdir(path.join(assets, 'alignments'), { recursive: true });
    for (const artifact of artifacts.filter(item => !ids || ids.includes(item.lesson.id))) {
      await fs.writeFile(path.join(assets, artifact.lesson.filename), artifact.bytes);
      await fs.writeFile(path.join(assets, 'alignments', artifact.lesson.filename.replace('.wav', '.json')), JSON.stringify(artifact.alignment, null, 2) + '\n');
    }
  }
  console.log(`${category}: verified ${reports.length} clips${install ? '; installed selected clips in app assets' : ''}.`);
  return report;
}

module.exports = { verifyContextAudio };
if (require.main === module) {
  const category = process.argv.find(arg => arg.startsWith('--category='))?.slice(11);
  verifyContextAudio(category, { install: process.argv.includes('--install') }).catch(error => { console.error(error.message); process.exitCode = 1; });
}
