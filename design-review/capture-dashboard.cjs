const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { spawn } = require("node:child_process");

const APP_URL = process.env.APP_URL || "http://127.0.0.1:8081";
const OUTPUT_DIR = path.resolve(
  process.argv[2] || path.join(__dirname, "screenshots", "current"),
);
const CHROME_PATHS = [
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
];
const BASE_DEVICES = [
  { name: "iphone-15", width: 393, height: 852 },
  { name: "pixel-8", width: 412, height: 915 },
];
const RESPONSIVE_DEVICES = [
  { name: "small-phone", width: 320, height: 568 },
  { name: "android-compact", width: 360, height: 800 },
  ...BASE_DEVICES,
  { name: "tablet-portrait", width: 768, height: 1024 },
  { name: "tablet-large", width: 820, height: 1180 },
  { name: "phone-landscape", width: 800, height: 360 },
  { name: "tablet-landscape", width: 1024, height: 768 },
];
const DEVICES =
  process.env.CAPTURE_SET === "all" ? RESPONSIVE_DEVICES : BASE_DEVICES;
const PROFILE_PREFIX = "urdu-dashboard-capture-";
const progress = {
  name: "Little Explorer",
  avatar: "bear",
  age: "3–4",
  onboarded: true,
  stars: 0,
  completed: [],
  stickers: [],
  sound: true,
  motion: false,
  dailyGoal: 5,
  activeDates: [],
};

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function waitForFile(file, timeoutMs = 15000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    if (fs.existsSync(file)) return;
    await wait(100);
  }
  throw new Error(`Timed out waiting for ${file}`);
}

async function waitForJson(url, predicate, timeoutMs = 20000) {
  const deadline = Date.now() + timeoutMs;
  let lastError;
  while (Date.now() < deadline) {
    try {
      const response = await fetch(url);
      const value = await response.json();
      if (!predicate || predicate(value)) return value;
    } catch (error) {
      lastError = error;
    }
    await wait(150);
  }
  throw lastError || new Error(`Timed out waiting for ${url}`);
}

class CdpClient {
  constructor(url) {
    this.socket = new WebSocket(url);
    this.nextId = 1;
    this.pending = new Map();
    this.events = new Map();
  }

  async connect() {
    await new Promise((resolve, reject) => {
      this.socket.addEventListener("open", resolve, { once: true });
      this.socket.addEventListener("error", reject, { once: true });
    });
    this.socket.addEventListener("message", (event) => {
      const message = JSON.parse(event.data);
      if (message.id) {
        const pending = this.pending.get(message.id);
        if (!pending) return;
        this.pending.delete(message.id);
        if (message.error) pending.reject(new Error(message.error.message));
        else pending.resolve(message.result);
        return;
      }
      const listeners = this.events.get(message.method) || [];
      listeners.forEach((listener) => listener(message.params));
      this.events.delete(message.method);
    });
  }

  send(method, params = {}) {
    const id = this.nextId++;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.socket.send(JSON.stringify({ id, method, params }));
    });
  }

  once(method, timeoutMs = 20000) {
    return new Promise((resolve, reject) => {
      const timer = setTimeout(
        () => reject(new Error(`Timed out waiting for ${method}`)),
        timeoutMs,
      );
      this.events.set(method, [
        (params) => {
          clearTimeout(timer);
          resolve(params);
        },
      ]);
    });
  }

  close() {
    this.socket.close();
  }
}

async function settle(client) {
  await client.send("Runtime.evaluate", {
    expression:
      "Promise.all([document.fonts.ready, ...Array.from(document.images).map((image) => image.complete ? Promise.resolve() : new Promise((resolve) => { image.addEventListener('load', resolve, { once: true }); image.addEventListener('error', resolve, { once: true }); }))])",
    awaitPromise: true,
    returnByValue: true,
  });
  await wait(500);
}

async function waitForDashboard(client, timeoutMs = 45000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const result = await client.send("Runtime.evaluate", {
      expression: 'Boolean(document.querySelector("[data-testid=dashboard-content]"))',
      returnByValue: true,
    });
    if (result.result.value) return;
    await wait(250);
  }
  throw new Error("Timed out waiting for the dashboard to replace the loading screen");
}

