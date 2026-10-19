const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");

const root = path.resolve(__dirname, "../output/learn-device-screens");
const captureRoot = path.join(root, "captures");
const activityRoot = path.join(root, "activity-captures");
const matrixRoot = path.resolve(__dirname, "../output/responsive-learn/matrix");
const devices = [
  { id: "small", label: "Small phone", width: 360, height: 640, matrix: 1 },
  { id: "phone", label: "Phone", width: 390, height: 844, matrix: 3 },
  { id: "large", label: "Large phone", width: 430, height: 932, matrix: 5 },
  { id: "tablet", label: "Tablet", width: 768, height: 1024, matrix: 7 },
];
const pages = [
  ["menu", "Learn menu"],
  ["alphabets", "Letters"],
  ["numbers", "Numbers"],
  ["words", "Words"],
  ["colors", "Colors"],
  ["animals", "Animals"],
  ["body", "Body parts"],
  ["days", "Days"],
  ["months", "Months"],
  ["letter-library", "Letter library"],
  ["alphabets-quiz", "Letters quiz"],
  ["numbers-quiz", "Numbers quiz"],
  ["words-quiz", "Words quiz"],
  ["alphabets-success", "Letters completion"],
  ["numbers-success", "Numbers completion"],
  ["words-success", "Words completion"],
  ["loading", "Lesson loading"],
].map(([id, label]) => ({ id, label }));
const snapshots = [];
for (const device of devices) {
  for (const orientation of ["portrait", "landscape"]) {
    const width = orientation === "portrait" ? device.width : device.height;
    const height = orientation === "portrait" ? device.height : device.width;
    const folder = path.join(root, "screens", device.id, orientation);
    fs.mkdirSync(folder, { recursive: true });
    for (const page of pages) {
      const filename = `${device.id}-${orientation}-${width}x${height}-${page.id}.png`;
      let source = path.join(captureRoot, filename);
      if (
        !fs.existsSync(source) &&
        fs.existsSync(path.join(activityRoot, filename))
      )
        source = path.join(activityRoot, filename);
      if (
        !fs.existsSync(source) &&
        ["colors", "animals", "body", "days", "months"].includes(page.id)
      ) {
        source = path.join(
          matrixRoot,
          `matrix-${device.matrix}-${orientation === "portrait" ? "a" : "b"}-${width}x${height}-${page.id}.png`,
        );
      }
      assert.ok(fs.existsSync(source), `Missing screenshot: ${source}`);
      const bytes = fs.readFileSync(source);
      assert.equal(bytes.readUInt32BE(16), width, `${filename}: width`);
      assert.equal(bytes.readUInt32BE(20), height, `${filename}: height`);
      fs.copyFileSync(source, path.join(folder, filename));
      snapshots.push({
        device: device.id,
        orientation,
        page: page.id,
        width,
        height,
        file: `screens/${device.id}/${orientation}/${filename}`,
      });
    }
  }
}
const manifest = {
  title: "Learn screens by device size",
  capturedAt: new Date().toISOString(),
  note: "Browser viewport screenshots at CSS pixel dimensions. These are previews of the implemented app; physical Android and iOS device captures are not included.",
  devices,
  pages,
  screenshots: snapshots,
};
fs.writeFileSync(
  path.join(root, "manifest.json"),
  JSON.stringify(manifest, null, 2),
);
const data = JSON.stringify(manifest).replace(/</g, "\\u003c");
fs.writeFileSync(
  path.join(root, "index.html"),
  `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Learn · Device screens</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#f4f5f8;color:#202534;font:15px/1.5 system-ui,sans-serif}header{padding:26px 28px 20px;background:white;border-bottom:1px solid #dddfe7}h1{font-size:26px;margin:0 0 6px;letter-spacing:-.6px}p{margin:0;color:#596174}.count{font-weight:600;color:#7353a4}.toolbar{position:sticky;top:0;z-index:5;display:flex;gap:20px;flex-wrap:wrap;padding:16px 28px;background:#fffefdeb;border-bottom:1px solid #dddfe7;backdrop-filter:blur(12px)}label{display:flex;gap:9px;align-items:center;font-weight:600}select,button{font:inherit;color:inherit;border:1px solid #cdd0db;border-radius:8px;background:white;padding:9px 12px;cursor:pointer}button[aria-pressed=true]{background:#7754a4;color:white;border-color:#7754a4}.seg{display:flex;gap:6px}main{padding:8px 28px 40px;max-width:1800px;margin:auto}section{margin-top:26px}h2{font-size:21px;margin:0 0 13px}.grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:16px}.card{background:white;border:1px solid #dddfe7;border-radius:12px;overflow:hidden}.card-head{padding:12px 14px;display:flex;justify-content:space-between;align-items:center;gap:8px}.card-head strong{font-size:14px}.dims{color:#666d7e;font-size:12px;white-space:nowrap}.picture{display:flex;align-items:center;justify-content:center;background:#e8eaf0;padding:12px;border-block:1px solid #dddfe7}.picture img{display:block;max-width:100%;width:auto;height:auto;max-height:540px;box-shadow:0 2px 10px #0002}.card-foot{display:flex;justify-content:space-between;padding:10px 14px;font-size:13px}a{color:#72529c;text-decoration:none}a:hover{text-decoration:underline}.hint{font-size:12px;padding:18px 28px;background:white;border-top:1px solid #dddfe7}.overview header{padding:16px 24px}.overview .toolbar,.overview .hint,.overview .card-foot{display:none}.overview main{padding:14px 24px 24px}.overview .grid{grid-template-columns:repeat(3,minmax(0,1fr));gap:14px}.overview section{margin:0}.overview .picture img{max-height:350px}.overview .picture{height:370px}.overview .card-head{padding:8px 12px}.overview h2{display:none}
@media(max-width:900px){.grid{grid-template-columns:repeat(2,minmax(0,1fr))}.toolbar{gap:10px;padding:12px 16px}main{padding:6px 16px 30px}header{padding:22px 16px}}
@media(max-width:480px){.grid{grid-template-columns:1fr}h1{font-size:23px}.toolbar label{font-size:13px}select{max-width:200px}}
@media print{.toolbar,.hint{display:none}section{break-before:page}.picture img{max-height:430px}}
</style></head><body><header><h1>Learn screens by device size</h1><p id="subtitle">Small phone, phone, large phone and tablet · portrait and landscape</p><p class="count">17 screens × 4 sizes × 2 orientations = 136 screenshots</p></header>
<div class="toolbar"><label>Page <select id="page"><option value="all">Every page</option></select></label><label>Size <select id="device"><option value="all">All four sizes</option></select></label><div class="seg" aria-label="Orientation"><button id="portrait" aria-pressed="true">Portrait</button><button id="landscape" aria-pressed="false">Landscape</button></div></div><main id="gallery"></main><footer class="hint">Click a screen to view it at full resolution, or download its PNG. Browser viewport previews; physical Android and iOS device captures are not included.</footer>
<script>
const data=${data};
const params=new URLSearchParams(location.search);let orientation=params.get('orientation')==='landscape'?'landscape':'portrait';
const pageSelect=document.getElementById('page'),deviceSelect=document.getElementById('device'),gallery=document.getElementById('gallery');
for(const p of data.pages)pageSelect.add(new Option(p.label,p.id));for(const d of data.devices)deviceSelect.add(new Option(d.label+' · '+d.width+' × '+d.height,d.id));
pageSelect.value=params.get('page')||'all';deviceSelect.value=params.get('device')||'all';
const overview=params.get('overview');if(overview){document.body.classList.add('overview');deviceSelect.value=overview;document.querySelector('.count').textContent='Learn menu and all eight lessons · '+orientation;document.getElementById('subtitle').textContent=data.devices.find(d=>d.id===overview).label+' · '+data.devices.find(d=>d.id===overview).width+' × '+data.devices.find(d=>d.id===overview).height;}
function makeCard(shot,label){const card=document.createElement('article');card.className='card';card.innerHTML='<div class="card-head"><strong>'+label+'</strong><span class="dims">'+shot.width+' × '+shot.height+'</span></div><a class="picture" href="'+shot.file+'" target="_blank" rel="noopener"><img '+(overview?'':'loading="lazy"')+' src="'+shot.file+'" alt="'+label+' at '+shot.width+' by '+shot.height+' pixels"></a><div class="card-foot"><a href="'+shot.file+'" target="_blank" rel="noopener">Full resolution ↗</a><a href="'+shot.file+'" download>Download PNG</a></div>';return card;}
function render(){gallery.replaceChildren();for(const o of ['portrait','landscape'])document.getElementById(o).setAttribute('aria-pressed',String(orientation===o));let selectedPages=data.pages.filter(p=>pageSelect.value==='all'||p.id===pageSelect.value);const selectedDevices=data.devices.filter(d=>deviceSelect.value==='all'||d.id===deviceSelect.value);if(overview){const section=document.createElement('section'),grid=document.createElement('div');grid.className='grid';for(const p of data.pages.slice(0,9)){const shot=data.screenshots.find(s=>s.page===p.id&&s.device===overview&&s.orientation===orientation);grid.append(makeCard(shot,p.label));}section.append(grid);gallery.append(section);return;}for(const p of selectedPages){const section=document.createElement('section'),title=document.createElement('h2'),grid=document.createElement('div');title.textContent=p.label;grid.className='grid';for(const d of selectedDevices){const shot=data.screenshots.find(s=>s.page===p.id&&s.device===d.id&&s.orientation===orientation);grid.append(makeCard(shot,d.label));}section.append(title,grid);gallery.append(section);}const query=new URLSearchParams({page:pageSelect.value,device:deviceSelect.value,orientation});if(location.protocol!=='file:')history.replaceState(null,'','?'+query);}
pageSelect.onchange=render;deviceSelect.onchange=render;for(const o of ['portrait','landscape'])document.getElementById(o).onclick=()=>{orientation=o;render();};render();
</script></body></html>`,
);
fs.writeFileSync(
  path.join(root, "README.txt"),
  `LEARN SCREEN OUTPUTS\n\nOpen index.html in any browser. Choose a page, size and orientation.\n\nSmall phone: 360 x 640\nPhone: 390 x 844\nLarge phone: 430 x 932\nTablet: 768 x 1024\nLandscape reverses width and height.\n\nAll 136 full-resolution PNGs are in screens/, sorted by device and orientation.\n17 screens: menu, eight lessons, letter library, three quizzes, three completion screens and lesson loading.\n\nBrowser viewport previews of the implemented app. Physical Android/iOS captures are not included.\n`,
);
console.log(
  JSON.stringify({
    gallery: path.join(root, "index.html"),
    screenshots: snapshots.length,
    pages: pages.length,
    devices: devices.length,
  }),
);
