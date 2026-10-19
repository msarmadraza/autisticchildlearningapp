const fs = require('node:fs/promises');
const path = require('node:path');
const { categoryDirectory } = require('./context-learn-audio.cjs');
const { lessons } = require('./learn-audio-lessons.cjs');
const root = path.resolve(__dirname, '..');
const directory = path.join(root, 'output', 'learn-v3-context');
const packageRoot = path.join(directory, 'package');
const titles = { letters: 'Letters', words: 'Words', colors: 'Colours', animals: 'Animals', body: 'Body parts', days: 'Weekdays', months: 'Months', numbers: 'Numbers' };

async function main() {
  const includeNumbers = !process.argv.includes('--exclude-numbers');
  const numberNote = includeNumbers ? 'Number learning included' : 'Number learning excluded from this package';
  const allLessons = includeNumbers ? [...lessons, ...require('./number-audio-lessons.cjs').lessons] : lessons;
  await fs.mkdir(packageRoot, { recursive: true });
  const categories = [...new Set(allLessons.map(lesson => lesson.category))];
  const summary = { clips: 0, categories: [], numbersIncluded: includeNumbers,
    pronunciation: 'The new recordings have not been assessed by listening.' };
  for (const category of categories) {
    const source = categoryDirectory(category), target = path.join(packageRoot, category);
    const report = JSON.parse(await fs.readFile(path.join(source, 'verification.json'), 'utf8'));
    if (report.status !== 'passed') throw new Error('Category verification failed: ' + category);
    const manifest = JSON.parse(await fs.readFile(path.join(source, 'manifest.json'), 'utf8'));
    await fs.mkdir(path.join(target, 'clips'), { recursive: true });
    for (const clip of manifest.clips) {
      for (const filename of [clip.filename, clip.filename.replace('.wav', '.json')]) {
        await fs.copyFile(path.join(source, 'clips', filename), path.join(target, 'clips', filename));
      }
      const installed = await fs.readFile(category === 'numbers'
        ? path.join(root, 'assets', 'little-numbers', 'audio', clip.filename)
        : path.join(root, 'assets', 'learn-audio', category, clip.filename));
      if (!installed.equals(await fs.readFile(path.join(target, clip.file)))) throw new Error('App audio differs from packaged clip: ' + clip.id);
    }
    const allFilename = category === 'letters' ? 'all-40-letters.wav' : category === 'body' ? 'all-body-parts.wav' : `all-${category}.wav`;
    for (const filename of ['manifest.json', 'verification.json', 'README.md', allFilename]) await fs.copyFile(path.join(source, filename), path.join(target, filename));
    const page = (await fs.readFile(path.join(source, 'listen.html'), 'utf8')).replace('href="/"', 'href="../listen.html"');
    await fs.writeFile(path.join(target, 'listen.html'), page);
    summary.clips += manifest.clips.length;
    summary.categories.push({ category, title: titles[category], clips: manifest.clips.length });
  }
  if (summary.clips !== allLessons.length) throw new Error('Packaged clip count differs from the curriculum.');
  const cards = summary.categories.map(item => `<a class="card" href="${item.category}/listen.html"><h2>${item.title}</h2><p>${item.clips} separate Urdu lessons</p><span>Listen to this page →</span></a>`).join('');
  await fs.writeFile(path.join(packageRoot, 'listen.html'), `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Learn · Urdu audio library</title><style>*{box-sizing:border-box}body{margin:0;background:#f4f6f1;color:#173a30;font:16px system-ui,sans-serif}main{max-width:1000px;margin:auto;padding:40px 20px 70px}h1{font-size:clamp(30px,5vw,44px);margin:0 0 12px}p{color:#52675f;line-height:1.7}.badge{display:inline-block;background:#e2eade;padding:9px 14px;border-radius:24px;font-size:14px;margin:10px 0 25px}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:16px}.card{color:inherit;text-decoration:none;background:white;border:1px solid #dde4d9;border-radius:18px;padding:25px;min-height:175px}.card:hover{border-color:#6b987f}.card h2{margin:0 0 10px}.card span{font-size:14px;color:#235744}footer{margin-top:30px;color:#52675f;font-size:14px}</style><main><h1>Learn · Urdu audio library</h1><p>The female voice and introduction-first approach you selected. Open a page to play its complete recording or listen to individual lessons.</p><div class="badge">${categories.length} pages · ${summary.clips} clips · ${numberNote}</div><section class="grid">${cards}</section><footer>Devi · Eleven v3 · Urdu. Audio coverage, file format and quiet cut boundaries checked. New recordings are ready for your pronunciation review.</footer></main></html>`);
  await fs.writeFile(path.join(packageRoot, 'summary.json'), JSON.stringify(summary, null, 2) + '\n');
  await fs.writeFile(path.join(packageRoot, 'README.md'), '# Learn Urdu audio library\n\n' + summary.clips + ' individual clips across ' + categories.map(category => titles[category]).join(', ') + '. ' + numberNote + '. Open listen.html for the complete listening gallery.\n\nEvery category uses Devi (female), Eleven v3, native Urdu, and a spoken introduction generated in the same request as its lessons. The introduction is removed and each item is split at quiet boundaries. Words retain spoken spelling. Approved letter and body recordings were reused. Audio is installed in the app. New pronunciation needs listening review.\n');
  await fs.writeFile(path.join(directory, 'completion.json'), JSON.stringify(summary, null, 2) + '\n');
  console.log(JSON.stringify(summary, null, 2));
}
main().catch(error => { console.error(error.message); process.exitCode = 1; });
