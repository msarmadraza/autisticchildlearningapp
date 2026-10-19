const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { evaluate, wait, settle } = require('./capture-learning.cjs');

async function click(client, selector) {
  const point = await evaluate(client, `(() => {
    const e = document.querySelector(${JSON.stringify(selector)});
    if (!e) throw new Error('Missing control: ' + ${JSON.stringify(selector)});
    e.scrollIntoView({block:'center'});
    const r = e.getBoundingClientRect(); return {x:r.x+r.width/2,y:r.y+r.height/2};
  })()`);
  for (const type of ['mousePressed','mouseReleased'])
    await client.send('Input.dispatchMouseEvent', {type,button:'left',buttons:type==='mousePressed'?1:0,clickCount:1,...point});
  await wait(160);
}
async function ready(client, id) {
  for (let i = 0; i < 80; i++) {
    if (await evaluate(client, `!!document.querySelector('[data-testid="${id}"]')`)) {
      await settle(client);
      const shown = await evaluate(client, `(() => {
        const e=document.querySelector('[data-testid="${id}"]');
        for (let p=e;p;p=p.parentElement) { const s=getComputedStyle(p); if(s.display==='none'||s.visibility==='hidden'||Number(s.opacity)<.95)return false; }
        const r=e.getBoundingClientRect(); return r.width>0&&r.height>0;
      })()`);
      if (shown) return;
    }
    const error = await evaluate(client, `document.body.innerText.includes("App couldn't open")`);
    assert.equal(error, false, 'App error during game navigation');
    await wait(150);
  }
  const details=await evaluate(client, `({text:document.body.innerText.slice(0,1800),ids:[...document.querySelectorAll('[data-testid]')].map(e=>e.dataset.testid)})`);
  throw new Error(`Game did not become visible: ${id}. ${JSON.stringify(details)}`);
}
async function reviewGames(client, device, outputDir) {
  const cards = await evaluate(client, `(() => {
    const grid=document.querySelector('[data-testid="games-gallery-grid"]');
    return [...grid.children].map(e=>{const r=e.getBoundingClientRect(); return {id:e.dataset.testid,width:r.width,height:r.height,text:e.textContent,clipped:[...e.querySelectorAll('div')].filter(t=>t.childElementCount===0&&t.textContent.trim()).some(t=>t.scrollWidth>t.clientWidth+2||t.scrollHeight>t.clientHeight+2)};});
  })()`);
  assert.equal(cards.length,4);
  for (const card of cards) {
    assert.ok(Math.abs(card.width-cards[0].width)<2,'Game widths differ');
    assert.ok(Math.abs(card.height-cards[0].height)<2,'Game heights differ');
    assert.equal(card.clipped,false,'Game title clipped');
    if(device.width>=360&&device.width<=412) assert.ok(card.height<card.width*1.5,'Phone game cards are too tall');
    assert.doesNotMatch(card.text,/Build an Urdu|Pair letters|Find the matching|Remember and/);
  }
  assert.equal(await evaluate(client, `document.body.innerText.includes('No timers. No losing.')`),false);
  await evaluate(client, `document.querySelector('[data-testid="games-gallery-grid"]').scrollIntoView({block:'center'})`);
  const image=await client.send('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});
  fs.writeFileSync(path.join(outputDir,`games-cards-${device.width}x${device.height}.png`),Buffer.from(image.data,'base64'));

  for (const [card,root,landscape] of [
    ['missing-letter','jor-tor-express-game',true],
    ['letter-match','urdu-letter-match-game',true],
    ['picture-pals','picture-pals-game',false],
    ['peekaboo-pairs','peekaboo-pairs-game',false],
  ]) {
    if(landscape) await client.send('Emulation.setDeviceMetricsOverride',{width:Math.max(device.width,device.height),height:Math.min(device.width,device.height),deviceScaleFactor:1,mobile:true});
    await settle(client);
    await click(client,`[data-testid="game-card-${card}"]`);
    await ready(client,root);
    if(card==='picture-pals') {
      // A wrong answer stays playable; every correct answer advances.
      await click(client,'[data-testid="picture-choice-1"]');
      for(const answer of [0,1,2,1]) {
        await click(client,`[data-testid="picture-choice-${answer}"]`);
        const next=await evaluate(client, `(() => {const e=[...document.querySelectorAll('[role="button"]')].find(e=>e.textContent.includes('Another little friend!'));if(e){e.click();return true;}return false;})()`);
        if(next) await wait(200);
      }
      assert.equal(await evaluate(client, `document.body.innerText.includes('My happy star!')`),true);
    }
    if(card==='peekaboo-pairs') {
      await click(client,'[data-testid="memory-peek"]');
      await wait(1900);
      for(const [first,second] of [[0,4],[1,3],[2,5]]) {
        await click(client,`[data-testid="memory-card-${first}"]`);
        await click(client,`[data-testid="memory-card-${second}"]`);
        await wait(600);
      }
      assert.equal(await evaluate(client, `document.body.innerText.includes('My happy star!')`),true);
    }
    const screenshot=await client.send('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});
    fs.writeFileSync(path.join(outputDir,`${card}-${device.width}x${device.height}.png`),Buffer.from(screenshot.data,'base64'));
    await click(client,'[aria-label="Go back"], [aria-label="Back to games"], [aria-label="Go back to games"]');
    await ready(client,'games-gallery-grid');
    // Enter and leave again while the opening narration is still starting.
    await click(client,`[data-testid="game-card-${card}"]`);
    await ready(client,root);
    await click(client,'[aria-label="Go back"], [aria-label="Back to games"], [aria-label="Go back to games"]');
    await ready(client,'games-gallery-grid');
    await client.send('Emulation.setDeviceMetricsOverride',{width:device.width,height:device.height,deviceScaleFactor:1,mobile:true});
    await settle(client);
  }
  return {cards,navigationPassed:true,picturePalsCompletionPassed:true,peekabooCompletionPassed:true,motionEnabled:true};
}
module.exports={reviewGames};
