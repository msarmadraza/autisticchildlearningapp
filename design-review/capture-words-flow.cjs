require("../scripts/register-typescript.cjs");
const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");
const { littleWords } = require("../data/little-words.ts");
const { evaluate, wait, settle } = require("./capture-learning.cjs");

async function audit(client) {
  return evaluate(
    client,
    `(() => {
    const bounds = (id) => {
      const e = document.querySelector('[data-testid="' + id + '"]');
      if (!e) return null;
      const r = e.getBoundingClientRect();
      return { x: r.x, y: r.y, width: r.width, height: r.height, right: r.right, bottom: r.bottom, label: e.getAttribute('aria-label') };
    };
    const label = document.querySelector('[data-testid="word-full-label"]');
    return {
      mascot: bounds('word-guide-bear'), card: bounds('word-learning-card'), picture: bounds('word-picture'), word: bounds('word-full-label'),
      panel: bounds('word-letter-panel'), exit: bounds('words-exit'), previous: bounds('word-previous'), listen: bounds('word-listen'), next: bounds('word-next'),
      text: label.textContent, fontSize: parseFloat(getComputedStyle(label).fontSize),
      clipped: label.scrollWidth > label.clientWidth + 2 || label.scrollHeight > label.clientHeight + 2,
      tiles: Array.from(document.querySelectorAll('[data-testid^="word-letter-"]')).filter(e => /^word-letter-\\d+$/.test(e.dataset.testid)).map(e => { const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: r.height, right: r.right, bottom: r.bottom }; }),
      overflow: Math.max(0, document.documentElement.scrollWidth - innerWidth),
    };
  })()`,
  );
}
async function click(client, id, trusted = false) {
  if (trusted) {
    const r = await evaluate(
      client,
      `(() => { const r = document.querySelector('[data-testid="${id}"]').getBoundingClientRect(); return { x: r.x + r.width/2, y: r.y + r.height/2 }; })()`,
    );
    await client.send("Input.dispatchMouseEvent", {
      type: "mousePressed",
      button: "left",
      buttons: 1,
      clickCount: 1,
      ...r,
    });
    await client.send("Input.dispatchMouseEvent", {
      type: "mouseReleased",
      button: "left",
      buttons: 0,
      clickCount: 1,
      ...r,
    });
  } else
    await evaluate(
      client,
      `document.querySelector('[data-testid="${id}"]').click()`,
    );
  await wait(180);
}
async function reviewWords(client, device, outputDir) {
  const report = [];
  for (const [i, word] of littleWords.entries()) {
    await settle(client);
    const r = await audit(client);
    assert.equal(r.text, word.urdu);
    assert.equal(r.clipped, false, `${word.id} clipped`);
    assert.equal(r.overflow, 0);
    assert.ok(r.fontSize >= (device.width < 480 ? 28 : 40));
    assert.ok(r.mascot.width > 40 && r.mascot.height > 90);
    assert.ok(r.card.width <= 1120);
    assert.ok(Math.abs(r.card.width - r.panel.width) <= 1);
    assert.ok(Math.abs(r.picture.width - r.picture.height) <= 1);
    assert.ok((r.mascot.right < r.card.x || r.mascot.bottom <= r.card.y) && r.mascot.bottom <= device.height);
    assert.ok(r.exit.x >= 0 && r.exit.y >= 0);
    assert.ok(r.exit.bottom <= r.card.y || r.exit.right < r.card.x);
    assert.ok(r.word.right <= r.card.right && r.picture.right < r.word.x);
    assert.ok(r.card.bottom <= r.panel.y);
    assert.equal(r.tiles.length, word.letters.length);
    for (const [n, tile] of r.tiles.entries()) {
      assert.ok(tile.x >= r.panel.x && tile.right <= r.panel.right);
      assert.ok(tile.y >= r.panel.y && tile.bottom <= r.panel.bottom);
      if (n)
        assert.ok(
          tile.right < r.tiles[n - 1].x,
          "letters read from right to left",
        );
    }
    for (const button of [r.previous, r.listen, r.next]) {
      assert.ok(button.width >= 48 - 0.1 && button.height >= 48 - 0.1);
      assert.ok(button.y >= r.panel.bottom && button.bottom <= device.height);
      assert.ok(button.x >= r.card.x && button.right <= r.card.right + 1);
    }
    report.push({ id: word.id, ...r });
    if (i === 10 || i === 11) {
      const shot = await client.send("Page.captureScreenshot", {
        format: "png",
        fromSurface: true,
        captureBeyondViewport: false,
      });
      fs.writeFileSync(
        path.join(
          outputDir,
          `${device.name}-${device.width}x${device.height}-${word.id}.png`,
        ),
        Buffer.from(shot.data, "base64"),
      );
    }
    if (i < littleWords.length - 1) await click(client, "word-next");
  }
  assert.equal(report.at(-1).next.label, "Play word matching game");
  for (let i = 0; i < littleWords.length - 1; i++)
    await click(client, "word-previous");
  assert.equal((await audit(client)).text, littleWords[0].urdu);
  assert.ok(
    await evaluate(
      client,
      `document.querySelector('[data-testid="word-previous"]').getAttribute('aria-disabled') === 'true'`,
    ),
  );
  await click(client, "word-listen", true);
  await wait(700);
  assert.equal((await audit(client)).listen.label, "Stop narration");
  await click(client, "word-listen", true);
  assert.match((await audit(client)).listen.label, /^Replay/);
  await click(client, "word-next");
  await click(client, "word-previous");
  assert.equal((await audit(client)).text, littleWords[0].urdu);
  await click(client, "words-exit");
  assert.ok(
    await evaluate(
      client,
      `!document.querySelector('[data-testid="little-words-board"]') && document.body.innerText.includes('Choose a lesson')`,
    ),
  );
  return { lessons: report, navigationAndAudioPassed: true, exitPassed: true };
}
module.exports = { reviewWords };
