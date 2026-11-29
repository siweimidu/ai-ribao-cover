import fs from 'node:fs'; import path from 'node:path'; import http from 'node:http';
import { launch } from 'file:///C:/Users/35238/.agents/skills/ai-daily-video/scripts/chrome.mjs';
const SKILL = path.resolve('C:/Users/35238/Documents/deepseek-harness/default-workspace/_cover_skill');
const REF = path.join(SKILL, 'out', 'review-11', 'press-06-openai_11.png');
const LIVE = path.resolve('out', 'live-woff2.png');
if (!fs.existsSync(LIVE)) { console.log('NO_LIVE_SHOT'); process.exit(0); }
const b = await launch();
const p = await b.newPage();
await p.setContent('<html><body></body></html>');
const r = await p.evaluate(async (a, bb) => {
  const load = src => new Promise(res => { const i = new Image(); i.onload = () => res(i); i.src = 'data:image/png;base64,' + src; });
  const [ia, ib] = await Promise.all([load(a), load(bb)]);
  const w = Math.min(ia.width, ib.width), h = Math.min(ia.height, ib.height);
  const mk = im => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.drawImage(im, 0, 0); return x.getImageData(0, 0, w, h); };
  const da = mk(ia), db = mk(ib); let over = 0, sum = 0;
  for (let i = 0; i < da.data.length; i += 4) {
    const dr = Math.abs(da.data[i] - db.data[i]), dg = Math.abs(da.data[i + 1] - db.data[i + 1]), dbl = Math.abs(da.data[i + 2] - db.data[i + 2]);
    sum += (dr + dg + dbl) / 3; if (Math.max(dr, dg, dbl) > 16) over++;
  }
  return { refSize: [ia.width, ia.height], liveSize: [ib.width, ib.height], over: +(100 * over / (w * h)).toFixed(2), mean: +(sum / (w * h)).toFixed(2) };
}, fs.readFileSync(REF).toString('base64'), fs.readFileSync(LIVE).toString('base64'));
console.log('LIVE_VS_SKILL ' + JSON.stringify(r));
await b.close(); process.exit(0);
