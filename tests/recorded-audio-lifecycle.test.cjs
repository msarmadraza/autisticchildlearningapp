const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');

function mountAudio() {
  const layout = [], effects = [], calls = [], timers = new Map();
  let released = false, sequence = 0, resolveSeek, background;
  const native = (name) => {
    assert.equal(released, false, `${name} touched a released player`);
    calls.push(name);
  };
  const player = {
    play: () => native('play'), pause: () => native('pause'),
    replace: () => native('replace'),
    seekTo: () => { native('seek'); return new Promise(r => { resolveSeek = r; }); },
  };
  const modules = {
    '../audio/app-audio': require('./helpers/audio-stub.cjs'),
    react: {
      useRef: value => ({ current: value }), useCallback: fn => fn,
      useLayoutEffect: fn => layout.push(fn), useEffect: fn => effects.push(fn),
    },
    'react-native': { AppState: { addEventListener: (_, fn) => {
      background = fn; return { remove() {} };
    } } },
    'expo-audio': {
      useAudioPlayer: () => { effects.push(() => () => { released = true; }); return player; },
      useAudioPlayerStatus: () => ({}), setAudioModeAsync: async () => {},
    },
  };
  const source = fs.readFileSync(path.join(__dirname, '../components/useRecordedLessonAudio.ts'), 'utf8');
  const js = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText;
  const exports = {};
  vm.runInNewContext(js, {
    exports, require: name => modules[name],
    setTimeout: fn => { const id = ++sequence; timers.set(id, fn); return id; },
    clearTimeout: id => timers.delete(id),
  });
  const audio = exports.useRecordedLessonAudio(42, true, true, 42, 80);
  const layoutCleanups = layout.map(fn => fn());
  const cleanups = effects.map(fn => fn());
  return {
    audio, calls, timers, background: () => background('background'),
    resolveSeek: () => resolveSeek(),
    unmount() {
      layoutCleanups.forEach(fn => fn?.());
      cleanups.forEach(fn => fn?.());
    },
  };
}

test('leaving a game cancels scheduled narration before native release', () => {
  const h = mountAudio();
  assert.deepEqual(h.calls, ['pause', 'replace']);
  const queued = [...h.timers.values()][0];
  h.unmount();
  assert.equal(h.timers.size, 0);
  queued(); // Already queued before cancellation.
  h.audio.stop(); // Consumer cleanup runs after the native release.
  h.background(); // Already queued AppState notification.
  assert.deepEqual(h.calls, ['pause', 'replace']);
});

test('a replay seek completing after exit never schedules playback', async () => {
  const h = mountAudio();
  const replay = h.audio.replay();
  h.unmount();
  h.resolveSeek();
  await replay;
  assert.equal(h.timers.size, 0);
  assert.deepEqual(h.calls, ['pause', 'replace', 'pause', 'seek']);
});

test('mounted narration still plays and backgrounding stops it', () => {
  const h = mountAudio();
  [...h.timers.values()][0]();
  h.background();
  assert.deepEqual(h.calls, ['pause', 'replace', 'play', 'pause']);
  h.unmount();
});
