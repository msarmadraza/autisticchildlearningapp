require("../scripts/register-typescript.cjs");
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const ts = require("typescript");
const { tracingLetters } = require("../data/tracing-letters.ts");
const { initialProgress } = require("../data/progress.ts");

const source = fs.readFileSync(path.join(__dirname, "../screens/TraceScreen.tsx"), "utf8");
const appSource = fs.readFileSync(path.join(__dirname, "../context/AppContext.tsx"), "utf8");
const appTree = ts.createSourceFile("app.tsx", appSource, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
let appBackEffect;
function findAppBackEffect(node) {
  if (ts.isCallExpression(node) && node.expression.getText(appTree) === "useEffect" &&
      node.arguments[0]?.getText(appTree).includes("BackHandler.addEventListener")) {
    appBackEffect = node.arguments[0].getText(appTree);
  }
  ts.forEachChild(node, findAppBackEffect);
}
findAppBackEffect(appTree);
assert.ok(appBackEffect, "use the existing AppContext Back handler for dispatch fallthrough");

const transpile = (code) => ts.transpileModule(code, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.React, esModuleInterop: true },
}).outputText;
const descendants = (node) => !node || typeof node !== "object" || Array.isArray(node)
  ? [] : [node, ...node.children.flat(Infinity).flatMap(descendants)];

function mount(os = "android") {
  const slots = [], effects = [], listeners = [];
  let cursor = 0, dirty = false, tree, navigations = 0, rewardWrites = 0;
  let windowSize = { width: 844, height: 390 };
  const audio = [];
  const same = (a, b) => a && b && a.length === b.length && a.every((value, i) => Object.is(value, b[i]));
  const memo = (factory, deps) => {
    const index = cursor++;
    if (!slots[index] || !same(slots[index].deps, deps)) slots[index] = { value: factory(), deps };
    return slots[index].value;
  };
  const React = {
    createElement: (type, props, ...children) => ({ type, props: props || {}, children }),
    useState(initial) {
      const index = cursor++;
      if (!slots[index]) slots[index] = { value: typeof initial === "function" ? initial() : initial };
      return [slots[index].value, (update) => {
        const next = typeof update === "function" ? update(slots[index].value) : update;
        if (!Object.is(next, slots[index].value)) { slots[index].value = next; dirty = true; }
      }];
    },
    useRef: (value) => memo(() => ({ current: value }), []),
    useMemo: memo,
    useCallback: (callback, deps) => memo(() => callback, deps),
    useEffect(effect, deps) {
      const index = cursor++;
      if (!slots[index] || !same(slots[index].deps, deps)) effects.push(() => {
        slots[index]?.cleanup?.();
        slots[index] = { deps, cleanup: effect() };
      });
    },
  };
  const BackHandler = {
    addEventListener(event, callback) {
      assert.equal(event, "hardwareBackPress");
      const entry = { callback };
      listeners.push(entry);
      return { remove() {
        const index = listeners.indexOf(entry);
        if (index >= 0) listeners.splice(index, 1);
      } };
    },
  };
  const native = {
    Platform: { OS: os }, BackHandler,
    AppState: { addEventListener: () => ({ remove() {} }) },
    PanResponder: { create: (callbacks) => ({ panHandlers: callbacks }) },
    StyleSheet: { create: (styles) => styles, absoluteFill: {}, absoluteFillObject: {} },
    View: "View", Image: "Image", ScrollView: "ScrollView",
  };
  const context = {
    route: { name: "trace", params: { letterId: "bay" } },
    progress: { ...initialProgress, motion: false },
    back: () => { navigations += 1; },
    updateProgress: () => { rewardWrites += 1; },
  };
  const provider = {};
  vm.runInNewContext(transpile(`export const subscribe = ${appBackEffect};`), {
    exports: provider, BackHandler, Platform: native.Platform,
    stack: [{ name: "learn" }, context.route], back: context.back,
  });
  const removeProvider = provider.subscribe();
  const letterAudio = Object.fromEntries(tracingLetters.map((letter, index) => [letter.id, index + 100]));
  const modules = {
    '../audio/app-audio': require('./helpers/audio-stub.cjs'),
    react: React, "react-native": native,
    "react-native-svg": { default: "Svg", Circle: "Circle", G: "G", Path: "Path", Text: "SvgText", __esModule: true },
    "expo-haptics": { NotificationFeedbackType: { Success: "Success" }, notificationAsync: async () => {} },
    "../components/ui": { TextLabel: "TextLabel", Tap: "Tap", Icon: "Icon" },
    "../context/AppContext": { useApp: () => context },
    "../components/ActivityStage": {
      ActivityButton: "ActivityButton", useActivitySize: () => windowSize,
      useFullBleedActivityBackground: () => true,
    },
    "../components/TracingInk": { TracingInk: "TracingInk" },
    "../data/game-audio-sources": { gameAudioSources: { common: { letterComplete: 99 } } },
    "../data/tracing-fill": {
      tracingFills: Object.fromEntries(tracingLetters.map((letter) => [letter.id, []])),
      tracingSilhouettes: Object.fromEntries(tracingLetters.map((letter) => [letter.id, "M0 0"])),
    },
    "../data/tracing-audio-sources": { tracingLetterAudioSources: letterAudio, tracingCoachAudioSources: {} },
    "../components/useRecordedLessonAudio": { useRecordedLessonAudio: (...args) => {
      audio.push(args); return { stop() {} };
    } },
  };
  const exports = {};
  vm.runInNewContext(transpile(source), {
    setTimeout, clearTimeout,
    exports, require: (name) => modules[name] || (name.startsWith("../assets/") ? 1 : name.startsWith("../data/")
      ? require(path.join(__dirname, `${name}.ts`)) : (() => { throw new Error(`Unexpected module: ${name}`); })()),
    setInterval() { throw new Error("Reduced-motion tracing must not start timers"); }, clearInterval() {},
  });
  function render() {
    let count = 0;
    do {
      dirty = false; cursor = 0; tree = exports.default();
      effects.splice(0).forEach((effect) => effect());
      assert.ok(++count < 20, "hook state settles");
    } while (dirty);
    return tree;
  }
  render();
  const find = (predicate) => descendants(tree).find(predicate);
  const byLabel = (label) => find((node) => node.props.label === label);
  const byId = (testID) => find((node) => node.props.testID === testID);
  const press = (label) => { assert.ok(byLabel(label), label); byLabel(label).props.onPress(); render(); };
  const snapshot = () => ({
    canvas: byId("tracing-canvas").props.accessibilityLabel,
    progress: byId("tracing-progress").props.accessibilityValue.now,
    ink: byId("crayon-pink").children.flat().filter(Boolean).length,
  });
  return {
    render, press, byId, byLabel, snapshot, audio,
    resize(width, height) { windowSize = { width, height }; render(); },
    get count() { return listeners.length; },
    get navigations() { return navigations; },
    get rewardWrites() { return rewardWrites; },
    dispatch() {
      // React Native calls the most recently registered listener first.
      for (const { callback } of [...listeners].reverse()) if (callback()) return true;
      return false;
    },
    partiallyTrace() {
      const canvas = byId("tracing-canvas").props;
      const step = tracingLetters.find((letter) => letter.id === "bay").steps[0];
      const event = (point) => ({ nativeEvent: { locationX: point.x, locationY: point.y } });
      canvas.onPanResponderGrant(event(step.points[0]));
      step.points.slice(1, 30).forEach((point) => canvas.onPanResponderMove(event(point)));
      canvas.onPanResponderRelease(); render();
    },
    unmount() { slots.forEach((slot) => slot.cleanup?.()); },
    dispose() { slots.forEach((slot) => slot.cleanup?.()); removeProvider?.(); },
  };
}

