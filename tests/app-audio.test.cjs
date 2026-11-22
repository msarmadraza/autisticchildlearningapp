require('../scripts/register-typescript.cjs');
const test = require('node:test');
const assert = require('node:assert/strict');
const { createAudioController } = require('../audio/audio-controller.ts');
const { soundEffects } = require('../scripts/sound-effect-catalog.cjs');

function fixture(web = false) {
  const sources = Object.fromEntries(soundEffects.map((s, i) => [s.id, i + 1]));
  const options = Object.fromEntries(soundEffects.map(s => [s.id, { volume: s.recommendedVolume, loop: !!s.loop }]));
  const players = new Map(), seeks = [];
  const make = source => {
    let removed = false;
    const p = { volume: 1, loop: false, playing: false, starts: 0, stops: 0, removals: 0,
      play() { assert.ok(!removed); this.playing = true; this.starts++; return Promise.resolve(); },
      pause() { assert.ok(!removed); this.playing = false; this.stops++; },
      seekTo() { assert.ok(!removed); return new Promise(resolve => seeks.push(resolve)); },
      remove() { assert.ok(!removed); removed = true; this.removals++; this.playing = false; },
    };
    assert.ok(!players.has(source), 'one reusable player per asset');
    players.set(source, p); return p;
  };
  const audio = createAudioController(make, sources, options, 999, web);
  return { audio, players, options, player: id => players.get(id === 'music' ? 999 : sources[id]),
    async flushSeeks() { seeks.splice(0).forEach(resolve => resolve()); await Promise.resolve(); },
  };
}

test('dashboard music waits for a web gesture, loops only on Home, and honors mute', () => {
  const h = fixture(true), a = h.audio;
  a.setDashboard(false); a.setDashboard(true);
  assert.equal(h.players.size, 0);
  a.unlock();
  assert.equal(h.player('music').playing, true);
  assert.equal(h.player('music').loop, true);
  a.leaveRoute();
  assert.equal(h.player('music').playing, false);
  a.unlock();
  assert.equal(h.player('music').playing, false);
  a.setDashboard(true); a.setEnabled(false);
  assert.equal(h.player('music').playing, false);
  a.play('button-tap');
  assert.equal(h.player('button-tap'), undefined);
  a.setEnabled(true);
  assert.equal(h.player('music').playing, true);
  a.dispose();
});

test('disabling dashboard music leaves lesson and tracing effects audible', () => {
  const h = fixture(), a = h.audio;
  a.setDashboard(true);
  a.play('button-tap');
  a.setDashboard(false);
  assert.equal(h.player('music').playing, false);
  assert.equal(h.player('button-tap').playing, true);
  a.leaveRoute();
  a.play('trace-step');
  assert.equal(h.player('trace-step').playing, true);
  a.play('count-tick');
  assert.equal(h.player('count-tick').playing, true);
  a.setDashboard(true);
  assert.equal(h.player('music').playing, true);
  a.dispose();
});

for (const reason of ['mute', 'background', 'navigation', 'dispose']) {
  test(`${reason} invalidates a pending replay and cannot resurrect old effects`, async () => {
    const h = fixture(), a = h.audio;
    a.play('button-tap'); a.play('card-select'); a.play('button-tap');
    assert.equal(h.player('button-tap').starts, 1);
    if (reason === 'mute') a.setEnabled(false);
    if (reason === 'background') a.setForeground(false);
    if (reason === 'navigation') a.leaveRoute();
    if (reason === 'dispose') a.dispose();
    await h.flushSeeks();
    assert.equal(h.player('button-tap').starts, 1);
    assert.ok([...h.players.values()].every(p => !p.playing));
    if (reason === 'mute') a.setEnabled(true);
    if (reason === 'background') a.setForeground(true);
    assert.ok([...h.players.values()].every(p => !p.playing));
    a.dispose();
    assert.ok([...h.players.values()].every(p => p.removals === 1));
  });
}

test('backgrounding pauses everything and foregrounding resumes only eligible dashboard music', () => {
  const h = fixture(), a = h.audio;
  a.setDashboard(true); a.play('pencil-loop'); a.play('answer-correct');
  a.setForeground(false);
  assert.ok([...h.players.values()].every(p => !p.playing));
  a.setForeground(true);
  assert.equal(h.player('music').playing, true);
  assert.equal(h.player('pencil-loop').playing, false);
  assert.equal(h.player('answer-correct').playing, false);
  a.leaveRoute(); a.setForeground(false); a.setForeground(true);
  assert.equal(h.player('music').playing, false);
  a.dispose();
});

test('narration reduces effects, stops pencil noise, and tracks independent voice owners', () => {
  const h = fixture(), a = h.audio, one = Symbol(), two = Symbol();
  a.play('pencil-loop');
  a.narration(one, true);
  assert.equal(h.player('pencil-loop').playing, false);
  a.play('answer-correct');
  assert.equal(h.player('answer-correct').volume, h.options['answer-correct'].volume * .3);
  a.narration(two, true); a.narration(one, false);
  a.play('pencil-loop');
  assert.equal(h.player('pencil-loop').starts, 1);
  a.narration(two, false);
  assert.equal(h.player('answer-correct').volume, h.options['answer-correct'].volume);
  a.dispose();
});

test('level-up keeps its reward slot and rapid taps do not multiply players', () => {
  const h = fixture(), a = h.audio;
  for (let i = 0; i < 100; i++) a.play('button-tap');
  assert.equal(h.player('button-tap').starts, 1);
  assert.equal(h.players.size, 1);
  a.play('level-up'); a.play('lesson-complete');
  assert.equal(h.player('level-up').playing, true);
  assert.equal(h.player('lesson-complete'), undefined);
  a.dispose();
});

test('web narrator handles interrupted play promises and reports genuine playback failures', async () => {
  const fs = require('node:fs'), ts = require('typescript'), vm = require('node:vm');
  const source = ts.createSourceFile('app-audio.ts', fs.readFileSync(require.resolve('../audio/app-audio.ts'), 'utf8'), ts.ScriptTarget.Latest, true);
  const fn = source.statements.find(node => ts.isFunctionDeclaration(node) && node.name?.text === 'playAudioSafely');
  const exports = {}, platform = { OS: 'web' };
  vm.runInNewContext(ts.transpileModule(fn.getText(source), { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText,
    { exports, Platform: platform });
  let reported = 0, nativePlays = 0;
  exports.playAudioSafely({ media: { play: () => Promise.reject({ name: 'AbortError' }) } }, () => reported++);
  await Promise.resolve();
  assert.equal(reported, 0);
  exports.playAudioSafely({ media: { play: () => Promise.reject({ name: 'NotSupportedError' }) } }, () => reported++);
  await Promise.resolve();
  assert.equal(reported, 1);
  platform.OS = 'android';
  exports.playAudioSafely({ play: () => nativePlays++ });
  assert.equal(nativePlays, 1);
});
