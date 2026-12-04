import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const ROOT = path.resolve('.');
const MIME = { '.html':'text/html','.css':'text/css','.js':'text/javascript','.png':'image/png','.svg':'image/svg+xml','.ttf':'font/ttf','.woff2':'font/woff2','.json':'application/json','.webp':'image/webp' };
http.createServer((req,res)=>{
  let rel = decodeURIComponent((req.url||'/').split('?')[0]); if (rel==='/') rel='/index.html';
  const f = path.resolve(path.join(ROOT, rel));
  if(!f.startsWith(ROOT)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){res.writeHead(404);res.end('x');return;}
  res.writeHead(200,{'content-type':MIME[path.extname(f).toLowerCase()]||'application/octet-stream','cache-control':'no-store'});
  fs.createReadStream(f).pipe(res);
}).listen(7798,'127.0.0.1',()=>console.log('static 7798'));
