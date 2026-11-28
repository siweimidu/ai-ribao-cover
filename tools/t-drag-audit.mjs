#!/usr/bin/env node
/* ==========================================================================
   AI 日报封面工作室 · 拖拽/拾取/缩放/框选 交互审计（只读）
   --------------------------------------------------------------------------
   只驱动真实浏览器，不修改任何产品代码/数据文件；截图写到 out/qa/。
   用法:  node tools/t-drag-audit.mjs [--headed] [--base=http://127.0.0.1:7791] [--only=S6]
   退出码: 0 = 全部通过；1 = 发现缺陷（脚本本身正常跑完，不是崩溃）
   ========================================================================== */
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const QA = path.join(ROOT, 'out', 'qa');
const HELPER = 'C:/Users/35238/.agents/skills/ai-daily-video/scripts/chrome.mjs';
const VIEWPORT = { width: 1680, height: 1000 };
const NL = String.fromCharCode(10);
const SEP = String.fromCharCode(92);
const BT = String.fromCharCode(96);

const argv = process.argv.slice(2);
const HEADED = argv.includes('--headed');
const ONLY = (argv.find(a => a.startsWith('--only=')) || '').slice(7).toUpperCase();
const BASE_ARG = (argv.find(a => a.startsWith('--base=')) || '').slice(7);
const sleep = ms => new Promise(r => setTimeout(r, ms));

/* ---------------------------------------------------------------- 结果表 */
const rows = [];
const notes = [];
const shots = [];
const consoleDrop = [];
function rec(id, name, status, want, got, bug) {
  rows.push({ id, name, status, want: String(want), got: String(got), bug: bug || '' });
  return status;
}
const ok = (id, n, w, g, b) => rec(id, n, 'PASS', w, g, b);
const bad = (id, n, w, g, b) => rec(id, n, 'FAIL', w, g, b);
const na = (id, n, w, g) => rec(id, n, 'N/A', w, g, '');
const judge = (id, n, p, w, g, b) => (p ? ok(id, n, w, g, b) : bad(id, n, w, g, b));

const W = s => [...String(s)].reduce((n, ch) => n + (ch.charCodeAt(0) > 0x2e80 ? 2 : 1), 0);
const pad = (s, n) => String(s) + ' '.repeat(Math.max(0, n - W(s)));
const n2 = v => (typeof v === 'number' ? Math.round(v * 100) / 100 : v);

/* ---------------------------------------------------------------- 静态服务 */
const MIME = { '.html': 'text/html;charset=utf-8', '.js': 'text/javascript;charset=utf-8', '.mjs': 'text/javascript;charset=utf-8', '.css': 'text/css;charset=utf-8', '.json': 'application/json;charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.woff2': 'font/woff2', '.woff': 'font/woff', '.ttf': 'font/ttf' };
function probe(url) {
  return new Promise(res => {
    const req = http.get(url, { timeout: 1500 }, r => { r.resume(); res(r.statusCode === 200); });
    req.on('error', () => res(false));
    req.on('timeout', () => { req.destroy(); res(false); });
  });
}
function startStatic() {
  const srv = http.createServer((req, res) => {
    let p = decodeURIComponent(req.url.split('?')[0]);
    if (p === '/') p = '/index.html';
    const f = path.join(ROOT, p);
    if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end('404'); return; }
    res.writeHead(200, { 'content-type': MIME[path.extname(f).toLowerCase()] || 'application/octet-stream' });
    fs.createReadStream(f).pipe(res);
  });
  return new Promise(r => srv.listen(0, '127.0.0.1', () => r({ srv, base: 'http://127.0.0.1:' + srv.address().port })));
}

/* ---------------------------------------------------------------- 页面内工具 */
const T_LINES = [
  '(function(){',
  '  function fin(v){ return (typeof v === "number" && !isFinite(v)) ? String(v) : v; }',
  '  window.__T = {',
  '    m: function(){ return CV.metrics(App.doc); },',
  '    s: function(){ return App.stageScale(); },',
  '    L: function(id){ var l = App.getLayer(id); if(!l) return null; var o = {}; for (var k in l) o[k] = fin(l[k]); return o; },',
  '    ids: function(){ return App.doc.layers.map(function(l){ return l.id; }); },',
  '    R: function(id){ var el = App.map[id]; if(!el) return null; var r = el.getBoundingClientRect();',
  '      return { l:r.left, t:r.top, w:r.width, h:r.height, cx:r.left+r.width/2, cy:r.top+r.height/2 }; },',
  '    stage: function(){ var r = App.root.getBoundingClientRect();',
  '      return { l:r.left, t:r.top, w:r.width, h:r.height, cx:r.left+r.width/2, cy:r.top+r.height/2 }; },',
  '    D2S: function(x, y){ var M = CV.metrics(App.doc), s = App.stageScale(), r = App.root.getBoundingClientRect();',
  '      return { x: r.left + M.x(x)*s, y: r.top + M.y(y)*s }; },',
  '    setup: function(sp){',
  '      var d = JSON.parse(JSON.stringify(App.doc));',
  '      delete d.engine; delete d.skill;',   /* 场景要的是图层文档，别继承 skills 引擎 */
  '      d.w = sp.w; d.h = sp.h; d.ratio = sp.ratio || "land"; d.snap = { on: false };',
  '      d.layers = sp.layers.map(function(o){',
  '        return CV.S(o.role || "x", "rect", { id:o.id, x:o.x, y:o.y, w:o.w, h:o.h, color:o.color || "#2d7ef7" });',
  '      });',
  '      App.doc = d; App.sel = null; App.multi = []; App.hist = []; App.hi = -1;',
  '      App.apply(); App.pushHist();',
  '      return { k: CV.metrics(d).k, s: App.stageScale() };',
  '    },',
  '    handle: function(dir){',
  '      var all = document.querySelectorAll("#selLayer .sel .h");',
  '      for (var i = 0; i < all.length; i++){',
  '        if (all[i].getAttribute("data-h") === dir){',
  '          var r = all[i].getBoundingClientRect();',
  '          return { cx: r.left + r.width/2, cy: r.top + r.height/2, n: all.length };',
  '        }',
  '      }',
  '      return null;',
  '    },',
  '    boxes: function(){',
  '      return [].map.call(document.querySelectorAll("#selLayer .sel"), function(b){',
  '        var r = b.getBoundingClientRect();',
  '        return { cls: b.className, l:r.left, t:r.top, w:r.width, h:r.height, ow:b.offsetWidth, oh:b.offsetHeight, tf: getComputedStyle(b).transform };',
  '      });',
  '    },',
  '    st: function(){ return { sel: App.sel, multi: App.multi.slice(), hist: App.hist.length, hi: App.hi,',
  '      future: String(App.future), body: document.body.className }; },',
  '    apply: function(){ App.apply(); },',
  '    up: function(p){ App.updateSel(p); },',
  '    ls: function(){ try { return localStorage.getItem("cover-studio-doc") || ""; } catch(e){ return ""; } },',
  '    toasts: function(){ return [].map.call(document.querySelectorAll("#toasts .toast"), function(t){ return t.textContent; }); }',
  '  };',
  '})();'
];

