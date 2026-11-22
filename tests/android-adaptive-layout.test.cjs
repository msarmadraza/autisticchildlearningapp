require("../scripts/register-typescript.cjs");
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const ts = require("typescript");
const { adaptiveLaunchLayout } = require("../data/activity-layout.ts");
const { tracingLayout } = require("../data/tracing-layout.ts");

const read = (file) => fs.readFileSync(path.join(__dirname, "..", file), "utf8");
const flush = () => new Promise((resolve) => setImmediate(resolve));

test("the Android launcher allows resize and does not declare orientation or aspect ratio restrictions", () => {
  const manifest = read("android/app/src/main/AndroidManifest.xml");
  const launcher = manifest.match(/<activity\s+android:name="\.MainActivity"[^>]+>/)?.[0];
  assert.ok(launcher);
  assert.match(launcher, /android:resizeableActivity="true"/);
  assert.match(launcher, /smallestScreenSize/);
  assert.doesNotMatch(launcher, /android:(screenOrientation|minAspectRatio|maxAspectRatio)\s*=/);
  assert.doesNotMatch(manifest, /PROPERTY_COMPAT_ALLOW_RESTRICTED_RESIZABILITY/);
  assert.equal(JSON.parse(read("app.json")).expo.orientation, "default");
});

function orientationHarness(platform, bridge = true) {
  let effect;
  let cleanup;
  let ref;
  let listener;
  let pending;
  const requests = [];
  const expoRequests = [];
  const native = {
    setPreferredCompactOrientation(landscape) {
      requests.push(landscape);
      return pending || Promise.resolve();
    },
  };
  const modules = {
    react: { useEffect: (callback) => { effect = callback; }, useRef: (initial) => (ref ??= { current: initial }) },
    "react-native": {
      Platform: { OS: platform },
      NativeModules: bridge ? { OrblySystemUI: native } : {},
      AppState: {
        addEventListener(event, callback) {
          assert.equal(event, "change");
          listener = callback;
          return { remove() { listener = undefined; } };
        },
      },
    },
    "expo-screen-orientation": {
      OrientationLock: { LANDSCAPE: "landscape", PORTRAIT_UP: "portrait" },
      async lockAsync(value) { expoRequests.push(value); },
    },
  };
  const exports = {};
  vm.runInNewContext(
    ts.transpileModule(read("components/useActivityOrientation.ts"), {
      compilerOptions: { module: ts.ModuleKind.CommonJS },
    }).outputText,
    { exports, require: (name) => modules[name], console },
  );
  return {
    requests, expoRequests,
    defer() {
      return new Promise((resolve) => {
        pending = new Promise((resume) => resolve(() => { pending = undefined; resume(); }));
      });
    },
    render(landscape) {
      cleanup?.();
      exports.default(landscape);
      cleanup = effect();
    },
    emit(state) { listener?.(state); },
    dispose() { cleanup?.(); },
  };
}

test("Android route preferences go through the adaptive native guard and never fall back to Expo's unguarded lock", async () => {
  const h = orientationHarness("android");
  h.render(true);
  await flush();
  h.render(false);
  await flush();
  h.emit("background");
  h.emit("active");
  await flush();
  assert.deepEqual(h.requests, [true, false, false]);
  assert.deepEqual(h.expoRequests, []);
  h.dispose();

  const preview = orientationHarness("android", false);
  preview.render(true);
  await flush();
  assert.deepEqual(preview.expoRequests, []);
  preview.dispose();
});

test("rapid navigation discards stale queued orientation preferences", async () => {
  const h = orientationHarness("android");
  const release = await h.defer();
  h.render(true);
  await flush();
  h.render(true);
  h.render(false);
  await flush();
  assert.deepEqual(h.requests, [true]);
  release();
  await flush();
  assert.deepEqual(h.requests, [true, false]);
  h.dispose();
});

test("iOS uses the same Expo locks and web sends no orientation requests", async () => {
  const ios = orientationHarness("ios");
  ios.render(true);
  await flush();
  ios.render(false);
  await flush();
  assert.deepEqual(ios.expoRequests, ["landscape", "portrait"]);
  assert.deepEqual(ios.requests, []);
  ios.dispose();

  const web = orientationHarness("web");
  web.render(true);
  web.emit("active");
  await flush();
  assert.deepEqual(web.expoRequests, []);
  assert.deepEqual(web.requests, []);
  web.dispose();
});

test("adaptive tracing uses the window height and fits the canvas, tools and coach without overlap", () => {
  for (const [width, height] of [[240, 440], [320, 240], [360, 640], [412, 820], [400, 300], [400, 600], [600, 900], [800, 1280]]) {
    const l = tracingLayout(width, height);
    const note = `${width}×${height}`;
    assert.equal(l.stacked, true, note);
    assert.ok(l.canvas >= 100, note);
    assert.ok(l.canvasLeft >= 12 && l.canvasLeft + l.canvas <= width - 12, note);
    const canvasY = l.topReserved + (height - l.topReserved - l.bottomReserved - l.canvas) / 2;
    assert.ok(canvasY >= l.topReserved, note);
    assert.ok(canvasY + l.canvas <= l.paletteTop - 16, note);
    assert.ok(l.paletteWidth <= width - 16 && l.paletteTop + l.paletteHeight <= height - 8, note);
    if (l.coachHeight > 0) assert.ok(height - l.coachBottom - l.coachHeight >= canvasY + l.canvas, note);
    assert.ok(l.cardWidth <= width - 32, note);
  }
  assert.equal(tracingLayout(568, 320).stacked, false);
  assert.equal(tracingLayout(844, 390).stacked, false);
});

test("adaptive launch composition separates existing art and loading controls in portrait and short landscape", () => {
  for (const [width, height] of [[230, 460], [360, 640], [412, 820], [590, 900], [800, 1280], [600, 550], [430, 220], [640, 250]]) {
    const l = adaptiveLaunchLayout(width, height);
    const note = `${width}×${height}`;
    const logoBottom = l.logoTop + l.logoWidth * 1086 / 1448;
    const loaderBottom = l.loaderTop + l.trackHeight + 42;
    const mascotLeft = width - l.mascotRight - l.mascotWidth;
    const mascotTop = height - l.mascotBottom - l.mascotWidth * 1374 / 1145;
    assert.ok(l.logoLeft >= 0 && l.logoLeft + l.logoWidth <= width, note);
    assert.ok(l.loaderLeft >= 0 && l.loaderLeft + l.loaderWidth <= width, note);
    assert.ok(l.logoTop >= 0 && logoBottom <= l.loaderTop && loaderBottom <= height, note);
    assert.ok(mascotLeft >= 0 && mascotTop >= 0, note);
    if (width < height * 1.25) assert.ok(loaderBottom <= mascotTop + 0.001, note);
    else assert.ok(Math.max(l.logoLeft + l.logoWidth, l.loaderLeft + l.loaderWidth) <= mascotLeft, note);
  }
});
