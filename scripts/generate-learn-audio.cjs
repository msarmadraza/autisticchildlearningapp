const readline = require('node:readline');
const { lessons } = require('./learn-audio-lessons.cjs');
const { generateContextAudio } = require('./context-learn-audio.cjs');
const { verifyContextAudio } = require('./context-learn-audio-assets.cjs');

function selectedLessons() {
  const categoryArg = process.argv.find((entry) => entry.startsWith("--categories="));
  const idArg = process.argv.find((entry) => entry.startsWith("--ids="));
  const categories = categoryArg
    ? new Set(categoryArg.slice("--categories=".length).split(","))
    : null;
  const ids = idArg ? new Set(idArg.slice("--ids=".length).split(",")) : null;
  return lessons.filter(
    (lesson) =>
      (!categories || categories.has(lesson.category)) &&
      (!ids || ids.has(lesson.id)),
  );
}

async function apiKey() {
  if (process.env.ELEVENLABS_API_KEY) return process.env.ELEVENLABS_API_KEY;
  if (!process.argv.includes("--api-key-stdin")) {
    throw new Error(
      "Set ELEVENLABS_API_KEY or pass --api-key-stdin to provide it without saving it.",
    );
  }
  const input = readline.createInterface({ input: process.stdin, terminal: false });
  for await (const line of input) {
    input.close();
    if (line.trim()) return line.trim();
  }
  throw new Error("No ElevenLabs API key was provided.");
}

async function main() {
  const chosen = selectedLessons();
  if (!chosen.length) throw new Error('No matching Learn lessons. Numbers use their separate pipeline.');
  const key = process.argv.includes('--split-only') ? null : await apiKey();
  for (const category of [...new Set(chosen.map(lesson => lesson.category))]) {
    await generateContextAudio(category, { key });
    await verifyContextAudio(category, { install: true, ids: chosen.filter(lesson => lesson.category === category).map(lesson => lesson.id) });
  }
}
main().catch(error => { console.error(error.message); process.exitCode = 1; });