/* ---------------------------------------------------------------- 浏览器 */
let page = null;
let BASE = '';

async function boot() {
  let base = BASE_ARG;
  let srv = null;
  if (!base) {
    if (await probe('http://127.0.0.1:7791/index.html')) base = 'http://127.0.0.1:7791';
    else { const st = await startStatic(); base = st.base; srv = st.srv; }
  }
  BASE = base;
  console.log('站点: ' + base + (srv ? '  (内置只读静态服务)' : '  (复用已在跑的本地服务)'));

  const mod = await import(pathToFileURL(HELPER).href);
  if (!mod.chromePath()) {
    for (const c of ['C:/Program Files/Google/Chrome/Application/chrome.exe',
                     'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
                     (process.env.LOCALAPPDATA || '') + '/Google/Chrome/Application/chrome.exe']) {
      if (c && fs.existsSync(c)) { process.env.CHROME_PATH = c; break; }
    }
  }
  if (!mod.chromePath()) throw new Error('找不到 Chrome：请设置 CHROME_PATH');
  const puppeteer = mod.loadPuppeteer();
  const browser = await puppeteer.launch({ headless: !HEADED, executablePath: mod.chromePath(), args: mod.LAUNCH_ARGS });
  page = await browser.newPage();
  await page.setViewport(VIEWPORT);
  page.on('pageerror', e => console.log('  [pageerror] ' + e.message));
  page.on('console', m => { const t = m.text(); if (t.startsWith('[drop]')) consoleDrop.push(t); });
  await fresh();
  return { browser, srv };
}

async function fresh() {
  await page.goto(BASE + '/index.html', { waitUntil: 'load' });
  await page.evaluate(() => { try { localStorage.clear(); } catch (e) {} });
  await page.reload({ waitUntil: 'load' });
  await page.waitForFunction(() => window.App && window.CV && App.doc && document.querySelector('#cover .cv'));
  await sleep(150);
  await page.evaluate(T_LINES.join(NL));
}

const setup = spec => page.evaluate(s => __T.setup(s), spec);
const st = () => page.evaluate(() => __T.st());
const L = id => page.evaluate(i => __T.L(i), id);
const R = id => page.evaluate(i => __T.R(i), id);
const d2s = (x, y) => page.evaluate(a => __T.D2S(a[0], a[1]), [x, y]);
const sc = () => page.evaluate(() => App.stageScale());
const slopeY = y => page.evaluate(v => { const M = CV.metrics(App.doc); return M.y(v + 1) - M.y(v); }, y);

async function click(x, y, opt) {
  opt = opt || {};
  if (opt.ctrl) await page.keyboard.down('Control');
  if (opt.shift) await page.keyboard.down('Shift');
  await page.mouse.move(x, y);
  await sleep(15);
  await page.mouse.down();
  await sleep(15);
  await page.mouse.up();
  await sleep(45);
  if (opt.shift) await page.keyboard.up('Shift');
  if (opt.ctrl) await page.keyboard.up('Control');
}
async function drag(x0, y0, dx, dy, opt) {
  opt = opt || {};
  await page.mouse.move(x0, y0);
  await sleep(20);
  await page.mouse.down();
  await sleep(20);
  await page.mouse.move(x0 + dx / 2, y0 + dy / 2);
  await sleep(20);
  if (opt.mid) await opt.mid();
  await page.mouse.move(x0 + dx, y0 + dy);
  await sleep(30);
  if (opt.beforeUp) await opt.beforeUp();
  await page.mouse.up();
  await sleep(90);
}
async function shoot(name, mark) {
  if (mark) {
    await page.evaluate(m => {
      const d = document.createElement('div');
      d.id = 'qaMark';
      d.style.cssText = 'position:fixed;left:' + (m.x - 14) + 'px;top:' + (m.y - 1) + 'px;width:28px;height:2px;background:#ff0044;z-index:99999;pointer-events:none';
      const d2 = document.createElement('div');
      d2.style.cssText = 'position:fixed;left:' + (m.x - 1) + 'px;top:' + (m.y - 14) + 'px;width:2px;height:28px;background:#ff0044;z-index:99999;pointer-events:none';
      d.appendChild(d2);
      document.body.appendChild(d);
    }, mark);
  }
  const sg = await page.evaluate(() => __T.stage());
  const x0 = Math.max(0, Math.round(sg.l - 70));
  const y0 = Math.max(0, Math.round(sg.t - 46));
  const clip = {
    x: x0, y: y0,
    width: Math.min(VIEWPORT.width - x0, Math.round(sg.w + 140)),
    height: Math.min(VIEWPORT.height - y0, Math.round(sg.h + 92))
  };
  fs.mkdirSync(QA, { recursive: true });
  const file = path.join(QA, name + '.png');
  await page.screenshot({ path: file, clip });
  if (mark) await page.evaluate(() => { const m = document.getElementById('qaMark'); if (m) m.remove(); });
  shots.push(path.relative(ROOT, file).split(SEP).join('/'));
  return file;
}

