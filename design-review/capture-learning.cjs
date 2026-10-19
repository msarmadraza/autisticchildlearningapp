const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { spawn } = require("node:child_process");

const APP_URL = process.env.APP_URL || "http://127.0.0.1:8081";
const READY_TEXT = process.env.CAPTURE_READY_TEXT || "Choose a lesson";
const NAV_LABEL = process.env.CAPTURE_NAV_LABEL || "Discover";
const LESSON_LABEL = process.env.CAPTURE_LESSON_LABEL;
const LETTER_ID = process.env.CAPTURE_LETTER_ID;
const ITEM_TEST_ID = process.env.CAPTURE_ITEM_TEST_ID;
const OUTPUT_DIR = path.resolve(
  process.argv[2] || path.join(__dirname, "screenshots", "learning-baseline"),
);
const DEFAULT_DEVICES = [
  { name: "iphone-15", width: 393, height: 852 },
  { name: "pixel-8", width: 412, height: 915 },
];
const DEVICES = process.env.CAPTURE_VIEWPORTS
  ? JSON.parse(process.env.CAPTURE_VIEWPORTS)
  : DEFAULT_DEVICES;
const CHROME_PATHS = [
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
];
const PROFILE_PREFIX = "urdu-learning-capture-";
const progress = {
  name: "Little Explorer",
  avatar: "bear",
  age: "3–4",
  onboarded: true,
  stars: 0,
  completed: [],
  stickers: [],
  sound: true,
  motion: process.env.CAPTURE_MOTION === "1",
  dailyGoal: 5,
  activeDates: [],
};

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function waitForFile(file, timeoutMs = 15000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      const content = fs.readFileSync(file, "utf8");
      if (/^\d+\r?\n/.test(content)) return content;
    } catch (error) {
      if (!["ENOENT", "EBUSY", "EPERM"].includes(error.code)) throw error;
    }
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

async function evaluate(client, expression) {
  const result = await client.send("Runtime.evaluate", {
    expression,
    awaitPromise: true,
    returnByValue: true,
  });
  if (result.exceptionDetails) {
    throw new Error(
      result.exceptionDetails.exception?.description ||
        result.exceptionDetails.text ||
        "Browser evaluation failed",
    );
  }
  return result.result.value;
}

async function settle(client) {
  await evaluate(
    client,
    "Promise.all([document.fonts.ready, ...Array.from(document.images).map((image) => image.complete ? Promise.resolve() : new Promise((resolve) => { image.addEventListener('load', resolve, { once: true }); image.addEventListener('error', resolve, { once: true }); }))])",
  );
  await wait(500);
}

async function openLearning(client) {
  const deadline = Date.now() + 15000;
  let opened = false;
  while (!opened && Date.now() < deadline) {
    opened = await evaluate(
      client,
      `(() => {
        if (document.body.innerText.includes(${JSON.stringify(READY_TEXT)})) return true;
        const target = Array.from(document.querySelectorAll('[aria-label]'))
          .find((element) => element.getAttribute('aria-label') === ${JSON.stringify(NAV_LABEL)});
        if (!target) {
          document.querySelector('[aria-label="Open navigation menu"]')?.click();
          return false;
        }
        target.click();
        return true;
      })()`,
    );
    if (!opened) await wait(150);
  }
  if (!opened)
    throw new Error(`The ${NAV_LABEL} navigation item was not found.`);
  await wait(350);
  await settle(client);
}

