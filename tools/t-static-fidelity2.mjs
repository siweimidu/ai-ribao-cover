import fs2 from 'node:fs'; import path from 'node:path';
import { launch } from 'file:///C:/Users/35238/.agents/skills/ai-daily-video/scripts/chrome.mjs';
const A = fs2.readFileSync('_tmp_static.png').toString('base64');
const B = fs2.readFileSync('out/fidelity-ref.png').toString('base64');
const b = await launch(); const p = await b.newPage(); await p.setContent('<html><body></body></html>');
const out = await p.evaluate(async (a, c) => {
  const load = s => new Promise((r, j) => { const i = new Image(); i.onload = () => r(i); i.onerror = () => j(new Error('x')); i.src = 'data:image/png;base64,' + s; });
  const [ia, ib] = await Promise.all([load(a), load(c)]);
  const w = ia.width, h = ia.height;
  const mk = im => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const x = cv.getContext('2d'); x.drawImage(im, 0, 0); return x.getImageData(0, 0, w, h).data; };
  const da = mk(ia), db = mk(ib);
  const ink = d => { let n = 0, x0 = w, y0 = h, x1 = -1, y1 = -1;
    for (let y = 0; y < h; y += 2) for (let x = 0; x < w; x += 2) {
      const i = (y * w + x) * 4; const lum = (d[i] * .299 + d[i+1] * .587 + d[i+2] * .114);
      if (lum < 110) { n++; if (x < x0) x0 = x; if (y < y0) y0 = y; if (x > x1) x1 = x; if (y > y1) y1 = y; }
    } return { n, box: [x0, y0, x1, y1] }; };
  const ka = ink(da), kb = ink(db);
  /* 结构性差异：16px 网格里差异像素占比 > 40% 的格子有多少 */
  let cellBad = 0, cellN = 0;
  for (let cy = 0; cy < h; cy += 16) for (let cx = 0; cx < w; cx += 16) {
    let bad = 0, tot = 0;
    for (let y = cy; y < Math.min(cy + 16, h); y++) for (let x = cx; x < Math.min(cx + 16, w); x++) {
      const i = (y * w + x) * 4;
      if (Math.max(Math.abs(da[i]-db[i]), Math.abs(da[i+1]-db[i+1]), Math.abs(da[i+2]-db[i+2])) > 40) bad++;
      tot++;
    }
    cellN++; if (bad / tot > .4) cellBad++;
  }
  return { inkA: ka.n, inkB: kb.n, inkDiffPct: +((kb.n - ka.n) / (ka.n || 1) * 100).toFixed(2),
    boxA: ka.box, boxB: kb.box, cellBad, cellN, cellPct: +(100 * cellBad / cellN).toFixed(2) };
}, A, B);
console.log(JSON.stringify(out, null, 1));
console.log(out.cellPct < 2 && Math.abs(out.inkDiffPct) < 3 ? 'STRUCTURE: 布局一致，差异集中在文字边缘' : 'STRUCTURE: 存在结构差异');
await b.close(); process.exit(0);
