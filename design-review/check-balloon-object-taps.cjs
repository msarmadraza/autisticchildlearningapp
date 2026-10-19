require('../scripts/register-typescript.cjs');
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),assert=require('node:assert/strict');
const {spawn}=require('node:child_process');
const {CdpClient,evaluate,wait,settle}=require('./capture-learning.cjs');
const {urduBalloonPopRounds}=require('../data/urdu-balloon-pop.ts');
const output=path.resolve(process.argv[2]||'output/dashboard-balloon/balloon');
const moving=process.env.BALLOON_MOTION!=='0';
const width=Number(process.env.BALLOON_WIDTH||844),height=Number(process.env.BALLOON_HEIGHT||390);
async function until(fn,message,timeout=25000) {
  const end=Date.now()+timeout;
  while(Date.now()<end) { const result=await fn();if(result)return result;await wait(80); }
  throw new Error(message);
}
async function touch(client,selector) {
  if(!selector.includes('balloon-pop-object')&&!selector.includes('urdu-balloon-'))
    await evaluate(client,`document.querySelector(${JSON.stringify(selector)})?.scrollIntoView({block:'center'})`);
  const point=await until(()=>evaluate(client,`(() => {
    const e=document.querySelector(${JSON.stringify(selector)});if(!e)return null;
    const r=e.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+Math.min(r.height*.36,r.width*.5);
    if(x<8||x>innerWidth-8||y<8||y>innerHeight-8)return null;
    const hit=document.elementFromPoint(x,y);if(!hit||!e.contains(hit))return null;
    return {x,y};
  })()`),`No visible touch area for ${selector}`);
  await client.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{...point,radiusX:3,radiusY:3,force:1,id:1}]});
  await wait(100);
  await client.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
}
async function main() {
  fs.mkdirSync(output,{recursive:true});
  const profile=fs.mkdtempSync(path.join(os.tmpdir(),'urdu-balloon-taps-'));
  const chrome=spawn('C:/Program Files/Google/Chrome/Application/chrome.exe',['--headless=new','--disable-gpu','--disable-extensions','--hide-scrollbars','--remote-debugging-port=0',`--user-data-dir=${profile}`,'--no-first-run','http://127.0.0.1:8081'],{stdio:'ignore',windowsHide:true});
  let client;
  try {
    const portFile=path.join(profile,'DevToolsActivePort');
    const port=await until(()=>{try{return fs.readFileSync(portFile,'utf8').split(/\r?\n/)[0]||null;}catch{return null;}},'No Chrome debug port');
    const pages=await until(async()=>{try{return await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();}catch{return null;}},'No Chrome page');
    client=new CdpClient(pages.find(p=>p.type==='page').webSocketDebuggerUrl);await client.connect();
    await client.send('Page.enable');await client.send('Runtime.enable');
    const progress={name:'Little Explorer',avatar:'bear',age:'3–4',onboarded:true,stars:0,completed:[],stickers:[],sound:true,motion:moving,dailyGoal:5,activeDates:[]};
    await client.send('Page.addScriptToEvaluateOnNewDocument',{source:`localStorage.setItem('urdu-kids-progress-v1',${JSON.stringify(JSON.stringify(progress))})`});
    await client.send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:true});
    await client.send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1});
    await client.send('Page.reload',{ignoreCache:true});
    await evaluate(client,`window.tapEvents=[]; ['touchstart','touchend','mousedown','mouseup','click'].forEach(type=>document.addEventListener(type,e=>window.tapEvents.push({type,time:performance.now(),target:e.target.closest('[data-testid]')?.getAttribute('data-testid'),focus:!!document.querySelector('[data-testid="balloon-pop-object-focus"]')}),true))`);
    await until(()=>evaluate(client,`!!document.querySelector('[aria-label="Open navigation menu"]')`),'No dashboard navigation',45000);
    // The dashboard menu scrolls within its native-sized drawer.
    await evaluate(client,`document.querySelector('[aria-label="Open navigation menu"]').click()`);
    await wait(250);
    await evaluate(client,`[...document.querySelectorAll('[aria-label="Play time"]')].at(-1).click()`);
    await until(()=>evaluate(client,`!!document.querySelector('[data-testid="game-card-balloon-pop"]')`),'No games gallery');
    await touch(client,'[data-testid="game-card-balloon-pop"]');
    await until(()=>evaluate(client,`!!document.querySelector('[data-testid="urdu-balloon-pop-game"]')`),'No balloon game');
    const report=[];
    for(const round of urduBalloonPopRounds) {
      await until(()=>evaluate(client,`document.querySelector('[data-testid="balloon-pop-object-tap"]')?.getAttribute('aria-label').includes(${JSON.stringify(round.object.word)})`),`No object for ${round.id}`);
      await touch(client,'[data-testid="balloon-pop-object-tap"]');
      await until(()=>evaluate(client,`!!document.querySelector('[data-testid="balloon-pop-object-focus"]')`),`${round.id} did not open after first touch`,3000);
      await wait(moving?520:100);
      const shown=await evaluate(client,`(() => { const e=document.querySelector('[data-testid="balloon-pop-object-focus"]');return {label:e.textContent,opacity:Number(getComputedStyle(e).opacity)};})()`);
      assert.ok(shown.label.includes(round.object.word));assert.ok(shown.opacity>.9);
      const image=await client.send('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});
      fs.writeFileSync(path.join(output,`${round.id}.png`),Buffer.from(image.data,'base64'));
      report.push({id:round.id,word:round.object.word,firstTouchReveal:true,motion:moving});
      process.stdout.write(`${round.id}: first touch opened ${round.object.word}\n`);
      await touch(client,'[data-testid="balloon-pop-object-focus"] [role="button"]');
      await until(()=>evaluate(client,`!document.querySelector('[data-testid="balloon-pop-object-focus"]')`),'Focus did not dismiss');
      // Advance normally by popping three matching balloons.
      for(let hit=0;hit<3;hit++) {
        const selector=`[data-testid^="urdu-balloon-"][aria-label="حرف ${round.target}"]`;
        await touch(client,selector);
        await wait(moving?1400:350);
      }
    }
    fs.writeFileSync(path.join(output,'touch-audit.json'),JSON.stringify({width,height,motion:moving,objects:report},null,2));
    assert.equal(report.length,12);
  } catch(error) {
    if(client) {
      console.error(JSON.stringify(await evaluate(client,`({events:window.tapEvents,body:document.body.innerText,focus:!!document.querySelector('[data-testid="balloon-pop-object-focus"]')})`)));
      const failed=await client.send('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});
      fs.writeFileSync(path.join(output,'failed.png'),Buffer.from(failed.data,'base64'));
    }
    throw error;
  } finally {
    client?.close();chrome.kill();await wait(500);
    if(path.resolve(profile).startsWith(path.resolve(os.tmpdir())+path.sep)&&path.basename(profile).startsWith('urdu-balloon-taps-')) {
      try{fs.rmSync(profile,{recursive:true,force:true,maxRetries:5});}catch{}
    }
  }
}
main().catch(e=>{console.error(e);process.exitCode=1;});
