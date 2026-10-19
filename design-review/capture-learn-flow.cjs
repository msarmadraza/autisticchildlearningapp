require("../scripts/register-typescript.cjs");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { evaluate, settle, wait } = require("./capture-learning.cjs");
const { categories } = require("../data/learning.ts");

async function click(client, id, trusted = false) {
  const found = await evaluate(
    client,
    `(() => {
    const e=document.querySelector('[data-testid='+${JSON.stringify(JSON.stringify(id))}+']');
    if(!e) return null;
    e.scrollIntoView({block:'nearest',inline:'nearest'});
    const r=e.getBoundingClientRect();
    ${trusted ? "" : "e.click();"}
    return {x:r.x+r.width/2,y:r.y+r.height/2};
  })()`,
  );
  assert.ok(found, `Missing ${id}`);
  if (trusted) {
    await client.send("Input.dispatchMouseEvent", {
      type: "mousePressed",
      button: "left",
      buttons: 1,
      clickCount: 1,
      ...found,
    });
    await client.send("Input.dispatchMouseEvent", {
      type: "mouseReleased",
      button: "left",
      buttons: 0,
      clickCount: 1,
      ...found,
    });
  }
  await wait(100);
  await settle(client);
}

async function audit(client, device, label) {
  const r = await evaluate(
    client,
    `(() => {
    const bounds=e=> {const b=e.getBoundingClientRect();return {x:b.x,y:b.y,width:b.width,height:b.height,right:b.right,bottom:b.bottom};};
    const visible=e=>{const b=e.getBoundingClientRect();return b.width>0&&b.height>0&&b.right>0&&b.bottom>0&&b.x<innerWidth&&b.y<innerHeight&&getComputedStyle(e).visibility!=='hidden';};
    const buttons=[...document.querySelectorAll('[role="button"]')].filter(visible).map(e=>({id:e.dataset.testid,label:e.getAttribute('aria-label'),...bounds(e)}));
    const text=[...document.querySelectorAll('[data-testid]')].filter(e=>visible(e)&&/NotoNaskhArabic/.test(getComputedStyle(e).fontFamily)).map(e=>({id:e.dataset.testid,text:e.textContent,clipped:e.scrollWidth>e.clientWidth+2||e.scrollHeight>e.clientHeight+2,...bounds(e)}));
    const canvas=document.querySelector('[data-testid="screen-stage-canvas"]');
    const stage=canvas?{...bounds(canvas),transform:getComputedStyle(canvas).transform}:null;
    return {buttons,text,stage,overflow:Math.max(0,document.documentElement.scrollWidth-innerWidth),debug:!!document.querySelector('[data-testid="responsive-debug-overlay"]'),rotation:!!document.querySelector('[data-testid="rotate-prompt"]')};
  })()`,
  );
  assert.equal(r.overflow, 0, `${label}: horizontal overflow`);
  assert.equal(r.debug, false);
  assert.equal(r.rotation, false, `${label}: portrait presentation`);
  if (label !== "menu") assert.ok(r.stage, `${label}: mounted learning canvas`);
  if (r.stage) {
    assert.ok(
      r.stage.x >= -1 &&
        r.stage.y >= -1 &&
        r.stage.right <= device.width + 1 &&
        r.stage.bottom <= device.height + 1,
      `${label}: canvas fit ${JSON.stringify(r.stage)}`,
    );
  }
  for (const b of r.buttons) {
    assert.ok(
      b.width >= 47.8 && b.height >= 47.8,
      `${label}: target ${b.id || b.label} ${b.width}x${b.height}`,
    );
    // Off-screen shelf/selector items are intentionally scrollable. Core controls stay inside.
    if (/exit$|-(?:listen|next|previous|picker)$|^quiz-/.test(b.id || ""))
      assert.ok(
        b.x >= -1 &&
          b.y >= -1 &&
          b.right <= device.width + 1 &&
          b.bottom <= device.height + 1,
        `${label}: control bounds ${b.id}`,
      );
  }
  for (const t of r.text)
    assert.equal(t.clipped, false, `${label}: Urdu clipping ${t.id} ${t.text}`);
  if (process.env.CAPTURE_LETTER_CLEARANCE === "1") {
    const picker = r.buttons.find((b) => b.id === "letter-picker");
    if (picker)
      for (const button of r.buttons.filter((b) => b !== picker)) {
        const overlapWidth =
          Math.min(picker.right, button.right) - Math.max(picker.x, button.x);
        const overlapHeight =
          Math.min(picker.bottom, button.bottom) - Math.max(picker.y, button.y);
        assert.ok(
          overlapWidth <= 0.5 || overlapHeight <= 0.5,
          `${label}: picker overlaps ${button.id || button.label}`,
        );
      }
  }
  return r;
}

