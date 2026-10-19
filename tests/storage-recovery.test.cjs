require("../scripts/register-typescript.cjs");
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const ts = require("typescript");

const root = path.join(__dirname, "..");
const flush = async () => { for (let i = 0; i < 12; i += 1) await Promise.resolve(); };
const deferred = () => {
  let resolve, reject;
  const promise = new Promise((yes, no) => { resolve = yes; reject = no; });
  return { promise, resolve, reject };
};
function loadFile(file, modules = {}) {
  const exports = {};
  const output = ts.transpileModule(fs.readFileSync(path.join(root, file), "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, jsx: ts.JsxEmit.React },
  }).outputText;
  vm.runInNewContext(output, {
    exports, require: name => {
      if (name === "../audio/app-audio") return require("./helpers/audio-stub.cjs");
      if (name === "../data/level") return require("../data/level.ts");
      assert.ok(name in modules, `Missing test module ${name}`);
      return modules[name];
    },
  });
  return exports;
}
function decodeFunction(file, name, globals = {}) {
  const text = fs.readFileSync(path.join(root, file), "utf8");
  const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const fn = source.statements.find(node => ts.isFunctionDeclaration(node) && node.name?.text === name);
  assert.ok(fn, `${name} exists in production source`);
  const exports = {};
  vm.runInNewContext(ts.transpileModule(`export ${fn.getText(source)}`, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
  }).outputText, { exports, ...globals });
  return exports[name];
}
const progressData = loadFile("data/progress.ts");
const decodeProgress = decodeFunction("context/AppContext.tsx", "decodeSavedProgress", {
  restoreProgress: progressData.restoreProgress,
});
const decodeGarden = decodeFunction("screens/GardenScreen.tsx", "decodeSavedGarden");
const savedProgress = {
  ...progressData.initialProgress, name: "Aisha", onboarded: true, stars: 21,
  completed: ["letters-alif", "game-memory"], stickers: ["flower", "butterfly"],
};
const savedGarden = ["flower", null, "butterfly", ...Array(9).fill(null)];
let keyCount = 0;
function storage(raw) {
  return {
    raw, writes: [], reads: 0,
    async getItem() { this.reads += 1; return this.raw; },
    async setItem(key, value) { this.writes.push({ key, value }); this.raw = value; },
  };
}
function session(kind, store, extra = {}) {
  const { createStoredRecord } = loadFile("context/useStoredRecord.ts", {
    react: {}, "@react-native-async-storage/async-storage": { default: store },
  });
  return createStoredRecord({
    key: `recovery-test-${++keyCount}`,
    initialValue: kind === "progress" ? progressData.initialProgress : Array(12).fill(null),
    decode: kind === "progress" ? decodeProgress : raw => decodeGarden(raw, savedProgress.stickers),
    storage: store, ...extra,
  });
}

for (const [kind, original] of [["progress", savedProgress], ["garden", savedGarden]]) {
  test(`${kind}: a failed read preserves storage, blocks edits, and retry restores the original`, async () => {
    const originalRaw = JSON.stringify(original);
    const store = storage(originalRaw);
    let fail = true;
    store.getItem = async () => { if (fail) throw new Error("temporary unavailable"); return store.raw; };
    const record = session(kind, store);
    record.start();
    await flush();
    assert.equal(record.getState().status, "error");
    assert.equal(record.setValue(kind === "progress" ? progressData.initialProgress : []), false);
    await flush();
    assert.equal(store.raw, originalRaw);
    assert.equal(store.writes.length, 0);
    fail = false;
    await record.retry();
    assert.equal(record.getState().status, "ready");
    assert.equal(JSON.stringify(record.valueRef.current), originalRaw);
    assert.equal(store.writes.length, 0, "hydration must never rewrite a restored record");
    record.dispose();
  });

  test(`${kind}: null storage permits normal initialisation and saves the first genuine edit`, async () => {
    const store = storage(null);
    const record = session(kind, store);
    record.start();
    await flush();
    assert.equal(record.getState().status, "ready");
    assert.equal(store.writes.length, 0);
    assert.equal(record.setValue(original), true);
    await flush();
    assert.equal(store.raw, JSON.stringify(original));
    record.dispose();
  });

  test(`${kind}: malformed JSON remains unchanged throughout repeated retries`, async () => {
    const store = storage('{"saved":');
    const record = session(kind, store);
    record.start();
    await flush();
    await record.retry();
    assert.equal(record.getState().status, "error");
    assert.equal(record.setValue(original), false);
    assert.equal(store.raw, '{"saved":');
    assert.equal(store.writes.length, 0);
    record.dispose();
  });
}

