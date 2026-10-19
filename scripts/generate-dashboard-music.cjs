const fs = require('node:fs/promises');
const path = require('node:path');
const readline = require('node:readline');
const root = path.resolve(__dirname, '..');
const directory = path.join(root, 'output', 'dashboard-music');
const rate = 24000;
const ambientLoop = process.argv.includes('--ambient-loop');
const requestedSeconds = ambientLoop ? 30 : 60;
const request = ambientLoop ? {
  model_id: 'eleven_text_to_sound_v2', duration_seconds: 30, loop: true, prompt_influence: 0.6,
  text: 'Seamless soft instrumental music loop for a preschool learning dashboard. Warm storybook garden: sparse felt piano, rounded wooden marimba, airy gentle pad. Quiet cheerful curiosity, relaxed 76 BPM, simple major harmony, plenty of space. Consistent soft dynamics throughout. No vocals, speech, humming, drums, sharp bells, sound effects or sudden swells. No intro, ending or fade out. Calm and lightly playful, not sleepy.'
} : {
  model_id: 'music_v2_5', music_length_ms: 60000, force_instrumental: true,
  prompt: 'An original very soft instrumental background music bed for the home dashboard of a preschool Urdu learning app. A warm magical storybook garden, safe, curious, gently playful and reassuring. Sparse felt piano melody, rounded wooden marimba notes, very soft pizzicato strings and an airy warm pad. Relaxed approximately 76 BPM, simple consonant major-key harmony, lots of space between notes, quiet consistent dynamics. No vocals, speech, humming, drum kit, sharp bells, bright piercing tones, sound effects or dramatic swells. Not a lullaby: quietly cheerful and inviting, with a little childlike wonder. Keep the same gentle texture throughout. Start already in the musical texture and end in the same texture and harmony, no opening fanfare, no big ending, no fade to silence; suitable for a repeating background loop beneath interface sounds. Clean polished instrumental recording.'
};

async function readKey() {
  if (process.env.ELEVENLABS_API_KEY) return process.env.ELEVENLABS_API_KEY.trim();
  if (process.stdin.isTTY) throw new Error('Pipe the API key through stdin or set ELEVENLABS_API_KEY.');
  const lines = readline.createInterface({ input: process.stdin, terminal: false });
  for await (const line of lines) { lines.close(); return line.trim(); }
  throw new Error('No API key supplied.');
}

function processMusic(pcm) {
  const candidates = [1, 2].filter(channels => pcm.length % (channels * 2) === 0).map(channels => ({ channels,
    seconds: pcm.length / (channels * 2 * rate), error: Math.abs(pcm.length / (channels * 2 * rate) - requestedSeconds) / requestedSeconds
  })).sort((a, b) => a.error - b.error);
  const format = candidates[0];
  if (!format || format.error > 0.05) throw new Error('Unexpected PCM length. Original retained for inspection.');
  const channels = format.channels, frames = pcm.length / (channels * 2);
  const source = Float64Array.from({ length: frames * channels }, (_, index) => pcm.readInt16LE(index * 2) / 32768);
  // The SFX model already generates loop-conditioned audio; only de-click its seam.
  // A full composition needs a longer overlap to join the musical textures.
  const crossfadeFrames = Math.round(rate * (ambientLoop ? 0.04 : 3));
  const loopFrames = frames - crossfadeFrames;
  const loop = source.slice(crossfadeFrames * channels);
  for (let frame = 0; frame < crossfadeFrames; frame++) {
    const mix = frame / (crossfadeFrames - 1);
    for (let ch = 0; ch < channels; ch++) {
      loop[(loopFrames - crossfadeFrames + frame) * channels + ch] =
        source[(frames - crossfadeFrames + frame) * channels + ch] * (1 - mix) + source[frame * channels + ch] * mix;
    }
  }
  let peak = 0, square = 0;
  for (const value of loop) { peak = Math.max(peak, Math.abs(value)); square += value * value; }
  const rms = Math.sqrt(square / loop.length);
  if (rms < 0.0002 || !Number.isFinite(rms)) throw new Error('Music is effectively silent.');
  const gain = Math.min(2, 0.25 / peak, 0.045 / rms);
  const wav = Buffer.alloc(44 + loop.length * 2);
  wav.write('RIFF'); wav.writeUInt32LE(wav.length - 8, 4); wav.write('WAVEfmt ', 8);
  wav.writeUInt32LE(16, 16); wav.writeUInt16LE(1, 20); wav.writeUInt16LE(channels, 22);
  wav.writeUInt32LE(rate, 24); wav.writeUInt32LE(rate * channels * 2, 28);
  wav.writeUInt16LE(channels * 2, 32); wav.writeUInt16LE(16, 34); wav.write('data', 36);
  wav.writeUInt32LE(loop.length * 2, 40);
  for (let i = 0; i < loop.length; i++) wav.writeInt16LE(Math.round(loop[i] * gain * 32768), 44 + i * 2);
  const edgeJumps = Array.from({ length: channels }, (_, ch) => Math.abs(loop[ch] - loop[(loopFrames - 1) * channels + ch]) * gain);
  return { wav, report: { sampleRate: rate, channels, sourceSeconds: format.seconds, durationSeconds: loopFrames / rate,
    crossfadeSeconds: crossfadeFrames / rate, peak: peak * gain, rms: rms * gain, gain, loopEdgeJumps: edgeJumps,
    status: 'Generated and checked digitally; listening review available in listen.html.',
    intendedUse: 'Quiet looping music for the main dashboard only. Stop when entering an activity; honor the app sound setting.',
    runtimeConnected: false } };
}

