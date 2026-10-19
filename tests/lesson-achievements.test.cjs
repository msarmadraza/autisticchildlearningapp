require("../scripts/register-typescript.cjs");
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const ts = require("typescript");
const { initialProgress } = require("../data/progress.ts");
const {
  getLayoutMetrics,
  createResponsiveTokens,
} = require("../theme/responsive.ts");

function hookRuntime() {
  const slots = [],
    effects = [],
    timers = new Map();
  let cursor = 0,
    sequence = 0;
  const changed = (a, b) =>
    !a ||
    !b ||
    a.length !== b.length ||
    a.some((value, i) => !Object.is(value, b[i]));
  const React = {
    createElement: (type, props, ...children) => ({
      type,
      props: {
        ...props,
        children: children.length === 1 ? children[0] : children,
      },
      children,
    }),
    Fragment: "Fragment",
    useState(initial) {
      const index = cursor++;
      if (!slots[index])
        slots[index] = {
          value: typeof initial === "function" ? initial() : initial,
        };
      return [
        slots[index].value,
        (value) => {
          slots[index].value =
            typeof value === "function" ? value(slots[index].value) : value;
        },
      ];
    },
    useRef(initial) {
      const index = cursor++;
      if (!slots[index]) slots[index] = { current: initial };
      return slots[index];
    },
    useCallback(fn, deps) {
      const index = cursor++;
      if (!slots[index] || changed(slots[index].deps, deps))
        slots[index] = { fn, deps };
      return slots[index].fn;
    },
    useEffect(fn, deps) {
      const index = cursor++;
      const previous = slots[index];
      if (!previous || changed(previous.deps, deps)) {
        effects.push(() => {
          previous?.cleanup?.();
          slots[index] = { deps, cleanup: fn() };
        });
      }
    },
  };
  return {
    React,
    timers,
    setTimeout: (fn, delay) => {
      const id = ++sequence;
      timers.set(id, { fn, delay });
      return id;
    },
    clearTimeout: (id) => timers.delete(id),
    render(fn) {
      cursor = 0;
      const tree = fn();
      effects.splice(0).forEach((effect) => effect());
      return tree;
    },
    unmount() {
      slots.forEach((slot) => slot?.cleanup?.());
    },
  };
}

const animation = () => ({ start() {}, stop() {} });
class Value {
  constructor(value) {
    this.value = value;
  }
  setValue(value) {
    this.value = value;
  }
  stopAnimation() {}
  interpolate({ outputRange }) {
    return outputRange[0];
  }
}
const native = {
  View: "View",
  Text: "Text",
  Pressable: "Pressable",
  Image: "Image",
  ScrollView: "ScrollView",
  ActivityIndicator: "ActivityIndicator",
  StyleSheet: { create: (styles) => styles },
  Platform: { OS: "web" },
  Animated: {
    Value,
    View: "AnimatedView",
    Text: "AnimatedText",
    parallel: animation,
    sequence: animation,
    spring: animation,
    timing: animation,
  },
  Easing: { out: (value) => value, cubic: (value) => value },
};
const component = (name) => ({ __esModule: true, default: name });
function load(filename, modules, runtime) {
  const exports = {};
  const source = fs.readFileSync(path.join(__dirname, "..", filename), "utf8");
  const js = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      jsx: ts.JsxEmit.React,
      esModuleInterop: true,
    },
  }).outputText;
  vm.runInNewContext(js, {
    exports,
    require(name) {
      if (name === "../audio/app-audio") return require("./helpers/audio-stub.cjs");
      if (name in modules) return modules[name];
      if (name.startsWith("../assets/")) return 1;
      if (name.startsWith("../data/") || name.startsWith("../theme/"))
        return require(path.join(__dirname, "../components", `${name}.ts`));
      throw new Error(`Unexpected module ${name} in ${filename}`);
    },
    setTimeout: runtime.setTimeout,
    clearTimeout: runtime.clearTimeout,
  });
  return exports;
}
function nodes(tree) {
  if (!tree || typeof tree !== "object") return [];
  if (Array.isArray(tree)) return tree.flatMap(nodes);
  return [tree, ...(tree.children || []).flatMap(nodes)];
}
const flatten = (style) =>
  Object.assign({}, ...[style].flat(Infinity).filter(Boolean));

