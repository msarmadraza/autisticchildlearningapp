const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const assert = require("node:assert/strict");
const { spawn } = require("node:child_process");
const { CdpClient, evaluate, settle, wait } = require("./capture-learning.cjs");
const root = path.resolve(__dirname, "../output/learn-device-screens");

async function main() {
  const profile = fs.mkdtempSync(
    path.join(os.tmpdir(), "learn-gallery-check-"),
  );
  const chrome = spawn(
    "C:/Program Files/Google/Chrome/Application/chrome.exe",
    [
      "--headless=new",
      "--disable-gpu",
      "--hide-scrollbars",
      "--no-first-run",
      "--remote-debugging-port=0",
      `--user-data-dir=${profile}`,
      "http://localhost:8082/",
    ],
    { windowsHide: true, stdio: "ignore" },
  );
  let client;
  try {
    const portFile = path.join(profile, "DevToolsActivePort");
    for (let attempt = 0; !fs.existsSync(portFile) && attempt < 100; attempt++)
      await wait(100);
    const port = fs.readFileSync(portFile, "utf8").split(/\r?\n/)[0];
    const pages = await (
      await fetch(`http://127.0.0.1:${port}/json/list`)
    ).json();
    client = new CdpClient(
      pages.find((p) => p.type === "page").webSocketDebuggerUrl,
    );
    await client.connect();
    await client.send("Page.enable");
    await client.send("Runtime.enable");
    async function load(query, width = 1200, height = 900) {
      await client.send("Emulation.setDeviceMetricsOverride", {
        width,
        height,
        deviceScaleFactor: 1,
        mobile: false,
      });
      const loaded = client.once("Page.loadEventFired");
      await client.send("Page.navigate", {
        url: `http://localhost:8082/${query}`,
      });
      await loaded;
      await evaluate(
        client,
        "[...document.images].forEach(image => image.loading = 'eager')",
      );
      await settle(client);
    }
    const report = [];
    for (const orientation of ["portrait", "landscape"]) {
      await load(`?orientation=${orientation}`);
      const result = await evaluate(
        client,
        `({sections:document.querySelectorAll('main section').length,images:document.querySelectorAll('main img').length,overflow:Math.max(0,document.documentElement.scrollWidth-innerWidth)})`,
      );
      assert.equal(result.sections, 17);
      assert.equal(result.images, 68);
      assert.equal(result.overflow, 0);
      for (const page of JSON.parse(
        fs.readFileSync(path.join(root, "manifest.json")),
      ).pages) {
        await evaluate(
          client,
          `document.getElementById('page').value=${JSON.stringify(page.id)};document.getElementById('page').dispatchEvent(new Event('change'));`,
        );
        await settle(client);
        const images = await evaluate(
          client,
          `[...document.querySelectorAll('main img')].map(i=>({loaded:i.complete&&i.naturalWidth>0,width:i.naturalWidth,height:i.naturalHeight}))`,
        );
        assert.equal(images.length, 4);
        assert.ok(
          images.every((i) => i.loaded),
          `${page.id}: images loaded`,
        );
        report.push({ page: page.id, orientation, images });
      }
      await load(`?page=words&orientation=${orientation}`, 1480, 1000);
      await screenshot(`words-${orientation}-comparison.png`);
      for (const device of ["small", "phone", "large", "tablet"]) {
        await load(
          `?overview=${device}&orientation=${orientation}`,
          1200,
          1400,
        );
        const contentHeight = await evaluate(
          client,
          "Math.ceil(document.documentElement.scrollHeight)",
        );
        await client.send("Emulation.setDeviceMetricsOverride", {
          width: 1200,
          height: contentHeight,
          deviceScaleFactor: 1,
          mobile: false,
        });
        await settle(client);
        await screenshot(`${device}-${orientation}-overview.png`);
      }
    }
    for (const width of [360, 768]) {
      await load("?page=words", width, 900);
      assert.equal(
        await evaluate(
          client,
          "Math.max(0,document.documentElement.scrollWidth-innerWidth)",
        ),
        0,
      );
    }
    fs.writeFileSync(
      path.join(root, "gallery-check.json"),
      JSON.stringify(
        {
          pages: 17,
          screenshots: 136,
          checks: report,
          smallGalleryWidths: [360, 768],
        },
        null,
        2,
      ),
    );
    console.log(
      "Gallery verified: 136 images; every page in both orientations; 8 device overview PNGs.",
    );
    async function screenshot(name) {
      const shot = await client.send("Page.captureScreenshot", {
        format: "png",
        fromSurface: true,
        captureBeyondViewport: false,
      });
      fs.writeFileSync(path.join(root, name), Buffer.from(shot.data, "base64"));
    }
  } finally {
    client?.close();
    chrome.kill();
    await wait(500);
    const target = path.resolve(profile);
    if (
      target.startsWith(path.resolve(os.tmpdir()) + path.sep) &&
      path.basename(target).startsWith("learn-gallery-check-")
    ) {
      try {
        fs.rmSync(target, {
          recursive: true,
          force: true,
          maxRetries: 5,
          retryDelay: 200,
        });
      } catch (error) {
        console.error("Temporary profile cleanup:", error.message);
      }
    }
  }
}
main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
