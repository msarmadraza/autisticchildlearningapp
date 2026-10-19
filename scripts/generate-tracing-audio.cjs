const { runFeatureAudio } = require('./generate-feature-audio.cjs');
const groups = process.argv.find(arg => arg.startsWith('--groups='))?.slice(9).split(',') || null;
const ids = process.argv.find(arg => arg.startsWith('--ids='))?.slice(6).split(',') || null;
runFeatureAudio({ feature: 'trace', selectedGroups: groups, ids }).catch(error => { console.error(error.message); process.exitCode = 1; });
