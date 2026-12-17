const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'..');
const manifest=JSON.parse(fs.readFileSync(path.join(root,'data/runtime-audio-compression.json'),'utf8'));
const hash=buffer=>crypto.createHash('sha256').update(buffer).digest('hex');

const localRecordingsPresent = manifest.entries.some(({master, packaged}) =>
  fs.existsSync(path.join(root, master)) || fs.existsSync(path.join(root, packaged)));

test('compressed audio preserves every master and references the verified encoded bytes',
  { skip: !localRecordingsPresent && 'Local recordings are absent' },()=>{
  assert.equal(manifest.entries.length,249);
  assert.equal(new Set(manifest.entries.map(item=>item.master)).size,249);
  for(const item of manifest.entries) {
    const original=fs.readFileSync(path.join(root,item.master));
    const packaged=fs.readFileSync(path.join(root,item.packaged));
    assert.equal(hash(original),item.masterSha256,item.master);
    assert.equal(hash(packaged),item.packagedSha256,item.packaged);
    assert.equal(original.toString('ascii',0,4),'RIFF');
    assert.ok(packaged.length<original.length,item.master);
    assert.ok(item.correlation>.9,item.master);
    assert.ok(item.decodedPeak<.99,item.master);
    const masterSamples=(original.length-44)/(item.channels*2);
    assert.ok(item.decodedSamples>=masterSamples && item.decodedSamples-masterSamples<=item.sampleRate*.002,item.master);
  }
  assert.ok(manifest.packagedBytes<manifest.masterBytes*.3,'Total audio size saving should exceed 70% of WAV master bytes');
});

test('voice, effects and music retain their appropriate encoding profiles',()=>{
  const voice=manifest.entries.filter(item=>! /assets\/(music|sound-effects)\//.test(item.master));
  const effects=manifest.entries.filter(item=>item.master.startsWith('assets/sound-effects/'));
  const music=manifest.entries.filter(item=>item.master.startsWith('assets/music/'));
  assert.equal(voice.length,225);assert.equal(effects.length,23);assert.equal(music.length,1);
  assert.ok(voice.every(item=>item.bitrate===64000&&item.channels===1&&item.sampleRate===24000));
  assert.ok(effects.every(item=>item.bitrate===96000&&item.channels===1));
  assert.equal(music[0].bitrate,128000);assert.equal(music[0].channels,2);
});

test('the app bundles compressed copies, the tiny seamless pencil loop, and existing poems',()=>{
  const sources=['App.tsx'];
  for(const dir of ['audio','components','context','data','screens'])
    sources.push(...fs.readdirSync(path.join(root,dir),{recursive:true}).filter(file=>/\.tsx?$/.test(file)).map(file=>path.join(dir,file)));
  const active=new Set();
  for(const source of sources) {
    const text=fs.readFileSync(path.join(root,source),'utf8');
    for(const match of text.matchAll(/require\(\s*["']([^"']+\.(?:wav|mp3))["']\s*\)/gi))
      active.add(path.relative(root,path.resolve(root,path.dirname(source),match[1])).replaceAll('\\','/'));
  }
  assert.equal(active.size,252);
  for(const item of manifest.entries) {
    assert.ok(active.has(item.packaged),item.packaged);
    assert.equal(active.has(item.master),false,item.master+' must not also be bundled');
  }
  assert.deepEqual([...active].filter(file=>file.endsWith('.wav')),[manifest.preservedLoop]);
  assert.equal([...active].filter(file=>file.startsWith('assets/poems/')).length,2);
});
