const fs = require('node:fs/promises');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { generateContextAudio, readKey } = require('./context-learn-audio.cjs');
const { lessons } = require('./learn-audio-lessons.cjs');
const { lessons: numberLessons } = require('./number-audio-lessons.cjs');

// Review only: this command never installs clips or rebuilds runtime timings.
const root = path.resolve(__dirname, '..');
const output = path.join(root, 'output', 'pronunciation-review-2026-11-05');
const introduction = 'آج ہم اردو کے چند حروف اور الفاظ کی مشق کریں گے۔ ہر آواز غور سے سنیں اور میرے ساتھ آرام سے دہرائیں۔ آئیے شروع کرتے ہیں۔';
const allLessons = [...lessons, ...numberLessons];
const targets = [
  { category: 'letters', id: 'ain', label: 'عین', roman: 'Ain', replacements: [['عینک', 'عَینَک'], ['عین', 'عَین']] },
  { category: 'letters', id: 'ghain', label: 'غین', roman: 'Ghain', replacements: [['غین', 'غَین'], ['غبارہ', 'غُبّارہ']] },
  { category: 'letters', id: 'bari-ye', label: 'بڑی یے / تکیے', roman: 'Bari ye / takiye', replacements: [['بڑی', 'بَڑی'], ['تکیے', 'تَکِیے']] },
  { category: 'letters', id: 'ray', label: 'رے', roman: 'Ray', replacements: [['رے', 'رَے'], ['رسی', 'رَسّی']] },
  { category: 'letters', id: 'rray', label: 'ڑے', roman: 'Retroflex rray (optional comparison)', replacements: [['ڑے', 'ڑَے'], ['پہاڑ', 'پَہاڑ']] },
  { category: 'letters', id: 'jeem', label: 'جیم', roman: 'Jeem', replacements: [['جیم', 'جِیم'], ['جہاز', 'جَہاز']] },
  { category: 'letters', id: 'tay', label: 'تے / تتلی', roman: 'Tay / titli', replacements: [['تے', 'تَے'], ['تتلی', 'تِتْلی']] },
  { category: 'words', id: 'titli', label: 'تتلی — پورا لفظ اور حروف', roman: 'Titli: complete word lesson', replacements: [['تتلی', 'تِتْلی'], ['تے', 'تَے'], ['چھوٹی', 'چھوٹی']] },
  { category: 'numbers', id: numberLessons[2].id, label: 'تین تتلیاں', roman: 'Teen titliyan: complete counting lesson', replacements: [['تتلیاں', 'تِتْلِیاں'], ['تین', 'تِین']] },
  { category: 'colors', id: 'blue', label: 'نیلا', roman: 'Neela', replacements: [['نیلا', 'نِیلا']] },
  { category: 'days', id: 'monday', label: 'پیر', roman: 'Peer / Monday', replacements: [['پیر', 'پِیر']] },
];
const variants = [
  { id: 'A', directory: 'a-natural', title: 'A · Standard Urdu spelling', vowelled: false },
  { id: 'B', directory: 'b-vowelled', title: 'B · Urdu with pronunciation marks', vowelled: true },
];
const stripVowels = text => text.replace(/[\u064b-\u0652\u0670]/g, '');
function makeLessons(variant) {
  return targets.map((target, index) => {
    const source = allLessons.find(item => item.category === target.category && item.id === target.id);
    if (!source) throw new Error('Missing source lesson: ' + target.category + '/' + target.id);
    let text = stripVowels(source.text);
    if (variant.vowelled) {
      // A single pass avoids applying an overlapping replacement twice.
      const map = new Map(target.replacements);
      const escaped = [...map.keys()].sort((a, b) => b.length - a.length).map(value => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
      text = text.replace(new RegExp(escaped.join('|'), 'gu'), value => map.get(value));
    }
    const { markers, ...rest } = source;
    return { ...rest, filename: String(index + 1).padStart(2, '0') + '-' + target.category + '-' + target.id + '.wav',
      text, label: target.label, roman: target.roman, originalText: source.text, originalFilename: source.filename };
  });
}
async function filesIn(directory) {
  const entries = await fs.readdir(directory, { withFileTypes: true });
  const files = await Promise.all(entries.map(entry => entry.isDirectory() ? filesIn(path.join(directory, entry.name)) : [path.join(directory, entry.name)]));
  return files.flat();
}
async function runtimeSnapshot() {
  const files = [...await filesIn(path.join(root, 'assets', 'learn-audio')), ...await filesIn(path.join(root, 'assets', 'little-numbers', 'audio'))];
  const records = await Promise.all(files.map(async file => [path.relative(root, file).replaceAll('\\', '/'), createHash('sha256').update(await fs.readFile(file)).digest('hex')]));
  return Object.fromEntries(records.sort((a, b) => a[0].localeCompare(b[0])));
}
const escapeHtml = value => String(value).replace(/[&<>\"]/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '\"': '&quot;' })[char]);
function wav(pcm) {
  const header = Buffer.alloc(44);
  header.write('RIFF'); header.writeUInt32LE(pcm.length + 36, 4); header.write('WAVEfmt ', 8);
  header.writeUInt32LE(16, 16); header.writeUInt16LE(1, 20); header.writeUInt16LE(1, 22);
  header.writeUInt32LE(24000, 24); header.writeUInt32LE(48000, 28); header.writeUInt16LE(2, 32);
  header.writeUInt16LE(16, 34); header.write('data', 36); header.writeUInt32LE(pcm.length, 40);
  return Buffer.concat([header, pcm]);
}
async function cutReviewWithIncompleteTail(variant, reason) {
  // Preview-only fallback for a saved master whose final character times collapse.
  // Do not invent highlight timings or install these files into the app.
  const directory = path.join(output, variant.directory);
  const source = JSON.parse(await fs.readFile(path.join(directory, 'master-alignment.json'), 'utf8'));
  const pcm = await fs.readFile(path.join(directory, 'master.pcm'));
  const text = introduction + '\n\n' + variant.lessons.map(item => item.text).join('\n\n');
  const alignment = source.alignment;
  if (source.text !== text || alignment?.characters.join('') !== text) throw new Error('Saved review text mismatch.');
  const last = variant.lessons.at(-1);
  const lastOffset = text.length - last.text.length;
  if (alignment.character_start_times_seconds[lastOffset] !== alignment.character_end_times_seconds[text.length - 1]) throw new Error('Fallback is limited to collapsed final timestamps.');
  const pauses = []; let quietStart = null;
  for (let sample = 0; sample < pcm.length / 2; sample += 240) {
    const count = Math.min(240, pcm.length / 2 - sample); let squares = 0;
    for (let i = 0; i < count; i++) squares += (pcm.readInt16LE((sample + i) * 2) / 32768) ** 2;
    const quiet = Math.sqrt(squares / count) < 0.004;
    if (quiet && quietStart === null) quietStart = sample / 24000;
    if (!quiet && quietStart !== null) {
      const end = sample / 24000;
      if (end - quietStart >= 0.95) pauses.push({ start: quietStart, end });
      quietStart = null;
    }
  }
  if (pauses.length !== variant.lessons.length) throw new Error('Ambiguous paragraph pauses; review retained without guessing.');
  const manifest = { status: 'Preview only. Ordered waveform paragraph cuts; incomplete API tail alignment. User pronunciation review required.',
    voice: { id: source.voiceId, name: 'Devi - Encouraging and Motivating', gender: 'female' }, settings: source.settings,
    sampleRate: 24000, masterSeconds: pcm.length / 48000, introductionRemovedSeconds: pauses[0].end - 0.12,
    alignmentWarning: reason, characterTimingsSuitableForInstallation: false, clips: [] };
  let offset = introduction.length + 2;
  await fs.mkdir(path.join(directory, 'clips'), { recursive: true });
  for (const [index, item] of variant.lessons.entries()) {
    const pause = pauses[index], next = pauses[index + 1];
    const alignedStart = alignment.character_start_times_seconds[offset];
    const previousEnd = alignment.character_end_times_seconds[offset - 3];
    const collapsed = alignedStart === alignment.character_end_times_seconds[offset + item.text.length - 1];
    if (!collapsed && Math.abs((pause.start + pause.end) / 2 - (previousEnd + alignedStart) / 2) > 1.5) throw new Error('Waveform/timestamp disagreement before ' + item.id);
    const start = pause.end - 0.12;
    const end = next ? next.start + 0.18 : pcm.length / 48000;
    const bytes = pcm.subarray(Math.floor(start * 24000) * 2, Math.min(pcm.length, Math.ceil(end * 24000) * 2));
    if (end - start < 1 || bytes.length % 2) throw new Error('Invalid review cut: ' + item.id);
    await fs.writeFile(path.join(directory, 'clips', item.filename), wav(bytes));
    const entry = { ...item, start, end, durationSeconds: bytes.length / 48000, file: 'clips/' + item.filename, gapBefore: pause, gapAfter: next || null };
    await fs.writeFile(path.join(directory, 'clips', item.filename.replace('.wav', '.json')), JSON.stringify({ ...entry, alignment: null,
      note: 'Preview-only waveform cut. API tail timestamps are incomplete; no character timings inferred.' }, null, 2));
    manifest.clips.push(entry); offset += item.text.length + 2;
    console.log('Saved waveform review cut: ' + item.id + ' (' + (bytes.length / 48000).toFixed(2) + 's)');
  }
  await fs.writeFile(path.join(directory, 'all-pronunciation-review.wav'), wav(pcm.subarray(Math.floor(manifest.clips[0].start * 24000) * 2)));
  await fs.writeFile(path.join(directory, 'manifest.json'), JSON.stringify(manifest, null, 2));
  return manifest;
}
async function writeGallery(manifests) {
  await fs.mkdir(path.join(output, 'current'), { recursive: true });
  for (const [index, target] of targets.entries()) {
    const source = allLessons.find(item => item.category === target.category && item.id === target.id);
    const directory = target.category === 'numbers' ? 'little-numbers/audio' : 'learn-audio/' + target.category;
    await fs.copyFile(path.join(root, 'assets', directory, source.filename), path.join(output, 'current', manifests.A.clips[index].filename));
  }
  const rows = targets.map((target, index) => {
    const relativeOriginal = 'current/' + manifests.A.clips[index].filename;
    const players = variants.map(variant => {
      const clip = manifests[variant.id].clips[index];
      return `<div class="option"><h3>${escapeHtml(variant.title)}</h3><audio controls preload="none" src="${variant.directory}/${clip.file}"></audio><p lang="ur" dir="rtl">${escapeHtml(clip.text)}</p></div>`;
    }).join('');
    return `<article data-index="${index}"><h2><span lang="ur" dir="rtl">${escapeHtml(target.label)}</span><small>${escapeHtml(target.roman)}</small></h2><details><summary>Current recording</summary><audio controls preload="none" src="${relativeOriginal}"></audio></details><section>${players}</section><label>Your choice <select data-choice="${index}"><option value="">Choose after listening</option><option>A</option><option>B</option><option>Keep current</option><option>Needs another take</option><option>Not applicable</option></select></label></article>`;
  }).join('');
  const html = `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Urdu pronunciation review</title><style>*{box-sizing:border-box}body{margin:0;background:#f5f3ee;color:#18362e;font:16px/1.65 system-ui,sans-serif}main{max-width:1100px;margin:auto;padding:32px 20px}h1{line-height:1.2}h2{margin:0 0 16px;font-size:30px}h2 small{display:block;font:15px/1.6 system-ui;color:#52645a}article,.overview{padding:24px;background:white;border:1px solid #dce3d9;border-radius:18px;margin:20px 0}section{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:24px}.option{min-width:0}h3{font-size:17px}audio{width:100%;margin:6px 0}p[lang=ur]{font-size:25px;line-height:2.1}select,button{font:inherit;padding:10px;border:1px solid #a5b7aa;border-radius:8px;background:#fff}button{background:#174d3b;color:white;cursor:pointer}.muted{color:#52645a}details{margin-bottom:12px}summary{cursor:pointer}pre{white-space:pre-wrap;background:#eef3ed;padding:16px;border-radius:10px}@media(max-width:650px){section{grid-template-columns:1fr}main{padding:18px 12px}article{padding:18px}}</style><main><h1>Urdu pronunciation review</h1><p>Same Devi voice and existing Eleven v3 Urdu settings. Each option contains the full lesson. The spoken lead-in has been removed at a measured quiet gap.</p><p class="muted">Preview only. Choose A or B for each item after listening. Both رے and ڑے are included to clarify “ree.” Pronunciation still needs your listening review.</p><div class="overview"><h2>Listen to all lessons</h2><section>${variants.map(variant => `<div><h3>${escapeHtml(variant.title)}</h3><audio controls preload="none" src="${variant.directory}/all-pronunciation-review.wav"></audio></div>`).join('')}</section></div>${rows}<button id="copy">Copy my choices</button> <button id="download">Download my choices</button><pre id="choices"></pre><p class="muted">Settings: Devi · eleven_v3 · Urdu · stability 0.5 · similarity 0.75 · speed 0.9 · seed 9272026.</p></main><script>const targets=${JSON.stringify(targets.map(t => ({ label: t.label, category: t.category, id: t.id })))};const selects=[...document.querySelectorAll('select')];function result(){return selects.map((s,i)=>targets[i].label+': '+(s.value||'Undecided')).join(String.fromCharCode(10))}function update(){document.getElementById('choices').textContent=result();try{localStorage.setItem('urdu-pronunciation-2026-11-05',JSON.stringify(selects.map(s=>s.value)))}catch{}}try{const saved=JSON.parse(localStorage.getItem('urdu-pronunciation-2026-11-05')||'[]');selects.forEach((s,i)=>{s.value=saved[i]||''})}catch{}selects.forEach(s=>s.addEventListener('change',update));update();document.getElementById('copy').onclick=async()=>{try{await navigator.clipboard.writeText(result());document.getElementById('copy').textContent='Copied'}catch{const range=document.createRange();range.selectNodeContents(document.getElementById('choices'));window.getSelection().removeAllRanges();window.getSelection().addRange(range)}};document.getElementById('download').onclick=()=>{const link=document.createElement('a');link.href=URL.createObjectURL(new Blob([result()],{type:'text/plain;charset=utf-8'}));link.download='urdu-pronunciation-choices.txt';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1000)};document.addEventListener('play',e=>{if(e.target.tagName==='AUDIO')document.querySelectorAll('audio').forEach(a=>{if(a!==e.target)a.pause()})},true);</script></html>`;
  await fs.writeFile(path.join(output, 'listen.html'), html);
}
async function main() {
  const plan = variants.map(variant => ({ ...variant, lessons: makeLessons(variant) }));
  await fs.mkdir(output, { recursive: true });
  await fs.writeFile(path.join(output, 'review-plan.json'), JSON.stringify({ status: 'Preview only; requires user listening selection before installation.', introduction, variants: plan }, null, 2));
  if (process.argv.includes('--dry-run')) {
    console.log(JSON.stringify(plan.map(v => ({ variant: v.id, lessons: v.lessons.length, characters: introduction.length + 2 + v.lessons.map(l => l.text).join('\n\n').length, scripts: v.lessons.map(l => ({ id: l.id, text: l.text })) })), null, 2));
    return;
  }
  const before = await runtimeSnapshot();
  const splitOnly = process.argv.includes('--split-only');
  const key = splitOnly ? null : await readKey();
  const manifests = {};
  for (const variant of plan) {
    try {
      manifests[variant.id] = await generateContextAudio('pronunciation-review', {
        outputDirectory: path.join(output, variant.directory), splitOnly, key,
        definition: { introduction, lessons: variant.lessons },
      });
    } catch (error) {
      if (!error.message.startsWith('Invalid alignment for ')) throw error;
      manifests[variant.id] = await cutReviewWithIncompleteTail(variant, error.message);
    }
  }
  const after = await runtimeSnapshot();
  if (JSON.stringify(before) !== JSON.stringify(after)) throw new Error('Runtime audio changed during preview generation; inspect external edits.');
  await writeGallery(manifests);
  const validation = { status: 'Ready for user listening review; not installed.', runtimeAudioUnchanged: true,
    runtimeFileCount: Object.keys(before).length, voice: manifests.A.voice, settings: manifests.A.settings,
    variants: plan.map(variant => ({ id: variant.id, lessons: manifests[variant.id].clips.length,
      introductionRemovedSeconds: manifests[variant.id].introductionRemovedSeconds,
      clips: manifests[variant.id].clips.map(clip => ({ id: clip.id, category: clip.category, label: clip.label, seconds: clip.durationSeconds })) })) };
  await fs.writeFile(path.join(output, 'validation.json'), JSON.stringify(validation, null, 2));
  console.log(JSON.stringify({ status: validation.status, runtimeAudioUnchanged: true, output }, null, 2));
}
main().catch(error => { console.error(error.message); process.exitCode = 1; });