/* ================================================================ 场景 */
const ABC = [
  { id: 'A', x: 100, y: 100, w: 200, h: 200, color: '#2d7ef7' },
  { id: 'B', x: 150, y: 150, w: 200, h: 200, color: '#f7552d' },
  { id: 'C', x: 600, y: 300, w: 120, h: 120, color: '#2dc47f' }
];

async function s1() {
  await setup({ w: 1160, h: 720, layers: ABC });
  const pb = await R('B');

  await click(pb.cx, pb.cy);
  let s = await st();
  judge('S1.1', '单击两图交叠处 → 命中在上层的那一个', s.sel === 'B', 'sel=B', 'sel=' + s.sel);

  await click(pb.cx, pb.cy, { ctrl: true });
  s = await st();
  judge('S1.2', 'Ctrl 深选第 1 次 → 穿透到下一层 A', s.sel === 'A', 'sel=A', 'sel=' + s.sel);

  await click(pb.cx, pb.cy, { ctrl: true });
  s = await st();
  judge('S1.3', 'Ctrl 深选第 2 次 → 栈内循环回 B', s.sel === 'B', 'sel=B', 'sel=' + s.sel);

  const empty = await d2s(1050, 655);
  await click(empty.x, empty.y);
  s = await st();
  judge('S1.4', '点空白 → 取消选中', s.sel === null, 'sel=null', 'sel=' + s.sel);

  await click(pb.cx, pb.cy);
  await click(pb.cx, pb.cy, { shift: true });
  s = await st();
  judge('S1.5', 'Shift 点「唯一已选中」的图层 → 应取消选中', s.multi.length === 0 && s.sel === null,
    'multi=[] sel=null', 'multi=' + JSON.stringify(s.multi) + ' sel=' + s.sel, 'D7');

  await page.evaluate(() => { App.multi = ['A']; App.sel = 'A'; App.drawSel(); });
  await click(pb.cx, pb.cy, { shift: true });
  s = await st();
  judge('S1.6', 'Shift 加选（已选 A → 点 B 变成两个）', s.multi.length === 2 && s.multi.indexOf('B') > -1,
    'multi=[A,B]', 'multi=' + JSON.stringify(s.multi));
}

async function s2() {
  const cases = [
    { tag: 'land 1160×720 k=1', w: 1160, h: 720, box: { id: 'A', x: 100, y: 100, w: 200, h: 200 } },
    { tag: '169 1920×1080 k=1.655', w: 1920, h: 1080, box: { id: 'A', x: 100, y: 100, w: 200, h: 200 } },
    { tag: '34 1080×1440 竖版中段 k=0.931/sy=2.71', w: 1080, h: 1440, box: { id: 'A', x: 100, y: 300, w: 200, h: 100 } }
  ];
  let i = 0;
  for (const c of cases) {
    i++;
    await setup({ w: c.w, h: c.h, layers: [c.box] });
    const s = await sc();
    const before = await R('A');
    const l0 = await L('A');
    const sl = await slopeY(l0.y);
    await drag(before.cx, before.cy, 60, 40);
    const after = await R('A');
    const l1 = await L('A');
    const sdx = after.cx - before.cx, sdy = after.cy - before.cy;
    judge('S2.' + i + 'a', '拖动跟手 · ' + c.tag + ' · 屏幕位移=鼠标位移',
      Math.abs(sdx - 60) <= 1.5 && Math.abs(sdy - 40) <= 1.5,
      'Δ屏=(60,40)', 'Δ屏=(' + n2(sdx) + ',' + n2(sdy) + ')');
    const model = (l1.y - l0.y) * sl * s;
    judge('S2.' + i + 'b', '拖动跟手 · ' + c.tag + ' · 模型位移换回屏幕=40',
      Math.abs(model - 40) <= 1.5,
      '模型Δ屏 y=40', '模型Δ屏 y=' + n2(model) + ' (l.y ' + n2(l0.y) + '→' + n2(l1.y) + ')');
    judge('S2.' + i + 'c', '拖动跟手 · ' + c.tag + ' · x 用局部比例换算',
      Math.abs((l1.x - l0.x) * (await page.evaluate(() => CV.metrics(App.doc).k)) * s - 60) <= 1.5,
      '模型Δ屏 x=60', '模型Δ屏 x=' + n2((l1.x - l0.x) * (await page.evaluate(() => CV.metrics(App.doc).k)) * s));
  }
}

