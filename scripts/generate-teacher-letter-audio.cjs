const fs = require('node:fs/promises');
const path = require('node:path');
const readline = require('node:readline');

async function main() {
  const inputPath = process.argv[2];
  if (!inputPath) throw new Error('Provide the teacher reference text file.');
  const source = await fs.readFile(inputPath, 'utf8');
  const entries = source.split(/\r?\n/).filter(line => /^[^|]+\|[^|]+\|[^|]+$/.test(line)).map(line => line.split('|').map(value => value.trim()));
  if (entries.length !== 40) throw new Error(`Expected 40 reference entries, found ${entries.length}.`);
  let key = process.env.ELEVENLABS_API_KEY;
  if (!key) {
    const input = readline.createInterface({ input: process.stdin, terminal: false });
    for await (const line of input) { key = line.trim(); input.close(); break; }
  }
  if (!key) throw new Error('An ElevenLabs API key is required.');
  const output = path.resolve(__dirname, '../output/urdu-teacher-letters');
  await fs.mkdir(output, { recursive: true });
  const manifest = [];
  for (const [index, [glyph, name, word]] of entries.entries()) {
    const sentences = [name, `یہ ہے ${name}`, `لفظ ہے ${word}`, 'دوبارہ سنیں', name, word];
    const text = sentences.map(sentence => `${sentence}۔`).join(' [pause] ');
    const filename = `${String(index + 1).padStart(2, '0')}-lesson.mp3`;
    const response = await fetch('https://api.elevenlabs.io/v1/text-to-speech/MF4J4IDTRo0AxOO4dpFR/with-timestamps?output_format=mp3_44100_128', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'xi-api-key': key },
      body: JSON.stringify({ text, model_id: 'eleven_v3', language_code: 'ur', seed: 9272026, voice_settings: { stability: 1, similarity_boost: 0.8, speed: 0.92 } }),
    });
    if (!response.ok) throw new Error(`Lesson ${index + 1}: HTTP ${response.status}: ${await response.text()}`);
    const result = await response.json();
    if (!result.audio_base64) throw new Error(`Lesson ${index + 1}: no audio returned.`);
    await fs.writeFile(path.join(output, filename), Buffer.from(result.audio_base64, 'base64'));
    await fs.writeFile(path.join(output, filename.replace('.mp3', '.json')), JSON.stringify({ glyph, name, word, text, alignment: result.alignment, normalized_alignment: result.normalized_alignment }, null, 2));
    manifest.push({ glyph, name, word, filename, text });
    await fs.writeFile(path.join(output, 'manifest.json'), JSON.stringify(manifest, null, 2));
    console.log(`Generated ${index + 1}/40: ${name}`);
  }
  await fs.writeFile(path.join(output, 'spoken-script.txt'), manifest.map(item => `${item.glyph} — ${item.name}\n${item.text}`).join('\n\n'));
  console.log(`Complete: ${output}`);
}

main().catch(error => { console.error(error.message); process.exitCode = 1; });
