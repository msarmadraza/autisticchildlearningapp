// Rebuild local alignments from the saved contextual master without API charges.
const { generateContextAudio } = require('./context-learn-audio.cjs');
const { verifyContextAudio } = require('./context-learn-audio-assets.cjs');
const { buildNumberAudioTimings } = require('./build-little-number-audio-timings.cjs');
async function main() {
  await generateContextAudio('numbers', { splitOnly: true });
  await verifyContextAudio('numbers', { install: true });
  buildNumberAudioTimings();
}
main().catch(error => { console.error(error.message); process.exitCode = 1; });
