/* 出图路径验收：站点导出的 PNG vs skills 真源 PNG，逐像素比 */
import fs from 'node:fs'; import path from 'node:path';
import { launch } from 'file:///C:/Users/35238/.agents/skills/ai-daily-video/scripts/chrome.mjs';
const SITE_OUT = path.resolve('out');
const SKILL_OUT = path.resolve('C:/Users/35238/Documents/deepseek-harness/default-workspace/_cover_skill/out/review-11');
const b = await launch();
const p = await b.newPage();
await p.setContent('<html><body></body></html>');
const pairs = fs.readdirSync(SKILL_OUT).filter(f => /_11\.png$/.test(f)).map(f => {
  const id = f.replace(/_11\.png$/, '');
  return { id, ref: path.join(SKILL_OUT, f), site: path.join(SITE_OUT, 'ui-' + id + '.png') };
}).filter(x => fs.existsSync(x.site));
let bad = 0;
console.log('id                        尺寸          不一致%   平均差');
for (const it of pairs) {
  const res = await p.evaluate(async (a, bb) => {
    const load = src => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.src = 'data:image/png;base64,' + src; });
    const [ia, ib] = await Promise.all([load(a), load(bb)]);
    const w = Math.min(ia.width, ib.width), h = Math.min(ia.height, ib.height);
    const mk = im => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.drawImage(im, 0, 0); return x.getImageData(0, 0, w, h); };
    const da = mk(ia), db = mk(ib); let over = 0, sum = 0;
    for (let i = 0; i < da.data.length; i += 4) {
      const dr = Math.abs(da.data[i] - db.data[i]), dg = Math.abs(da.data[i + 1] - db.data[i + 1]), dbl = Math.abs(da.data[i + 2] - db.data[i + 2]);
      sum += (dr + dg + dbl) / 3; if (Math.max(dr, dg, dbl) > 16) over++;
    }
    return { w: ia.width + '×' + ia.height, refW: ia.width, siteW: ib.width, over: +(100 * over / (w * h)).toFixed(2), mean: +(sum / (w * h)).toFixed(2) };
  }, fs.readFileSync(it.ref).toString('base64'), fs.readFileSync(it.site).toString('base64'));
  if (res.over > 0.5 || res.refW !== res.siteW) bad++;
  console.log(it.id.padEnd(25) + (res.refW + '×' + res.siteW).padEnd(14) + String(res.over).padStart(6) + '   ' + String(res.mean).padStart(5));
}
console.log(bad === 0 ? 'EXPORT PATH: ALL IDENTICAL (' + pairs.length + ' 张)' : 'EXPORT DIFF: ' + bad + '/' + pairs.length);
await b.close(); process.exit(0);
