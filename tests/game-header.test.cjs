require('../scripts/register-typescript.cjs');
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),ts=require('typescript');
const {getGameHeaderLayout}=require('../components/game-header-layout.ts');

test('game headers reserve accessible controls and fit centered progress on phone/tablet layouts',()=>{
  for(const [width,height] of [[280,568],[320,568],[393,852],[568,320],[640,360],[844,390],[952,428],[1024,768]]) {
    for(const total of [3,4,5,8,12]) {
      const l=getGameHeaderLayout(width,height,total);
      assert.ok(l.buttonSize>=48);
      assert.equal(l.height,l.buttonSize+l.inset*2);
      assert.ok(l.progressLeft>=l.padding+l.sideWidth);
      assert.ok(l.progressLeft+l.progressWidth<=width-l.padding-l.sideWidth);
      assert.ok(l.dotSize>0);
      assert.equal(l.progressLeft+l.progressWidth/2,width/2);
    }
  }
});

function header(props) {
  const source=fs.readFileSync(path.join(__dirname,'../components/GameHeader.tsx'),'utf8');
  const js=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.React}}).outputText;
  const exports={};
  vm.runInNewContext(js,{exports,require:name=>{
    if(name==='react')return {default:{createElement:(type,props,...children)=>({type,props,children})}};
    if(name==='react-native')return {View:'View',StyleSheet:{create:x=>x}};
    if(name==='./LessonControls')return {ToyButton:'ToyButton'};
    if(name==='./game-header-layout')return {getGameHeaderLayout};
    throw new Error(name);
  }});
  return exports.default({width:844,height:390,total:12,completed:4,current:4,...props});
}
function nodes(value) {
  if(Array.isArray(value))return value.flatMap(nodes);
  if(!value||typeof value!=='object')return [];
  return [value,...value.children.flatMap(nodes)];
}

test('all games use learning ToyButtons with back, hint, sound in a fixed order',()=>{
  const calls=[];
  const tree=nodes(header({onExit:()=>calls.push('back'),onHint:()=>calls.push('hint'),onSound:()=>calls.push('sound'),hintDisabled:true,hintLabel:'Peek at all the friends',soundLabel:'Turn sound off'}));
  const buttons=tree.filter(n=>n.type==='ToyButton');
  assert.deepEqual(buttons.map(n=>n.props.icon),['arrow-back','bulb-outline','volume-high']);
  assert.ok(buttons.every(n=>n.props.color==='white'&&n.props.width>=48&&n.props.height===n.props.width));
  assert.equal(buttons[1].props.disabled,true);
  assert.equal(buttons[1].props.label,'Peek at all the friends');
  assert.equal(buttons[2].props.label,'Turn sound off');
  buttons.forEach(n=>n.props.onPress());assert.deepEqual(calls,['back','hint','sound']);
});

test('progress conveys completed stages accurately and uses one dot style',()=>{
  const tree=nodes(header({}));
  const progress=tree.find(n=>n.props?.accessibilityRole==='progressbar');
  assert.equal(progress.props.accessibilityValue.now,4);
  assert.equal(progress.props.accessibilityValue.max,12);
  const dots=tree.filter(n=>n.props?.testID?.includes('-dot-'));
  assert.equal(dots.length,12);
  assert.equal(dots.filter(n=>n.props.style.backgroundColor==='#6AAF99').length,4);
  assert.equal(dots.filter(n=>n.props.style.backgroundColor==='#8867C1').length,1);
});

test('progress moves below 48dp controls when a split pane is too narrow',()=>{
  const width=240,height=360,total=12;
  const l=getGameHeaderLayout(width,height,total);
  assert.equal(l.progressInline,false);
  assert.equal(l.buttonSize,48);
  assert.ok(l.progressCenterY-l.dotSize/2>=l.inset+l.buttonSize+l.gap);
  assert.ok(l.progressCenterY+l.dotSize/2<=l.height-l.inset);
  assert.ok(l.progressLeft>=l.padding);
  assert.ok(l.progressLeft+l.progressWidth<=width-l.padding);
  const tree=header({width,height,total,onExit(){},onHint(){},onSound(){}});
  const [controls,progressRow]=tree.children;
  assert.equal(nodes(controls).filter(n=>n.type==='ToyButton').length,3);
  assert.equal(nodes(controls).filter(n=>n.props?.accessibilityRole==='progressbar').length,0);
  assert.equal(nodes(progressRow).filter(n=>n.props?.accessibilityRole==='progressbar').length,1);
});
