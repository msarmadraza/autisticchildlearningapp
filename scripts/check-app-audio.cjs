require('./register-typescript.cjs');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawn } = require('node:child_process');
const assert = require('node:assert/strict');
const { initialProgress } = require('../data/progress.ts');
const url = process.argv[2];
if (!url) throw new Error('Pass the app preview URL.');
const output = path.resolve('output/audio-integrated-app');
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

class Client {
  constructor(url) { this.socket = new WebSocket(url); this.next = 0; this.pending = new Map(); this.errors = []; }
  async connect() {
    await new Promise((resolve, reject) => { this.socket.addEventListener('open', resolve, { once: true }); this.socket.addEventListener('error', reject, { once: true }); });
    this.socket.addEventListener('message', event => {
      const value = JSON.parse(event.data);
      if (value.id) {
        const pending = this.pending.get(value.id); if (!pending) return;
        this.pending.delete(value.id); clearTimeout(pending.timer);
        value.error ? pending.reject(new Error(value.error.message)) : pending.resolve(value.result);
      } else if (value.method === 'Runtime.exceptionThrown') this.errors.push(value.params.exceptionDetails.exception?.description || value.params.exceptionDetails.text);
    });
  }
  send(method, params = {}) {
    const id = ++this.next;
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => { this.pending.delete(id); reject(new Error('CDP timeout: ' + method)); }, 25000);
      this.pending.set(id, { resolve, reject, timer }); this.socket.send(JSON.stringify({ id, method, params }));
    });
  }
  async evaluate(expression) {
    const value = await this.send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true, userGesture: true });
    if (value.exceptionDetails) throw new Error(value.exceptionDetails.exception?.description || value.exceptionDetails.text);
    return value.result.value;
  }
}
async function until(fn, label, timeout = 20000) {
  const start = Date.now();
  while (Date.now() - start < timeout) { const value = await fn(); if (value) return value; await wait(180); }
  throw new Error('Timed out: ' + label);
}

