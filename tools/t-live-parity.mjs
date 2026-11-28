/* 线上验收：GitHub Pages 上的站点 vs skills 真源，逐像素比（默认 press/swiss × 16:9） */
import fs from 'node:fs'; import path from 'node:path'; import http from 'node:http';
import { launch } from 'file:///C:/Users/35238/.agents/skills/ai-daily-video/scripts/chrome.mjs';
const SKILL = path.resolve('C:/Users/35238/Documents/deepseek-harness/default-workspace/_cover_skill');
const LIVE = process.env.LIVE_BASE || 'https://siweimidu.github.io/ai-ribao-cover';
const MIME = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.png': 'image/png', '.ttf': 'font/ttf' };
function serve(root) { root = path.resolve(root); return new Promise(res => { const s = http.createServer((req, resp) => {
  let rel = decodeURIComponent((req.url || '/').split('?')[0]); if (rel === '/') rel = '/template.html';
  const f = path.resolve(path.join(root, rel));
  if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { resp.writeHead(404); resp.end('x'); return; }
  resp.writeHead(200, { 'content-type': MIME[path.extname(f).toLowerCase()] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(resp); }); s.listen(0, '127.0.0.1', () => res({ s, port: s.address().port })); }); }

const ICONS = ['OpenAI/OpenAI/symbol-color', 'Anthropic/Claude/symbol-color', 'Google/Gemini/symbol-color',
  'DeepSeek/DeepSeek/symbol-color', '月之暗面/Kimi/symbol-color', '智谱 AI/智谱 AI/symbol-color',
  'MiniMax/MiniMax/symbol-color', '阿里通义/Qwen/appicon', 'xAI/Grok/symbol-color'];
const cases = ['press', 'swiss'].map(layout => [layout, {
  layout, ratio: '169', bg: layout === 'press' ? '17-skeuomorphism' : '16-flat',
  icon: '智谱 AI/智谱 AI/symbol-color', icons: ICONS, iconCount: 9, date: '2026-11-20', issue: 561,
  header: 'AI日报 | 第 561 期', title: 'GLM5.3\n灰度推送', titleLines: ['GLM5.3', '灰度推送'],
  brand: '智谱 AI', product: '灰度推送', kicker: 'AI 日报 · 新鲜事第一时间', tone: '#2f62ff', gradientTone: '#2f62ff'
}]);

const A = await serve(SKILL);
const b = await launch();
const dir = path.resolve('out', 'parity', 'live'); fs.mkdirSync(dir, { recursive: true });
const shots = [];
for (const [name, d] of cases) {
  const p1 = await b.newPage();
  await p1.setViewport({ width: 1920, height: 1080, deviceScaleFactor: 1 });
  await p1.goto('http://127.0.0.1:' + A.port + '/template.html', { waitUntil: 'networkidle2' });
  await p1.evaluate(dd => window.renderCover(dd), d);
  await new Promise(r => setTimeout(r, 800));
  await p1.screenshot({ path: path.join(dir, name + '-ref.png'), clip: { x: 0, y: 0, width: 1920, height: 1080 } });
  await p1.close();

  const doc = { v: 1, pv: 'p24', engine: 'skill', w: 1920, h: 1080, ratio: '169',
    style: name === 'press' ? 'press' : 'swiss2', layout: d.layout, bg: '#fff', tokens: {}, content: {}, layers: [],
    skill: { layout: d.layout, ratio: '169', title: d.title, brand: d.brand, product: d.product, kicker: d.kicker,
      date: d.date, issue: d.issue, header: d.header, icon: d.icon, icons: d.icons, iconCount: 9, bg: d.bg,
      tone: d.tone, gradientTone: d.gradientTone, off: {} } };
  const p2 = await b.newPage();
  await p2.setViewport({ width: 1920, height: 1080, deviceScaleFactor: 1 });
  const errs = []; p2.on('pageerror', e => errs.push(e.message));
  await p2.evaluateOnNewDocument(dd => { window.__DOC__ = dd; }, doc);
  await p2.goto(LIVE + '/render.html', { waitUntil: 'domcontentloaded' });
  await p2.waitForFunction('window.__ready === true', { timeout: 30000 }).catch(() => {});
  await new Promise(r => setTimeout(r, 1200));
  const last = await p2.evaluate(() => window.__last || null);
  await p2.screenshot({ path: path.join(dir, name + '-live.png'), clip: { x: 0, y: 0, width: 1920, height: 1080 } });
  await p2.close();
  shots.push({ name, last, errs });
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
}, shots.map(s => ({ ref: 'data:image/png;base64,' + fs.readFileSync(path.join(dir, s.name + '-ref.png')).toString('base64'),
                      site: 'data:image/png;base64,' + fs.readFileSync(path.join(dir, s.name + '-live.png')).toString('base64') })));
let bad = 0;
for (let i = 0; i < shots.length; i++) {
  const s = stats[i];
  if (s.over > 0.5) bad++;
  console.log(shots[i].name.padEnd(7) + ' 不一致%=' + String(s.over).padStart(6) + '  平均差=' + String(s.mean).padStart(6) +
    '  __last=' + JSON.stringify(shots[i].last) + (shots[i].errs.length ? '  err=' + shots[i].errs[0] : ''));
}
console.log(bad === 0 ? 'LIVE PIXEL-IDENTICAL' : 'LIVE DIFF IN ' + bad + ' CASE(S)');
console.log('图片在 ' + dir);
await b.close(); A.s.close(); process.exit(0);
