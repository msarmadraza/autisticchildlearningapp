/* Package compressed copies; keep WAV masters and authored alignment times intact. */
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const root = path.resolve(__dirname, '..');
const output = path.join(root, 'output/audio-compression');
const slash = value => value.replaceAll('\\', '/');
const hash = bytes => crypto.createHash('sha256').update(bytes).digest('hex');
const preservedLoop = 'assets/sound-effects/17-pencil-loop.wav';
const manifestPath = path.join(root, 'data/runtime-audio-compression.json');

function filesIn(directory) {
  return fs.readdirSync(path.join(root, directory), { recursive: true })
    .map(file => path.join(directory, file)).filter(file => /\.tsx?$/.test(file));
}
function runtimeFiles() {
  return ['App.tsx', ...['audio','components','context','data','screens'].flatMap(filesIn)];
}
function masterPath(asset) {
  return asset.startsWith('assets/compressed-audio/')
    ? asset.replace('assets/compressed-audio/', 'assets/').replace(/\.mp3$/, '.wav') : asset;
}
function profile(master) {
  if (master.startsWith('assets/music/')) return { bitrate:128000, channels:2 };
  if (master.startsWith('assets/sound-effects/')) return { bitrate:96000, channels:1 };
  return { bitrate:64000, channels:1 };
}
function run(binary, args) {
  return new Promise((resolve, reject) => {
    const proc = spawn(binary, args, { windowsHide:true, stdio:['ignore','pipe','pipe'] });
    const stdout=[], stderr=[];
    proc.stdout.on('data', bytes => stdout.push(bytes));
    proc.stderr.on('data', bytes => stderr.push(bytes));
    proc.on('error', reject);
    proc.on('close', code => code === 0 ? resolve(Buffer.concat(stdout))
      : reject(new Error(Buffer.concat(stderr).toString().slice(-3000))));
  });
}
function pcmMetrics(original, decoded, gain=1) {
  // Some MP3 decoders retain up to 46 trailing samples at 24kHz. No original
  // samples may be lost, and no leading shift is allowed by correlation below.
  assert.ok(decoded.length>=original.length && decoded.length-original.length<=96,
    `Unexpected decoded duration: ${decoded.length} vs ${original.length} bytes`);
  let energy=0, decodedEnergy=0, cross=0, error=0, peak=0;
  for(let i=0;i<original.length;i+=2) {
    const a=original.readInt16LE(i)/32768, b=decoded.readInt16LE(i)/32768;
    energy+=a*a; decodedEnergy+=b*b; cross+=a*b; error+=(a-b)**2; peak=Math.max(peak,Math.abs(b));
  }
  const correlation=cross/Math.sqrt(energy*decodedEnergy);
  const levelDeltaDb=10*Math.log10(decodedEnergy/energy);
  const snrDb=10*Math.log10(energy/error);
  assert.ok(correlation>.90, `Low decoded waveform correlation: ${correlation}`);
  assert.ok(Math.abs(levelDeltaDb-20*Math.log10(gain))<1.5, `Unexpected volume change: ${levelDeltaDb}dB`);
  return { correlation, levelDeltaDb, snrDb, decodedPeak:peak, encodeGain:gain,
    trailingPaddingBytes:decoded.length-original.length };
}
async function main() {
  fs.mkdirSync(output,{recursive:true});
  const binaries=path.join(output,'tools/python/imageio_ffmpeg/binaries');
  const binary=process.env.FFMPEG_PATH || (fs.existsSync(binaries) &&
    path.join(binaries,fs.readdirSync(binaries).find(file=>/^ffmpeg.*\.exe$/.test(file))||''));
  if(!binary || !fs.existsSync(binary)) throw new Error('Set FFMPEG_PATH to an FFmpeg executable with libmp3lame.');
  const references=[];
  for(const source of runtimeFiles()) {
    const text=fs.readFileSync(path.join(root,source),'utf8');
    for(const match of text.matchAll(/require\(\s*["']([^"']+\.(?:wav|mp3))["']\s*\)/gi)) {
      const asset=slash(path.relative(root,path.resolve(root,path.dirname(source),match[1])));
      const master=masterPath(asset);
      if(master.endsWith('.wav') && master!==preservedLoop) references.push({source,old:match[1],master});
    }
  }
  const progressPath=path.join(output,'conversion-progress.json');
  const cachePath=fs.existsSync(manifestPath)?manifestPath:progressPath;
  const previous=fs.existsSync(cachePath)?JSON.parse(fs.readFileSync(cachePath,'utf8')):null;
  const masters=[...new Set(references.map(item=>item.master))];
  assert.equal(masters.length,249,'Expected 225 voice cues, 23 one-shot effects and one music loop');
  const entries=[];
  let index=0;
  async function worker() {
    while(index<masters.length) {
      const master=masters[index++], bytes=fs.readFileSync(path.join(root,master));
      assert.equal(bytes.toString('ascii',0,4),'RIFF',master);
      assert.equal(bytes.readUInt16LE(20),1,master);
      const settings=profile(master), sampleRate=bytes.readUInt32LE(24);
      assert.equal(bytes.readUInt16LE(22),settings.channels,master);
      const target=master.replace('assets/','assets/compressed-audio/').replace(/\.wav$/,'.mp3');
      fs.mkdirSync(path.dirname(path.join(root,target)),{recursive:true});
      const old=previous?.entries.find(item=>item.master===master);
      if(old && old.masterSha256===hash(bytes) && old.bitrate===settings.bitrate &&
        fs.existsSync(path.join(root,target)) && hash(fs.readFileSync(path.join(root,target)))===old.packagedSha256) {
        entries.push(old);continue;
      }
      let metrics,decoded;
      for(const gain of [1,.85,.8]) {
        await run(binary,['-hide_banner','-loglevel','error','-y','-i',path.join(root,master),
          '-map','0:a:0','-map_metadata','-1','-af',`volume=${gain}`,'-c:a','libmp3lame','-b:a',String(settings.bitrate),
          '-ar',String(sampleRate),'-ac',String(settings.channels),'-write_xing','1','-id3v2_version','3',
          '-threads','1',path.join(root,target)]);
        decoded=await run(binary,['-hide_banner','-loglevel','error','-i',path.join(root,target),
          '-f','s16le','-acodec','pcm_s16le','-ar',String(sampleRate),'-ac',String(settings.channels),'-threads','1','pipe:1']);
        metrics=pcmMetrics(bytes.subarray(44),decoded,gain);
        if(metrics.decodedPeak<.99)break;
      }
      assert.ok(metrics.decodedPeak<.99,`Clipped compressed audio: ${master}`);
      const compressed=fs.readFileSync(path.join(root,target));
      assert.ok(compressed.length<bytes.length,`No size saving: ${master}`);
      entries.push({master,packaged:target,masterSha256:hash(bytes),packagedSha256:hash(compressed),
        masterBytes:bytes.length,packagedBytes:compressed.length,...settings,sampleRate,
        durationSeconds:(bytes.length-44)/(sampleRate*settings.channels*2),decodedSamples:decoded.length/2/settings.channels,...metrics});
      fs.writeFileSync(progressPath,JSON.stringify({entries},null,2));
      console.log(`${entries.length}/${masters.length}: ${master}`);
    }
  }
  await Promise.all([worker(),worker()]);
  entries.sort((a,b)=>a.master.localeCompare(b.master));
  const masterBytes=entries.reduce((sum,item)=>sum+item.masterBytes,0);
  const packagedBytes=entries.reduce((sum,item)=>sum+item.packagedBytes,0);
  const manifest={format:'mp3',entries,preservedLoop,masterBytes,packagedBytes,savedBytes:masterBytes-packagedBytes};
  fs.writeFileSync(manifestPath,JSON.stringify(manifest,null,2)+'\n');
  const byMaster=new Map(entries.map(item=>[item.master,item]));
  const changed=[];
  for(const source of [...new Set(references.map(item=>item.source))]) {
    const file=path.join(root,source), before=fs.readFileSync(file,'utf8');
    const after=before.replace(/require\(\s*(["'])([^"']+\.(?:wav|mp3))\1\s*\)/gi,(whole,quote,relative)=>{
      const asset=slash(path.relative(root,path.resolve(root,path.dirname(source),relative)));
      const entry=byMaster.get(masterPath(asset));
      if(!entry)return whole;
      const next=slash(path.relative(path.dirname(file),path.join(root,entry.packaged)));
      return `require(${quote}${next.startsWith('.')?next:'./'+next}${quote})`;
    });
    if(after!==before){fs.writeFileSync(file,after);changed.push(slash(source));}
  }
  fs.writeFileSync(path.join(output,'conversion-report.json'),JSON.stringify({...manifest,changedSources:changed},null,2));
  console.log(JSON.stringify({converted:entries.length,masterBytes,packagedBytes,savedBytes:masterBytes-packagedBytes,changedSources:changed}));
}
main().catch(error=>{console.error(error);process.exitCode=1;});
