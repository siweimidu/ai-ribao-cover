/* duo 在真界面里跑通：加载 / 面板行 / 双击改字 / 加块 / 拖拽 */
import fs from 'node:fs'; import path from 'node:path'; import http from 'node:http';
import { launch } from 'file:///C:/Users/35238/.agents/skills/ai-daily-video/scripts/chrome.mjs';
const MIME = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.png': 'image/png', '.svg': 'image/svg+xml', '.ttf': 'font/ttf', '.woff2': 'font/woff2', '.json': 'application/json' };
function serve(root) { root = path.resolve(root); return new Promise(res => { const s = http.createServer((req, resp) => {
  let rel = decodeURIComponent((req.url || '/').split('?')[0]); if (rel === '/') rel = '/index.html';
  const f = path.resolve(path.join(root, rel));
  if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { resp.writeHead(404); resp.end('x'); return; }
  resp.writeHead(200, { 'content-type': MIME[path.extname(f).toLowerCase()] || 'application/octet-stream', 'cache-control': 'no-store' });
  fs.createReadStream(f).pipe(resp); }); s.listen(0, '127.0.0.1', () => res({ s, port: s.address().port })); }); }

const B = await serve('.');
const b = await launch();
const p = await b.newPage();
const errs = [];
p.on('pageerror', e => errs.push('PAGEERROR ' + e.message));
p.on('console', m => { if (m.type() === 'error' && !/404/.test(m.text())) errs.push('CONSOLE ' + m.text().slice(0, 160)); });
await p.setViewport({ width: 1600, height: 1000, deviceScaleFactor: 1 });
await p.goto('http://127.0.0.1:' + B.port + '/index.html', { waitUntil: 'networkidle2' });
await p.waitForFunction('window.__ready === true', { timeout: 30000 }).catch(() => {});
await new Promise(r => setTimeout(r, 800));

const ok = [];
const bad = [];
const chk = (n, v, extra) => (v ? ok : bad).push(n + (extra ? ' · ' + extra : ''));

/* 1) 风格表里有第 27 套 */
const styleRow = await p.evaluate(() => {
  const s = (window.CV && CV.STYLES) || [];
  const d = s[s.length - 1];
  return { n: s.length, id: d && d.id, name: d && d.name, engine: d && d.engine, sk: d && d.sk };
});
chk('STYLES 27 套 / 末位 duo', styleRow.n === 27 && styleRow.id === 'duo' && styleRow.sk === 'duo', JSON.stringify(styleRow));

/* 2) 载入 duo 文档 */
await p.evaluate(() => {
  const doc = CV.composeSkill(CV.styleById('duo'), CV.defaultContent(), '169');
  App.setDoc(doc);
});
await new Promise(r => setTimeout(r, 1200));
const docInfo = await p.evaluate(() => {
  const d = App.doc;
  return { engine: d.engine, layout: d.layout, style: d.style, w: d.w, h: d.h,
    a: d.skill.a, b: d.skill.b, stage: !!document.querySelector('.cv-skill-root .layout-duo') };
});
chk('doc 是 skill/duo 且舞台挂 layout-duo', docInfo.engine === 'skill' && docInfo.layout === 'duo' && docInfo.stage, JSON.stringify(docInfo).slice(0, 220));

/* 3) 六个块都在，且带 data-sk */
const blocks = await p.evaluate(() => (CV.skListBlocks() || []).map(o => o.key + '=' + o.label));
chk('块清单含 6 块', ['masthead', 'date', 'duoiconA', 'duoiconB', 'duotitleA', 'duotitleB'].every(k => blocks.some(x => x.startsWith(k + '='))), blocks.join(' | '));

/* 4) 两个大图标与两条标题真的渲染出尺寸 */
const rects = await p.evaluate(() => ['duoiconA', 'duoiconB', 'duotitleA', 'duotitleB', 'date', 'masthead'].map(k => {
  const e = CV.skillEl(k); const r = e ? CV.skillRect(e) : null;
  return k + ':' + (r ? Math.round(r.w) + 'x' + Math.round(r.h) : 'none');
}));
chk('6 块都有非零尺寸', rects.every(x => !/none|:0x|:x/.test(x)), rects.join(' '));

/* 5) 面板行：上组/下组标题 + 图标 + 5 条版式滑杆 */
const rows = await p.evaluate(() => Array.from(document.querySelectorAll('.field > label > span:first-child')).map(e => (e.textContent || '').trim()));
const joined = rows.join('|');
chk('面板有上组/下组标题行', /上组标题/.test(joined) && /下组标题/.test(joined));
chk('面板有两个图标槽行', /上组大图标/.test(joined) && /下组大图标/.test(joined));
chk('面板有版式参数滑杆', /图标大小/.test(joined) && /两组间距/.test(joined) && /标题黑描边/.test(joined), rows.length + ' 行');

