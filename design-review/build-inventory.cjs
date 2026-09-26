/* Reads PNGs without modifying them. Writes the review inventory only. */
const fs = require('node:fs');
const path = require('node:path');
const zlib = require('node:zlib');
const crypto = require('node:crypto');
const root = path.resolve(__dirname, '..');
const base = path.join(root, 'assets/review-v2');
function inspectPng(file) {
  const buf = fs.readFileSync(file), width = buf.readUInt32BE(16), height = buf.readUInt32BE(20), depth = buf[24], color = buf[25];
  const info = {width,height,alpha:false,bytes:buf.length,sha256:crypto.createHash('sha256').update(buf).digest('hex')};
  if (color !== 6 || depth !== 8 || buf[28] !== 0) return info;
  const chunks = [];
  for (let p = 8; p < buf.length;) { const size = buf.readUInt32BE(p), type = buf.toString('ascii',p+4,p+8); if(type === 'IDAT') chunks.push(buf.subarray(p+8,p+8+size)); p += size+12; }
  const raw = zlib.inflateSync(Buffer.concat(chunks)), stride = width*4;
  let previous = Buffer.alloc(stride), cursor = 0, zero = 0, min = 255, max = 0;
  const paeth = (a,b,c) => { const p = a+b-c, pa = Math.abs(p-a), pb = Math.abs(p-b), pc = Math.abs(p-c); return pa<=pb && pa<=pc ? a : pb<=pc ? b : c; };
  for(let y=0;y<height;y++) { const filter=raw[cursor++], row=Buffer.alloc(stride); for(let x=0;x<stride;x++) { const left=x>=4?row[x-4]:0, up=previous[x], ul=x>=4?previous[x-4]:0; row[x]=(raw[cursor++]+(filter===1?left:filter===2?up:filter===3?Math.floor((left+up)/2):filter===4?paeth(left,up,ul):0))&255; if(x%4===3) { const a=row[x]; min=Math.min(min,a); max=Math.max(max,a); if(a===0) zero++; } } previous=row; }
  return {...info,alpha:min===0 && max>0,alphaMin:min,alphaMax:max,transparentPercent:Math.round(zero/(width*height)*1000)/10};
}
const all = [];
for(const group of ['mascots','categories','scenes','graphics','controls','library']) {
  const manifest = path.join(base,group,'manifest.json');
  if(!fs.existsSync(manifest)) continue;
  const entries = JSON.parse(fs.readFileSync(manifest,'utf8').replace(/^\uFEFF/,''));
  const supplemental = path.join(base,group,'supplemental-manifest.json');
  if(fs.existsSync(supplemental)) entries.push(...JSON.parse(fs.readFileSync(supplemental,'utf8').replace(/^\uFEFF/,'')));
  for(const entry of entries) {
    const rel = entry.file.startsWith('assets/') ? entry.file : 'assets/review-v2/'+entry.file;
    const abs = path.resolve(root,rel);
    if(!abs.startsWith(base+path.sep)) throw new Error('Asset outside review directory: '+rel);
    if(!fs.existsSync(abs)) throw new Error('Missing '+rel);
    all.push({...entry,file:rel,group,...inspectPng(abs)});
  }
}
fs.writeFileSync(path.join(__dirname,'assets.js'),'window.ASSET_MANIFEST = '+JSON.stringify(all,null,2)+';\n');
fs.writeFileSync(path.join(__dirname,'inventory.json'),JSON.stringify(all,null,2)+'\n');
console.log(JSON.stringify({total:all.length,groups:all.reduce((a,x)=>(a[x.group]=(a[x.group]||0)+1,a),{}),alphaIssues:all.filter(a=>a.group!=='scenes'&&a.group!=='library'&&!a.alpha).map(a=>a.file)}));