async function s3() {
  await setup({ w: 1160, h: 720, layers: [ABC[0]] });
  const sg = await page.evaluate(() => __T.stage());
  const a = await R('A');
  await drag(a.cx, a.cy, -(a.cx - sg.l) - 160, 0);
  let s = await st();
  const l = await L('A');
  judge('S3.1', '拖出画布左界后松手 → 拖拽态解除', !/cv-dragging/.test(s.body),
    'body 无 cv-dragging', 'body=' + JSON.stringify(s.body));
  judge('S3.2', '拖出画布 → x 夹到 -w/2（图层不飞出）', l.x === -100, 'x=-100', 'x=' + n2(l.x));

  const now = await R('A');
  const px = Math.max(sg.l + 14, now.l + 26);
  const py = now.t + now.h / 2;
  const s2 = await sc();
  await drag(px, py, 30, 0);
  const l2 = await L('A');
  const dxModel = (l2.x - l.x) * s2;
  judge('S3.3', '松手在画布外之后还能继续拖（无残留锁死）', Math.abs(dxModel - 30) <= 2,
    'Δ屏 x≈30', 'Δ屏 x=' + n2(dxModel));

  await setup({ w: 1160, h: 720, layers: [ABC[0]] });
  const a2 = await R('A');
  const l3 = await L('A');
  const s3 = await sc();
  await page.mouse.move(a2.cx, a2.cy);
  await page.mouse.down();
  await page.mouse.move(a2.cx + 300, a2.cy + 120);
  await page.mouse.up();
  await sleep(90);
  const l4 = await L('A');
  judge('S3.4', '快速甩动（一步大位移后立刻松手）→ 位移仍准确',
    Math.abs((l4.x - l3.x) * s3 - 300) <= 2 && Math.abs((l4.y - l3.y) * s3 - 120) <= 2,
    'Δ屏=(300,120)', 'Δ屏=(' + n2((l4.x - l3.x) * s3) + ',' + n2((l4.y - l3.y) * s3) + ')');
}

async function s4() {
  await setup({ w: 1160, h: 720, layers: [ABC[0], ABC[2]] });
  const a = await R('A');
  await page.mouse.move(a.cx, a.cy);
  await page.mouse.down();
  await page.mouse.move(a.cx + 24, a.cy);
  await sleep(30);
  const bodyDuring = (await st()).body;
  await page.evaluate(() => window.dispatchEvent(new Event('blur')));
  await sleep(40);
  const bodyAfter = (await st()).body;
  const lBefore = await L('A');
  await page.mouse.move(a.cx + 130, a.cy + 10);
  await sleep(60);
  const lAfter = await L('A');
  const follows = Math.abs(lAfter.x - lBefore.x) > 1;
  const s4 = await sc();
  judge('S4.1', '拖拽中失焦 → 兜底清掉 cv-dragging 类', /cv-dragging/.test(bodyDuring) && !/cv-dragging/.test(bodyAfter),
    '拖拽中=true 失焦后=false', '拖拽中=' + /cv-dragging/.test(bodyDuring) + ' 失焦后=' + /cv-dragging/.test(bodyAfter));
  judge('S4.2', '拖拽中失焦 → 拖拽应被取消（图层不再跟手）', !follows,
    'x 不变=' + n2(lBefore.x), 'x ' + n2(lBefore.x) + '→' + n2(lAfter.x) +
    '（Δ屏 ' + n2((lAfter.x - lBefore.x) * s4) + 'px 且此时 UI 已显示未拖拽）', 'D4');
  await shoot('D4-blur-sticky-drag', { x: a.cx + 130, y: a.cy + 10 });
  await page.mouse.up();
  await sleep(60);

  /* 真实破坏：pointerup 丢失（在窗口外松手）后遗留的监听器，会把之后的框选变成拖拽 */
  await setup({ w: 1160, h: 720, layers: [ABC[0], ABC[2]] });
  const l0 = await L('A');
  await page.evaluate(() => {
    const el = App.map['A'], r = el.getBoundingClientRect();
    const x = r.left + r.width / 2, y = r.top + r.height / 2;
    el.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, clientX: x, clientY: y, button: 0, buttons: 1 }));
    document.dispatchEvent(new PointerEvent('pointermove', { bubbles: true, clientX: x + 30, clientY: y, buttons: 1 }));
    window.dispatchEvent(new Event('blur'));            /* 切走：真实场景里窗口失焦 */
    /* 注意：这里故意不派发 pointerup —— 模拟在窗口外松手，浏览器吞掉了 up */
  });
  await sleep(50);
  const l1 = await L('A');
  const blank = await d2s(1080, 655);
  await page.evaluate(p => {
    App.root.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, clientX: p.x, clientY: p.y, button: 0, buttons: 1 }));
    document.dispatchEvent(new PointerEvent('pointermove', { bubbles: true, clientX: p.x - 120, clientY: p.y - 70, buttons: 1 }));
  }, blank);
  await sleep(50);
  const l2 = await L('A');
  const s5 = await sc();
  await page.evaluate(() => document.dispatchEvent(new PointerEvent('pointerup', { bubbles: true })));
  await sleep(60);
  judge('S4.3', 'up 丢失后开始框选 → 旧图层不应被一起拖走（陈旧监听）', Math.abs(l2.x - l1.x) < 1,
    'A.x 不变=' + n2(l1.x),
    'A.x ' + n2(l0.x) + '→' + n2(l1.x) + '→' + n2(l2.x) + '，框选时又走了 ' + n2((l2.x - l1.x) * s5) + 'px', 'D4');
  if (Math.abs(l2.x - l1.x) >= 1) await shoot('D4-stale-listener-marquee', blank);
  try { await page.mouse.up(); } catch (e) {}
  await sleep(50);
}

