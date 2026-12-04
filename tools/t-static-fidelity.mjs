/* 静态出图 vs 本地 Playwright 出图：同 doc、同尺寸，逐像素比 */
import fs2 from 'node:fs'; import path from 'node:path';
import { launch } from 'file:///C:/Users/35238/.agents/skills/ai-daily-video/scripts/chrome.mjs';
const b = await launch();

/* 1) 静态站：浏览器出图 → base64 落盘 */
const p = await b.newPage();
await p.setCacheEnabled(false);
await p.setViewport({ width: 1600, height: 1000 });
await p.goto('http://127.0.0.1:7798/index.html?t=' + Date.now(), { waitUntil: 'domcontentloaded' });
await p.waitForFunction('!!(window.App && window.CV)', { timeout: 30000 });
await new Promise(r => setTimeout(r, 1200));
await p.evaluate(async () => {
  const doc = CV.composeSkill(CV.styleById('duo'), CV.defaultContent(), '169');
  doc.skill.a.lines = ['OpenAI 今日发布 GPT-6 大模型', '上下文两百万 token'];
  doc.skill.b.lines = ['Claude 5 同步上线发布', '编程与数学双榜登顶'];
  doc.skill.bg = '17-skeuomorphism'; doc.skill.bgOpacity = 1;
  App.setDoc(doc);
  await new Promise(r => setTimeout(r, 900));
});
const b64 = await p.evaluate(async () => {
  const blob = await CV.exportStatic(1);
  const buf = await blob.arrayBuffer();
  const bytes = new Uint8Array(buf); let s = '';
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
  return btoa(s);
});
const STATIC = '_tmp_static.png';
fs2.writeFileSync(STATIC, Buffer.from(b64, 'base64'));
console.log('static png ' + Math.round(fs2.statSync(STATIC).size / 1024) + 'KB');

/* 2) 本地服务器：同一份 doc 用 Playwright 出图（在 7791 页面上调用，避免跨域） */
const p2 = await b.newPage();
await p2.setViewport({ width: 1600, height: 1000 });
await p2.setCacheEnabled(false);
await p2.goto('http://127.0.0.1:7791/index.html?t=' + Date.now(), { waitUntil: 'domcontentloaded' });
await p2.waitForFunction('!!(window.App && window.CV)', { timeout: 30000 });
await new Promise(r => setTimeout(r, 1200));
const sent = await p2.evaluate(async () => {
  const doc = CV.composeSkill(CV.styleById('duo'), CV.defaultContent(), '169');
  doc.skill.a.lines = ['OpenAI 今日发布 GPT-6 大模型', '上下文两百万 token'];
  doc.skill.b.lines = ['Claude 5 同步上线发布', '编程与数学双榜登顶'];
  doc.skill.bg = '17-skeuomorphism'; doc.skill.bgOpacity = 1;
  const r = await fetch('api/render', { method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ doc: doc, name: 'fidelity-ref', scale: 1, dir: '.' }) });
  const j = await r.json().catch(() => null);
  return j;
});
console.log('server render: ' + JSON.stringify(sent && { ok: sent.ok, path: sent.path }));

/* 3) 逐像素比 */
const cmp = await b.newPage(); await cmp.setContent('<html><body></body></html>');
const res = await cmp.evaluate(async (a, c) => {
  const load = s => new Promise((r, j) => { const i = new Image(); i.onload = () => r(i); i.onerror = () => j(new Error('load fail')); i.src = 'data:image/png;base64,' + s; });
  const A = await load(a), B = await load(c);
  const w = Math.min(A.width, B.width), h = Math.min(A.height, B.height);
  const mk = im => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const x = cv.getContext('2d'); x.drawImage(im, 0, 0); return x.getImageData(0, 0, w, h); };
  const da = mk(A), db = mk(B);
  let over = 0, sum = 0;
  for (let i = 0; i < da.data.length; i += 4) {
    const dr = Math.abs(da.data[i] - db.data[i]), dg = Math.abs(da.data[i+1] - db.data[i+1]), dbl = Math.abs(da.data[i+2] - db.data[i+2]);
    sum += (dr + dg + dbl) / 3; if (Math.max(dr, dg, dbl) > 24) over++;
  }
  return { aw: A.width + 'x' + A.height, bw: B.width + 'x' + B.height,
    over: +(100 * over / (w * h)).toFixed(2), mean: +(sum / (w * h)).toFixed(2) };
}, b64, sent && sent.path ? fs2.readFileSync(sent.path).toString('base64') : '');
console.log(JSON.stringify(res));
console.log(res.over < 3 ? 'FIDELITY: 一致（<3%）' : 'FIDELITY: 有差异 ' + res.over + '%');
await b.close(); process.exit(0);
