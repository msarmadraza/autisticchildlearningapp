require("../scripts/register-typescript.cjs");
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const ts = require("typescript");
const { getBalloonTrack } = require("../components/balloon-track-layout.ts");

const source = fs.readFileSync(
  path.join(__dirname, "../components/UrduBalloonPopGame.tsx"),
  "utf8",
);
const parsed = ts.createSourceFile("game.tsx", source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
const functions = new Map(
  parsed.statements.filter(ts.isFunctionDeclaration).map((node) => [node.name?.text, node.getText(parsed)]),
);
let fieldNode;
function findField(node) {
  if (ts.isJsxElement(node) && node.openingElement.attributes.properties.some(
    (attribute) => ts.isJsxAttribute(attribute) && attribute.name.getText(parsed) === "testID" &&
      ts.isStringLiteral(attribute.initializer) && attribute.initializer.text === "balloon-pop-play-field",
  )) fieldNode = node;
  ts.forEachChild(node, findField);
}
findField(parsed);
assert.ok(fieldNode, "the game exposes its actual play field");

function load(code, context) {
  const exports = {};
  vm.runInNewContext(ts.transpileModule(code, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.React },
  }).outputText, { exports, ...context });
  return exports;
}
const React = { createElement: (type, props, ...children) => ({ type, props, children }) };
const read = (value) => typeof value === "number" ? value : value.read();
const flattenStyle = (style) => Object.assign({}, ...[style].flat(Infinity).filter(Boolean));
function descendants(element) {
  if (!element || typeof element !== "object" || Array.isArray(element)) return [];
  return [element, ...element.children.flat(Infinity).flatMap(descendants)];
}

const item = {
  choice: { id: "alif", letter: "ا", color: { shadow: "#777", top: "#fff", bottom: "#aaa", edge: "#000" } },
  motion: { delayMs: 250, durationMs: 8_000, swayPx: 8, swayDurationMs: 1_000 },
  startDepthRatio: 0.4, sizeScale: 1, xRatio: 0.35,
};
const round = {
  id: "alif", target: "ا",
  object: { word: "انار", accessibilityName: "Pomegranate", icon: "nutrition" },
};
const viewports = [
  { name: "small landscape phone", width: 568, height: 320, fieldTop: 128, size: 76 },
  { name: "landscape phone", width: 844, height: 390, fieldTop: 136, size: 100 },
  { name: "portrait phone", width: 390, height: 844, fieldTop: 136, size: 84 },
  { name: "landscape tablet", width: 1280, height: 800, fieldTop: 142, size: 112 },
];

function renderField(viewport) {
  return load(`export function renderField() { return (${fieldNode.getText(parsed)}); }`, {
    React, View: "View", FloatingBalloon: "FloatingBalloon", GoldenLearningObject: "GoldenLearningObject", getBalloonTrack,
    StyleSheet: { absoluteFill: { position: "absolute", left: 0, right: 0, top: 0, bottom: 0 } },
    phase: "playing", waveItems: [item], round, waveIndex: 0,
    fieldTop: viewport.fieldTop, fieldHeight: viewport.height - viewport.fieldTop,
    fieldLeft: 8, fieldWidth: viewport.width - 16, balloonSize: viewport.size,
    animationsEnabled: true, objectDiscovered: false, objectFocus: null,
    learningObjectLeft: viewport.width * 0.7, learningObjectSize: viewport.size,
    GOLDEN_OBJECT_ASSETS: { alif: 1 }, handleCorrect() {}, handleWrong() {}, handleLearningObject() {},
  }).renderField();
}

