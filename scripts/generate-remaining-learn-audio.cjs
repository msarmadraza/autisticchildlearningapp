const { generateContextAudio, readKey } = require('./context-learn-audio.cjs');

async function main() {
  const categories = (process.argv.find(arg => arg.startsWith('--categories='))?.slice(13) || 'words,colors,animals,days,months').split(',');
  if (categories.some(category => !['words', 'colors', 'animals', 'days', 'months', 'letters', 'body'].includes(category))) throw new Error('Unsupported category; numbers are excluded.');
  const key = process.argv.includes('--split-only') ? null : await readKey();
  const queue = [...categories], results = [];
  // Two independent masters at a time. Saved masters are reused; failed paid
  // requests are reported and never retried automatically.
  async function worker() {
    while (queue.length) {
      const category = queue.shift();
      try { await generateContextAudio(category, { key }); results.push({ category, status: 'complete' }); }
      catch (error) { results.push({ category, status: 'failed', message: error.message }); console.error(category + ': ' + error.message); }
    }
  }
  await Promise.all([worker(), worker()]);
  console.log(JSON.stringify(results, null, 2));
  if (results.some(result => result.status === 'failed')) process.exitCode = 1;
}
main().catch(error => { console.error(error.message); process.exitCode = 1; });
