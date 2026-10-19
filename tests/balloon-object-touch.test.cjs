const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),ts=require('typescript');

function object(active=true) {
  const source=fs.readFileSync(path.join(__dirname,'../components/UrduBalloonPopGame.tsx'),'utf8');
  const start=source.indexOf('function GoldenLearningObject('),end=source.indexOf('export default function UrduBalloonPopGame',start);
  const js=ts.transpileModule('export '+source.slice(start,end),{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.React}}).outputText;
  const values=[],effects=[],timings=[],selections=[];
  const read=v=>typeof v==='number'?v:v.read();
  class Value {
    constructor(v){this.value=v;values.push(this);}
    setValue(v){this.value=v;}
    read(){return this.value;}
    stopAnimation(fn){fn?.(this.value);}
    interpolate({inputRange,outputRange}){return {read:()=>{
      const i=inputRange.findIndex(n=>n>=this.value);
      if(i<=0)return outputRange[Math.max(0,i)];
      const ratio=(this.value-inputRange[i-1])/(inputRange[i]-inputRange[i-1]);
      return typeof outputRange[i]==='number'?outputRange[i-1]+ratio*(outputRange[i]-outputRange[i-1]):outputRange[i];
    }};}
  }
  const animation=()=>({start(){},stop(){}});
  const Animated={Value,View:'AnimatedView',add:(a,b)=>({read:()=>read(a)+read(b)}),sequence:animation,loop:animation,delay:animation,timing:(v,config)=>{timings.push(config);return animation();}};
  const exports={};
  vm.runInNewContext(js,{
    exports,React:{createElement:(type,props,...children)=>({type,props,children})},
    useRef:v=>({current:v}),useState:v=>[v,()=>{}],useEffect:fn=>effects.push(fn),
    Animated,Easing:{linear:x=>x,sin:x=>x,inOut:x=>x},Platform:{OS:'android'},
    Pressable:'Pressable',View:'View',Image:'Image',Ionicons:'Ionicons',styles:{},
  });
  const element=exports.GoldenLearningObject({object:{word:'انار',accessibilityName:'Pomegranate',icon:'nutrition'},source:1,fallbackIcon:'nutrition',targetLetter:'ا',left:100,fieldTop:40,fieldHeight:240,size:80,active,animationsEnabled:true,onSelect:p=>selections.push(p)});
  effects.forEach(fn=>fn());
  return {element,values,timings,selections,press:element.children[0].props.onPressIn};
}
test('a floating object moves its Android layout bounds with its visible image',()=>{
  const h=object();
  h.values[0].setValue(44);h.values[1].setValue(6);h.values[2].setValue(-3);h.values[3].setValue(0);
  const style=h.element.props.style.at(-1);
  assert.equal(style.left.read(),103);assert.equal(style.top.read(),84);
  assert.ok(h.timings.length>0);
  assert.ok(h.timings.every(config=>config.useNativeDriver===false));
});
test('first touch opens the object once at its current position',()=>{
  const h=object();h.values[0].setValue(44);h.values[1].setValue(6);h.values[2].setValue(-3);
  assert.equal(typeof h.press,'function');
  h.press({});h.press({});
  assert.equal(h.selections.length,1);
  assert.equal(h.selections[0].x,143);assert.equal(h.selections[0].y,124);
});
test('inactive floating objects ignore touches',()=>{
  const h=object(false);h.press({});assert.equal(h.selections.length,0);
});

test('the opening gesture cannot dismiss the preview even if its compatibility click is delayed',()=>{
  const source=fs.readFileSync(path.join(__dirname,'../components/UrduBalloonPopGame.tsx'),'utf8');
  const start=source.indexOf('  const dismissObjectFocus ='),end=source.indexOf('  const completeHit =',start);
  const closed=[],canDismiss={current:false};
  const context={Platform:{OS:'web'},objectFocus:{},objectFocusCanDismiss:canDismiss,objectFocusTimer:{current:null},objectFocusAnimation:{current:null},animationsEnabled:false,setObjectFocus:value=>closed.push(value)};
  const js=ts.transpileModule(source.slice(start,end)+'\nthis.dismiss=dismissObjectFocus;',{}).outputText;
  vm.runInNewContext(js,context);
  context.dismiss();assert.equal(closed.length,0);
  context.dismiss({nativeEvent:{detail:1}});assert.equal(closed.length,0);
  canDismiss.current=true;context.dismiss();assert.equal(closed.length,1);assert.equal(closed[0],undefined);
  canDismiss.current=false;context.dismiss({nativeEvent:{detail:0}});
  assert.equal(closed.length,2,'keyboard activation can close the preview without a pointer gesture');
});