async function readLayoutAudit(client) {
  const result = await client.send("Runtime.evaluate", {
    expression: `(() => {
      const rect = (testId) => {
        const element = document.querySelector('[data-testid="' + testId + '"]');
        if (!element) return null;
        const value = element.getBoundingClientRect();
        return { left: value.left, top: value.top, right: value.right, bottom: value.bottom, width: value.width, height: value.height };
      };
      const intersectionArea = (first, second) => {
        if (!first || !second) return 0;
        const width = Math.max(0, Math.min(first.right, second.right) - Math.max(first.left, second.left));
        const height = Math.max(0, Math.min(first.bottom, second.bottom) - Math.max(first.top, second.top));
        return width * height;
      };
      const pairs = [
        ['dashboard-topbar-brand', 'dashboard-topbar-actions'],
        ['dashboard-hero-copy', 'dashboard-hero-art'],
        ['path-card-learn-copy', 'path-card-learn-art'],
        ['path-card-learn-copy', 'path-card-learn-arrow'],
        ['path-card-trace-write-copy', 'path-card-trace-write-art'],
        ['path-card-trace-write-copy', 'path-card-trace-write-arrow'],
        ['path-card-games-copy', 'path-card-games-art'],
        ['path-card-games-copy', 'path-card-games-arrow'],
        ['path-card-stories-poems-copy', 'path-card-stories-poems-art'],
        ['path-card-stories-poems-copy', 'path-card-stories-poems-arrow'],
      ];
      const overlaps = pairs
        .map(([firstId, secondId]) => {
          const first = rect(firstId);
          const second = rect(secondId);
          return { firstId, secondId, area: intersectionArea(first, second) };
        })
        .filter((item) => item.area > 1);
      const outOfBounds = Array.from(document.querySelectorAll('[data-testid]'))
        .map((element) => {
          const value = element.getBoundingClientRect();
          return { id: element.getAttribute('data-testid'), left: value.left, right: value.right };
        })
        .filter((item) => item.left < -1 || item.right > window.innerWidth + 1);
      return {
        innerWidth: window.innerWidth,
        innerHeight: window.innerHeight,
        scrollWidth: document.documentElement.scrollWidth,
        horizontalOverflow: Math.max(0, document.documentElement.scrollWidth - window.innerWidth),
        overlaps,
        outOfBounds,
        cards: Array.from(document.querySelectorAll('[data-testid]')).filter(e => /^path-card-(learn|trace-write|games|stories-poems)$/.test(e.dataset.testid)).map(e => {
          const r=e.getBoundingClientRect();
          return { id:e.dataset.testid,width:r.width,height:r.height,clipped:Array.from(e.querySelectorAll('div')).filter(t=>t.childElementCount===0&&t.textContent.trim()).some(t=>t.scrollWidth>t.clientWidth+2||t.scrollHeight>t.clientHeight+2) };
        }),
      };
    })()`,
    returnByValue: true,
  });
  return result.result.value;
}

