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
  /* 在图标区域（x<520, y 200..700）里找「非纸色」像素的包围盒与数量 */
  const paper = [239, 233, 220];
  const scan = d => { let n = 0, x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
    for (let y = 200; y < 700; y++) for (let x = 0; x < 520; x++) {
      const i = (y * w + x) * 4;
      if (Math.abs(d[i]-paper[0]) + Math.abs(d[i+1]-paper[1]) + Math.abs(d[i+2]-paper[2]) > 40) {
        n++; if (x<x0)x0=x; if(y<y0)y0=y; if(x>x1)x1=x; if(y>y1)y1=y;
      }
    } return { n, box: [x0, y0, x1, y1] }; };
  const ka = scan(da), kb = scan(db);
  return { staticInk: ka, serverInk: kb, dw: ka.box[2]-ka.box[0], dh: ka.box[3]-ka.box[1], sw: kb.box[2]-kb.box[0], sh: kb.box[3]-kb.box[1] };
}, A, B);
console.log(JSON.stringify(out, null, 1));
await b.close(); process.exit(0);