function mountLesson(name, existing = false) {
  const runtime = hookRuntime();
  const id = {
    Days: "days",
    Animals: "animals",
    Colors: "colors",
    Body: "body",
    Months: "months",
  }[name];
  let progress = {
    ...initialProgress,
    sound: false,
    motion: false,
    completed: existing ? [`lesson-${id}`] : [],
    stars: existing ? 3 : 0,
  };
  const writes = [];
  const modules = {
    react: runtime.React,
    "react-native": native,
    "expo-haptics": { selectionAsync: async () => {} },
    "../theme": require("../theme/index.ts"),
    "../data/learn-audio-sources": {
      daysAudioSources: {},
      monthsAudioSources: {},
      animalsAudioSources: {},
      bodyAudioSources: {},
      colorsAudioSources: {},
    },
    "../context/AppContext": {
      useApp: () => ({
        progress,
        updateProgress: (patch) => {
          progress = { ...progress, ...patch };
          writes.push(progress);
        },
      }),
    },
    "./ScreenStage": component("ScreenStage"),
    "./CalmLearningBackground": component("Background"),
    "./Mascot": component("Mascot"),
    "./LessonControls": {
      LessonExitButton: "LessonExitButton",
      ToyButton: "ToyButton",
    },
    "./ui": { Icon: "Icon" },
    "./useRecordedLessonAudio": {
      useRecordedLessonAudio: () => ({
        status: { playing: false },
        stop() {},
        replay: async () => {},
      }),
    },
  };
  const cue = load("components/LessonCompletionCue.tsx", modules, runtime);
  modules["./LessonCompletionCue"] = { __esModule: true, ...cue };
  const lesson = load(
    `components/Little${name}Activity.tsx`,
    modules,
    runtime,
  ).default;
  const metrics = getLayoutMetrics(568, 320);
  let stage, content, overlay;
  function render() {
    stage = runtime.render(() => lesson());
    const layout = stage.props.compose(metrics);
    content = stage.props.children(layout, metrics);
    overlay = stage.props.overlay(layout, metrics);
  }
  function renderCue() {
    const node = nodes(overlay).find((node) => node.type === cue.default);
    assert.ok(
      node,
      "The actual lesson safe overlay contains its completion cue",
    );
    return cue.default(node.props);
  }
  render();
  return {
    writes,
    runtime,
    get progress() {
      return progress;
    },
    select(itemId) {
      const card = nodes(content).find(
        (node) =>
          node.props?.testID ===
            `${id === "days" ? "day" : id === "months" ? "month" : id === "animals" ? "animal" : id === "colors" ? "color" : "body"}-card-${itemId}` ||
          (name === "Colors" && node.props?.item?.id === itemId),
      );
      assert.ok(card, `Actual ${name} card exists for ${itemId}`);
      (card.props.onPress || card.props.onSelect)();
      render();
    },
    cue() {
      return (
        nodes(renderCue()).find(
          (node) => node.props?.testID === "lesson-completion-cue",
        ) || null
      );
    },
    announcementRegion() {
      return nodes(renderCue()).find(
        (node) => node.props?.testID === "lesson-completion-announcement",
      );
    },
    announcement() {
      return this.announcementRegion().children.join("");
    },
    hideAfterTimeout() {
      for (const [id, timer] of [...runtime.timers]) {
        runtime.timers.delete(id);
        timer.fn();
      }
      render();
    },
  };
}

test("Monday counts on presentation; six other days complete without tapping Monday again", () => {
  const h = mountLesson("Days");
  assert.equal(h.cue(), null);
  assert.equal(
    h.announcement(),
    "",
    "The polite announcement region exists before completion",
  );
  for (const id of ["tuesday", "wednesday", "thursday", "friday", "saturday"])
    h.select(id);
  assert.equal(h.writes.length, 0);
  h.select("sunday");
  assert.deepEqual(h.progress.completed, ["lesson-days"]);
  assert.equal(h.progress.stars, 3);
  assert.match(h.announcement(), /3 stars earned/);
  h.select("sunday");
  h.select("monday");
  assert.equal(
    h.writes.length,
    1,
    "Repeated selections cannot save a second reward",
  );
  assert.equal(h.cue(), null, "Continuing exploration dismisses the cue");
  h.runtime.unmount();
});

for (const [name, file, exportName, skipFirst] of [
  ["Colors", "little-colors", "littleColors", false],
  ["Animals", "little-animals", "littleAnimals", true],
  ["Body", "little-body", "littleBody", false],
  ["Months", "little-months", "littleMonths", false],
  ["Days", "little-days", "littleDays", true],
]) {
  const ids = require(`../data/${file}.ts`)
    [exportName].map((item) => item.id)
    .slice(skipFirst ? 1 : 0);
  test(`${name} completion acknowledges exploration once, with cleanup and no duplicate stars`, () => {
    const h = mountLesson(name);
    for (const id of ids.slice(0, -1)) h.select(id);
    assert.equal(h.writes.length, 0);
    assert.equal(h.cue(), null);
    h.select(ids.at(-1));
    assert.equal(h.writes.length, 1);
    assert.equal(h.progress.stars, 3);
    const panel = h.cue();
    assert.equal(
      panel.props.pointerEvents,
      "none",
      "No card, speaker or exit interaction is masked",
    );
    assert.equal(
      h.announcementRegion().props.accessibilityLiveRegion,
      "polite",
    );
    assert.equal(h.announcementRegion().props["aria-live"], "polite");
    assert.match(h.announcement(), /3 stars earned/);
    assert.ok([...h.runtime.timers.values()].some(timer => timer.delay === 5000));
    h.hideAfterTimeout();
    assert.equal(h.cue(), null);
    h.select(ids[0]);
    assert.equal(h.writes.length, 1);
    assert.equal(
      h.cue(),
      null,
      "The cue does not keep appearing after completion",
    );
    h.runtime.unmount();
    assert.equal(h.runtime.timers.size, 0);
  });
  test(`${name} replay praises practice without claiming or awarding new stars`, () => {
    const h = mountLesson(name, true);
    for (const id of ids) h.select(id);
    assert.equal(h.progress.stars, 3);
    assert.match(h.announcement(), /Great practice/);
    assert.doesNotMatch(h.announcement(), /stars earned/);
    assert.equal(
      nodes(h.cue()).filter(
        (node) => node.type === "Icon" && node.props.name === "star",
      ).length,
      0,
    );
    h.runtime.unmount();
    assert.equal(
      h.runtime.timers.size,
      0,
      "Leaving a lesson clears a pending hide timer",
    );
  });
}