test("invalid progress shapes and garden non-arrays cannot silently initialise a fresh record", async () => {
  for (const kind of ["progress", "garden"]) {
    const invalid = kind === "progress" ? ["null", "[]", "42", '"Aisha"', ""] : ["null", "{}", "42", ""];
    for (const raw of invalid) {
      const store = storage(raw);
      const record = session(kind, store);
      record.start();
      await flush();
      assert.equal(record.getState().status, "error", `${kind}: ${raw}`);
      assert.equal(store.writes.length, 0);
      assert.equal(store.raw, raw);
      record.dispose();
    }
  }
});

test("valid partial older progress is restored without rewriting the saved record", async () => {
  const raw = JSON.stringify({ name: "Aisha", stars: 6, completed: ["numbers"], sound: false });
  const store = storage(raw);
  const record = session("progress", store);
  record.start();
  await flush();
  assert.equal(record.getState().status, "ready");
  assert.equal(record.valueRef.current.name, "Aisha");
  assert.equal(record.valueRef.current.stars, 6);
  assert.equal(record.valueRef.current.sound, false);
  assert.equal(store.raw, raw);
  assert.equal(store.writes.length, 0);
  record.dispose();
});

test("unmounting before a delayed read prevents updates and writes", async () => {
  const read = deferred(), updates = [];
  const store = storage(JSON.stringify(savedProgress));
  store.getItem = () => read.promise;
  const record = session("progress", store);
  record.subscribe(next => updates.push(next.status));
  record.start();
  record.dispose();
  read.resolve(store.raw);
  await flush();
  assert.deepEqual(updates, ["loading"]);
  assert.equal(record.getState().status, "loading");
  assert.equal(store.writes.length, 0);
  assert.equal(record.setValue(savedProgress), false);
});

test("a late older read cannot replace a successful newer retry", async () => {
  const older = deferred();
  const store = storage(JSON.stringify(savedProgress));
  let reads = 0;
  store.getItem = () => ++reads === 1 ? older.promise : Promise.resolve(store.raw);
  const record = session("progress", store);
  record.start();
  await record.retry();
  assert.equal(record.valueRef.current.name, "Aisha");
  older.resolve(JSON.stringify({ ...savedProgress, name: "Stale" }));
  await flush();
  assert.equal(record.valueRef.current.name, "Aisha");
  assert.equal(record.getState().status, "ready");
  assert.equal(store.writes.length, 0);
  record.dispose();
});

test("development effect remount cancels its first read and restores only the active session", async () => {
  const oldRead = deferred();
  const store = storage(JSON.stringify(savedProgress));
  let reads = 0;
  store.getItem = () => ++reads === 1 ? oldRead.promise : Promise.resolve(store.raw);
  const record = session("progress", store);
  record.start();
  record.dispose();
  record.start();
  await flush();
  assert.equal(record.valueRef.current.name, "Aisha");
  oldRead.resolve(JSON.stringify({ ...savedProgress, stars: 0 }));
  await flush();
  assert.equal(record.valueRef.current.stars, 21);
  assert.equal(store.writes.length, 0);
  record.dispose();
});

