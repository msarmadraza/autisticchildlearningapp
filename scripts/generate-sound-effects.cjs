const fs = require('node:fs/promises');
const path = require('node:path');
const readline = require('node:readline');
const { soundEffects } = require('./sound-effect-catalog.cjs');
const root = path.resolve(__dirname, '..');
const directory = path.join(root, 'output', 'app-sound-effects');
const rate = 24000;

function wav(samples) {
  const bytes = Buffer.alloc(44 + samples.length * 2);
  bytes.write('RIFF'); bytes.writeUInt32LE(bytes.length - 8, 4); bytes.write('WAVEfmt ', 8);
  bytes.writeUInt32LE(16, 16); bytes.writeUInt16LE(1, 20); bytes.writeUInt16LE(1, 22);
  bytes.writeUInt32LE(rate, 24); bytes.writeUInt32LE(rate * 2, 28); bytes.writeUInt16LE(2, 32); bytes.writeUInt16LE(16, 34);
  bytes.write('data', 36); bytes.writeUInt32LE(samples.length * 2, 40);
  samples.forEach((value, index) => bytes.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(value * 32768))), 44 + index * 2));
  return bytes;
}
function processAudio(pcm, effect) {
  if (pcm.length % 2 || !pcm.length) throw new Error('Invalid 16-bit PCM.');
  // SFX formats may have one or two channels. The requested fixed duration
  // determines the channel count; reject results that do not fit either.
  const choices = [1, 2].filter(channels => pcm.length % (2 * channels) === 0).map(channels => ({ channels,
    seconds: pcm.length / (2 * rate * channels), error: Math.abs(pcm.length / (2 * rate * channels) - effect.durationSeconds) / effect.durationSeconds,
  })).sort((a, b) => a.error - b.error);
  const format = choices[0];
  if (!format || format.error > 0.15) throw new Error('PCM duration does not identify a valid channel count. Raw audio retained.');
  let samples = Float64Array.from({ length: pcm.length / (2 * format.channels) }, (_, index) => {
    let sum = 0;
    for (let channel = 0; channel < format.channels; channel++) sum += pcm.readInt16LE((index * format.channels + channel) * 2) / 32768;
    return sum / format.channels;
  });
  let peakRms = 0; const frames = [];
  for (let index = 0; index < samples.length; index += 120) {
    const end = Math.min(index + 120, samples.length); let sum = 0;
    for (let i = index; i < end; i++) sum += samples[i] ** 2;
    const rms = Math.sqrt(sum / (end - index)); peakRms = Math.max(peakRms, rms); frames.push({ index, end, rms });
  }
  if (peakRms < 0.0003) throw new Error('Generated effect is effectively silent.');
  let trimStart = 0, trimEnd = samples.length;
  if (effect.loop) {
    const crossfade = Math.round(0.02 * rate);
    const loop = samples.slice(crossfade);
    for (let index = 0; index < crossfade; index++) {
      const blend = index / (crossfade - 1);
      loop[loop.length - crossfade + index] = samples[samples.length - crossfade + index] * (1 - blend) + samples[index] * blend;
    }
    samples = loop;
  } else {
    const active = frames.filter(frame => frame.rms >= Math.max(0.0002, peakRms * 0.015));
    trimStart = Math.max(0, active[0].index - Math.round(0.012 * rate));
    trimEnd = Math.min(samples.length, active.at(-1).end + Math.round(0.018 * rate));
    samples = samples.slice(trimStart, trimEnd);
    const fadeIn = Math.min(Math.round(0.003 * rate), samples.length);
    const fadeOut = Math.min(Math.round(0.015 * rate), samples.length);
    for (let index = 0; index < fadeIn; index++) samples[index] *= index / Math.max(1, fadeIn - 1);
    for (let index = 0; index < fadeOut; index++) samples[samples.length - 1 - index] *= index / Math.max(1, fadeOut - 1);
  }
  let peak = 0, square = 0;
  for (const sample of samples) { peak = Math.max(peak, Math.abs(sample)); square += sample * sample; }
  const originalRms = Math.sqrt(square / samples.length);
  const gain = Math.min(4, 0.45 / peak, 0.085 / originalRms);
  samples = samples.map(sample => sample * gain);
  const rms = originalRms * gain;
  if (samples.length / rate < 0.04 || !Number.isFinite(rms)) throw new Error('Invalid processed effect.');
  return { bytes: wav(samples), report: { sampleRate: rate, channels: 1, sourceChannels: format.channels,
    requestedSeconds: effect.durationSeconds, sourceSeconds: format.seconds, durationSeconds: samples.length / rate,
    trimStartSeconds: trimStart / rate, trimEndSeconds: trimEnd / rate, gain, rms, peak: peak * gain,
    loopCrossfadeSeconds: effect.loop ? 0.02 : 0, loopEdgeJump: effect.loop ? Math.abs(samples[0] - samples.at(-1)) : null } };
}
async function readKey() {
  if (process.env.ELEVENLABS_API_KEY) return process.env.ELEVENLABS_API_KEY.trim();
  if (process.stdin.isTTY) throw new Error('Provide ELEVENLABS_API_KEY or pipe the full secret key via stdin.');
  const input = readline.createInterface({ input: process.stdin, terminal: false });
  for await (const line of input) { input.close(); return line.trim(); }
  throw new Error('No API key.');
}
async function main() {
  await fs.mkdir(path.join(directory, 'raw'), { recursive: true });
  await fs.mkdir(path.join(directory, 'clips'), { recursive: true });
  await fs.mkdir(path.join(root, 'assets', 'sound-effects'), { recursive: true });
  const ids = process.argv.find(arg => arg.startsWith('--ids='))?.slice(6).split(',');
  const selected = soundEffects.filter(effect => !ids || ids.includes(effect.id));
  if (!selected.length) throw new Error('No matching effects.');
  const queue = [...selected], results = []; let key;
  if (!process.argv.includes('--process-only')) key = await readKey();
  let fatal = false;
  async function worker() {
    while (queue.length && !fatal) {
      const effect = queue.shift();
      const request = { text: effect.prompt, duration_seconds: effect.durationSeconds, prompt_influence: 0.6, loop: effect.loop, model_id: 'eleven_text_to_sound_v2' };
      const rawPath = path.join(directory, 'raw', effect.id + '.pcm');
      const metadataPath = path.join(directory, 'raw', effect.id + '.json');
      try {
        let pcm;
        try {
          const metadata = JSON.parse(await fs.readFile(metadataPath, 'utf8'));
          if (JSON.stringify(metadata.request) !== JSON.stringify(request)) throw new Error('Cached request differs. Preserve it and use a new output directory.');
          pcm = await fs.readFile(rawPath);
          console.log('Reusing ' + effect.id + '; no new generation.');
        } catch (error) {
          if (error.code !== 'ENOENT' || process.argv.includes('--process-only')) throw error;
          if (!key?.startsWith('sk_')) throw new Error('Full secret API key required.');
          console.log('Generating ' + effect.id + '...');
          const response = await fetch('https://api.elevenlabs.io/v1/sound-generation?output_format=pcm_24000', {
            method: 'POST', signal: AbortSignal.timeout(240000), headers: { 'xi-api-key': key, 'Content-Type': 'application/json' }, body: JSON.stringify(request),
          });
          if (!response.ok) {
            let code = '', message = '';
            try { const result = await response.json(); code = result.detail?.code || result.detail?.status || ''; message = result.detail?.message || ''; } catch {}
            if ([400, 401, 403, 429].includes(response.status)) fatal = true;
            throw new Error(`ElevenLabs HTTP ${response.status}: ${code} ${message}`);
          }
          if ((response.headers.get('content-type') || '').includes('mpeg')) throw new Error('API returned compressed audio instead of requested PCM.');
          pcm = Buffer.from(await response.arrayBuffer());
          await fs.writeFile(rawPath, pcm);
          await fs.writeFile(metadataPath, JSON.stringify({ request, outputFormat: 'pcm_24000', requestId: response.headers.get('request-id'), characterCost: response.headers.get('character-cost'), byteLength: pcm.length }, null, 2));
        }
        const processed = processAudio(pcm, effect);
        await fs.writeFile(path.join(directory, 'clips', effect.filename), processed.bytes);
        await fs.writeFile(path.join(root, 'assets', 'sound-effects', effect.filename), processed.bytes);
        await fs.writeFile(path.join(directory, 'clips', effect.filename.replace('.wav', '.json')), JSON.stringify({ ...effect, ...processed.report,
          status: 'Generated; waveform checks passed; listening review pending.', placement: 'Proposed event mapping; runtime hooks are not installed by this generator.' }, null, 2) + '\n');
        results.push({ id: effect.id, status: 'complete', seconds: processed.report.durationSeconds });
        console.log('Saved ' + effect.id + ' (' + processed.report.durationSeconds.toFixed(3) + 's).');
      } catch (error) {
        results.push({ id: effect.id, status: 'failed', message: error.message }); console.error(effect.id + ': ' + error.message);
      }
    }
  }
  await Promise.all([worker(), worker()]);
  await fs.writeFile(path.join(directory, 'last-run.json'), JSON.stringify(results, null, 2));
  console.log(JSON.stringify(results, null, 2));
  if (results.some(result => result.status === 'failed') || queue.length) throw new Error('Some effects could not be generated. Successful raw audio is cached; failed paid requests are not retried automatically.');
}
module.exports = { processAudio };
if (require.main === module) main().catch(error => { console.error(error.message); process.exitCode = 1; });
