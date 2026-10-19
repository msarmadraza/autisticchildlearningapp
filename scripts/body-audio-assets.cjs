const { verifyContextAudio } = require('./context-learn-audio-assets.cjs');
const verifyBodyAudio = options => verifyContextAudio('body', options);
module.exports = { verifyBodyAudio };
if (require.main === module) verifyBodyAudio({ install: process.argv.includes('--install') }).catch(error => { console.error(error.message); process.exitCode = 1; });
