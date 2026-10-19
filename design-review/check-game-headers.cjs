const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const os = require("node:os");
const { spawn } = require("node:child_process");
const { CdpClient, evaluate, wait, settle } = require("./capture-learning.cjs");

const output = path.resolve(process.argv[2] || "output/game-consistency/headers");
const landscapeSizes = [[568, 320], [640, 360], [844, 390], [952, 428], [1024, 768]];
const generalSizes = [[320, 568], [393, 852], [844, 390]];
const games = [
  { card: "balloon-pop", root: "urdu-balloon-pop-game", header: "balloon-pop-header", back: "balloon-pop-exit", sound: "balloon-pop-sound", hint: "balloon-pop-hint", dots: 12, sizes: landscapeSizes },
  { card: "missing-letter", root: "jor-tor-express-game", header: "jor-tor-header", back: "jor-tor-back", sound: "jor-tor-sound", hint: "jor-tor-hint", dots: 8, sizes: landscapeSizes },
  { card: "letter-match", root: "urdu-letter-match-game", header: "letter-match-header", back: "letter-match-exit", sound: "letter-match-sound", hint: "letter-match-hint", dots: 5, sizes: landscapeSizes },
  { card: "picture-pals", root: "picture-pals-game", header: "picture-pals-header", back: "picture-pals-back", sound: "picture-pals-sound", hint: "picture-pals-hint", dots: 4, sizes: generalSizes },
  { card: "peekaboo-pairs", root: "peekaboo-pairs-game", header: "peekaboo-pairs-header", back: "peekaboo-pairs-back", sound: "peekaboo-pairs-sound", hint: "memory-peek", dots: 3, sizes: generalSizes },
];

async function until(check, message, timeout = 25000) {
  const deadline = Date.now() + timeout;
  while (Date.now() < deadline) {
    const result = await check();
    if (result) return result;
    await wait(100);
  }
  throw new Error(message);
}

async function ready(client, id) {
  await until(() => evaluate(client, `(() => {
    if (document.body.innerText.includes("App couldn't open")) throw new Error("App error screen");
    const e = document.querySelector('[data-testid="${id}"]');
    if (!e) return false;
    for (let p = e; p; p = p.parentElement) {
      const s = getComputedStyle(p);
      if (s.display === 'none' || s.visibility === 'hidden' || Number(s.opacity) < .95) return false;
    }
    const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0;
  })()`), `No visible ${id}`, 45000);
  await settle(client);
}

async function tap(client, id) {
  const point = await until(() => evaluate(client, `(() => {
    const e = document.querySelector('[data-testid="${id}"]');
    if (!e) return null;
    const r = e.getBoundingClientRect(), x = r.x+r.width/2, y = r.y+r.height/2;
    if (x < 0 || x > innerWidth || y < 0 || y > innerHeight) return null;
    const hit = document.elementFromPoint(x,y);
    return hit && e.contains(hit) ? {x,y} : null;
  })()`), `Control is not touchable: ${id}`);
  await client.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ ...point, radiusX: 3, radiusY: 3, force: 1, id: 1 }] });
  await wait(60);
  await client.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await wait(180);
}

async function gallery(client) {
  const hasDrawer=await until(() => evaluate(client, `(() => {
    if(document.querySelector('[aria-label="Open navigation menu"]'))return {drawer:true};
    if(document.querySelector('[aria-label="Play time"]'))return {drawer:false};
    return false;
  })()`), "No dashboard navigation", 45000);
  if(hasDrawer.drawer) {
    await evaluate(client, `document.querySelector('[aria-label="Open navigation menu"]').click()`);
    await wait(220);
  }
  await evaluate(client, `[...document.querySelectorAll('[aria-label="Play time"]')].at(-1).click()`);
  await ready(client, "games-gallery-grid");
}

