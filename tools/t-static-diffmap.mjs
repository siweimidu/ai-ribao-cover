import fs2 from 'node:fs';
import { launch } from 'file:///C:/Users/35238/.agents/skills/ai-daily-video/scripts/chrome.mjs';
const A = fs2.readFileSync('_tmp_static.png').toString('base64');
const B = fs2.readFileSync('out/fidelity-ref.png').toString('base64');
const b = await launch(); const p = await b.newPage(); await p.setContent('<html><body></body></html>');
const out = await p.evaluate(async (a, c) => {
  const load = s => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.src = 'data:image/png;base64,' + s; });
  const [ia, ib] = await Promise.all([load(a), load(c)]);
  const w = ia.width, h = ia.height;
  const mk = im => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const x = cv.getContext('2d'); x.drawImage(im, 0, 0); return x.getImageData(0, 0, w, h).data; };
  const da = mk(ia), db = mk(ib);
  const rows = new Array(h).fill(0), cols = new Array(w).fill(0);
  let x0 = w, y0 = h, x1 = -1, y1 = -1, n = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 4;
    if (Math.max(Math.abs(da[i]-db[i]), Math.abs(da[i+1]-db[i+1]), Math.abs(da[i+2]-db[i+2])) > 40) {
      rows[y]++; cols[x]++; n++; if (x<x0)x0=x; if(y<y0)y0=y; if(x>x1)x1=x; if(y>y1)y1=y;
    }
  }
  const top = arr => arr.map((v, i) => [i, v]).sort((a2, b2) => b2[1] - a2[1]).slice(0, 6);
  /* 按 200px 带聚合 */
  const bands = {};
  for (let y = 0; y < h; y++) if (rows[y]) { const k = Math.floor(y / 200) * 200; bands[k] = (bands[k] || 0) + rows[y]; }
  return { n, bbox: [x0, y0, x1, y1], bands, topRows: top(rows), topCols: top(cols), size: [w, h] };
}, A, B);
console.log(JSON.stringify(out, null, 1));
await b.close(); process.exit(0);
