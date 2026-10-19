const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const ts = require("typescript");

function mount({
  platform = "android",
  state = "active",
  missing = false,
} = {}) {
  const effects = [],
    requests = [],
    errors = [];
  let listener,
    removed = 0,
    subscribed = 0;
  const native = {
    hideSystemBars() {
      return new Promise((resolve, reject) =>
        requests.push({ resolve, reject }),
      );
    },
  };
  const modules = {
    react: { useEffect: (effect) => effects.push(effect) },
    "react-native": {
      Platform: { OS: platform },
      NativeModules: missing ? {} : { OrblySystemUI: native },
      AppState: {
        currentState: state,
        addEventListener(event, callback) {
          assert.equal(event, "change");
          subscribed++;
          listener = callback;
          return { remove: () => removed++ };
        },
      },
    },
  };
  const source = fs.readFileSync(
    path.join(__dirname, "../components/useImmersiveSystemUI.ts"),
    "utf8",
  );
  const code = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS },
  }).outputText;
  const exports = {};
  vm.runInNewContext(code, {
    exports,
    require: (name) => modules[name],
    console: { error: (...args) => errors.push(args) },
  });
  exports.default();
  const cleanup = effects[0]();
  return {
    requests,
    errors,
    emit: (state) => listener?.(state),
    unmount: () => cleanup?.(),
    get removed() {
      return removed;
    },
    get subscribed() {
      return subscribed;
    },
  };
}
const flush = () => new Promise((resolve) => setImmediate(resolve));

test("Android hides both bars on mount and each foreground transition, with no polling", async () => {
  const h = mount();
  assert.equal(h.requests.length, 1);
  h.requests[0].resolve();
  await flush();
  h.emit("active");
  h.emit("background");
  h.emit("inactive");
  assert.equal(h.requests.length, 1);
  h.emit("active");
  assert.equal(h.requests.length, 2);
  h.requests[1].resolve();
  await flush();
  h.emit("inactive");
  h.emit("active");
  assert.equal(h.requests.length, 3);
  h.unmount();
  assert.equal(h.removed, 1);
});

test("rapid resumes coalesce while a native request is pending", async () => {
  const h = mount();
  h.emit("background");
  h.emit("active");
  h.emit("background");
  h.emit("active");
  assert.equal(h.requests.length, 1);
  h.requests[0].resolve();
  await flush();
  assert.equal(h.requests.length, 2);
  h.requests[1].resolve();
  await flush();
  assert.equal(h.requests.length, 2);
  h.unmount();
});

test("backgrounding or unmounting prevents queued work touching the native window", async () => {
  for (const unmount of [false, true]) {
    const h = mount();
    h.emit("background");
    h.emit("active");
    h.emit("background");
    if (unmount) h.unmount();
    h.requests[0].resolve();
    await flush();
    assert.equal(h.requests.length, 1);
    if (unmount) {
      h.emit("active");
      assert.equal(h.requests.length, 1);
    } else {
      h.emit("active");
      assert.equal(h.requests.length, 2);
      h.unmount();
    }
  }
});

test("native errors are reported and a later foreground transition can retry", async () => {
  const h = mount();
  const error = new Error("Window unavailable");
  h.requests[0].reject(error);
  await flush();
  assert.equal(h.errors.length, 1);
  assert.equal(h.errors[0][1], error);
  assert.equal(h.requests.length, 1);
  h.emit("background");
  h.emit("active");
  assert.equal(h.requests.length, 2);
  h.requests[1].resolve();
  await flush();
  h.unmount();
});

test("missing native builds produce a clear diagnostic, not a false success", () => {
  const h = mount({ missing: true });
  assert.equal(h.requests.length, 0);
  assert.equal(h.subscribed, 0);
  assert.equal(h.errors.length, 1);
  assert.match(h.errors[0][0], /rebuilt Orbly native app/);
});

test("iOS and web have no Android calls or lifecycle listeners", () => {
  for (const platform of ["ios", "web"]) {
    const h = mount({ platform });
    assert.equal(h.requests.length, 0);
    assert.equal(h.subscribed, 0);
    assert.equal(h.errors.length, 0);
    h.unmount();
  }
});

test("startup with unknown AppState is supported; a background mount waits for foreground", () => {
  const unknown = mount({ state: null });
  assert.equal(unknown.requests.length, 1);
  unknown.unmount();
  const background = mount({ state: "background" });
  assert.equal(background.requests.length, 0);
  background.emit("active");
  assert.equal(background.requests.length, 1);
  background.unmount();
});