async function main() {
  await fs.mkdir(directory, { recursive: true });
  const rawPath = path.join(directory, 'original.pcm');
  const metadataPath = path.join(directory, 'generation.json');
  let pcm;
  try {
    const metadata = JSON.parse(await fs.readFile(metadataPath, 'utf8'));
    if (JSON.stringify(metadata.request) !== JSON.stringify(request)) throw new Error('Cached request differs. Preserve it before generating a different track.');
    pcm = await fs.readFile(rawPath);
    console.log('Reusing cached music; no paid request.');
  } catch (error) {
    if (error.code !== 'ENOENT' || process.argv.includes('--process-only')) throw error;
    const key = await readKey();
    if (!key.startsWith('sk_')) throw new Error('A full ElevenLabs secret API key is required.');
    console.log(ambientLoop ? 'Generating one 30-second instrumental background loop with ElevenLabs Sound Effects v2...' : 'Composing one 60-second instrumental with ElevenLabs Music v2.5...');
    const endpoint = ambientLoop ? 'sound-generation' : 'music';
    const response = await fetch(`https://api.elevenlabs.io/v1/${endpoint}?output_format=pcm_24000`, {
      method: 'POST', headers: { 'xi-api-key': key, 'Content-Type': 'application/json' },
      body: JSON.stringify(request), signal: AbortSignal.timeout(300000)
    });
    if (!response.ok) {
      const detail = await response.json().catch(() => ({}));
      throw new Error(`ElevenLabs HTTP ${response.status}: ${JSON.stringify(detail.detail || detail)}`);
    }
    if ((response.headers.get('content-type') || '').includes('mpeg')) throw new Error('Compressed audio returned instead of PCM.');
    pcm = Buffer.from(await response.arrayBuffer());
    await fs.writeFile(rawPath, pcm);
    await fs.writeFile(metadataPath, JSON.stringify({ request, outputFormat: 'pcm_24000', byteLength: pcm.length,
      songId: response.headers.get('song-id'), requestId: response.headers.get('request-id'), createdAt: new Date().toISOString() }, null, 2));
  }
  const { wav, report } = processMusic(pcm);
  await fs.mkdir(path.join(root, 'assets', 'music'), { recursive: true });
  await fs.writeFile(path.join(directory, 'dashboard-soft-loop.wav'), wav);
  await fs.writeFile(path.join(root, 'assets', 'music', 'dashboard-soft-loop.wav'), wav);
  await fs.writeFile(path.join(directory, 'verification.json'), JSON.stringify(report, null, 2));
  console.log(JSON.stringify(report, null, 2));
}
module.exports = { processMusic };
if (require.main === module) main().catch(error => { console.error(error.message); process.exitCode = 1; });