test("completion cues stay inside every safe viewport and outside the existing exit target", () => {
  const runtime = hookRuntime();
  const cue = load(
    "components/LessonCompletionCue.tsx",
    {
      react: runtime.React,
      "react-native": native,
      "../theme": require("../theme/index.ts"),
      "./ui": { Icon: "Icon" },
    },
    runtime,
  );
  for (const [width, height] of [
    [320, 240],
    [568, 320],
    [667, 375],
    [844, 390],
    [932, 430],
    [1280, 800],
    [360, 640],
  ]) {
    for (const insets of [{}, { top: 24, bottom: 48, left: 20, right: 44 }]) {
      const metrics = getLayoutMetrics(width, height, insets);
      const tokens = createResponsiveTokens(metrics.scale);
      const l = cue.getCompletionCueLayout(
        metrics.safeWidth,
        tokens.spacing.sm,
        tokens.button.height,
      );
      assert.ok(l.left >= tokens.spacing.sm + tokens.button.height);
      assert.ok(
        l.left + l.width <= metrics.safeWidth - tokens.spacing.sm + 0.001,
      );
      assert.ok(l.top >= 0 && l.top + l.height <= metrics.safeHeight);
      const panel = nodes(
        cue.default({
          label: "Body parts",
          starsAwarded: 3,
          safeWidth: metrics.safeWidth,
          inset: tokens.spacing.sm,
          exitSize: tokens.button.height,
        }),
      ).find((node) => node.props?.testID === "lesson-completion-cue");
      assert.ok(panel, `${width}×${height} still presents completion`);
      assert.equal(panel.props.pointerEvents, "none");
    }
  }
});

test("all eight Learn categories show saved completion without changing card size or hiding titles", () => {
  const runtime = hookRuntime();
  const modules = {
    react: runtime.React,
    "react-native": native,
    "expo-linear-gradient": { LinearGradient: "LinearGradient" },
    "../theme": require("../theme/index.ts"),
    "../theme/useResponsive": {
      useResponsive: () => ({
        fs: (value) => value,
        s: (value) => value,
        tokens: createResponsiveTokens(1),
      }),
    },
    "./ui": {
      Button: "Button",
      Icon: "Icon",
      Mascot: "Mascot",
      Screen: "Screen",
      Tap: "Tap",
      TextLabel: "TextLabel",
    },
  };
  const Card = load(
    "components/LearningHub.tsx",
    modules,
    runtime,
  ).LessonCategoryCard;
  for (const id of [
    "alphabets",
    "numbers",
    "words",
    "colors",
    "animals",
    "body",
    "days",
    "months",
  ]) {
    for (const [width, wide] of [
      [150, false],
      [220, false],
      [330, true],
    ]) {
      const lesson = {
        id,
        title: id,
        urdu: "سبق",
        color: "#FFFFFF",
        ink: "#121B46",
        art: 1,
      };
      const open = Card({
        lesson: { ...lesson, done: false },
        width,
        wide,
        onPress() {},
      });
      const done = Card({
        lesson: { ...lesson, done: true },
        width,
        wide,
        onPress() {},
      });
      const badge = nodes(done).find(
        (node) => node.props?.testID === `learning-completed-${id}`,
      );
      assert.ok(badge);
      assert.equal(flatten(badge.props.style).position, "absolute");
      assert.equal(badge.props.pointerEvents, "none");
      assert.match(done.props.label, /Completed/);
      assert.match(open.props.label, /Open lesson/);
      assert.equal(
        nodes(open).find(
          (node) => node.props?.testID === `learning-completed-${id}`,
        ),
        undefined,
      );
      assert.equal(
        flatten(done.props.style).minHeight,
        flatten(open.props.style).minHeight,
      );
      assert.equal(
        flatten(done.props.style).width,
        flatten(open.props.style).width,
      );
      assert.ok(
        nodes(done).some((node) => node.children?.includes(id)),
        "The English lesson title remains visible",
      );
      assert.ok(
        nodes(done).some((node) => node.children?.includes("سبق")),
        "The Urdu lesson title remains visible",
      );
      const hasBadgeText = nodes(badge).some((node) =>
        node.children?.includes("Completed"),
      );
      assert.equal(hasBadgeText, wide || width >= 180);
    }
  }
});
