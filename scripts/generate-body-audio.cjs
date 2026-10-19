// Compatibility entry point; all Learn pages share the contextual audio engine.
const { generateContextAudio } = require('./context-learn-audio.cjs');
const generateBodyAudio = options => generateContextAudio('body', options);
module.exports = { generateBodyAudio };
if (require.main === module) generateBodyAudio().catch(error => { console.error(error.message); process.exitCode = 1; });