async function readAudit(client) {
  return evaluate(
    client,
    `(() => {
      const interactive = Array.from(document.querySelectorAll('[role="button"]'))
        .map((element) => {
          const rect = element.getBoundingClientRect();
          return {
            label: element.getAttribute('aria-label') || element.textContent.trim().slice(0, 80),
            width: Math.round(rect.width),
            height: Math.round(rect.height),
          };
        })
        .filter((item) => item.width > 0 && item.height > 0);
      return {
        innerWidth: window.innerWidth,
        innerHeight: window.innerHeight,
        scrollWidth: document.documentElement.scrollWidth,
        scrollHeight: document.documentElement.scrollHeight,
        horizontalOverflow: Math.max(0, document.documentElement.scrollWidth - window.innerWidth),
        shortTouchTargets: interactive.filter((item) => item.width < 44 || item.height < 44),
        interactiveCount: interactive.length,
        visibleText: document.body.innerText,
        activityBackgrounds: Array.from(document.querySelectorAll('[data-testid^="activity-background-"]')).map((element) => {
          const rect = element.getBoundingClientRect();
          const style = getComputedStyle(element);
          return { id: element.dataset.testid, width: rect.width, height: rect.height, left: rect.left, top: rect.top, backgroundSize: style.backgroundSize };
        }),
        learningLabels: Array.from(document.querySelectorAll('[data-testid^="day-label-"], [data-testid^="month-label-"], [data-testid^="jor-tor-glyph-"], [data-testid="jor-tor-instruction"]')).map((element) => {
          const style = getComputedStyle(element);
          const rect = element.getBoundingClientRect();
          return { id: element.dataset.testid, text: element.textContent, fontSize: parseFloat(style.fontSize), width: rect.width, height: rect.height, clipped: element.scrollWidth > element.clientWidth + 2 || element.scrollHeight > element.clientHeight + 2 };
        }),
      };
    })()`,
  );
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
    const portContent = await waitForFile(portFile);
    const [port] = portContent.trim().split(/\r?\n/);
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
      await settle(client);
      await openLearning(client);
      if (LESSON_LABEL) {
        const clicked = await evaluate(
          client,
          `(() => {
          const item = Array.from(document.querySelectorAll('[role="button"]'))
            .find((element) => element.textContent.includes(${JSON.stringify(LESSON_LABEL)}));
          if (!item) return false;
          item.click();
          return true;
        })()`,
        );
        if (!clicked) throw new Error(`Lesson ${LESSON_LABEL} was not found.`);
        await wait(650);
        await settle(client);
      }
      if (ITEM_TEST_ID) {
        const clicked = await evaluate(
          client,
          `(() => {
          const item = document.querySelector('[data-testid=${JSON.stringify(ITEM_TEST_ID)}]');
          if (!item) return false;
          item.click();
          return true;
        })()`,
        );
        if (!clicked) throw new Error(`Item ${ITEM_TEST_ID} was not found.`);
        await wait(500);
        await settle(client);
      }
      if (LETTER_ID) {
        const selected = await evaluate(
          client,
          `(() => {
          const picker = document.querySelector('[data-testid="letter-picker"]');
          if (!picker) return false;
          picker.click();
          return true;
        })()`,
        );
        if (!selected) throw new Error("Letter picker was not found.");
        await wait(200);
        const chosen = await evaluate(
          client,
          `(() => {
          const letter = document.querySelector('[data-testid=${JSON.stringify(`choose-letter-${LETTER_ID}`)}]');
          if (!letter) return false;
          letter.click();
          return true;
        })()`,
        );
        if (!chosen) throw new Error(`Letter ${LETTER_ID} was not found.`);
        await wait(450);
        await settle(client);
      }
      report.push({ device, ...(await readAudit(client)) });
      if (process.env.CAPTURE_LEARN_REVIEW === "1") {
        report[report.length - 1].learn =
          await require("./capture-learn-flow.cjs").reviewLearn(
            client,
            device,
            OUTPUT_DIR,
          );
      }
      if (process.env.CAPTURE_RESPONSIVE_WORDS_REVIEW === "1") {
        report[report.length - 1].responsiveWords =
          await require("./capture-responsive-words.cjs").reviewResponsiveWords(
            client,
            device,
          );
      }
      if (process.env.CAPTURE_RESPONSIVE_WORDS_RESIZE === "1") {
        report[report.length - 1].responsiveResize =
          await require("./capture-responsive-words.cjs").reviewLiveResize(
            client,
            device,
          );
      }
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
      if (process.env.CAPTURE_TRACE_REVIEW === "1") {
        report[report.length - 1].tracing =
          await require("./capture-tracing-flow.cjs").reviewTracing(
            client,
            device,
            OUTPUT_DIR,
          );
      }
      if (process.env.CAPTURE_WORDS_REVIEW === "1") {
        report[report.length - 1].words =
          await require("./capture-words-flow.cjs").reviewWords(
            client,
            device,
            OUTPUT_DIR,
          );
      }
      if (process.env.CAPTURE_GAMES_REVIEW === "1") {
        report[report.length - 1].games =
          await require("./capture-games-flow.cjs").reviewGames(
            client,
            device,
            OUTPUT_DIR,
          );
      }
    }
    const reportPath = path.join(OUTPUT_DIR, "layout-audit.json");
    fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));
    process.stdout.write(`${reportPath}\n`);
    client.close();
  } finally {
    chromeProcess.kill();
    await wait(500);
    const tempRoot = `${path.resolve(os.tmpdir())}${path.sep}`;
    const safeProfile =
      path.resolve(profileDir).startsWith(tempRoot) &&
      path.basename(profileDir).startsWith(PROFILE_PREFIX);
    if (safeProfile) {
      try {
        fs.rmSync(profileDir, { recursive: true, force: true, maxRetries: 5 });
      } catch (error) {
        process.stderr.write(
          `Temporary profile cleanup failed: ${error.message}\n`,
        );
      }
    }
  }
}

module.exports = { evaluate, settle, wait, CdpClient };
if (require.main === module)
  main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });
