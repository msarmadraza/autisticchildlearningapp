const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname,'..');
const types = {'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json','.md':'text/plain; charset=utf-8','.png':'image/png','.jfif':'image/jpeg','.ttf':'font/ttf','.zip':'application/zip'};
http.createServer((req,res) => {
  if(req.method !== 'GET' && req.method !== 'HEAD') {res.writeHead(405);res.end();return;}
  let requested;
  try {requested=decodeURIComponent(new URL(req.url,'http://localhost').pathname);} catch {res.writeHead(400);res.end();return;}
  if(requested==='/' || requested==='/design-review/') requested='/design-review/index.html';
  const file=path.resolve(root,'.'+requested);
  const allowed=[path.join(root,'design-review')+path.sep,path.join(root,'assets/review-v2')+path.sep];
  if(!allowed.some(p=>file.startsWith(p)) || !fs.existsSync(file) || !fs.statSync(file).isFile()) {res.writeHead(404);res.end('Not found');return;}
  res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream','Cache-Control':'no-cache','X-Content-Type-Options':'nosniff'});
  if(req.method==='HEAD') res.end(); else fs.createReadStream(file).pipe(res);
}).listen(8787,'127.0.0.1',()=>console.log('Asset review: http://localhost:8787/design-review/'));