async function dragCorrectPair(client, pairId) {
  const points=await evaluate(client, `(() => {
    const handle=document.querySelector('[data-testid="letter-match-drag-handle-${pairId}"]');
    const target=document.querySelector('[data-testid="letter-match-object-${pairId}"]');
    if(!handle || !target) throw new Error('Missing matching drag pair');
    const from=handle.getBoundingClientRect(),to=target.getBoundingClientRect();
    return {from:{x:from.x+from.width/2,y:from.y+from.height/2},to:{x:to.x+to.width/2,y:to.y+to.height/2}};
  })()`);
  await client.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{...points.from,radiusX:3,radiusY:3,force:1,id:1}]});
  await wait(100);
  for(let step=1;step<=12;step++) {
    const ratio=step/12;
    await client.send("Input.dispatchTouchEvent",{type:"touchMove",touchPoints:[{x:points.from.x+(points.to.x-points.from.x)*ratio,y:points.from.y+(points.to.y-points.from.y)*ratio,radiusX:3,radiusY:3,force:1,id:1}]});
    await wait(35);
  }
  await client.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
  await until(()=>evaluate(client,`document.querySelector('[data-testid="letter-match-letter-${pairId}"]')?.getAttribute('aria-label').includes(', matched with')`),`Correct touch drag did not match ${pairId}`,6000);
  assert.equal(await evaluate(client,`document.body.innerText.includes("App couldn't open")`),false,"Error after matching drag");
  return {pairId,...points,correctMatch:true};
}

async function readAudit(client, game) {
  return evaluate(client, `(() => {
    const q = id => document.querySelector('[data-testid="'+id+'"]');
    const bounds = e => { const r=e.getBoundingClientRect(); return { x:r.x,y:r.y,width:r.width,height:r.height,right:r.right,bottom:r.bottom }; };
    const item = e => ({id:e.dataset.testid,label:e.getAttribute('aria-label'),...bounds(e),radius:parseFloat(getComputedStyle(e).borderRadius),borderWidth:parseFloat(getComputedStyle(e).borderRightWidth),background:getComputedStyle(e).backgroundColor});
    const header=q(${JSON.stringify(game.header)}), progress=header.querySelector('[role="progressbar"]');
    const dots=[...progress.children].map(item);
    const controls=[...header.querySelectorAll('[role="button"]')].map(item);
    const result={ viewport:{width:innerWidth,height:innerHeight},header:bounds(header),progress:{...bounds(progress),max:progress.hasAttribute('aria-valuemax')?Number(progress.getAttribute('aria-valuemax')):null,value:progress.hasAttribute('aria-valuenow')?Number(progress.getAttribute('aria-valuenow')):null,dots},controls,bodyError:document.body.innerText.includes("App couldn't open"),horizontalOverflow:document.documentElement.scrollWidth-innerWidth };
    if (${JSON.stringify(game.card)} === 'balloon-pop') {
      result.target=bounds(q('balloon-pop-target'));
      result.field=bounds(q('balloon-pop-play-field'));
      result.balloons=[...document.querySelectorAll('[data-testid^="urdu-balloon-"]')].map(item);
    }
    if (${JSON.stringify(game.card)} === 'letter-match') {
      result.board=bounds(q('letter-match-board'));
      result.letters=[...document.querySelectorAll('[data-testid^="letter-match-letter-"]')].map(item);
      result.objects=[...document.querySelectorAll('[data-testid^="letter-match-object-"]')].map(item);
      result.handles=[...document.querySelectorAll('[data-testid^="letter-match-drag-handle-"]')].map(item);
    }
    return result;
  })()`);
}

function overlaps(a, b) {
  return Math.min(a.right, b.right) - Math.max(a.x, b.x) > 1 && Math.min(a.bottom, b.bottom) - Math.max(a.y, b.y) > 1;
}