async function screenshot(client, directory, device, label) {
  // The Expo refresh indicator is development tooling outside the app UI.
  await evaluate(
    client,
    `document.querySelectorAll('.__expo_fast_refresh').forEach(element => element.style.visibility = 'hidden')`,
  );
  const shot = await client.send("Page.captureScreenshot", {
    format: "png",
    fromSurface: true,
    captureBeyondViewport: false,
  });
  fs.writeFileSync(
    path.join(
      directory,
      `${device.name}-${device.width}x${device.height}-${label}.png`,
    ),
    Buffer.from(shot.data, "base64"),
  );
}

async function reviewResize(client, device, label) {
  const selected = () =>
    evaluate(
      client,
      `(() => {
    const stage=document.querySelector('[data-testid="screen-stage-canvas"]');
    return [...stage.querySelectorAll('[role="button"]')].filter(e=>e.getAttribute('aria-selected')==='true'||/^Current /.test(e.getAttribute('aria-label')||'')).map(e=>e.dataset.testid).sort();
  })()`,
    );
  const originalSelection = await selected();
  const rotated = { ...device, width: device.height, height: device.width };
  await client.send("Emulation.setDeviceMetricsOverride", {
    width: rotated.width,
    height: rotated.height,
    deviceScaleFactor: 1,
    mobile: true,
  });
  await settle(client);
  const resized = await audit(client, rotated, `${label}-resized`);
  assert.deepEqual(
    await selected(),
    originalSelection,
    `${label}: selected item survives rotation`,
  );
  await client.send("Emulation.setDeviceMetricsOverride", {
    width: device.width,
    height: device.height,
    deviceScaleFactor: 1,
    mobile: true,
  });
  await settle(client);
  const restored = await audit(client, device, `${label}-restored`);
  assert.deepEqual(
    await selected(),
    originalSelection,
    `${label}: selected item survives restoration`,
  );
  return { resized, restored };
}

