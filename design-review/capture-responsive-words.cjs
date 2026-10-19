const assert = require("node:assert/strict");
const { evaluate, settle } = require("./capture-learning.cjs");

async function reviewResponsiveWords(client, device) {
  const report = await evaluate(
    client,
    `(() => {
    const box = (id) => {
      const element = document.querySelector('[data-testid="' + id + '"]');
      if (!element) return null;
      const r = element.getBoundingClientRect();
      return { x: r.x, y: r.y, right: r.right, bottom: r.bottom,
        width: r.width, height: r.height };
    };
    const label = document.querySelector('[data-testid="word-full-label"]');
    return {
      card: box('word-learning-card'), panel: box('word-letter-panel'),
      picture: box('word-picture'), word: box('word-full-label'),
      mascot: box('word-guide-bear'), exit: box('words-exit'),
      previous: box('word-previous'), listen: box('word-listen'), next: box('word-next'),
      tiles: Array.from(document.querySelectorAll('[data-testid^="word-letter-"]'))
        .filter(e => /^word-letter-\\d+$/.test(e.dataset.testid)).map(e => box(e.dataset.testid)),
      text: label?.textContent,
      clipped: label ? label.scrollWidth > label.clientWidth + 2 || label.scrollHeight > label.clientHeight + 2 : true,
      overflow: Math.max(0, document.documentElement.scrollWidth - innerWidth),
      debugVisible: !!document.querySelector('[data-testid="responsive-debug-overlay"]'),
    };
  })()`,
  );
  const note = `${device.width}x${device.height}`;
  assert.equal(report.text, "انگور", note);
  assert.equal(report.clipped, false, `${note}: Urdu fits`);
  assert.equal(report.overflow, 0, note);
  assert.equal(report.debugVisible, false, "debug is opt-in");
  const inside = (box) => {
    assert.ok(box.x >= -1 && box.y >= -1, `${note}: positive origin`);
    assert.ok(
      box.right <= device.width + 1 && box.bottom <= device.height + 1,
      `${note}: viewport fit`,
    );
  };
  for (const box of [
    report.card,
    report.panel,
    report.picture,
    report.word,
    report.exit,
    report.previous,
    report.listen,
    report.next,
  ])
    inside(box);
  assert.ok(Math.abs(report.card.width - report.panel.width) < 1, note);
  assert.ok(Math.abs(report.picture.width - report.picture.height) < 1, note);
  assert.ok(report.card.bottom <= report.panel.y + 1, note);
  assert.ok(report.panel.bottom <= report.next.y + 1, note);
  for (const button of [
    report.exit,
    report.previous,
    report.listen,
    report.next,
  ]) {
    assert.ok(
      button.width >= 48 - 0.1 && button.height >= 48 - 0.1,
      `${note}: touch target`,
    );
  }
  assert.equal(report.tiles.length, 5, note);
  report.tiles.forEach((tile, index) => {
    assert.ok(
      tile.width >= 48 - 0.1 && tile.height >= 48 - 0.1,
      `${note}: tile minimum`,
    );
    assert.ok(
      tile.x >= report.panel.x && tile.right <= report.panel.right + 1,
      note,
    );
    assert.ok(
      tile.y >= report.panel.y && tile.bottom <= report.panel.bottom + 1,
      note,
    );
    const previous = report.tiles[index - 1];
    if (previous && Math.abs(previous.y - tile.y) < 1)
      assert.ok(tile.right < previous.x, `${note}: RTL reading order`);
    else if (previous)
      assert.ok(tile.y > previous.y, `${note}: next row follows logical order`);
  });
  if (report.mascot) {
    inside(report.mascot);
    const overlaps = (a, b) =>
      a.x < b.right && a.right > b.x && a.y < b.bottom && a.bottom > b.y;
    for (const box of [report.card, report.panel, report.next, report.listen])
      assert.equal(
        overlaps(report.mascot, box),
        false,
        `${note}: mascot clearance`,
      );
  }
  return report;
}

async function reviewLiveResize(client, device) {
  const resize = async (size) => {
    await client.send("Emulation.setDeviceMetricsOverride", {
      width: size.width,
      height: size.height,
      deviceScaleFactor: 1,
      mobile: true,
    });
    await settle(client);
  };
  const swapped = { ...device, width: device.height, height: device.width };
  await resize(swapped);
  const rotated = await reviewResponsiveWords(client, swapped);
  await evaluate(
    client,
    `document.querySelector('[data-testid="word-next"]').click()`,
  );
  await settle(client);
  assert.equal(
    await evaluate(
      client,
      `document.querySelector('[data-testid="word-full-label"]').textContent`,
    ),
    "انڈا",
  );
  await resize(device);
  assert.equal(
    await evaluate(
      client,
      `document.querySelector('[data-testid="word-full-label"]').textContent`,
    ),
    "انڈا",
    "resize preserves the current word and component state",
  );
  await evaluate(
    client,
    `document.querySelector('[data-testid="word-previous"]').click()`,
  );
  await settle(client);
  const restored = await reviewResponsiveWords(client, device);
  return { rotated, restored, retainedWordDuringResize: true };
}

module.exports = { reviewResponsiveWords, reviewLiveResize };
