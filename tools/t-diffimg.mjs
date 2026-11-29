import fs from 'node:fs'; import path from 'node:path';
import { launch } from 'file:///C:/Users/35238/.agents/skills/ai-daily-video/scripts/chrome.mjs';
const dir = path.resolve('out', 'parity', 'review11');
const id = process.argv[2] || 'swiss-26-minimax';
const a = fs.readFileSync(path.join(dir, id + '-ref.png')).toString('base64');
const bb = fs.readFileSync(path.join(dir, id + '-site.png')).toString('base64');
const b = await launch(); const p = await b.newPage();
await p.setContent('<html><body></body></html>');
const res = await p.evaluate(async (a, bb) => {
  const load = src => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.src = 'data:image/png;base64,' + src; });
  const [ia, ib] = await Promise.all([load(a), load(bb)]);
  const w = ia.width, h = ia.height;
  const mk = im => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.drawImage(im, 0, 0); return x.getImageData(0, 0, w, h); };
  const da = mk(ia), db = mk(ib);
  const out = document.createElement('canvas'); out.width = w; out.height = h;
  const octx = out.getContext('2d'); const od = octx.createImageData(w, h);
  let minX = 1e9, minY = 1e9, maxX = -1, maxY = -1, n = 0;
  const buckets = {};
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 4;
    const d = Math.max(Math.abs(da.data[i]-db.data[i]), Math.abs(da.data[i+1]-db.data[i+1]), Math.abs(da.data[i+2]-db.data[i+2]));
    const hot = d > 16;
    if (hot) { n++; minX = Math.min(minX, x); maxX = Math.max(maxX, x); minY = Math.min(minY, y); maxY = Math.max(maxY, y);
      const key = Math.floor(x / 100) + ',' + Math.floor(y / 100); buckets[key] = (buckets[key] || 0) + 1; }
    od.data[i] = hot ? 255 : da.data[i] * .3 + 150;
    od.data[i+1] = hot ? 0 : da.data[i+1] * .3 + 150;
    od.data[i+2] = hot ? 0 : da.data[i+2] * .3 + 150;
    od.data[i+3] = 255;
  }
  octx.putImageData(od, 0, 0);
  const top = Object.entries(buckets).sort((p, q) => q[1] - p[1]).slice(0, 8);
  return { n, box: [minX, minY, maxX, maxY], top, png: out.toDataURL('image/png') };
}, a, bb);
fs.writeFileSync(path.join(dir, id + '-diff.png'), Buffer.from(res.png.split(',')[1], 'base64'));
console.log(id + ' hot=' + res.n + ' box=' + JSON.stringify(res.box) + ' top=' + JSON.stringify(res.top));
await b.close(); process.exit(0);