async function reviewLearn(client, device, directory) {
  const report = { menu: await audit(client, device, "menu"), lessons: [] };
  if (process.env.CAPTURE_LEARN_OUTPUTS === "1")
    await screenshot(client, directory, device, "menu");
  const interactions = process.env.CAPTURE_LEARN_INTERACTIONS === "1";
  const requestedCategories = process.env.CAPTURE_LEARN_CATEGORIES?.split(",");
  const reviewedCategories = requestedCategories
    ? categories.filter((c) => requestedCategories.includes(c.id))
    : categories;
  for (const category of reviewedCategories) {
    if (
      process.env.CAPTURE_LEARN_OUTPUTS === "1" &&
      report.lessons.length === 0
    ) {
      await evaluate(
        client,
        `document.querySelector('[data-testid="learning-card-${category.id}"]').click()`,
      );
      const loadingDeadline = Date.now() + 500;
      while (
        !(await evaluate(
          client,
          `!!document.querySelector('[data-testid="activity-loading-screen"]')`,
        )) &&
        Date.now() < loadingDeadline
      )
        await wait(10);
      if (
        await evaluate(
          client,
          `!!document.querySelector('[data-testid="activity-loading-screen"]')`,
        )
      )
        await screenshot(client, directory, device, "loading");
    } else {
      await click(client, `learning-card-${category.id}`);
    }
    const readyDeadline = Date.now() + 20000;
    const boardId = `little-${category.id === "alphabets" ? "letters" : category.id}-board`;
    while (
      !(await evaluate(
        client,
        `!!document.querySelector('[data-testid="${boardId}"]')`,
      )) &&
      Date.now() < readyDeadline
    )
      await wait(100);
    await settle(client);
    const lesson = {
      id: category.id,
      initial: await audit(client, device, category.id),
    };
    await screenshot(client, directory, device, category.id);
    if (process.env.CAPTURE_LEARN_RESIZE === "1")
      lesson.resize = await reviewResize(client, device, category.id);
    if (interactions) {
      if (category.id === "alphabets") {
        await click(client, "letter-picker");
        lesson.library = await audit(client, device, "letter-library");
        await screenshot(client, directory, device, "letter-library");
        const last = await evaluate(
          client,
          `[...document.querySelectorAll('[data-testid^="choose-letter-"]')].at(-1)?.dataset.testid`,
        );
        await click(client, last);
        lesson.last = await audit(client, device, "last-letter");
      } else if (category.id === "numbers") {
        // Advance the window to expose all ten numerals before the matching game.
        for (let n = 1; n < category.items.length; n++)
          await click(client, "number-next");
        lesson.last = await audit(client, device, "last-number");
      } else if (category.id === "words") {
        await click(client, "word-listen", true);
        await wait(300);
        assert.match(
          await evaluate(
            client,
            `document.querySelector('[data-testid="word-listen"]').getAttribute('aria-label')`,
          ),
          /Stop/,
        );
        await click(client, "word-listen", true);
        for (let n = 1; n < category.items.length; n++)
          await click(client, "word-next");
        lesson.last = await audit(client, device, "last-word");
      } else {
        const prefix = {
          colors: "color",
          animals: "animal",
          body: "body",
          days: "day",
          months: "month",
        }[category.id];
        const cards = await evaluate(
          client,
          `[...document.querySelectorAll('[data-testid^="${prefix}-card-"]')].map(e=>e.dataset.testid)`,
        );
        for (const card of cards) {
          await click(client, card);
          await audit(client, device, card);
        }
        lesson.visited = cards.length;
      }
      if (["alphabets", "numbers", "words"].includes(category.id)) {
        await click(
          client,
          {
            alphabets: "letter-next",
            numbers: "number-next",
            words: "word-next",
          }[category.id],
        );
        lesson.quiz = await audit(client, device, `${category.id}-quiz`);
        await screenshot(client, directory, device, `${category.id}-quiz`);
        await click(client, "quiz-choice-1");
        assert.ok(
          await evaluate(
            client,
            `!!document.querySelector('[aria-label="Try another picture"]')`,
          ),
        );
        await click(client, "quiz-choice-0");
        lesson.success = await audit(client, device, `${category.id}-success`);
        if (process.env.CAPTURE_LEARN_OUTPUTS === "1")
          await screenshot(client, directory, device, `${category.id}-success`);
        await click(client, "quiz-finish");
      } else await click(client, `${category.id}-exit`);
    } else
      await click(
        client,
        `${category.id === "alphabets" ? "letters" : category.id}-exit`,
      );
    const menuDeadline = Date.now() + 20000;
    while (
      !(await evaluate(
        client,
        `!!document.querySelector('[data-testid="learning-hub"]')`,
      )) &&
      Date.now() < menuDeadline
    )
      await wait(100);
    assert.ok(
      await evaluate(
        client,
        `!!document.querySelector('[data-testid="learning-hub"]')`,
      ),
      `${category.id}: exit`,
    );
    report.lessons.push(lesson);
  }
  if (interactions) {
    report.progress = await evaluate(
      client,
      `JSON.parse(localStorage.getItem('urdu-kids-progress-v1'))`,
    );
    assert.equal(
      report.progress.completed.filter((id) => id.startsWith("lesson-")).length,
      reviewedCategories.length,
      "all Learn completion paths saved",
    );
    assert.equal(
      report.progress.stars,
      reviewedCategories.length * 3,
      "once-only rewards",
    );
  }
  return report;
}
module.exports = { reviewLearn, audit, click };
