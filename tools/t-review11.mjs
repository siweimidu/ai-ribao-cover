/* review-11 十条：skills 真源 vs 站点，逐像素比 */
import fs from 'node:fs'; import path from 'node:path'; import http from 'node:http';
import { launch } from 'file:///C:/Users/35238/.agents/skills/ai-daily-video/scripts/chrome.mjs';
const SKILL = path.resolve('C:/Users/35238/Documents/deepseek-harness/default-workspace/_cover_skill');
const MIME = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.png': 'image/png', '.ttf': 'font/ttf', '.json': 'application/json' };
function serve(root) { root = path.resolve(root); return new Promise(res => { const s = http.createServer((req, resp) => {
  let rel = decodeURIComponent((req.url || '/').split('?')[0]); if (rel === '/') rel = '/template.html';
  const f = path.resolve(path.join(root, rel));
  if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { resp.writeHead(404); resp.end('x'); return; }
  resp.writeHead(200, { 'content-type': MIME[path.extname(f).toLowerCase()] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(resp); }); s.listen(0, '127.0.0.1', () => res({ s, port: s.address().port })); }); }

const NATIVE = { '169': [1920, 1080], '916': [1080, 1920], '43': [1440, 1080], '11': [1080, 1080], '34': [1080, 1440], '1610': [1920, 1200], '67': [1080, 1260] };
const ISSUE_ONE = new Date('2026-10-01T00:00:00+08:00').getTime();
const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Shanghai', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
const issueFor = d => Math.floor((new Date(String(d) + 'T00:00:00+08:00').getTime() - ISSUE_ONE) / 86400000) + 1;
function attachDefaults(it) {
  const date = it.date || today;
  const issue = (it.issue === undefined || it.issue === null || it.issue === '') ? ('第' + issueFor(date) + '期')
    : (String(it.issue).startsWith('第') ? String(it.issue) : '第' + it.issue + '期');
  return Object.assign({}, it, { date, issue, header: it.header || ('AI日报 | ' + issue) });
}

let items = JSON.parse(fs.readFileSync(path.join(SKILL, 'content', 'review-11.json'), 'utf8'));
if (process.env.ONLY) { const want = process.env.ONLY.split(','); items = items.filter(x => want.some(w => x.id.indexOf(w) > -1)); }
const SITE_BASE = process.env.SITE_BASE || null;      /* 传了就用线上站点，否则本地 */
const A = await serve(SKILL), B = SITE_BASE ? { s: { close() { } }, port: 0 } : await serve('.');
const siteUrl = (p) => (SITE_BASE ? SITE_BASE.replace(/\/$/, '') : 'http://127.0.0.1:' + B.port) + p;
const b = await launch();
const dir = path.resolve('out', 'parity', 'review11'); fs.mkdirSync(dir, { recursive: true });
const rows = [];
for (const raw of items) {
  const data = attachDefaults(raw);
  const ratio = data.ratio || '11';
  const [w, h] = NATIVE[ratio] || NATIVE['11'];
  const p1 = await b.newPage();
  await p1.setViewport({ width: w, height: h, deviceScaleFactor: 1 });
  await p1.goto('http://127.0.0.1:' + A.port + '/template.html', { waitUntil: 'networkidle2' });
  await p1.waitForFunction('window.__ready === true', { timeout: 20000 }).catch(() => {});
  await p1.evaluate(() => (document.fonts ? document.fonts.ready : null));
  await p1.evaluate(d => window.renderCover(d), data);
  await new Promise(r => setTimeout(r, 400));
  await p1.screenshot({ path: path.join(dir, raw.id + '-ref.png'), clip: { x: 0, y: 0, width: w, height: h } });
  const refLast = await p1.evaluate(() => window.__last);
  await p1.close();

  const p2 = await b.newPage();
  await p2.setViewport({ width: w, height: h, deviceScaleFactor: 1 });
  await p2.evaluateOnNewDocument(it => { window.__SKILL_ITEM = it; }, raw);
  await p2.goto(siteUrl('/render.html'), { waitUntil: 'domcontentloaded' });
  await p2.waitForFunction('window.__ready === true', { timeout: 25000 }).catch(() => {});
  await new Promise(r => setTimeout(r, 900));
  await p2.screenshot({ path: path.join(dir, raw.id + '-site.png'), clip: { x: 0, y: 0, width: w, height: h } });
  const siteLast = await p2.evaluate(() => window.__last);
  await p2.close();
  rows.push({ id: raw.id, ratio, w, h, refLast, siteLast });
}
const p = await b.newPage(); await p.setContent('<html><body></body></html>');
const stats = await p.evaluate(async rows => {
  const load = src => new Promise(res => { const i = new Image(); i.onload = () => res(i); i.src = src; });
  const out = [];
  for (const r of rows) {
    const a = await load(r.ref), bb = await load(r.site);
    const w = Math.min(a.width, bb.width), h = Math.min(a.height, bb.height);
    const mk = im => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.drawImage(im, 0, 0); return x.getImageData(0, 0, w, h); };
    const da = mk(a), db = mk(bb); let over = 0, sum = 0;
    for (let i = 0; i < da.data.length; i += 4) {
      const dr = Math.abs(da.data[i] - db.data[i]), dg = Math.abs(da.data[i + 1] - db.data[i + 1]), dbl = Math.abs(da.data[i + 2] - db.data[i + 2]);
      sum += (dr + dg + dbl) / 3; if (Math.max(dr, dg, dbl) > 16) over++;
    }
    out.push({ over: +(100 * over / (w * h)).toFixed(2), mean: +(sum / (w * h)).toFixed(2) });
  }
  return out;
}, rows.map(r => ({ ref: 'data:image/png;base64,' + fs.readFileSync(path.join(dir, r.id + '-ref.png')).toString('base64'),
                     site: 'data:image/png;base64,' + fs.readFileSync(path.join(dir, r.id + '-site.png')).toString('base64') })));
let bad = 0;
console.log('id                        比率  尺寸        不一致%   平均差   __last(ref/site)');
for (let i = 0; i < rows.length; i++) {
  const s = stats[i], r = rows[i];
  if (s.over > 0.5) bad++;
  const same = JSON.stringify(r.refLast) === JSON.stringify(r.siteLast) ? '同' : '异';
  console.log(r.id.padEnd(25) + (r.ratio + '    ').slice(0, 5) + (r.w + '×' + r.h + '        ').slice(0, 11) +
    String(s.over).padStart(6) + '   ' + String(s.mean).padStart(5) + '   ' + same + (s.over > 0.5 ? '  <<< 差异' : ''));
}
console.log(bad === 0 ? 'REVIEW-11 ALL PIXEL-IDENTICAL' : ('DIFF IN ' + bad + '/' + rows.length));
await b.close(); A.s.close(); try { B.s.close(); } catch (e) { } process.exit(0);