test("resizing active tracing between tablet portrait and narrow split preserves work and controls", () => {
  const h = mount();
  h.press("Choose pink crayon");
  h.partiallyTrace();
  const original = h.snapshot();
  assert.ok(original.progress > 0);
  h.resize(800, 1280);
  const canvasWidth = () => h.byId("tracing-canvas").props.style[0].width;
  assert.equal(canvasWidth(), 680);
  assert.deepEqual(h.snapshot(), original);
  h.resize(360, 610);
  assert.ok(canvasWidth() >= 300 && canvasWidth() < 360);
  assert.deepEqual(h.snapshot(), original);
  for (const label of ["Go back", "Choose a letter", "Watch how to write", "Restart this letter", "Next letter"])
    assert.ok(h.byLabel(label), `${label} is still available`);
  h.press("Choose a letter");
  assert.equal(h.dispatch(), true);
  h.render();
  assert.deepEqual(h.snapshot(), original);
  assert.equal(h.navigations, 0);
  h.dispose();
});

test("Android Back closes Trace gallery first and preserves the active letter, ink and partial trace", () => {
  const h = mount();
  h.press("Choose pink crayon"); h.partiallyTrace();
  h.press("Choose a letter");
  const before = h.snapshot();
  assert.ok(before.progress > 0, "test a real partly traced Bay");
  assert.match(before.canvas, /Bay/);
  assert.equal(before.ink, 1, "selected pink crayon still shows its checkmark");
  assert.equal(h.count, 2);
  assert.equal(h.dispatch(), true);
  h.render();
  assert.equal(h.byLabel("Back to tracing"), undefined);
  assert.deepEqual(h.snapshot(), before);
  assert.equal(h.navigations, 0);
  assert.equal(h.rewardWrites, 0);
  assert.equal(h.audio.at(-1)[0], 101, "closing replays the current Bay, like the explicit close button");
  assert.equal(h.count, 1);
  assert.equal(h.dispatch(), true);
  assert.equal(h.navigations, 1, "next Back reaches the existing AppContext listener");
  h.dispose();
});

test("Trace gallery Back listener cleans up after button close, repeated reopen and unmount", () => {
  const h = mount();
  for (let attempt = 0; attempt < 3; attempt += 1) {
    h.press("Choose a letter"); assert.equal(h.count, 2);
    h.press("Back to tracing"); assert.equal(h.count, 1);
  }
  h.press("Choose a letter");
  h.byId("letter-pay").props.onPress(); h.render();
  assert.match(h.snapshot().canvas, /Pay/);
  assert.equal(h.count, 1, "choosing a different letter removes the listener");
  h.press("Choose a letter"); h.dispatch(); h.render();
  assert.equal(h.audio.at(-1)[0], 102, "reopened handler uses the current letter");
  h.press("Choose a letter"); h.unmount();
  assert.equal(h.count, 1, "unmount removes only the gallery listener");
  h.dispatch(); assert.equal(h.navigations, 1);
  h.dispose();
});

for (const os of ["web", "ios"]) {
  test(`${os}: Trace gallery does not install an Android Back listener`, () => {
    const h = mount(os);
    h.press("Choose a letter");
    assert.equal(h.count, 0);
    assert.equal(h.dispatch(), false);
    assert.ok(h.byLabel("Back to tracing"));
    h.press("Back to tracing");
    assert.equal(h.byLabel("Back to tracing"), undefined);
    h.dispose();
  });
}
