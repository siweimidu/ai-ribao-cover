/* duo 出图路径：真源 vs 编辑器出图（走 api/render，与用户点「导出」同一条路） */
import fs from 'node:fs'; import path from 'node:path';
import { launch } from 'file:///C:/Users/35238/.agents/skills/ai-daily-video/scripts/chrome.mjs';
const NATIVE = { '169': [1920, 1080], '43': [1440, 1080] };
const ISSUE_ONE = new Date('2026-10-01T00:00:00+08:00').getTime();
const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Shanghai', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
const issueFor = d => Math.floor((new Date(String(d) + 'T00:00:00+08:00').getTime() - ISSUE_ONE) / 86400000) + 1;
function attachDefaults(it) {
  const date = it.date || today;
  const issue = (it.issue === undefined || it.issue === null || it.issue === '') ? ('第' + issueFor(date) + '期')
    : (String(it.issue).startsWith('第') ? String(it.issue) : '第' + it.issue + '期');
  return Object.assign({}, it, { date, issue, header: it.header || ('AI日报 | ' + issue) });
}
const items = JSON.parse(fs.readFileSync('C:/Users/35238/Documents/deepseek-harness/default-workspace/_skill_dual/content/duo-example.json', 'utf8')).map(attachDefaults);
const dir = path.resolve('out', 'parity', 'duo-export'); fs.mkdirSync(dir, { recursive: true });
const b = await launch();
const p = await b.newPage();
await p.setViewport({ width: 1560, height: 900 });
await p.evaluateOnNewDocument(() => { try { localStorage.clear(); } catch (e) {} });
await p.goto('http://127.0.0.1:7791/index.html', { waitUntil: 'domcontentloaded' });
await p.waitForFunction('!!(window.App && App.doc)');
await new Promise(r => setTimeout(r, 1500));
const rows = [];
for (const data of items) {
  const r = await p.evaluate(async it => {
    const doc = CV.skillDocFromItem(it, 'duo');
    App.setDoc(doc);
    await new Promise(res => setTimeout(res, 600));
    const res2 = await fetch('api/render', { method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ doc: App.doc, name: 'duo-' + it.id, scale: 1 }) });
    const j = await res2.json().catch(() => null);
    return { id: it.id, skillId: App.doc.skill.id, ok: j && j.ok, path: j && (j.file || j.path), size: j && j.size };
  }, JSON.parse(JSON.stringify(data)));
  rows.push({ ...r, ratio: data.ratio });
  console.log(JSON.stringify(r));
}
await b.close();
/* 比：把出图 PNG 和真源 PNG 对齐（真源用 t-duo.mjs 已生成的 ref） */
const refs = path.resolve('out', 'parity', 'duo');
const b2 = await launch(); const q = await b2.newPage(); await q.setContent('<html><body></body></html>');
let bad = 0;
for (const r of rows) {
  const site = r.path ? path.resolve(r.path) : null;
  const ref = path.join(refs, r.id + '-ref.png');
  if (!site || !fs.existsSync(site)) { console.log(r.id + '  出图缺失'); bad++; continue; }
  const res = await q.evaluate(async (a, bb) => {
    const load = src => new Promise(rr => { const i = new Image(); i.onload = () => rr(i); i.src = 'data:image/png;base64,' + src; });
    const [ia, ib] = await Promise.all([load(a), load(bb)]);
    const w = Math.min(ia.width, ib.width), h = Math.min(ia.height, ib.height);
    const mk = im => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.drawImage(im, 0, 0); return x.getImageData(0, 0, w, h); };
    const da = mk(ia), db = mk(ib); let over = 0, sum = 0;
    for (let i = 0; i < da.data.length; i += 4) {
      const dr = Math.abs(da.data[i] - db.data[i]), dg = Math.abs(da.data[i + 1] - db.data[i + 1]), dbl = Math.abs(da.data[i + 2] - db.data[i + 2]);
      sum += (dr + dg + dbl) / 3; if (Math.max(dr, dg, dbl) > 16) over++;
    }
    return { w: ia.width + '×' + ia.height, siteW: ib.width + '×' + ib.height, over: +(100 * over / (w * h)).toFixed(2), mean: +(sum / (w * h)).toFixed(2) };
  }, fs.readFileSync(ref).toString('base64'), fs.readFileSync(site).toString('base64'));
  console.log(r.id.padEnd(16) + ('ref ' + res.w).padEnd(14) + ('out ' + res.siteW).padEnd(14) + String(res.over).padStart(6) + '  ' + String(res.mean).padStart(5));
  if (res.over > 0.5 || res.w !== res.siteW) bad++;
}
console.log(bad === 0 ? 'DUO EXPORT PATH: ALL IDENTICAL' : 'DUO EXPORT DIFF ' + bad + '/' + rows.length);
await b2.close(); process.exit(0);
