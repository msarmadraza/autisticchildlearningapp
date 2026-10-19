const { generateContextAudio } = require('./context-learn-audio.cjs');
const { verifyContextAudio } = require('./context-learn-audio-assets.cjs');
const { buildNumberAudioTimings } = require('./build-little-number-audio-timings.cjs');
const { lessons } = require('./number-audio-lessons.cjs');
function selectedIds() {
  const argument = process.argv.find(value => value.startsWith('--pages='));
  if (!argument) return null;
  const pages = argument.slice(8).split(',').map(Number);
  const ids = lessons.filter(lesson => pages.includes(lesson.page)).map(lesson => lesson.id);
  if (!ids.length) throw new Error('No matching number pages.');
  return ids;
}
async function main() {
  const ids = selectedIds();
  await generateContextAudio('numbers');
  await verifyContextAudio('numbers', { install: true, ids });
  buildNumberAudioTimings();
}
main().catch(error => { console.error(error.message); process.exitCode = 1; });
