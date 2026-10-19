const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');
const vm = require('node:vm');

function render(motion) {
  let effect, started = false, stopped = false;
  const react = { createElement: (_, props) => props, useRef: value => ({current:value}), useEffect: fn => {effect=fn;} };
  const Animated = {
    Value: class { constructor(value) {this.value=value;} setValue(value) {this.value=value;} },
    View: 'AnimatedView',
    timing: (value, config) => ({start() {started=true;value.setValue(config.toValue);},stop() {stopped=true;}}),
  };
  const source=fs.readFileSync(path.join(__dirname,'../components/RouteTransition.tsx'),'utf8');
  const js=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.React,esModuleInterop:true}}).outputText;
  const exports={};
  vm.runInNewContext(js,{exports,require:name=>name==='react'?react:{Animated}});
  const view=exports.default({motion,children:'game'});
  return {view,mount:()=>effect(),started:()=>started,stopped:()=>stopped};
}
test('a preloaded game starts visible and animates only after its view mounts',()=>{
  const h=render(true);
  assert.equal(h.view.style.opacity.value,1);
  assert.equal(h.started(),false);
  const unmount=h.mount();
  assert.equal(h.started(),true);
  assert.equal(h.view.style.opacity.value,1);
  unmount();
  assert.equal(h.stopped(),true);
});
test('motion disabled leaves the game visible without starting an animation',()=>{
  const h=render(false);
  h.mount();
  assert.equal(h.view.style.opacity.value,1);
  assert.equal(h.started(),false);
});