async function main() {
  const chrome = CHROME_PATHS.find(fs.existsSync);
  if (!chrome) throw new Error("Google Chrome was not found.");

  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  const profileDir = fs.mkdtempSync(path.join(os.tmpdir(), PROFILE_PREFIX));
  const chromeProcess = spawn(
    chrome,
    [
      "--headless=new",
      "--disable-gpu",
      "--disable-extensions",
      "--hide-scrollbars",
      "--remote-debugging-port=0",
      `--user-data-dir=${profileDir}`,
      "--no-first-run",
      "--no-default-browser-check",
      APP_URL,
    ],
    { stdio: "ignore", windowsHide: true },
  );

  try {
    const portFile = path.join(profileDir, "DevToolsActivePort");
    await waitForFile(portFile);
    const [port] = fs.readFileSync(portFile, "utf8").trim().split(/\r?\n/);
    const targetsUrl = `http://127.0.0.1:${port}/json/list`;
    const targets = await waitForJson(
      targetsUrl,
      (items) => items.some((item) => item.type === "page"),
    );
    const page = targets.find((item) => item.type === "page");
    const client = new CdpClient(page.webSocketDebuggerUrl);
    await client.connect();
    await client.send("Page.enable");
    await client.send("Runtime.enable");
    const report = [];

    // Seed progress before application code runs on every reload. Setting storage
    // from the already-mounted onboarding screen can race its persistence effect.
    await client.send("Page.addScriptToEvaluateOnNewDocument", {
      source: `localStorage.setItem("urdu-kids-progress-v1", ${JSON.stringify(JSON.stringify(progress))});`,
    });
    const loadAfterStorage = client.once("Page.loadEventFired");
    await client.send("Page.reload", { ignoreCache: true });
    await loadAfterStorage;

    for (const device of DEVICES) {
      await client.send("Emulation.setDeviceMetricsOverride", {
        width: device.width,
        height: device.height,
        deviceScaleFactor: 1,
        mobile: true,
      });
      const loadAfterResize = client.once("Page.loadEventFired");
      await client.send("Page.reload", { ignoreCache: true });
      await loadAfterResize;
      await settle(client);
      await waitForDashboard(client);
      await settle(client);
      const layoutAudit = await readLayoutAudit(client);
      report.push({ device, ...layoutAudit });
      const result = await client.send("Page.captureScreenshot", {
        format: "png",
        fromSurface: true,
        captureBeyondViewport: false,
      });
      const output = path.join(OUTPUT_DIR, `${device.name}-${device.width}x${device.height}.png`);
      fs.writeFileSync(output, Buffer.from(result.data, "base64"));
      process.stdout.write(`${output}\n`);
      await client.send('Runtime.evaluate',{expression:"document.querySelector('[data-testid=dashboard-path-grid]').scrollIntoView({block:'start'})"});
      await wait(250);
      const cardsImage=await client.send('Page.captureScreenshot',{format:'png',fromSurface:true,captureBeyondViewport:false});
      fs.writeFileSync(path.join(OUTPUT_DIR,`cards-${device.name}-${device.width}x${device.height}.png`),Buffer.from(cardsImage.data,'base64'));
    }

    const reportPath = path.join(OUTPUT_DIR, "layout-audit.json");
    fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));
    const failures = report.flatMap((entry) => {
      const prefix = `${entry.device.name} ${entry.device.width}x${entry.device.height}`;
      return [
        ...(entry.cards.length !== 4 ? [`${prefix}: expected four dashboard cards`] : []),
        ...entry.cards.filter(card=>Math.abs(card.height-entry.cards[0].height)>1||Math.abs(card.width-entry.cards[0].width)>1||card.clipped).map(card=>`${prefix}: ${card.id} has unequal dimensions or clipped copy`),
        ...(entry.horizontalOverflow > 1
          ? [`${prefix}: ${entry.horizontalOverflow}px horizontal overflow`]
          : []),
        ...entry.overlaps.map(
          (item) =>
            `${prefix}: ${item.firstId} overlaps ${item.secondId} by ${item.area.toFixed(1)}px²`,
        ),
        ...entry.outOfBounds.map(
          (item) => `${prefix}: ${item.id} extends outside the viewport`,
        ),
      ];
    });
    if (failures.length) throw new Error(failures.join("\n"));
    process.stdout.write(`${reportPath}\n`);

    client.close();
  } finally {
    chromeProcess.kill();
    await wait(750);
    const tempRoot = `${path.resolve(os.tmpdir())}${path.sep}`;
    const safeProfile =
      path.resolve(profileDir).startsWith(tempRoot) &&
      path.basename(profileDir).startsWith(PROFILE_PREFIX);
    if (safeProfile) {
      try {
        fs.rmSync(profileDir, {
          recursive: true,
          force: true,
          maxRetries: 5,
          retryDelay: 250,
        });
      } catch (error) {
        process.stderr.write(
          `Temporary Chrome profile could not be removed yet: ${error.message}\n`,
        );
      }
    }
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
