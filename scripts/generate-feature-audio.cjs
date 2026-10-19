const { groups } = require('./feature-audio-groups.cjs');
const { generateContextAudio, readKey } = require('./context-learn-audio.cjs');
const { verifyContextAudio } = require('./context-learn-audio-assets.cjs');

async function runFeatureAudio({ feature = null, selectedGroups = null, ids = null, key = null, install = true } = {}) {
  const selected = Object.values(groups).filter(group => (!feature || group.feature === feature)
    && (!selectedGroups || group.lessons.some(lesson => selectedGroups.includes(lesson.group)))
    && (!ids || group.lessons.some(lesson => ids.includes(lesson.id))));
  if (!selected.length) throw new Error('No matching feature audio.');
  const dryRun = process.argv.includes('--dry-run');
  const splitOnly = process.argv.includes('--split-only');
  if (!key && !dryRun && !splitOnly) key = await readKey();
  const queue = [...selected].sort((a, b) => b.lessons.reduce((sum, lesson) => sum + lesson.text.length, 0) - a.lessons.reduce((sum, lesson) => sum + lesson.text.length, 0));
  const results = [];
  async function worker() {
    while (queue.length) {
      const group = queue.shift();
      try {
        await generateContextAudio(group.category, { key, dryRun, splitOnly });
        if (!dryRun) await verifyContextAudio(group.category, { install, ids });
        results.push({ category: group.category, status: 'complete', clips: group.lessons.length });
      } catch (error) {
        console.error(group.category + ': ' + error.message);
        results.push({ category: group.category, status: 'failed', message: error.message });
      }
    }
  }
  await Promise.all([worker(), worker()]);
  console.log(JSON.stringify(results, null, 2));
  if (results.some(result => result.status === 'failed')) throw new Error('Some feature groups need attention. Successful masters are saved; paid failures were not automatically retried.');
  return results;
}
module.exports = { runFeatureAudio };
if (require.main === module) {
  const feature = process.argv.find(arg => arg.startsWith('--feature='))?.slice(10) || null;
  runFeatureAudio({ feature }).catch(error => { console.error(error.message); process.exitCode = 1; });
}
