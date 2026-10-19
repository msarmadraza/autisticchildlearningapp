require("../scripts/register-typescript.cjs");
const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");
const { tracingLetters } = require("../data/tracing-letters.ts");
const { evaluate, settle, wait } = require("./capture-learning.cjs");

async function geometry(client) {
  return evaluate(
    client,
    `(() => {
    const bounds = (selector) => {
      const e = document.querySelector(selector);
      if (!e) return null;
      const r = e.getBoundingClientRect();
      return { x: r.x, y: r.y, width: r.width, height: r.height, right: r.right, bottom: r.bottom, label: e.getAttribute('aria-label') };
    };
    return {
      canvas: bounds('[data-testid="tracing-canvas"]'),
      mascot: bounds('[data-testid="tracing-mascot"]'),
      palette: bounds('[aria-label="Crayon colors"]'),
      card: bounds('[data-testid="tracing-completion-card"]'),
      stars: document.querySelector('[data-testid="tracing-score-stars"]')?.getAttribute('aria-label'),
      redo: bounds('[data-testid="tracing-redo"]'),
      next: bounds('[data-testid="tracing-next"]'),
      progress: document.querySelector('[role="progressbar"]')?.getAttribute('aria-valuenow'),
      saved: JSON.parse(localStorage.getItem('urdu-kids-progress-v1')),
    };
  })()`,
  );
}

async function complete(client, letter, missedStarts = 0) {
  const { canvas } = await geometry(client);
  assert.ok(canvas);
  const pointer = (type, p) =>
    client.send("Input.dispatchMouseEvent", {
      type,
      x: canvas.x + (p.x / 320) * canvas.width,
      y: canvas.y + (p.y / 320) * canvas.height,
      button: type === "mouseMoved" ? "none" : "left",
      buttons: type === "mouseReleased" ? 0 : 1,
      clickCount: 1,
    });
  for (let i = 0; i < missedStarts; i++) {
    await pointer("mousePressed", { x: 3, y: 3 });
    await pointer("mouseReleased", { x: 3, y: 3 });
  }
  for (const step of letter.steps) {
    await pointer("mousePressed", step.points[0]);
    for (let i = 1; i < step.points.length; i += 3)
      await pointer("mouseMoved", step.points[i]);
    if (step.kind === "stroke") await pointer("mouseMoved", step.points.at(-1));
    await pointer("mouseReleased", step.points.at(-1));
    await wait(40);
  }
  await wait(200);
  const result = await geometry(client);
  assert.ok(
    result.card,
    `${letter.id} should open completion card, progress ${result.progress}`,
  );
  return result;
}

async function click(client, id) {
  const clicked = await evaluate(
    client,
    `(() => { const e = document.querySelector('[data-testid="${id}"]'); if (!e) return false; e.click(); return true; })()`,
  );
  assert.ok(clicked, id);
  await wait(250);
}

async function screenshot(client, outputDir, device, suffix) {
  const shot = await client.send("Page.captureScreenshot", {
    format: "png",
    fromSurface: true,
    captureBeyondViewport: false,
  });
  fs.writeFileSync(
    path.join(
      outputDir,
      `${device.name}-${device.width}x${device.height}-${suffix}.png`,
    ),
    Buffer.from(shot.data, "base64"),
  );
}

async function reviewTracing(client, device, outputDir) {
  const layout = await geometry(client);
  assert.ok(layout.mascot.right < layout.canvas.x);
  assert.ok(layout.canvas.right < layout.palette.x);
  assert.ok(layout.palette.bottom <= device.height);
  const first = await complete(client, tracingLetters[0]);
  assert.equal(first.stars, "3 out of 3 stars");
  assert.ok(
    Math.abs(first.card.x + first.card.width / 2 - device.width / 2) <= 1,
  );
  assert.ok(
    Math.abs(first.card.y + first.card.height / 2 - device.height / 2) <= 1,
  );
  assert.ok(first.card.width <= 380 && first.card.height < device.height - 30);
  for (const button of [first.redo, first.next]) {
    assert.ok(button.width >= 44 && button.height >= 44);
    assert.ok(button.bottom <= first.card.bottom);
  }
  await screenshot(client, outputDir, device, "completion-3-stars");
  await click(client, "tracing-redo");
  assert.equal((await geometry(client)).card, null);
  assert.equal((await geometry(client)).progress, "0");
  const second = await complete(client, tracingLetters[0], 2);
  assert.equal(second.stars, "2 out of 3 stars");
  assert.equal(second.saved.stars, first.saved.stars);
  await screenshot(client, outputDir, device, "completion-2-stars");
  await click(client, "tracing-redo");
  const third = await complete(client, tracingLetters[0], 8);
  assert.equal(third.stars, "1 out of 3 stars");
  assert.equal(third.saved.stars, first.saved.stars);
  await screenshot(client, outputDir, device, "completion-1-star");
  await click(client, "tracing-next");
  const next = await geometry(client);
  assert.equal(next.card, null);
  assert.match(next.canvas.label, /Bay/);
  assert.equal(next.progress, "0");
  const bay = await complete(client, tracingLetters[1]);
  assert.equal(bay.stars, "3 out of 3 stars");
  assert.equal(bay.saved.stars, first.saved.stars + 3);
  await click(client, "tracing-next");
  // Check the final letter routes Next to the letter menu, not a stale card.
  await evaluate(
    client,
    `document.querySelector('[aria-label="Choose a letter"]').click()`,
  );
  await wait(150);
  const finalLetter = tracingLetters.at(-1);
  await click(client, `letter-${finalLetter.id}`);
  await complete(client, finalLetter);
  await click(client, "tracing-next");
  assert.ok(
    await evaluate(
      client,
      `!!document.querySelector('[data-testid="letter-alif"]')`,
    ),
  );
  assert.equal((await geometry(client)).card, null);
  await settle(client);
  return {
    layout,
    first,
    second,
    third,
    next,
    bay,
    finalLetterNextOpensLibrary: true,
  };
}

module.exports = { reviewTracing };