test("garden writes are ordered and a remounted reader waits for the final saved arrangement", async () => {
  const blocked = deferred(), calls = [];
  const store = storage(JSON.stringify(savedGarden));
  store.setItem = async (key, value) => {
    calls.push(value);
    if (calls.length === 1) await blocked.promise;
    store.raw = value;
  };
  // Share the actual module queue between the old and new screen sessions.
  const { createStoredRecord } = loadFile("context/useStoredRecord.ts", {
    react: {}, "@react-native-async-storage/async-storage": { default: store },
  });
  const options = { key: "garden-remount", storage: store, initialValue: Array(12).fill(null),
    decode: raw => decodeGarden(raw, savedProgress.stickers) };
  const first = createStoredRecord(options);
  first.start(); await flush();
  const one = [null, "flower", "butterfly", ...Array(9).fill(null)];
  const two = [null, null, "butterfly", "flower", ...Array(8).fill(null)];
  first.setValue(one);
  first.setValue(two);
  await flush();
  assert.equal(calls.length, 1, "the second write must wait for the first");
  first.dispose();
  const second = createStoredRecord(options);
  second.start(); await flush();
  assert.equal(second.getState().status, "loading");
  assert.equal(store.reads, 1, "remount must not read a stale arrangement");
  blocked.resolve(); await flush();
  assert.deepEqual(calls, [JSON.stringify(one), JSON.stringify(two)]);
  assert.equal(second.getState().status, "ready");
  assert.equal(JSON.stringify(second.valueRef.current), JSON.stringify(two));
  assert.equal(store.reads, 2);
  second.dispose();
});

test("one failed save does not block later saves and the newest progress wins", async () => {
  const store = storage(JSON.stringify(savedProgress));
  let writes = 0;
  store.setItem = async (_, value) => { if (++writes === 1) throw new Error("unavailable"); store.raw = value; };
  const record = session("progress", store);
  record.start(); await flush();
  record.setValue({ ...savedProgress, stars: 22 });
  await flush();
  assert.equal(record.getState().saveError, true);
  assert.equal(store.raw, JSON.stringify(savedProgress));
  record.setValue(previous => ({ ...previous, stars: 25 }));
  await flush();
  assert.equal(record.getState().saveError, false);
  assert.equal(JSON.parse(store.raw).stars, 25);
  record.dispose();
});

// Render the real provider and screen with a minimal hook runtime. This verifies
// that their integration keeps interaction hidden until hydration succeeds.
function renderHarness(store, garden = false) {
  const states = [], refs = [], effects = [], effectDeps = [], cleanups = [];
  let cursor = 0, dirty = false, element;
  const React = {
    createElement: (type, props, ...children) => ({ type, props: props || {}, children }),
    Fragment: "Fragment", createContext: () => ({ Provider: "Provider" }),
    useContext: () => null,
    useRef: value => { const i = cursor++; refs[i] ??= { current: value }; return refs[i]; },
    useState: initial => {
      const i = cursor++;
      if (!(i in states)) states[i] = typeof initial === "function" ? initial() : initial;
      return [states[i], next => { states[i] = typeof next === "function" ? next(states[i]) : next; dirty = true; }];
    },
    useEffect: (effect, deps) => {
      const i = cursor++;
      if (!effectDeps[i] || deps.some((dep, j) => dep !== effectDeps[i][j])) {
        effectDeps[i] = deps;
        effects.push(() => { cleanups[i]?.(); cleanups[i] = effect(); });
      }
    },
  };
  React.default = React;
  const recordModule = loadFile("context/useStoredRecord.ts", {
    react: React, "@react-native-async-storage/async-storage": { default: store },
  });
  const native = { View: "View", StyleSheet: { create: value => value }, useWindowDimensions: () => ({ width: 390 }),
    Platform: { OS: "web" }, BackHandler: {} };
  const recovery = { default: "StorageRecovery" };
  const appModule = loadFile("context/AppContext.tsx", {
    react: React, "react-native": native, "@react-native-async-storage/async-storage": { default: store },
    "../data/progress": progressData, "./useStoredRecord": recordModule,
    "../components/StorageRecovery": recovery,
  });
  let component = () => appModule.AppProvider({ children: "Child app" });
  if (garden) {
    const uiNames = ["Screen", "ScreenHeader", "TextLabel", "Tap", "Icon", "Mascot", "SpeechBubble", "Button", "SectionTitle"];
    const gardenModule = loadFile("screens/GardenScreen.tsx", {
      react: React, "react-native": native, "../context/AppContext": { useApp: () => ({ progress: savedProgress, navigate() {} }) },
      "../components/ui": Object.fromEntries(uiNames.map(name => [name, name])),
      "../theme": { colors: {} }, "../data/progress": progressData,
      "../components/Picture": { default: "Picture" }, "../context/useStoredRecord": recordModule,
      "../components/StorageRecovery": recovery,
    });
    component = () => gardenModule.default();
  }
  const render = () => { cursor = 0; dirty = false; element = component(); effects.splice(0).forEach(effect => effect()); };
  render();
  const descendants = node => !node || typeof node !== "object" ? [] :
    [node, ...node.children.flat(Infinity).flatMap(descendants)];
  return {
    async settle() { await flush(); while (dirty) { render(); await flush(); } },
    tree: () => element,
    find: type => descendants(element).filter(node => node.type === type),
    unmount: () => cleanups.forEach(cleanup => cleanup?.()),
  };
}