async function s5() {
  await setup({ w: 1160, h: 720, layers: [ABC[0]] });
  const a = await R('A');
  const l0 = await L('A');
  const h0 = (await st()).hist;
  await drag(a.cx, a.cy, 80, 0, {
    beforeUp: async () => { await page.keyboard.press('Escape'); await sleep(35); }
  });
  const l1 = await L('A');
  const s = await st();
  judge('S5.1', '拖拽中按 Esc → 取消拖拽（位置回退）', Math.abs(l1.x - l0.x) < 1,
    'x 保持 ' + n2(l0.x), 'x ' + n2(l0.x) + '→' + n2(l1.x), 'D5');
  judge('S5.2', '拖拽中按 Esc → 不写入历史', s.hist === h0, 'hist=' + h0, 'hist=' + s.hist, 'D5');
  judge('S5.3', '拖拽中按 Esc → 取消拖拽但保留选中', s.sel === 'A', 'sel=A', 'sel=' + s.sel);
}

async function s6() {
  await setup({ w: 1160, h: 720, layers: [ABC[0]] });
  const a = await R('A');
  await click(a.cx, a.cy);
  const scale = await sc();
  const h = await page.evaluate(() => __T.handle('se'));
  judge('S6.0', '选中后出现四个角手柄', !!h && h.n === 4, '4 个手柄', h ? h.n + ' 个' : '无手柄');

  const l0 = await L('A');
  const hist0 = (await st()).hist;
  await page.mouse.move(h.cx, h.cy);
  await page.mouse.down();
  await page.mouse.move(h.cx + 25, h.cy + 25);
  await sleep(25);
  const mid = await L('A');
  await page.mouse.move(h.cx + 50, h.cy + 50);
  await sleep(25);
  const mid2 = await L('A');
  await page.mouse.up();
  await sleep(90);
  const l1 = await L('A');
  const expW = 200 + 50 / scale;

  judge('S6.1', '拽 se 手柄 → w 跟随鼠标', typeof l1.w === 'number' && Math.abs(l1.w - expW) <= 2,
    'w≈' + n2(expW), 'w=' + n2(l1.w), 'D1');
  judge('S6.2', '拽 se 手柄 → h 跟随鼠标', typeof l1.h === 'number' && Math.abs(l1.h - expW) <= 2,
    'h≈' + n2(expW), 'h=' + n2(l1.h), 'D1');
  judge('S6.3', '拽 se 手柄 → 左上角不动（x/y 不变）', l1.x === l0.x && l1.y === l0.y,
    'x,y=(' + l0.x + ',' + l0.y + ')', 'x,y=(' + n2(l1.x) + ',' + n2(l1.y) + ')');
  judge('S6.4', '拽手柄不误触发整层拖动', l1.y === l0.y, 'y 不变', 'y=' + n2(l1.y));
  judge('S6.5', '缩放中尺寸随鼠标连续变化', typeof mid.w === 'number' && mid2.w !== l0.w,
    'w 递增', 'w: ' + n2(l0.w) + ' → ' + n2(mid.w) + ' → ' + n2(mid2.w), 'D1');

  await setup({ w: 1160, h: 720, layers: [ABC[0]] });
  const a2 = await R('A');
  await click(a2.cx, a2.cy);
  const hn = await page.evaluate(() => __T.handle('nw'));
  await page.mouse.move(hn.cx, hn.cy);
  await page.mouse.down();
  await page.mouse.move(hn.cx + 40, hn.cy + 40);
  await sleep(25);
  await page.mouse.up();
  await sleep(70);
  const l2 = await L('A');
  judge('S6.6', '拽 nw 手柄 → x/y 跟手、w/h 收缩',
    typeof l2.x === 'number' && Math.abs(l2.x - (100 + 40 / scale)) <= 2 && typeof l2.w === 'number',
    'x≈' + n2(100 + 40 / scale), 'x=' + n2(l2.x), 'D1');

  const raw = await page.evaluate(() => __T.ls());
  let savedW = '(未写入)';
  try {
    const doc = JSON.parse(raw);
    const lay = (doc.layers || []).find(x => x.id === 'A');
    savedW = lay ? lay.w : '(无该图层)';
  } catch (e) { savedW = '(解析失败)'; }
  judge('S6.7', '缩放不把 NaN 写进 localStorage 存档', savedW !== null && savedW !== 'NaN' && typeof savedW === 'number',
    'w=有限数字', 'w=' + JSON.stringify(savedW), 'D1');
  const hist = (await st()).hist;
  judge('S6.8', '一次缩放只产生一条历史', hist - hist0 <= 1, 'hist +1', 'hist +' + (hist - hist0));
  await shoot('D1-resize-nan', { x: h.cx, y: h.cy });
}

