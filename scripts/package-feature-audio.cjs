const fs = require('node:fs/promises');
const path = require('node:path');
const { groups } = require('./feature-audio-groups.cjs');
const directory = path.resolve(__dirname, '..', 'output', 'feature-v3-context');
const packageRoot = path.join(directory, 'package');

function page(title, intro, cards) {
  return `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title><style>*{box-sizing:border-box}body{margin:0;background:#f4f6f1;color:#173a30;font:16px system-ui,sans-serif}main{max-width:1050px;margin:auto;padding:40px 20px 70px}h1{font-size:clamp(28px,4vw,42px);margin:0 0 15px}p{color:#52675f;line-height:1.7}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:16px;margin-top:30px}.card{color:inherit;text-decoration:none;background:white;border:1px solid #dde4d9;border-radius:18px;padding:25px;min-height:165px}.card:hover{border-color:#6b987f}.card h2{margin:0 0 12px;font-size:23px}.card span,a{color:#235744;font-size:14px}footer{margin-top:30px;color:#52675f;font-size:14px}</style><main><a href="../listen.html">Audio library</a><h1>${title}</h1><p>${intro}</p><section class="grid">${cards}</section><footer>Devi · Eleven v3 · Urdu. Spoken introductions are removed from each cue. Audio and cut boundaries checked; pronunciation review is pending.</footer></main></html>`;
}
async function main() {
  await fs.mkdir(packageRoot, { recursive: true });
  const summary = { games: 0, trace: 0, total: 0, groups: [] };
  for (const definition of Object.values(groups)) {
    const { category, feature, title, lessons } = definition;
    const source = definition.directory;
    const report = JSON.parse(await fs.readFile(path.join(source, 'verification.json'), 'utf8'));
    if (report.status !== 'passed' || report.coverage !== lessons.length) throw new Error('Incomplete feature verification: ' + category);
    const manifest = JSON.parse(await fs.readFile(path.join(source, 'manifest.json'), 'utf8'));
    const slug = category.replace(/^(game|trace)-/, '');
    const target = path.join(packageRoot, feature, slug);
    await fs.mkdir(path.join(target, 'clips'), { recursive: true });
    for (const clip of manifest.clips) {
      for (const filename of [clip.filename, clip.filename.replace('.wav', '.json')]) await fs.copyFile(path.join(source, 'clips', filename), path.join(target, 'clips', filename));
      const actual = await fs.readFile(path.join(definition.assetDirectory, clip.filename));
      if (!actual.equals(await fs.readFile(path.join(target, clip.file)))) throw new Error('Packaged/app audio mismatch: ' + category + '/' + clip.id);
    }
    for (const filename of ['manifest.json', 'verification.json', 'README.md', `all-${category}.wav`]) await fs.copyFile(path.join(source, filename), path.join(target, filename));
    const html = (await fs.readFile(path.join(source, 'listen.html'), 'utf8')).replace('<a href="/">All Learn pages</a>', '<a href="../listen.html">Back to this feature</a>');
    await fs.writeFile(path.join(target, 'listen.html'), html);
    summary[feature] += lessons.length;
    summary.total += lessons.length;
    summary.groups.push({ category, feature, title, clips: lessons.length, path: `${feature}/${slug}` });
  }
  if (summary.games !== 82 || summary.trace !== 37 || summary.total !== 119) throw new Error('Unexpected feature audio coverage.');
  for (const feature of ['games', 'trace']) {
    const title = feature === 'games' ? 'Games · 82 Urdu cues' : 'Trace & Write · 37 Urdu cues';
    const cards = summary.groups.filter(item => item.feature === feature).map(item => `<a class="card" href="${item.path.split('/')[1]}/listen.html"><h2>${item.title}</h2><p>${item.clips} individual cues</p><span>Listen →</span></a>`).join('');
    await fs.writeFile(path.join(packageRoot, feature, 'listen.html'), page(title, 'Every active instruction, hint and feedback prompt is available as an individual clip.', cards));
  }
  const cards = `<a class="card" href="games/listen.html"><h2>Games</h2><p>82 cues across all five games and shared feedback.</p><span>Listen to game audio →</span></a><a class="card" href="trace/listen.html"><h2>Trace & Write</h2><p>32 letter introductions and 5 teacher feedback cues.</p><span>Listen to tracing audio →</span></a>`;
  await fs.writeFile(path.join(packageRoot, 'listen.html'), page('Games and Trace & Write', '119 separate Urdu clips, generated with the same female voice and introduction-first method selected for Learn.', cards));
  await fs.writeFile(path.join(packageRoot, 'summary.json'), JSON.stringify(summary, null, 2) + '\n');
  await fs.writeFile(path.join(packageRoot, 'README.md'), '# Games and Trace & Write audio\n\n119 individual clips: 82 game prompts/feedback and 37 tracing introductions/coach cues. Open listen.html for the complete gallery.\n\nVoice: Devi (female); model eleven_v3; language ur; stability 0.5; similarity 0.75; speed 0.9; seed 9272026. Each group was generated continuously after a spoken Urdu introduction, then split at quiet gaps with the introduction removed. Tracing letters are grouped into four masters of eight to preserve steady delivery. Original prompts and reviewed Urdu spellings are retained.\n\nAll audio passes coverage, transcript, WAV integrity, non-silence, duration and quiet-boundary checks and is installed in the app. Pronunciation still needs listening review.\n');
  await fs.writeFile(path.join(directory, 'completion.json'), JSON.stringify(summary, null, 2) + '\n');
  console.log(JSON.stringify(summary, null, 2));
}
main().catch(error => { console.error(error.message); process.exitCode = 1; });