async function main() {
  const chrome = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe'].find(fs.existsSync);
  if (!chrome) throw new Error('Chrome is not installed.');
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'orbly-audio-check-'));
  const process = spawn(chrome, ['--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check',
    '--remote-debugging-port=0', '--window-size=1100,800', '--user-data-dir=' + profile, 'about:blank'], { stdio: 'ignore', windowsHide: true });
  let client;
  const checks = [];
  try {
    const portFile = path.join(profile, 'DevToolsActivePort');
    await until(() => fs.existsSync(portFile), 'Chrome startup');
    const port = fs.readFileSync(portFile, 'utf8').split(/\r?\n/)[0];
    const pages = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
    client = new Client(pages.find(p => p.type === 'page').webSocketDebuggerUrl);
    await client.connect(); await client.send('Page.enable'); await client.send('Runtime.enable');
    await client.send('Page.addScriptToEvaluateOnNewDocument', { source: `
      localStorage.setItem('urdu-kids-progress-v1', ${JSON.stringify(JSON.stringify({ ...initialProgress, onboarded: true, motion: false }))});
      window.__audioMedia=[];window.__audioFailures=[];const OriginalAudio=window.Audio;
      window.Audio=function(...args){const media=new OriginalAudio(...args);window.__audioMedia.push(media);media.addEventListener('error',()=>window.__audioFailures.push({src:media.src,code:media.error?.code}));return media};
      window.Audio.prototype=OriginalAudio.prototype;
    ` });
    await client.send('Page.navigate', { url });
    await until(() => client.evaluate(`!!document.querySelector('[data-testid="dashboard-content"]')`), 'dashboard');
    assert.equal(await client.evaluate('window.__audioMedia.filter(m=>!m.paused).length'), 0);
    checks.push('No music or effects autoplay before a browser gesture.');
    // A real input event unlocks background audio; no autoplay override flag is used.
    await client.send('Input.dispatchMouseEvent', { type: 'mousePressed', x: 15, y: 15, button: 'left', clickCount: 1 });
    await client.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: 15, y: 15, button: 'left', clickCount: 1 });
    await until(() => client.evaluate('window.__audioMedia.some(m=>m.loop&&!m.paused&&m.currentTime>0)'), 'dashboard music decoding');
    checks.push('Dashboard music decodes, advances, and loops after the first tap.');
    const click = selector => client.evaluate(`(()=>{const e=document.querySelector(${JSON.stringify(selector)});if(!e)return false;e.click();return true})()`);
    assert.ok(await click('[aria-label="Turn sound preference off"]'));
    await until(() => client.evaluate('window.__audioMedia.every(m=>m.paused)'), 'mute stops every player');
    checks.push('Sound-off stops music and effects.');
    assert.ok(await click('[aria-label="Turn sound preference on"]'));
    await until(() => client.evaluate('window.__audioMedia.some(m=>m.loop&&!m.paused)'), 'music after unmute');
    assert.ok(await click('[data-testid="path-card-learn"]'));
    await until(() => client.evaluate(`!!document.querySelector('[data-testid="learning-hub"]')`), 'Learn hub');
    assert.equal(await client.evaluate('window.__audioMedia.some(m=>m.loop&&!m.paused)'), false);
    checks.push('Leaving Home stops dashboard music.');
    assert.ok(await click('[data-testid="learning-card-alphabets"]'));
    await until(() => client.evaluate(`!!document.querySelector('[data-testid="little-letters-board"]')`), 'letter lesson', 30000);
    await until(() => client.evaluate('window.__audioMedia.some(m=>!m.loop&&!m.paused&&m.duration>1)'), 'generated teacher narration');
    assert.ok(await click('[data-testid="letter-card-bay"]'));
    await wait(700);
    assert.ok((await client.evaluate('window.__audioMedia.map(m=>m.src)')).some(src => /02-card-select/.test(src)));
    checks.push('Generated teacher narration and card-selection sound load in the letter lesson.');
    assert.ok(await click('[data-testid="letters-exit"]'));
    await until(() => client.evaluate(`!!document.querySelector('[data-testid="learning-hub"]')`), 'exit lesson');
    await wait(600);
    const goHome = async () => {
      assert.ok(await click('[aria-label="Open navigation menu"]'));
      assert.ok(await click('[aria-label="My world"]'));
      await until(() => client.evaluate(`!!document.querySelector('[data-testid="dashboard-content"]')`), 'return Home');
    };
    const effectLoaded = name => client.evaluate(`window.__audioMedia.some(m=>m.src.includes(${JSON.stringify(name)})&&m.readyState>=2)`);
    assert.ok(await click('[data-testid="learning-card-numbers"]'));
    await until(() => client.evaluate(`!!document.querySelector('[data-testid="little-numbers-board"]')`), 'number lesson', 30000);
    await until(() => effectLoaded('20-count-tick'), 'number highlight tick', 20000);
    assert.ok(await click('[data-testid="numbers-exit"]'));
    await until(() => client.evaluate(`!!document.querySelector('[data-testid="learning-hub"]')`), 'exit numbers');
    checks.push('Number narration and synchronized object-counting tick decode successfully.');
    await goHome();
    assert.ok(await click('[data-testid="path-card-games"]'));
    await until(() => client.evaluate(`!!document.querySelector('[data-testid="game-card-peekaboo-pairs"]')`), 'Games gallery');
    assert.ok(await click('[data-testid="game-card-peekaboo-pairs"]'));
    await until(() => client.evaluate(`!!document.querySelector('[data-testid="memory-card-0"]')`), 'Peekaboo Pairs', 30000);
    assert.ok(await click('[data-testid="memory-card-0"]'));
    await until(() => effectLoaded('11-memory-flip'), 'card-flip effect');
    assert.ok(await click('[data-testid="memory-peek"]'));
    await until(() => effectLoaded('16-hint-reveal'), 'hint effect');
    assert.ok(await click('[data-testid="peekaboo-pairs-back"]'));
    await until(() => client.evaluate(`!!document.querySelector('[data-testid="games-gallery-grid"]')`), 'exit game');
    checks.push('Game card-flip and hint effects decode successfully.');
    await goHome();
    assert.ok(await click('[data-testid="path-card-trace-write"]'));
    await until(() => client.evaluate(`!!document.querySelector('[data-testid="tracing-canvas"]')`), 'Trace & Write', 30000);
    assert.ok(await click('[aria-label="Restart this letter"]'));
    await until(() => effectLoaded('19-erase-reset'), 'trace reset effect');
    assert.ok(await click('[aria-label="Watch how to write"]'));
    await until(() => effectLoaded('16-hint-reveal'), 'trace demonstration effect');
    checks.push('Tracing reset and demonstration controls play the generated effects.');
    const failed = await client.evaluate('window.__audioFailures');
    assert.deepEqual(failed, []);
    assert.deepEqual(client.errors, []);
    checks.push('No audio decoding failures or uncaught browser errors.');
    const capture = await client.send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
    fs.writeFileSync(path.join(output, 'browser-check.png'), Buffer.from(capture.data, 'base64'));
    fs.writeFileSync(path.join(output, 'browser-check.json'), JSON.stringify({ status: 'passed', url, checks }, null, 2));
    console.log(JSON.stringify({ status: 'passed', checks }, null, 2));
  } catch (error) {
    const state = client ? await client.evaluate('({text:document.body.innerText.slice(0,1500),audio:window.__audioMedia?.map(m=>({src:m.src,paused:m.paused,loop:m.loop,time:m.currentTime,ready:m.readyState})),errors:window.__audioFailures})').catch(() => ({})) : {};
    fs.writeFileSync(path.join(output, 'browser-check.json'), JSON.stringify({ status: 'failed', error: error.message, checks, state, exceptions: client?.errors }, null, 2));
    throw error;
  } finally {
    client?.socket.close(); process.kill();
    // This temporary browser profile was created by this script, never a user profile.
    const absolute = path.resolve(profile), base = path.resolve(os.tmpdir()) + path.sep;
    if (absolute.startsWith(base) && path.basename(absolute).startsWith('orbly-audio-check-')) {
      await wait(500); fs.rmSync(absolute, { recursive: true, force: true, maxRetries: 3, retryDelay: 200 });
    }
  }
}
main().catch(error => { console.error(error.message); process.exitCode = 1; });
