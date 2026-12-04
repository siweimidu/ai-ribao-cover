import fs2 from 'node:fs';
import { launch } from 'file:///C:/Users/35238/.agents/skills/ai-daily-video/scripts/chrome.mjs';
const A = fs2.readFileSync('_tmp_static.png').toString('base64');
const B = fs2.readFileSync('out/fidelity-ref.png').toString('base64');
const b = await launch(); const p = await b.newPage(); await p.setContent('<html><body></body></html>');
const out = await p.evaluate(async (a, c) => {
  const load = s => new Promise((r) => { const i = new Image(); i.onload = () => r(i); i.src = 'data:image/png;base64,' + s; });
  const [ia, ib] = await Promise.all([load(a), load(c)]);
  const w = ia.width, h = ia.height;
  const mk = im => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const x = cv.getContext('2d'); x.drawImage(im, 0, 0); return x.getImageData(0, 0, w, h).data; };
  const da = mk(ia), db = mk(ib);
  const stat = (d, x0, y0, x1, y1) => {
    let n = 0, s = 0, s2 = 0, dark = 0;
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
      const i = (y * w + x) * 4; const lum = d[i]*.299 + d[i+1]*.587 + d[i+2]*.114;
      n++; s += lum; s2 += lum * lum; if (lum < 110) dark++;
    }
    const mean = s / n; return { mean: +mean.toFixed(1), std: +Math.sqrt(s2 / n - mean * mean).toFixed(1), darkPct: +(100 * dark / n).toFixed(2) };
  };
  return {
    paperA: stat(da, 1500, 760, 1880, 1040), paperB: stat(db, 1500, 760, 1880, 1040),
    titleA: stat(da, 900, 300, 1500, 500), titleB: stat(db, 900, 300, 1500, 500),
    px: [[1700, 900, da, db], [1000, 400, da, db]].map(([x, y, d1, d2]) => {
      const i = (y * w + x) * 4;
      return { at: x + ',' + y, A: [d1[i], d1[i+1], d1[i+2]], B: [d2[i], d2[i+1], d2[i+2]] };
    })
  };
}, A, B);
console.log(JSON.stringify(out, null, 1));
await b.close(); process.exit(0);