function assertLayout(audit, game) {
  const { header, progress, viewport, controls } = audit;
  assert.equal(audit.bodyError, false, "App error appeared");
  assert.ok(audit.horizontalOverflow <= 1, "Horizontal page overflow");
  assert.ok(header.x >= -1 && header.y >= -1 && header.right <= viewport.width+1 && header.bottom <= viewport.height+1, "Header outside viewport");
  assert.ok(Math.abs(progress.x+progress.width/2-(header.x+header.width/2)) <= 1, "Progress is not centered");
  assert.equal(progress.dots.length, game.dots, "Incorrect stage count");
  assert.equal(progress.max, game.dots, "Missing accessible progress total");
  assert.equal(progress.value, 0, "Unexpected initial completed progress");
  assert.equal(progress.dots[0].background,"rgb(136, 103, 193)","First stage dot is not current");
  const back=controls.find(control=>control.id===game.back), sound=controls.find(control=>control.id===game.sound), hint=controls.find(control=>control.id===game.hint);
  assert.ok(back && sound, "Missing back/sound controls");
  assert.ok(back.x < header.x+header.width*.2, "Back is not at the left edge");
  assert.ok(sound.right > header.right-24, "Sound is not at the right edge");
  if(game.hint) {
    assert.ok(hint, "Missing hint control");
    assert.ok(hint.right <= sound.x+1, "Hint and sound order differs");
    assert.ok(Math.abs(sound.x-hint.right-8)<=1, "Action spacing differs");
  }
  for(const control of controls) {
    assert.ok(control.width >= 47.9 && control.height >= 47.9, "Control smaller than48dp");
    assert.ok(Math.abs(control.width-control.height)<=1 && control.radius >= control.height/2-1, "Control is not circular");
    assert.ok(control.x>=header.x-1&&control.y>=header.y-1&&control.right<=header.right+1&&control.bottom<=header.bottom+1, "Control outside header");
    assert.equal(overlaps(control,progress),false,"Progress overlaps a control");
  }
  for(let first=0;first<controls.length;first++)for(let second=first+1;second<controls.length;second++)
    assert.equal(overlaps(controls[first],controls[second]),false,"Controls overlap");
  if(audit.target) {
    assert.ok(audit.target.y >= header.bottom+3, "Target crowds header");
    assert.ok(Math.abs(audit.target.x+audit.target.width/2-viewport.width/2)<=1, "Target is not centered");
    assert.ok(audit.field.y >= audit.target.bottom+7, "Playfield crowds target");
    assert.ok(audit.field.bottom<=viewport.height+1,"Playfield outside screen");
    assert.equal(overlaps(audit.field,header),false,"Playfield overlaps toolbar");
  }
  if(audit.board) {
    assert.equal(audit.letters.length,3);assert.equal(audit.objects.length,3);assert.equal(audit.handles.length,3);
    assert.ok(audit.board.y >= header.bottom-1,"Matching board overlaps header");
    assert.ok(audit.board.bottom <= viewport.height+1,"Matching board exceeds screen");
    assert.ok(audit.letters[0].width >= (audit.board.width-30)*.26,"Matching cards remain narrow");
    for(const card of [...audit.letters,...audit.objects]) {
      assert.ok(card.x>=audit.board.x-1&&card.right<=audit.board.right+1&&card.y>=audit.board.y-1&&card.bottom<=audit.board.bottom+1,"Matching card outside board");
      assert.ok(Math.abs(card.width-audit.letters[0].width)<=1 && Math.abs(card.height-audit.letters[0].height)<=1,"Matching cards differ in size");
    }
    for(let i=0;i<3;i++) {
      const handle=audit.handles[i],letter=audit.letters[i];
      assert.ok(Math.abs(handle.x+handle.width/2-(letter.right-letter.borderWidth))<=1,"Drag anchor moved away from letter border");
      assert.ok(Math.abs(handle.y+handle.height/2-(letter.y+letter.height/2))<=1,"Drag anchor vertical alignment differs");
    }
  }
}