async function s7() {
  await setup({ w: 1160, h: 720, layers: ABC });
  const p1 = await d2s(80, 80), p2 = await d2s(400, 400);
  await drag(p1.x, p1.y, p2.x - p1.x, p2.y - p1.y);
  let s = await st();
  judge('S7.1', '框选命中判定（A+B 相交、C 不相交）',
    s.multi.length === 2 && s.multi.indexOf('A') > -1 && s.multi.indexOf('B') > -1,
    'multi=[A,B]', 'multi=' + JSON.stringify(s.multi));
  const boxes = await page.evaluate(() => __T.boxes());
  judge('S7.2', '框选后每个命中图层各有一个选择框', boxes.length === 2, '2 个框', boxes.length + ' 个');

  const lA0 = await L('A'), lB0 = await L('B');
  const hit = await d2s(320, 320);
  await drag(hit.x, hit.y, 40, 0);
  const lA1 = await L('A'), lB1 = await L('B');
  const sg = await sc();
  const dA = (lA1.x - lA0.x) * sg, dB = (lB1.x - lB0.x) * sg;
  judge('S7.3', '多选整体拖动 → 各层同步平移',
    Math.abs(dA - 40) <= 2 && Math.abs(dB - 40) <= 2,
    '各自 Δ屏=40', 'A Δ=' + n2(dA) + ' B Δ=' + n2(dB));

  const h = await page.evaluate(() => __T.handle('se'));
  const bs = await page.evaluate(() => __T.boxes());
  na('S7.4', '多选整体缩放（拖一次手柄改变全部选中层）', '同步缩放',
    '无此能力：' + bs.length + ' 个选择框／' + (h ? h.n : 0) + ' 个手柄，手柄全部只在主选 ' + (await st()).sel + ' 上');
  notes.push('多选 ≤6 个时只有主选带 4 个手柄，拽手柄只改主选一层；>6 个时只画联合框且没有手柄 → 整体缩放不存在（功能缺失，非实现错误）。');

  await setup({ w: 1160, h: 720, layers: ABC });
  const e1 = await d2s(560, 270), e2 = await d2s(620, 330);
  await drag(e1.x, e1.y, e2.x - e1.x, e2.y - e1.y);
  s = await st();
  judge('S7.5', '框选只擦到边缘也算命中（相交判定）', s.multi.indexOf('C') > -1,
    '包含 C', 'multi=' + JSON.stringify(s.multi));

  await setup({ w: 1160, h: 720, layers: ABC });
  const q1 = await d2s(80, 80), q2 = await d2s(400, 400);
  const tBefore = (await page.evaluate(() => __T.toasts())).length;
  await drag(q1.x, q1.y, q2.x - q1.x, q2.y - q1.y);
  const ts = (await page.evaluate(() => __T.toasts())).slice(tBefore);
  const nToast = ts.filter(t => t.indexOf('已框选') > -1).length;
  judge('S7.6', '一次框选只提示一次（不重复弹出 toast）', nToast === 1, '1 条「已框选」提示', nToast + ' 条', 'D10');
}

async function dropIcon(target) {
  await page.click('.tab[data-tab="icons"]');
  await page.waitForSelector('#paneIcons .ictile', { timeout: 15000 });
  await sleep(200);
  const box = await page.evaluate(() => {
    const r = document.querySelector('#paneIcons .ictile').getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width };
  });
  const ids0 = await page.evaluate(() => __T.ids());
  await page.mouse.move(box.x, box.y);
  await page.mouse.down();
  await page.mouse.move(box.x + 40, box.y, { steps: 3 });
  await page.mouse.move(target.x, target.y, { steps: 6 });
  await sleep(70);
  const mid = await page.evaluate(() => ({
    ghost: !!document.querySelector('.icdrag'),
    dropOn: !!document.querySelector('.cv-drop.on')
  }));
  await page.mouse.up();
  await sleep(180);
  const ids1 = await page.evaluate(() => __T.ids());
  const newId = ids1.find(i => ids0.indexOf(i) < 0) || null;
  return { box, newId, mid, r: newId ? await R(newId) : null, layer: newId ? await L(newId) : null };
}

async function s8() {
  await setup({ w: 1160, h: 720, layers: [ABC[0]] });
  const sg = await page.evaluate(() => __T.stage());
  const t = { x: Math.round(sg.l + sg.w * 0.42), y: Math.round(sg.t + sg.h * 0.46) };
  const d1 = await dropIcon(t);
  judge('S8.1', '图标拖入 → 出现跟随预览 .icdrag', d1.mid.ghost, 'ghost=true', 'ghost=' + d1.mid.ghost);
  judge('S8.2', '图标拖入 → 画布高亮 .cv-drop.on', d1.mid.dropOn, 'drop.on=true', 'drop.on=' + d1.mid.dropOn);
  judge('S8.3', '图标松手落点（横向 · land 1160×720）',
    !!d1.r && Math.abs(d1.r.cx - t.x) <= 3, 'cx≈' + t.x, d1.r ? 'cx=' + n2(d1.r.cx) : '未创建', 'D6');
  judge('S8.4', '图标松手落点（纵向 · land 1160×720）',
    !!d1.r && Math.abs(d1.r.cy - t.y) <= 3, 'cy≈' + t.y, d1.r ? 'cy=' + n2(d1.r.cy) : '未创建', 'D6');
  judge('S8.5', '放下的图标屏幕尺寸≈面板瓦片尺寸',
    !!d1.r && Math.abs(d1.r.w - Math.min(160, Math.max(24, d1.box.w))) <= 6,
    'w≈' + n2(Math.min(160, Math.max(24, d1.box.w))), d1.r ? 'w=' + n2(d1.r.w) : '未创建');

  await setup({ w: 1080, h: 1440, layers: [ABC[0]] });
  const sg2 = await page.evaluate(() => __T.stage());
  const t2 = { x: Math.round(sg2.l + sg2.w * 0.45), y: Math.round(sg2.t + sg2.h * 0.35) };
  const d2 = await dropIcon(t2);
  judge('S8.6', '竖版 1080×1440 落点（横向）',
    !!d2.r && Math.abs(d2.r.cx - t2.x) <= 3, 'cx≈' + t2.x, d2.r ? 'cx=' + n2(d2.r.cx) : '未创建', 'D6');
  judge('S8.7', '竖版 1080×1440 落点（纵向）',
    !!d2.r && Math.abs(d2.r.cy - t2.y) <= 3, 'cy≈' + t2.y, d2.r ? 'cy=' + n2(d2.r.cy) : '未创建', 'D6');
  if (d2.r && Math.abs(d2.r.cy - t2.y) > 3) await shoot('D6-icon-drop-portrait-offset', t2);
}

