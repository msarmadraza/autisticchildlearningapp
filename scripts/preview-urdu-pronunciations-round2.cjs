const fs = require('node:fs/promises');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { execFileSync } = require('node:child_process');
const { generateContextAudio, readKey } = require('./context-learn-audio.cjs');
const { lessons } = require('./learn-audio-lessons.cjs');

const root = path.resolve(__dirname, '..');
const output = path.join(root, 'output/pronunciation-review-2026-11-05-round-2');
const firstReview = path.join(root, 'output/pronunciation-review-2026-11-05');
const targets = [
  { id: 'ghain', label: 'غین', requested: 'gayien', spelling: 'غَیْن', phonetic: 'غَئین', alternateDirectory: 'd-ghain-respelling', example: 'غُبّارہ',
    introduction: 'ہم اردو کا ایک حرف سیکھ رہے ہیں۔ غار، غزل اور غبارہ۔ اس حرف کی آواز کو غور سے سنیں۔',
    displayText: 'غین۔ غین سے غبارہ۔ اب آپ دہرائیں۔' },
  { id: 'ray', label: 'رے', requested: 'Clear r sound at the beginning', spelling: 'رَے', phonetic: '/reː/', example: 'رَسّی',
    introduction: 'ہم اردو کا ایک حرف سیکھ رہے ہیں۔ رَسّی، رَنگ اور رَوشنی۔ اس حرف کی آواز آرام سے اور صاف بولیں۔',
    displayText: 'رے۔ رے سے رسی۔ اب آپ دہرائیں۔' },
  { id: 'jeem', label: 'جیم', requested: 'jeem, with a long ee', spelling: 'جِیْم', phonetic: '/dʒiːm/', example: 'جَہاز',
    introduction: 'ہم اردو کا ایک حرف سیکھ رہے ہیں۔ جی ہاں۔ جی، جی، جی۔ جہاز اور جھیل۔ اس حرف کی لمبی آواز غور سے سنیں۔',
    displayText: 'جیم۔ جیم سے جہاز۔ اب آپ دہرائیں۔' },
];
const variants = [
  { id: 'C', name: 'Option C', method: 'Urdu spelling and sound warm-up', field: 'spelling' },
  { id: 'D', name: 'Option D', method: 'Explicit phonetic spelling and sound warm-up', field: 'phonetic' },
];
const outro = { id: 'discard-outro', filename: 'discard-outro.wav', text: 'بہت اچھا۔ ہماری آج کی مشق یہاں مکمل ہوئی۔ ہم اب اگلا سبق سنیں گے۔' };
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
async function snapshot(directory) {
  const records = [];
  async function visit(current) {
    for (const entry of await fs.readdir(current, { withFileTypes: true })) {
      const file = path.join(current, entry.name);
      if (entry.isDirectory()) await visit(file);
      else if (/\.(wav|mp3|pcm|json|html)$/i.test(file)) records.push([path.relative(directory, file).replaceAll('\\', '/'), hash(await fs.readFile(file))]);
    }
  }
  await visit(directory);
  return records.sort((a, b) => a[0].localeCompare(b[0]));
}
function wav(pcm) {
  const header = Buffer.alloc(44);
  header.write('RIFF'); header.writeUInt32LE(pcm.length + 36, 4); header.write('WAVEfmt ', 8);
  header.writeUInt32LE(16, 16); header.writeUInt16LE(1, 20); header.writeUInt16LE(1, 22);
  header.writeUInt32LE(24000, 24); header.writeUInt32LE(48000, 28); header.writeUInt16LE(2, 32); header.writeUInt16LE(16, 34);
  header.write('data', 36); header.writeUInt32LE(pcm.length, 40);
  return Buffer.concat([header, pcm]);
}
function definition(target, variant) {
  const source = lessons.find(item => item.category === 'letters' && item.id === target.id);
  const { markers, ...rest } = source;
  const name = target[variant.field];
  return { introduction: target.introduction, allowUnalignedTail: true,
    lessons: [{ ...rest, filename: target.id + '.wav', text: name + '۔ ' + name + ' سے ' + target.example + '۔ اب آپ دہرائیں۔', displayText: target.displayText }, outro] };
}
const esc = value => String(value).replace(/[&<>\"]/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '\"': '&quot;' })[char]);
async function writeGallery() {
  const rows = targets.map(target => `<article><h2 lang="ur" dir="rtl">${target.label}</h2><p>${esc(target.requested)}</p><p lang="ur" dir="rtl" class="urdu">${target.displayText}</p><div class="options">${variants.map(variant => `<section><h3>${variant.name}</h3><audio controls preload="none" src="${variant.id.toLowerCase()}/${target.id}.wav"></audio></section>`).join('')}</div><label>Preferred take <select data-id="${target.id}"><option value="">Choose after listening</option><option>C</option><option>D</option><option>Needs another take</option></select></label></article>`).join('');
  const html = `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Three Urdu pronunciation revisions</title><style>*{box-sizing:border-box}body{margin:0;background:#f5f3ee;color:#18362e;font:17px/1.6 system-ui,sans-serif}main{max-width:950px;margin:auto;padding:30px 20px}h1{line-height:1.25}article,.overview{background:white;padding:24px;border:1px solid #dce3d9;border-radius:18px;margin:22px 0}h2{font-size:38px;margin:0}h3{font-size:18px}.urdu{font-size:28px;line-height:2}.options{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:24px}audio{width:100%;margin:8px 0}select,button{font:inherit;padding:10px;border:1px solid #a5b7aa;border-radius:8px;background:white}button{background:#174d3b;color:white;cursor:pointer}pre{white-space:pre-wrap;background:#eef3ed;padding:15px;border-radius:10px}.muted{color:#52645a}@media(max-width:600px){.options{grid-template-columns:1fr}main{padding:18px 12px}}</style><main><h1>Three revised pronunciations</h1><p>غین · رے · جیم</p><p>Same Devi voice. Each lesson has its own warm-up, removed before playback. The other recordings are preserved.</p><div class="overview"><h3>All three lessons together</h3><div class="options">${variants.map(variant => `<section><h3>${variant.name}</h3><audio controls preload="none" src="${variant.id.toLowerCase()}/all-three.wav"></audio></section>`).join('')}</div></div>${rows}<button id="copy">Copy choices</button><pre id="choices"></pre><p class="muted">Preview for your listening review. These revisions have not been installed in the app.</p></main><script>const selects=[...document.querySelectorAll('select')];const names=${JSON.stringify(Object.fromEntries(targets.map(t => [t.id, t.label])))};const key='urdu-pronunciation-round2-2026-11-05';function result(){return selects.map(s=>names[s.dataset.id]+': '+(s.value||'Undecided')).join(String.fromCharCode(10))}function update(){document.getElementById('choices').textContent=result();try{localStorage.setItem(key,JSON.stringify(selects.map(s=>s.value)))}catch{}}try{const saved=JSON.parse(localStorage.getItem(key)||'[]');selects.forEach((s,i)=>s.value=saved[i]||'')}catch{}selects.forEach(s=>s.addEventListener('change',update));update();document.getElementById('copy').onclick=async()=>{try{await navigator.clipboard.writeText(result());document.getElementById('copy').textContent='Copied'}catch{const range=document.createRange();range.selectNodeContents(document.getElementById('choices'));window.getSelection().removeAllRanges();window.getSelection().addRange(range)}};document.addEventListener('play',e=>{if(e.target.tagName==='AUDIO')document.querySelectorAll('audio').forEach(a=>{if(a!==e.target)a.pause()})},true);</script></html>`;
  await fs.writeFile(path.join(output, 'listen.html'), html);
  await fs.copyFile(path.join(root, 'output/app-sound-effects/serve.cjs'), path.join(output, 'serve.cjs'));
}
async function main() {
  const plan = variants.flatMap(variant => targets.map(target => ({ target, variant, definition: definition(target, variant) })));
  await fs.mkdir(output, { recursive: true });
  await fs.writeFile(path.join(output, 'review-plan.json'), JSON.stringify({ status: 'User listening review required; not installed.',
    feedback: { revise: ['ghain', 'ray', 'jeem'], preserveOtherRecordings: true, acceptedVariantForOthers: 'Not specified by user; previous A and B files preserved.' },
    phoneticReference: 'https://elevenlabs.io/docs/help-center/product/core-capabilities/text-to-speech/how-can-i-force-a-certain-pronunciation-of-a-word-or-name', plan }, null, 2));
  if (process.argv.includes('--dry-run')) { console.log(JSON.stringify(plan.map(item => ({ variant: item.variant.id, id: item.target.id, definition: item.definition })), null, 2)); return; }
  const before = { runtime: await snapshot(path.join(root, 'assets/learn-audio')), priorReview: await snapshot(firstReview) };
  const splitOnly = process.argv.includes('--split-only');
  const key = splitOnly ? null : await readKey();
  const queue = [...plan], results = [];
  async function worker() {
    while (queue.length) {
      const item = queue.shift();
      const directory = path.join(output, 'masters', item.variant.id === 'D' && item.target.alternateDirectory
        ? item.target.alternateDirectory : item.variant.id.toLowerCase() + '-' + item.target.id);
      try {
        const manifest = await generateContextAudio('pronunciation-review', { key, splitOnly, outputDirectory: directory, definition: item.definition });
        const clip = manifest.clips.find(clip => clip.id === item.target.id);
        const destination = path.join(output, item.variant.id.toLowerCase());
        await fs.mkdir(destination, { recursive: true });
        await fs.copyFile(path.join(directory, clip.file), path.join(destination, item.target.id + '.wav'));
        await fs.copyFile(path.join(directory, clip.file.replace('.wav', '.json')), path.join(destination, item.target.id + '.json'));
        results.push({ id: item.target.id, variant: item.variant.id, status: 'ready', start: clip.start, end: clip.end,
          seconds: clip.durationSeconds, removedLeadInSeconds: manifest.introductionRemovedSeconds, voice: manifest.voice, settings: manifest.settings });
      } catch (error) { results.push({ id: item.target.id, variant: item.variant.id, status: 'failed', message: error.message }); }
      console.log('Finished ' + item.variant.id + ' / ' + item.target.id + ': ' + results.at(-1).status);
    }
  }
  await Promise.all([worker(), worker()]);
  await fs.writeFile(path.join(output, 'generation-results.json'), JSON.stringify(results, null, 2));
  if (results.some(item => item.status !== 'ready')) throw new Error('Some samples need boundary review. Saved masters retained; no automatic paid retries. See generation-results.json.');
  const binaries = path.join(root, 'output/audio-compression/tools/python/imageio_ffmpeg/binaries');
  const ffmpeg = path.join(binaries, (await fs.readdir(binaries)).find(file => /^ffmpeg.*\.exe$/.test(file)));
  for (const variant of variants) {
    const pcm = [];
    for (const target of targets) {
      if (pcm.length) pcm.push(Buffer.alloc(28800));
      pcm.push((await fs.readFile(path.join(output, variant.id.toLowerCase(), target.id + '.wav'))).subarray(44));
    }
    const filename = path.join(output, variant.id.toLowerCase(), 'all-three.wav');
    await fs.writeFile(filename, wav(Buffer.concat(pcm)));
    execFileSync(ffmpeg, ['-y', '-v', 'error', '-i', filename, '-codec:a', 'libmp3lame', '-b:a', '128k', filename.replace('.wav', '.mp3')], { windowsHide: true });
  }
  await writeGallery();
  const after = { runtime: await snapshot(path.join(root, 'assets/learn-audio')), priorReview: await snapshot(firstReview) };
  const unchanged = JSON.stringify(before) === JSON.stringify(after);
  await fs.writeFile(path.join(output, 'validation.json'), JSON.stringify({ runtimeAndPreviousSamplesUnchanged: unchanged, sampleCount: results.length,
    note: 'Technical boundaries checked. Pronunciation correctness requires user listening; no audio installed.', results }, null, 2));
  if (!unchanged) throw new Error('Runtime or previous review files changed during generation.');
  console.log('Review ready: ' + output);
}
main().catch(error => { console.error(error.message); process.exitCode = 1; });