async function main() {
  fs.mkdirSync(output,{recursive:true});
  const profile=fs.mkdtempSync(path.join(os.tmpdir(),"urdu-game-headers-"));
  const chrome=spawn("C:/Program Files/Google/Chrome/Application/chrome.exe",["--headless=new","--disable-gpu","--disable-extensions","--hide-scrollbars","--remote-debugging-port=0",`--user-data-dir=${profile}`,"--no-first-run","http://127.0.0.1:8081"],{stdio:"ignore",windowsHide:true});
  let client,currentScenario;
  const report=[];
  try {
    const portFile=path.join(profile,"DevToolsActivePort");
    const port=await until(()=>{try{return fs.readFileSync(portFile,"utf8").split(/\r?\n/)[0]||null;}catch{return null;}},"No Chrome debug port");
    const pages=await until(async()=>{try{return await(await fetch(`http://127.0.0.1:${port}/json/list`)).json();}catch{return null;}},"No Chrome page");
    client=new CdpClient(pages.find(page=>page.type==="page").webSocketDebuggerUrl);await client.connect();
    await client.send("Page.enable");await client.send("Runtime.enable");
    const seededProgress={name:"Little Explorer",avatar:"bear",age:"3–4",onboarded:true,stars:0,completed:[],stickers:[],sound:true,motion:false,dailyGoal:5,activeDates:[]};
    await client.send("Page.addScriptToEvaluateOnNewDocument",{source:`localStorage.setItem('urdu-kids-progress-v1',${JSON.stringify(JSON.stringify(seededProgress))})`});
    await client.send("Emulation.setTouchEmulationEnabled",{enabled:true,maxTouchPoints:1});
    let expected=0;
    for(const game of games)for(const [width,height] of game.sizes) {
      currentScenario=`${game.card}-${width}x${height}`;
      if(process.env.GAME_HEADER_FILTER&&!new RegExp(process.env.GAME_HEADER_FILTER).test(currentScenario))continue;
      expected++;
      await client.send("Emulation.setDeviceMetricsOverride",{width,height,deviceScaleFactor:1,mobile:true});
      await client.send("Page.reload",{ignoreCache:true});
      await gallery(client);
      await evaluate(client,`document.querySelector('[data-testid="game-card-${game.card}"]').click()`);
      await ready(client,game.root);await ready(client,game.header);
      const audit=await readAudit(client,game);
      fs.writeFileSync(path.join(output,`${currentScenario}.json`),JSON.stringify(audit,null,2));
      const image=await client.send("Page.captureScreenshot",{format:"png",captureBeyondViewport:false});
      fs.writeFileSync(path.join(output,`${currentScenario}.png`),Buffer.from(image.data,"base64"));
      assertLayout(audit,game);
      const drags=[];
      if(game.card==="letter-match"&&(width===568||width===844)) {
        drags.push(await dragCorrectPair(client,"alif-pomegranate"));
        if(width===844) {
          drags.push(await dragCorrectPair(client,"bay-cat"));
          drags.push(await dragCorrectPair(client,"pay-kite"));
          await ready(client,"letter-match-letter-tay-butterfly");
          assert.equal(await evaluate(client,`getComputedStyle(document.querySelector('[data-testid="letter-match-header-dot-0"]')).backgroundColor`),"rgb(106, 175, 153)","Completed stage progress did not advance");
        }
        const dragImage=await client.send("Page.captureScreenshot",{format:"png",captureBeyondViewport:false});
        fs.writeFileSync(path.join(output,`${currentScenario}-correct-drag.png`),Buffer.from(dragImage.data,"base64"));
      }
      await tap(client,game.sound);
      if(game.hint) await tap(client,game.hint);
      await tap(client,game.back);
      await ready(client,"games-gallery-grid");
      assert.equal(await evaluate(client,`document.body.innerText.includes("App couldn't open")`),false,"Error after going back");
      report.push({game:game.card,width,height,header:audit.header,progress:audit.progress,controls:audit.controls,balloonTarget:audit.target,balloonField:audit.field,matchingCards:audit.letters,correctTouchDrags:drags,soundTap:true,hintTap:!!game.hint,backToGallery:true});
      fs.writeFileSync(path.join(output,"layout-audit.json"),JSON.stringify({motion:false,scenarios:report},null,2));
      process.stdout.write(`${currentScenario}: consistent header, touch controls and back passed\n`);
    }
    assert.equal(report.length,expected);
  }catch(error) {
    if(client) {
      const details=await evaluate(client,`({text:document.body.innerText,ids:[...document.querySelectorAll('[data-testid]')].map(e=>e.dataset.testid)})`);
      fs.writeFileSync(path.join(output,"failed.json"),JSON.stringify({scenario:currentScenario,error:error.message,...details},null,2));
      const image=await client.send("Page.captureScreenshot",{format:"png",captureBeyondViewport:false});
      fs.writeFileSync(path.join(output,"failed.png"),Buffer.from(image.data,"base64"));
    }
    throw error;
  }finally {
    client?.close();chrome.kill();await wait(500);
    if(path.resolve(profile).startsWith(path.resolve(os.tmpdir())+path.sep)&&path.basename(profile).startsWith("urdu-game-headers-")) {
      try{fs.rmSync(profile,{recursive:true,force:true,maxRetries:5});}catch{}
    }
  }
}

main().catch(error=>{console.error(error);process.exitCode=1;});