for (const garden of [false, true]) {
  test(`${garden ? "Garden screen" : "AppProvider"}: real integration shows retry instead of editable empty progress`, async () => {
    const original = JSON.stringify(garden ? savedGarden : savedProgress);
    const store = storage(original);
    let fail = true;
    store.getItem = async () => { if (fail) throw new Error("temporary"); return store.raw; };
    const h = renderHarness(store, garden);
    await h.settle();
    const retry = h.find("StorageRecovery")[0];
    assert.ok(retry);
    assert.equal(retry.props.loading, false);
    if (garden) assert.equal(h.find("SpeechBubble").length, 0);
    else assert.equal(h.tree().children.includes("Child app"), false);
    assert.equal(store.raw, original);
    assert.equal(store.writes.length, 0);
    fail = false;
    retry.props.onRetry();
    await h.settle();
    assert.equal(h.find("StorageRecovery").length, 0);
    if (garden) assert.equal(h.find("SpeechBubble").length, 1);
    else assert.equal(h.tree().props.value.progress.name, "Aisha");
    assert.equal(store.raw, original);
    assert.equal(store.writes.length, 0);
    h.unmount();
  });
}

test("the real provider guards progress updates, completion, and reset during recovery", async () => {
  const store = storage(JSON.stringify(savedProgress));
  store.getItem = async () => { throw new Error("unavailable"); };
  store.removeItem = async () => { assert.fail("reset must not remove the garden during recovery"); };
  const h = renderHarness(store);
  await h.settle();
  const context = h.tree().props.value;
  context.updateProgress({ name: "Empty profile" });
  context.complete("new-activity", "New activity");
  context.resetProgress();
  await h.settle();
  assert.equal(store.writes.length, 0);
  assert.equal(store.raw, JSON.stringify(savedProgress));
  assert.equal(h.tree().props.value.route.name, "home");
  assert.equal(h.find("StorageRecovery").length, 1);
  h.unmount();
});

test("the restored provider retains rapid settings and completion edits without losing rewards", async () => {
  const store = storage(JSON.stringify(savedProgress));
  const h = renderHarness(store);
  await h.settle();
  const context = h.tree().props.value;
  context.updateProgress({ sound: false });
  context.complete("new-activity", "New activity", 3);
  context.updateProgress({ dailyGoal: 10 });
  await h.settle();
  const persisted = JSON.parse(store.raw);
  assert.equal(persisted.name, "Aisha");
  assert.equal(persisted.sound, false);
  assert.equal(persisted.stars, 24);
  assert.equal(persisted.dailyGoal, 10);
  assert.deepEqual(persisted.completed, [...savedProgress.completed, "new-activity"]);
  assert.equal(h.tree().props.value.route.name, "celebration");
  h.unmount();
});