/* 6) 双击上组标题 → textarea 出现 → 改字 → 落库 */
await p.evaluate(() => CV.skEdit('duotitleA'));
await new Promise(r => setTimeout(r, 250));
const ed = await p.evaluate(() => { const t = document.querySelector('textarea[data-sk-edit]'); return t ? { v: t.value } : null; });
chk('双击上组标题弹出编辑器', !!ed && /GLM5\.3/.test(ed.v || ''), JSON.stringify(ed));
await p.evaluate(() => {
  const t = document.querySelector('textarea[data-sk-edit]');
  t.value = '新一代模型\n今晚全量开放';
  t.dispatchEvent(new Event('blur'));
});
await new Promise(r => setTimeout(r, 900));
const aLines = await p.evaluate(() => App.doc.skill.a.lines);
chk('改字写进 a.lines', JSON.stringify(aLines) === JSON.stringify(['新一代模型', '今晚全量开放']), JSON.stringify(aLines));

/* 7) 下组标题也改一次，确认两组互不干扰 */
await p.evaluate(() => { CV.skSetDuo('b', '某厂同步发布\n多项基准第一', true); });
await new Promise(r => setTimeout(r, 800));
const bothSides = await p.evaluate(() => ({ a: App.doc.skill.a.lines, b: App.doc.skill.b.lines }));
chk('两组标题各自独立', bothSides.b.length === 2 && bothSides.a[0] === '新一代模型', JSON.stringify(bothSides));

/* 8) 版式滑杆：改图标大小，DOM 高度要跟着变 */
const h0 = await p.evaluate(() => Math.round(CV.skillRect(CV.skillEl('duoiconA')).h));
await p.evaluate(() => { CV.skSetTune('iconH', 0.22, true); });
await new Promise(r => setTimeout(r, 900));
const h1 = await p.evaluate(() => Math.round(CV.skillRect(CV.skillEl('duoiconA')).h));
chk('图标大小滑杆生效', h1 < h0, h0 + ' → ' + h1);
await p.evaluate(() => { CV.skSetTune('iconH', 0.34, true); });
await new Promise(r => setTimeout(r, 700));

/* 9) 加块：克隆日期票据 + 额外文字块，都要落在画布正中 */
const center = await p.evaluate(() => {
  const before = Object.keys(App.doc.skill.hide || {}).length;
  CV.skAddClone('date');
  return before;
});
await new Promise(r => setTimeout(r, 700));
const cloneInfo = await p.evaluate(() => {
  const list = App.doc.skill.clones || [];
  const k = list.length ? 'clone:' + list[list.length - 1].id : null;
  const e = k ? CV.skillEl(k) : null;
  const r = e ? CV.skillRect(e) : null;
  return { n: list.length, k, r, cw: App.doc.w, ch: App.doc.h };
});
const cx = cloneInfo.r ? cloneInfo.r.x + cloneInfo.r.w / 2 : -1;
const cy = cloneInfo.r ? cloneInfo.r.y + cloneInfo.r.h / 2 : -1;
const dx = Math.abs(cx - cloneInfo.cw / 2), dy = Math.abs(cy - cloneInfo.ch / 2);
chk('克隆块生成', cloneInfo.n === 1 && !!cloneInfo.r, 'clones=' + cloneInfo.n + ' key=' + cloneInfo.k);
chk('克隆块落在画布正中', cloneInfo.r && dx < 24 && dy < 24, '中心差 ' + Math.round(dx) + '/' + Math.round(dy));

/* 10) 拖拽：位移要落库 */
await p.evaluate(() => { CV.skNudge('duotitleB', 18, -12); });
await new Promise(r => setTimeout(r, 400));
const off = await p.evaluate(() => (App.doc.skill.off || {}).duotitleB);
chk('拖拽位移落库', !!off && off.x === 18 && off.y === -12, JSON.stringify(off));

/* 11) 44 画幅也能渲染 */
const r43 = await p.evaluate(() => {
  const d = CV.composeSkill(CV.styleById('duo'), CV.defaultContent(), '43');
  return { w: d.w, h: d.h, ratio: d.ratio };
});
chk('4:3 画幅可用', r43.w === 1440 && r43.h === 1080, JSON.stringify(r43));

/* 12) 截一张图 */
await p.evaluate(() => {
  const d = CV.composeSkill(CV.styleById('duo'), CV.defaultContent(), '169');
  d.skill.a.lines = ['OpenAI 今日发布 GPT-6', '上下文两百万 token'];
  d.skill.b.lines = ['Claude 5 同步上线', '编程与数学双榜登顶'];
  App.setDoc(d);
  App.sel = null;
});
await new Promise(r => setTimeout(r, 1400));
const dir = path.resolve('out', 'duo'); fs.mkdirSync(dir, { recursive: true });
await p.screenshot({ path: path.join(dir, 'duo-app.png') });
const box = await p.evaluate(() => { const e = document.querySelector('.cv-skill-root'); const r = e.getBoundingClientRect(); return { x: Math.round(r.x), y: Math.round(r.y), width: Math.round(r.width), height: Math.round(r.height) }; });
await p.screenshot({ path: path.join(dir, 'duo-canvas.png'), clip: box });

console.log('OK  ' + ok.length);
ok.forEach(x => console.log('  ✓ ' + x));
if (bad.length) { console.log('BAD ' + bad.length); bad.forEach(x => console.log('  ✗ ' + x)); }
if (errs.length) { console.log('JS ERRORS ' + errs.length); [...new Set(errs)].slice(0, 8).forEach(x => console.log('  ! ' + x)); }
console.log((bad.length || errs.length) ? 'DUO APP: NOT CLEAN' : 'DUO APP: ALL PASS');
await b.close(); B.s.close(); process.exit(0);