async function s9() {
  await setup({ w: 1160, h: 720, layers: [ABC[0]] });
  const a = await R('A');
  await click(a.cx, a.cy);
  await page.evaluate(() => __T.up({ rot: 30 }));
  await sleep(70);
  const boxes = await page.evaluate(() => __T.boxes());
  const tf = boxes[0] ? boxes[0].tf : '';
  let deg = null;
  if (tf.indexOf('matrix') === 0) {
    const p = tf.slice(tf.indexOf('(') + 1, tf.lastIndexOf(')')).split(',').map(Number);
    deg = Math.round(Math.atan2(p[1], p[0]) * 180 / Math.PI);
  }
  judge('S9.1', '属性面板改旋转 → 选择框同步旋转', deg === 30, 'rotate(30deg)', 'deg=' + deg);

  const el = await R('A');
  const h = await page.evaluate(() => __T.handle('se'));
  const zz = await sc();
  const bw2 = boxes[0].ow * zz, bh2 = boxes[0].oh * zz;
  const rad = 30 * Math.PI / 180;
  const ex = el.cx + Math.cos(rad) * (bw2 / 2) - Math.sin(rad) * (bh2 / 2);
  const ey = el.cy + Math.sin(rad) * (bw2 / 2) + Math.cos(rad) * (bh2 / 2);
  judge('S9.2', '旋转后手柄仍贴住元素角点',
    !!h && Math.abs(h.cx - ex) <= 4 && Math.abs(h.cy - ey) <= 4,
    '(' + n2(ex) + ',' + n2(ey) + ')', h ? '(' + n2(h.cx) + ',' + n2(h.cy) + ')' : '无手柄');

  await page.evaluate(() => __T.up({ rot: 0, w: 300 }));
  await sleep(70);
  const el2 = await R('A');
  const b2 = await page.evaluate(() => __T.boxes());
  judge('S9.3', '属性面板改宽度 → 选择框宽度立刻跟上', Math.abs(b2[0].w - el2.w) <= 2,
    '框宽=元素宽 ' + n2(el2.w), '框宽=' + n2(b2[0].w));

  await page.evaluate(() => __T.up({ x: 400, y: 300 }));
  await sleep(70);
  const el3 = await R('A');
  const b3 = await page.evaluate(() => __T.boxes());
  judge('S9.4', '属性面板改 x/y → 选择框位置立刻跟上',
    Math.abs(b3[0].l - el3.l) <= 1 && Math.abs(b3[0].t - el3.t) <= 1,
    '框=元素', 'Δ=(' + n2(b3[0].l - el3.l) + ',' + n2(b3[0].t - el3.t) + ')');

  await setup({ w: 1160, h: 720, layers: [{ id: 'A', x: 100, y: 100, w: 200, h: 200 }] });
  await page.evaluate(() => { App.sel = 'A'; App.multi = ['A']; App.drawSel(); __T.up({ rot: 45 }); });
  await sleep(70);
  const q = await d2s(122, 122);
  await click(q.x, q.y);
  const s = await st();
  judge('S9.5', '旋转 45° 后点「视觉空白」的 AABB 角落不应选中', s.sel === null,
    'sel=null', 'sel=' + s.sel, 'D8');
  if (s.sel === 'A') await shoot('D8-rot-aabb-pick', q);

  await setup({ w: 1920, h: 1080, layers: [{ id: 'A', x: 100, y: 300, w: 300, h: 300 }] });
  await page.evaluate(() => { App.sel = 'A'; App.multi = ['A']; App.drawSel(); });
  await sleep(60);
  const tag = await page.evaluate(() => { const t = document.querySelector('#selLayer .sel .tag'); return t ? t.textContent : ''; });
  const nums = (tag.match(/\d+(?:\.\d+)?/g) || []).slice(-2).map(Number);
  judge('S9.6', '选择框尺寸标签两维同单位（正方形应显示相等的两个数）',
    nums.length === 2 && Math.abs(nums[0] - nums[1]) <= 1, '两数相等（300 × 300）', tag.trim(), 'D9');
}

