import fs2 from 'node:fs'; import path from 'node:path';
import { launch } from 'file:///C:/Users/35238/.agents/skills/ai-daily-video/scripts/chrome.mjs';

/* 1) 生成静态出图（f100） */
const b = await launch();
const p = await b.newPage();
await p.setCacheEnabled(false);
await p.setViewport({ width: 1600, height: 1000 });
await p.goto('http://127.0.0.1:7798/index.html?t=' + Date.now(), { waitUntil: 'domcontentloaded' });
await p.waitForFunction('!!(window.CV && window.CV.exportStatic)', { timeout: 30000 });
await new Promise(r => setTimeout(r, 1200));
const b64 = await p.evaluate(async () => {
  const doc = CV.composeSkill(CV.styleById('duo'), CV.defaultContent(), '169');
  doc.skill.a.lines = ['OpenAI 今日发布 GPT-6 大模型', '上下文两百万 token'];
  doc.skill.b.lines = ['Claude 5 同步上线发布', '编程与数学双榜登顶'];
  doc.skill.bg = '17-skeuomorphism'; doc.skill.bgOpacity = 1;
  App.setDoc(doc);
  await new Promise(r => setTimeout(r, 900));
  const blob = await CV.exportStatic(1);
  const buf = await blob.arrayBuffer(); const u = new Uint8Array(buf); let s = '';
  for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000));
  return btoa(s);
});
fs2.writeFileSync('_tmp_static.png', Buffer.from(b64, 'base64'));

/* 2) 服务器出图 */
const p2 = await b.newPage();
await p2.setCacheEnabled(false);
await p2.setViewport({ width: 1600, height: 1000 });
await p2.goto('http://127.0.0.1:7791/index.html?t=' + Date.now(), { waitUntil: 'domcontentloaded' });
await p2.waitForFunction('!!(window.App && window.CV)', { timeout: 30000 });
await new Promise(r => setTimeout(r, 1200));
const sent = await p2.evaluate(async () => {
  const doc = CV.composeSkill(CV.styleById('duo'), CV.defaultContent(), '169');
  doc.skill.a.lines = ['OpenAI 今日发布 GPT-6 大模型', '上下文两百万 token'];
  doc.skill.b.lines = ['Claude 5 同步上线发布', '编程与数学双榜登顶'];
  doc.skill.bg = '17-skeuomorphism'; doc.skill.bgOpacity = 1;
  const r = await fetch('api/render', { method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ doc, name: 'heat', scale: 1, dir: '.' }) });
  return await r.json();
});
console.log('bundle=' + await p.evaluate(() => ((document.querySelector('script[src*="bundle.js"]')||{}).src||'').split('?')[1]));

/* 3) 热力表 + 位移搜索 */
const q = await b.newPage(); await q.setContent('<html><body></body></html>');
const res = await q.evaluate(async (a, c) => {
  const load = s => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.src = 'data:image/png;base64,' + s; });
  const [ia, ib] = await Promise.all([load(a), load(c)]);
  const w = ia.width, h = ia.height;
  const mk = im => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const x = cv.getContext('2d'); x.drawImage(im, 0, 0); return x.getImageData(0, 0, w, h).data; };
  const da = mk(ia), db = mk(ib);
  /* 64×36 热力表（每格 30×30） */
  const CW = 30, rows = [];
  let maxCell = 0;
  for (let cy = 0; cy + CW <= h; cy += CW) {
    let line = '';
    for (let cx = 0; cx + CW <= w; cx += CW) {
      let bad = 0;
      for (let y = cy; y < cy + CW; y++) for (let x = cx; x < cx + CW; x++) {
        const i = (y * w + x) * 4;
        if (Math.max(Math.abs(da[i]-db[i]), Math.abs(da[i+1]-db[i+1]), Math.abs(da[i+2]-db[i+2])) > 24) bad++;
      }
      const pct = bad / (CW * CW);
      if (pct > maxCell) maxCell = pct;
      line += pct > .5 ? '#' : pct > .25 ? '+' : pct > .05 ? '.' : ' ';
    }
    rows.push(line);
  }
  /* 图标区域位移搜索：x 40..520, y 200..700 */
  const region = (d, dx, dy) => {
    let sum = 0, n = 0;
    for (let y = 210; y < 690; y += 2) for (let x = 50; x < 510; x += 2) {
      const i = (y * w + x) * 4, j = ((y + dy) * w + (x + dx)) * 4;
      sum += (Math.abs(d[i]-da[j]) + Math.abs(d[i+1]-da[j+1]) + Math.abs(d[i+2]-da[j+2])) / 3; n++;
    }
    return sum / n;
  };
  let best = { v: 1e9, dx: 0, dy: 0 };
  for (let dy = -6; dy <= 6; dy++) for (let dx = -6; dx <= 6; dx++) {
    let sum = 0, n = 0;
    for (let y = 210; y < 690; y += 2) for (let x = 50; x < 510; x += 2) {
      const i = (y * w + x) * 4, j = ((y + dy) * w + (x + dx)) * 4;
      sum += (Math.abs(db[i]-da[j]) + Math.abs(db[i+1]-da[j+1]) + Math.abs(db[i+2]-da[j+2])) / 3; n++;
    }
    const v = sum / n;
    if (v < best.v) best = { v: +v.toFixed(2), dx, dy };
  }
  return { map: rows, maxCell: +(maxCell * 100).toFixed(0), bestShift: best, noShiftMean: +region(db, 0, 0).toFixed(2) };
}, fs2.readFileSync('_tmp_static.png').toString('base64'), fs2.readFileSync(sent.path).toString('base64'));
console.log(res.map.join('\n'));
console.log('maxCell=' + res.maxCell + '%  图标区最佳位移 ' + JSON.stringify(res.bestShift) + '  原位移平均差 ' + res.noShiftMean);
console.log(res.bestShift.v < res.noShiftMean * 0.6 ? '结论：图标区是「位置偏移」' : '结论：图标区不是位移，而是内容差异（投影/缩放）');
await b.close(); process.exit(0);
