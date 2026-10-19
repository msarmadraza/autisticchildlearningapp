const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { spawn } = require("node:child_process");

const APP_URL = process.env.APP_URL || "http://127.0.0.1:8081";
const OUTPUT_DIR = path.resolve(
  process.argv[2] || path.join(__dirname, "screenshots", "stories-current"),
);
const DEVICES = [
  { name: "iphone-15", width: 393, height: 852 },
  { name: "pixel-8", width: 412, height: 915 },
];
const CHROME_PATHS = [
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
];
const PROFILE_PREFIX = "urdu-stories-capture-";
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

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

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
      this.events.delete(message.method);
      listeners.forEach((listener) => listener(message.params));
    });
  }

  send(method, params = {}) {
    return new Promise((resolve, reject) => {
      const id = this.nextId++;
      this.pending.set(id, { resolve, reject });
      this.socket.send(JSON.stringify({ id, method, params }));
    });
  }

  once(method) {
    return new Promise((resolve) => {
      const listeners = this.events.get(method) || [];
      listeners.push(resolve);
      this.events.set(method, listeners);
    });
  }

  close() {
    this.socket.close();
  }
}

async function evaluate(client, expression) {
  const result = await client.send("Runtime.evaluate", {
    expression,
    awaitPromise: true,
    returnByValue: true,
  });
  if (result.exceptionDetails) {
    throw new Error(result.exceptionDetails.text || "Evaluation failed");
  }
  return result.result.value;
}

async function waitForExpression(client, expression, timeoutMs = 20000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    if (await evaluate(client, expression)) return;
    await wait(150);
  }
  throw new Error(`Timed out waiting for: ${expression}`);
}

async function openStories(client) {
  await waitForExpression(
    client,
    'Boolean(document.querySelector("[data-testid=\\"path-card-stories-poems\\"]"))',
  );
  await evaluate(
    client,
    'document.querySelector("[data-testid=\\"path-card-stories-poems\\"]").click(); true',
  );
  await waitForExpression(
    client,
    'Boolean(document.querySelector("[data-testid=\\"story-media-library\\"]"))',
  );
  await evaluate(
    client,
    `Promise.all([
      document.fonts ? document.fonts.ready : Promise.resolve(),
      ...[...document.images].map((image) =>
        image.complete && image.naturalWidth > 0
          ? Promise.resolve()
          : image.decode().catch(() => undefined),
      ),
    ]).then(() => true)`,
  );
  await evaluate(client, "window.scrollTo(0, 0); true");
  await wait(800);
}

async function readAudit(client) {
  return evaluate(
    client,
    `(() => {
      const rect = (selector) => {
        const element = document.querySelector(selector);
        if (!element) return null;
        const value = element.getBoundingClientRect();
        return { x: value.x, y: value.y, width: value.width, height: value.height };
      };
      const touchTargets = [...document.querySelectorAll('[role="button"]')].map((element) => {
        const value = element.getBoundingClientRect();
        return {
          label: element.getAttribute('aria-label') || element.textContent.trim().slice(0, 60),
          width: value.width,
          height: value.height,
        };
      });
      return {
        viewport: { width: innerWidth, height: innerHeight },
        document: {
          width: document.documentElement.scrollWidth,
          height: document.documentElement.scrollHeight,
          horizontalOverflow: Math.max(0, document.documentElement.scrollWidth - innerWidth),
        },
        regions: {
          topbar: rect('[data-testid="dashboard-topbar"]'),
          library: rect('[data-testid="story-media-library"]'),
          poem: rect('[data-testid^="audio-poem-"]'),
          firstStory: rect('[data-testid^="video-story-"]'),
        },
        smallTouchTargets: touchTargets.filter((target) => target.width < 44 || target.height < 44),
        buttonCount: touchTargets.length,
      };
    })()`,
  );
}

async function main() {
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  const chromePath = CHROME_PATHS.find(fs.existsSync);
  if (!chromePath) throw new Error("Google Chrome was not found");
  const profileDir = fs.mkdtempSync(path.join(os.tmpdir(), PROFILE_PREFIX));
  const chrome = spawn(
    chromePath,
    [
      "--headless=new",
      "--disable-gpu",
      "--no-first-run",
      "--remote-debugging-port=0",
      `--user-data-dir=${profileDir}`,
      APP_URL,
    ],
    { stdio: "ignore", windowsHide: true },
  );

  try {
    const portFile = path.join(profileDir, "DevToolsActivePort");
    await waitForFile(portFile);
    const [port] = fs.readFileSync(portFile, "utf8").trim().split(/\r?\n/);
    const targets = await waitForJson(
      `http://127.0.0.1:${port}/json/list`,
      (items) => items.some((item) => item.type === "page"),
    );
    const page = targets.find((item) => item.type === "page");
    const client = new CdpClient(page.webSocketDebuggerUrl);
    await client.connect();
    await client.send("Page.enable");
    await client.send("Runtime.enable");
    await client.send("Page.addScriptToEvaluateOnNewDocument", {
      source: `localStorage.setItem("urdu-kids-progress-v1", ${JSON.stringify(JSON.stringify(progress))});`,
    });

    const report = [];
    for (const device of DEVICES) {
      await client.send("Emulation.setDeviceMetricsOverride", {
        width: device.width,
        height: device.height,
        deviceScaleFactor: 1,
        mobile: true,
      });
      const loaded = client.once("Page.loadEventFired");
      await client.send("Page.reload", { ignoreCache: true });
      await loaded;
      await openStories(client);
      report.push({ device, ...(await readAudit(client)) });
      const screenshot = await client.send("Page.captureScreenshot", {
        format: "png",
        fromSurface: true,
        captureBeyondViewport: false,
      });
      const output = path.join(
        OUTPUT_DIR,
        `${device.name}-${device.width}x${device.height}.png`,
      );
      fs.writeFileSync(output, Buffer.from(screenshot.data, "base64"));
      process.stdout.write(`${output}\n`);
    }
    const reportPath = path.join(OUTPUT_DIR, "layout-audit.json");
    fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));
    process.stdout.write(`${reportPath}\n`);
    client.close();
  } finally {
    chrome.kill();
    await wait(500);
    if (
      path
        .resolve(profileDir)
        .startsWith(`${path.resolve(os.tmpdir())}${path.sep}`) &&
      path.basename(profileDir).startsWith(PROFILE_PREFIX)
    ) {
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