async function s10() {
  await setup({ w: 1920, h: 1080, layers: [{ id: 'A', x: 100, y: 300, w: 200, h: 200 }] });
  const a = await R('A');
  await click(a.cx, a.cy);
  await page.keyboard.press('ArrowRight');
  await sleep(70);
  const l1 = await L('A');
  const styleLeft = await page.evaluate(() => App.map['A'].style.left);
  const expectLeft = await page.evaluate(l => CV.metrics(App.doc).x(l) + 'px', l1.x);
  const showLeft = expectLeft.replace(/[0-9]+[.][0-9]+/, m => (Math.round(parseFloat(m) * 100) / 100).toString());
  judge('S10.1', '方向键微移 → style.left 用画布单位换算（M.x）',
    Math.abs(parseFloat(styleLeft) - parseFloat(expectLeft)) < 0.05,
    'left=' + showLeft, 'left=' + styleLeft, 'D3');
  const r1 = await R('A');
  await page.evaluate(() => __T.apply());
  await sleep(70);
  const r2 = await R('A');
  judge('S10.2', '微移后任何一次重绘都不该让图层跳位',
    Math.abs(r2.l - r1.l) <= 1 && Math.abs(r2.t - r1.t) <= 1,
    '重绘前后 Δ=0', 'Δ=(' + n2(r2.l - r1.l) + ',' + n2(r2.t - r1.t) + ')', 'D3');
  if (Math.abs(r2.l - r1.l) > 1) await shoot('D3-nudge-unit-jump', { x: r1.cx, y: r1.cy });

  await page.keyboard.press('ArrowDown');
  await sleep(60);
  const l2 = await L('A');
  judge('S10.3', '方向键 ↓ 只走 1 个设计单位', l2.y === l1.y + 1, 'y=' + (l1.y + 1), 'y=' + n2(l2.y));

  await setup({ w: 1160, h: 720, layers: [ABC[0]] });
  const b = await R('A');
  const hist0 = (await st()).hist;
  await drag(b.cx, b.cy, 40, 0);
  const lx1 = (await L('A')).x;
  const hist1 = (await st()).hist;
  judge('S10.4', '一次拖拽只产生一条历史', hist1 - hist0 === 1, 'hist +1', 'hist +' + (hist1 - hist0));

  await page.keyboard.down('Control'); await page.keyboard.press('KeyZ'); await page.keyboard.up('Control');
  await sleep(90);
  const lxUndo = (await L('A')).x;
  judge('S10.5', 'Ctrl+Z 撤销拖拽回到原位', Math.abs(lxUndo - 100) < 0.5, 'x=100', 'x=' + n2(lxUndo));

  await page.keyboard.down('Control'); await page.keyboard.press('KeyY'); await page.keyboard.up('Control');
  await sleep(90);
  const lxRedo = (await L('A')).x;
  const s = await st();
  judge('S10.6', 'Ctrl+Y 重做被撤销的拖拽', Math.abs(lxRedo - lx1) < 0.5, 'x=' + n2(lx1), 'x=' + n2(lxRedo), 'D2');

  await page.keyboard.down('Control'); await page.keyboard.press('KeyZ'); await page.keyboard.up('Control');
  await sleep(70);
  await page.keyboard.down('Control'); await page.keyboard.down('Shift');
  await page.keyboard.press('KeyZ');
  await page.keyboard.up('Shift'); await page.keyboard.up('Control');
  await sleep(90);
  const lxRedo2 = (await L('A')).x;
  judge('S10.7', 'Ctrl+Shift+Z 重做（另一条快捷键）', Math.abs(lxRedo2 - lx1) < 0.5, 'x=' + n2(lx1), 'x=' + n2(lxRedo2), 'D2');
  judge('S10.8', 'redo 不再依赖 App.future（历史指针推进即成功）', s.future === 'undefined', '未定义（依赖已移除）', 'App.future=' + s.future);

  const a3 = await R('A');
  await click(a3.cx, a3.cy);
  await page.keyboard.press('Delete');
  await sleep(90);
  const ids = await page.evaluate(() => __T.ids());
  judge('S10.9', 'Delete 删除选中图层', ids.indexOf('A') < 0, 'A 已移除', ids.join(',') || '(空)');
}

/* ================================================================ 运行 */
const SUITE = [
  ['S1', '点选 / Ctrl 深选 / 取消选中', s1],
  ['S2', '拖动精度（三画幅跟手 + 正逆变换）', s2],
  ['S3', '拖出画布松手 / 再拖 / 夹取', s3],
  ['S4', '失焦·切标签页 / 陈旧监听', s4],
  ['S5', '拖拽中 Esc', s5],
  ['S6', '拽角缩放（跟随 / 最小尺寸 / 存档）', s6],
  ['S7', '框选命中 / 整体拖动 / 整体缩放', s7],
  ['S8', '图标面板拖入画布落位', s8],
  ['S9', '旋转·属性面板联动 / 旋转后命中', s9],
  ['S10', '键盘微移 / Delete / 撤销重做', s10]
];

const t0 = Date.now();
const { browser } = await boot();
for (const item of SUITE) {
  if (ONLY && ONLY !== item[0]) continue;
  process.stdout.write(NL + '▸ ' + item[0] + ' ' + item[1] + NL);
  try {
    await item[2]();
  } catch (e) {
    rec(item[0] + '.x', item[1] + ' · 场景中断', 'FAIL', '正常跑完', String(e.message).slice(0, 140), '');
  }
}
await browser.close();

const pass = rows.filter(r => r.status === 'PASS').length;
const fail = rows.filter(r => r.status === 'FAIL').length;
const skip = rows.filter(r => r.status === 'N/A').length;

console.log(NL + '='.repeat(100));
console.log(' 拖拽交互审计 · ' + rows.length + ' 项 · PASS ' + pass + ' / FAIL ' + fail + ' / N/A ' + skip);
console.log('='.repeat(100));
let cur = '';
for (const r of rows) {
  const grp = r.id.split('.')[0];
  if (grp !== cur) { cur = grp; console.log(''); }
  const tag = r.status === 'PASS' ? '[PASS]' : r.status === 'FAIL' ? '[FAIL]' : '[ n/a]';
  console.log(tag + ' ' + pad(r.id, 8) + pad(r.name, 50) + ' 期望 ' + pad(r.want, 24) + ' 实测 ' + r.got + (r.bug && r.status === 'FAIL' ? '   <= ' + r.bug : ''));
}
if (consoleDrop.length) {
  console.log(NL + ' 页面自报的落位日志（panels.js:2020 的 [drop] 行）：');
  consoleDrop.forEach(l => console.log('   ' + l));
}
if (notes.length) {
  console.log(NL + ' 备注：');
  notes.forEach(n => console.log('  · ' + n));
}
if (shots.length) {
  console.log(NL + ' 截图：');
  [...new Set(shots)].forEach(s => console.log('  · ' + s));
}
console.log(NL + ' 用时 ' + ((Date.now() - t0) / 1000).toFixed(1) + 's   退出码 ' +
  (fail ? '1（= 发现缺陷，脚本本身正常）' : '0（全部通过）'));
console.log('='.repeat(100) + NL);
process.exit(fail ? 1 : 0);
