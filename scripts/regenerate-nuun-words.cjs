const fs = require('node:fs/promises');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { execFileSync } = require('node:child_process');
const { generateContextAudio, categoryDirectory, readKey } = require('./context-learn-audio.cjs');
const { lessons, introductions } = require('./learn-audio-lessons.cjs');
const { verifyContextAudio } = require('./context-learn-audio-assets.cjs');
const root = path.resolve(__dirname, '..');
const revision = path.join(root, 'output', 'word-pronunciation-fix-nuun');
const ids = ['angoor', 'anda'];
const hash = bytes => createHash('sha256').update(bytes).digest('hex');

async function preserve(source, destination) {
  await fs.mkdir(path.dirname(destination), { recursive: true });
  try { await fs.writeFile(destination, await fs.readFile(source), { flag: 'wx' }); }
  catch (error) { if (error.code !== 'EEXIST') throw error; }
}
function wav(pcm) {
  const header = Buffer.alloc(44);
  header.write('RIFF'); header.writeUInt32LE(pcm.length + 36, 4); header.write('WAVEfmt ', 8);
  header.writeUInt32LE(16, 16); header.writeUInt16LE(1, 20); header.writeUInt16LE(1, 22);
  header.writeUInt32LE(24000, 24); header.writeUInt32LE(48000, 28); header.writeUInt16LE(2, 32);
  header.writeUInt16LE(16, 34); header.write('data', 36); header.writeUInt32LE(pcm.length, 40);
  return Buffer.concat([header, pcm]);
}
async function main() {
  const before = new Map();
  for (const lesson of lessons) {
    const filename = path.join(root, 'assets', 'learn-audio', lesson.category, lesson.filename);
    before.set(filename, hash(await fs.readFile(filename)));
  }
  const selected = lessons.filter(lesson => lesson.category === 'words' && ids.includes(lesson.id));
  if (selected.length !== 2 || selected.some(lesson => !lesson.text.includes('نُون'))) throw new Error('Both scripts must contain the explicit nuun pronunciation.');
  const splitOnly = process.argv.includes('--split-only');
  const manifest = await generateContextAudio('words', { outputDirectory: revision, splitOnly,
    key: splitOnly ? null : await readKey(), definition: { introduction: introductions.words, lessons: selected } });
  const currentDirectory = categoryDirectory('words');
  const currentManifestPath = path.join(currentDirectory, 'manifest.json');
  const currentManifest = JSON.parse(await fs.readFile(currentManifestPath, 'utf8'));
  await preserve(currentManifestPath, path.join(revision, 'previous', 'manifest.json'));
  for (const clip of manifest.clips) {
    const canonical = path.join(currentDirectory, clip.file);
    await preserve(canonical, path.join(revision, 'previous', clip.filename));
    await preserve(canonical.replace('.wav', '.json'), path.join(revision, 'previous', clip.filename.replace('.wav', '.json')));
    const asset = path.join(root, 'assets', 'learn-audio', 'words', clip.filename);
    await preserve(asset, path.join(revision, 'previous', 'app', clip.filename));
    await preserve(path.join(path.dirname(asset), 'alignments', clip.filename.replace('.wav', '.json')),
      path.join(revision, 'previous', 'app', clip.filename.replace('.wav', '.json')));
    await fs.copyFile(path.join(revision, clip.file), canonical);
    await fs.copyFile(path.join(revision, clip.file.replace('.wav', '.json')), canonical.replace('.wav', '.json'));
    const index = currentManifest.clips.findIndex(item => item.id === clip.id);
    if (index < 0) throw new Error('Missing canonical word: ' + clip.id);
    currentManifest.clips[index] = { ...clip, index: currentManifest.clips[index].index,
      revision: { reason: 'Explicit نُون /nuːn/ for the spoken letter name.', sourceMaster: 'output/word-pronunciation-fix-nuun/master-with-introduction.wav' } };
  }
  const compilation = [];
  for (const [index, clip] of currentManifest.clips.entries()) {
    if (index) compilation.push(Buffer.alloc(Math.round(.35 * 48000)));
    compilation.push((await fs.readFile(path.join(currentDirectory, clip.file))).subarray(44));
  }
  const pcm = Buffer.concat(compilation);
  currentManifest.pageCompilation = { method: 'Concatenated current lesson clips, including the two pronunciation revisions.', seconds: pcm.length / 48000 };
  await fs.writeFile(currentManifestPath, JSON.stringify(currentManifest, null, 2) + '\n');
  await fs.writeFile(path.join(currentDirectory, 'all-words.wav'), wav(pcm));
  await verifyContextAudio('words', { install: true, ids });
  await fs.appendFile(path.join(currentDirectory, 'README.md'), '\nPronunciation revision: انگور and انڈا now use نُون for the letter name. These two clips come from output/word-pronunciation-fix-nuun/; all-words.wav is a compilation of the current clips. Other word recordings retain their original master.\n');
  execFileSync(process.execPath, ['scripts/build-learn-audio-data.cjs'], { cwd: root, stdio: 'inherit' });
  const changed = [];
  for (const lesson of lessons) {
    const filename = path.join(root, 'assets', 'learn-audio', lesson.category, lesson.filename);
    if (before.get(filename) !== hash(await fs.readFile(filename))) changed.push(`${lesson.category}/${lesson.id}`);
  }
  if (changed.some(id => !['words/angoor', 'words/anda'].includes(id))) throw new Error('Unexpected audio asset changed.');
  const cards = manifest.clips.map(clip => `<article><h2 lang="ur" dir="rtl">${clip.name}</h2><audio controls preload="metadata" src="${clip.file}"></audio><p><a href="${clip.file}" download>Download revised clip</a></p></article>`).join('');
  await fs.writeFile(path.join(revision, 'listen.html'), `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Two revised word recordings</title><style>body{margin:0;background:#f4f6f1;color:#173a30;font:17px/1.6 system-ui}main{max-width:850px;margin:auto;padding:36px 20px}section{display:flex;flex-wrap:wrap;gap:20px}article{flex:1;min-width:260px;background:white;border:1px solid #dde4d9;border-radius:20px;padding:24px;text-align:center}h2{font-size:42px}audio{width:100%}a{color:#235744}</style><main><h1>Revised word recordings</h1><p>Devi female voice · Eleven v3 · introduction removed. Both spellings now explicitly use <strong lang="ur">نُون</strong> (“nuun”). These are installed in the app with updated letter-highlight timings.</p><section>${cards}</section><p>Listen to the revised pronunciation here.</p></main><script>document.addEventListener('play',e=>{document.querySelectorAll('audio').forEach(a=>{if(a!==e.target)a.pause()})},true)</script></html>`);
  await fs.copyFile(path.join(root, 'output', 'app-sound-effects', 'serve.cjs'), path.join(revision, 'serve.cjs'));
  await fs.writeFile(path.join(revision, 'installation.json'), JSON.stringify({ status: 'installed', ids,
    changedAudioAssets: changed, otherLearnAudioUnchanged: true, pronunciation: 'Explicit nuun text supplied; revised audio is available for listening review.',
    voice: manifest.voice, settings: manifest.settings }, null, 2));
  console.log(JSON.stringify({ status: 'installed', changedAudioAssets: changed, otherLearnAudioUnchanged: true }));
}
main().catch(error => { console.error(error.message); process.exitCode = 1; });