function animatedComponent(name, props) {
  const values = [], effects = [], timings = [], selections = [];
  class Value {
    constructor(value) { this.value = value; values.push(this); }
    read() { return this.value; }
    setValue(value) { this.value = value; }
    stopAnimation(callback) { callback?.(this.value); }
    interpolate({ inputRange, outputRange }) {
      return { read: () => {
        const value = Math.max(inputRange[0], Math.min(inputRange.at(-1), this.value));
        const index = inputRange.findIndex((input) => input >= value);
        if (index <= 0) return outputRange[0];
        const ratio = (value - inputRange[index - 1]) / (inputRange[index] - inputRange[index - 1]);
        return typeof outputRange[index] === "number"
          ? outputRange[index - 1] + ratio * (outputRange[index] - outputRange[index - 1])
          : outputRange[index];
      } };
    }
  }
  const animation = () => ({ start() {}, stop() {} });
  const Animated = {
    Value, View: "AnimatedView", add: (a, b) => ({ read: () => read(a) + read(b) }),
    sequence: animation, loop: animation, delay: animation, parallel: animation, spring: animation,
    timing: (value, config) => { timings.push({ value, config }); return animation(); },
  };
  const component = load(`export ${functions.get(name)}`, {
    React, useRef: (value) => ({ current: value }), useState: (value) => [value, () => {}],
    useEffect: (effect) => effects.push(effect), Animated,
    Easing: { linear: (x) => x, sin: (x) => x, cubic: (x) => x, quad: (x) => x, inOut: (x) => x, out: (x) => x },
    Platform: { OS: "android" }, View: "View", Pressable: "Pressable", Image: "Image",
    Ionicons: "Ionicons", LinearGradient: "LinearGradient", Text: "Text", styles: {},
    burstDirections: [], isTargetBalloon: (_, id) => id === "alif", setTimeout, clearTimeout,
  })[name];
  const element = component({ ...props, onCorrect: (point) => selections.push(point), onSelect: (point) => selections.push(point) });
  return {
    element, values, timings, selections,
    runEffects: () => effects.forEach((effect) => effect()),
    press: descendants(element).find((node) => node.type === "Pressable").props.onPressIn,
  };
}

for (const viewport of viewports) {
  test(`${viewport.name}: balloons and objects travel through the HUD and exit the full screen`, () => {
    const field = renderField(viewport);
    const clip = flattenStyle(field.props.style);
    assert.equal(clip.overflow, "hidden");
    assert.equal(clip.top, 0, "the HUD must not create an early upper clipping edge");
    assert.equal(clip.bottom, 0);
    assert.equal(clip.left, 0);
    assert.equal(clip.right, 0);
    const children = descendants(field).filter((node) => ["FloatingBalloon", "GoldenLearningObject"].includes(node.type));
    assert.equal(children.length, 2);
    for (const child of children) {
      assert.equal(child.props.fieldTop, viewport.fieldTop, "each moving child uses root-relative coordinates");
      const harness = animatedComponent(child.type, child.props);
      const lane = flattenStyle(harness.element.props.style);
      assert.ok(read(lane.top) > viewport.height, `${child.type} starts completely below the screen before effects`);
      harness.runEffects();
      assert.ok(read(lane.top) > viewport.height, `${child.type} resets below the screen`);
      const riseTiming = harness.timings.find((timing) => timing.value === harness.values[0]);
      assert.ok(riseTiming, "the component schedules a real rise animation");
      assert.equal(riseTiming.config.useNativeDriver, false);

      // A point above the target/header boundary must still lie inside the screen clip.
      harness.values[0].setValue(viewport.fieldTop / 2 - child.props.fieldTop);
      assert.equal(read(lane.top), viewport.fieldTop / 2);
      assert.ok(read(lane.top) >= clip.top);

      harness.values[0].setValue(riseTiming.config.toValue);
      // The object image is slightly larger than its lane, so include that painted extent.
      const paintedBottom = child.type === "FloatingBalloon"
        ? read(lane.top) + lane.height
        : read(lane.top) + child.props.size * 1.12 + 4;
      assert.ok(paintedBottom < 0, `${child.type} remains in flight until its entire body/tail has left the top edge`);
    }
  });

  test(`${viewport.name}: taps report screen coordinates with the field offset applied once`, () => {
    const children = descendants(renderField(viewport)).filter((node) => ["FloatingBalloon", "GoldenLearningObject"].includes(node.type));
    for (const child of children) {
      const harness = animatedComponent(child.type, child.props);
      harness.runEffects();
      harness.values[0].setValue(44);
      harness.values[1].setValue(6);
      harness.values[2].setValue(-3);
      const lane = flattenStyle(harness.element.props.style);
      assert.equal(read(lane.top), viewport.fieldTop + 44);
      assert.equal(read(lane.left), child.props.left + 3);
      harness.press({});
      harness.press({});
      assert.equal(harness.selections.length, 1);
      assert.equal(harness.selections[0].x, read(lane.left) + child.props.size / 2);
      const centerOffset = child.type === "FloatingBalloon" ? child.props.size * 1.1 * 0.48 : child.props.size / 2;
      assert.equal(harness.selections[0].y, read(lane.top) + centerOffset);
    }
  });
}
