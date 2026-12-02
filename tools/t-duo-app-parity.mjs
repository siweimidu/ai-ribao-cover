/* duo：真源 vs 真实编辑器（index.html 里点出来的样子），逐像素比 */
import fs from 'node:fs'; import path from 'node:path'; import http from 'node:http';
import { launch } from 'file:///C:/Users/35238/.agents/skills/ai-daily-video/scripts/chrome.mjs';
const SKILL = path.resolve('C:/Users/35238/Documents/deepseek-harness/default-workspace/_skill_dual');
const MIME = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.png': 'image/png', '.svg': 'image/svg+xml', '.ttf': 'font/ttf', '.woff2': 'font/woff2', '.json': 'application/json' };
function serve(root) { root = path.resolve(root); return new Promise(res => { const s = http.createServer((req, resp) => {
  let rel = decodeURIComponent((req.url || '/').split('?')[0]); if (rel === '/') rel = '/template.html';
  const f = path.resolve(path.join(root, rel));
  if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { resp.writeHead(404); resp.end('x'); return; }
  resp.writeHead(200, { 'content-type': MIME[path.extname(f).toLowerCase()] || 'application/octet-stream', 'cache-control': 'no-store' });
  fs.createReadStream(f).pipe(resp); }); s.listen(0, '127.0.0.1', () => res({ s, port: s.address().port })); }); }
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
const items = JSON.parse(fs.readFileSync(path.join(SKILL, 'content', 'duo-example.json'), 'utf8')).map(attachDefaults);
const A = await serve(SKILL), B = await serve('.');
const b = await launch();
const dir = path.resolve('out', 'parity', 'duo-app'); fs.mkdirSync(dir, { recursive: true });
const rows = [];
for (const data of items) {
  const [w, h] = NATIVE[data.ratio] || NATIVE['169'];
  const p1 = await b.newPage();
  await p1.setViewport({ width: w, height: h, deviceScaleFactor: 1 });
  await p1.goto('http://127.0.0.1:' + A.port + '/template.html', { waitUntil: 'networkidle2' });
  await p1.waitForFunction('window.__ready === true', { timeout: 20000 }).catch(() => {});
  await p1.evaluate(() => (document.fonts ? document.fonts.ready : null));
  await p1.evaluate(d => window.renderCover(d), data);
  await new Promise(r => setTimeout(r, 400));
  await p1.screenshot({ path: path.join(dir, data.id + '-ref.png'), clip: { x: 0, y: 0, width: w, height: h } });
  await p1.close();

  const p2 = await b.newPage();
  await p2.setViewport({ width: 1600, height: 1000, deviceScaleFactor: 1 });
  await p2.goto('http://127.0.0.1:' + B.port + '/index.html', { waitUntil: 'networkidle2' });
  await p2.waitForFunction('window.__ready === true', { timeout: 30000 }).catch(() => {});
  await new Promise(r => setTimeout(r, 700));
  const made = await p2.evaluate(it => {
    const doc = CV.skillDocFromItem(it, 'duo');
    App.setDoc(doc);
    App.sel = null;
    if (App.fitZoom) App.fitZoom();
    return { engine: doc.engine, layout: doc.layout, a: doc.skill.a.lines, b: doc.skill.b.lines };
  }, JSON.parse(JSON.stringify(data)));
  await new Promise(r => setTimeout(r, 1400));
  /* 把画布按原生尺寸离屏导出，和真源同尺寸比 */
  const png = await p2.evaluate(async ratio => {
    const st = document.querySelector('.cv-skill-root');
    const r = st.getBoundingClientRect();
    return { x: r.x, y: r.y, w: r.width, h: r.height };
  }, data.ratio);
  await p2.screenshot({ path: path.join(dir, data.id + '-app-raw.png'), clip: { x: png.x, y: png.y, width: png.w, height: png.h } });
  await p2.close();
  rows.push({ id: data.id, w, h, made });
}
const p = await b.newPage(); await p.setContent('<html><body></body></html>');
const stats = await p.evaluate(async rows => {
  const load = src => new Promise(res => { const i = new Image(); i.onload = () => res(i); i.src = src; });
  const out = [];
  for (const r of rows) {
    const a = await load(r.ref), bb = await load(r.site);
    const w = Math.min(a.width, bb.width), h = Math.min(a.height, bb.height);
    const mk = (im, W2, H2) => { const c = document.createElement('canvas'); c.width = W2; c.height = H2; const x = c.getContext('2d'); x.drawImage(im, 0, 0, W2, H2); return x.getImageData(0, 0, W2, H2); };
    const da = mk(a, w, h), db = mk(bb, w, h); let over = 0, sum = 0;
    for (let i = 0; i < da.data.length; i += 4) {
      const dr = Math.abs(da.data[i] - db.data[i]), dg = Math.abs(da.data[i + 1] - db.data[i + 1]), dbl = Math.abs(da.data[i + 2] - db.data[i + 2]);
      sum += (dr + dg + dbl) / 3; if (Math.max(dr, dg, dbl) > 16) over++;
    }
    out.push({ over: +(100 * over / (w * h)).toFixed(2), mean: +(sum / (w * h)).toFixed(2) });
  }
  return out;
}, rows.map(r => ({ ref: 'data:image/png;base64,' + fs.readFileSync(path.join(dir, r.id + '-ref.png')).toString('base64'),
                     site: 'data:image/png;base64,' + fs.readFileSync(path.join(dir, r.id + '-app-raw.png')).toString('base64') })));
console.log('id                 不一致%   平均差   画布尺寸');
rows.forEach((r, i) => console.log(r.id.padEnd(19) + String(stats[i].over).padStart(6) + '   ' + String(stats[i].mean).padStart(5) +
  '   ' + Math.round(r.w) + '×' + Math.round(r.h)));
const worst = Math.max(...stats.map(s => s.over));
console.log(worst <= 0.5 ? 'DUO APP PARITY: MATCH' : ('DUO APP PARITY: DIFF 最大 ' + worst + '%'));
await b.close(); A.s.close(); B.s.close(); process.exit(0);
