/* ==========================================================================
   像素级对拍（parity）：同一份封面数据 → skills 真源 template.html / 站点 render.html
   用法: node tools/parity.mjs [--layout press,swiss] [--ratio 169] [--scale 1]
                              [--threshold 16] [--data out/parity]
   产物: out/parity/<layout>-ref.png / <layout>-<style>.png / <layout>-diff.png / report.json
   ========================================================================== */
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import zlib from 'node:zlib';
import crypto from 'node:crypto';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SKILL_ROOT = path.resolve(process.env.COVER_SKILL_ROOT || path.join(ROOT, '..', '_cover_skill'));
const OUT = path.join(ROOT, 'out', 'parity');
const TMP = path.join(OUT, '_tmp');
const CHROME_HELPER = process.env.COVER_CHROME_HELPER
  || 'C:/Users/35238/.agents/skills/ai-daily-video/scripts/chrome.mjs';

const argv = process.argv.slice(2);
const flag = (n, d) => { const i = argv.indexOf(n); return i > -1 && argv[i + 1] ? argv[i + 1] : d; };
const LAYOUTS = String(flag('--layout', 'press,swiss')).split(',').map(s => s.trim()).filter(Boolean);
const RATIO = String(flag('--ratio', '169'));
const SCALE = Math.max(1, Number(flag('--scale', 1)) || 1);   /* 只放大落盘图片，指标永远按 1x 算 */
const THRESHOLD = Math.max(0, Number(flag('--threshold', 16)));
const DATA_DIR = path.resolve(ROOT, flag('--data', 'out/parity'));

/* 站点没有 '11' 这个画幅 id（叫 square）；其余同名同尺寸 */
const SITE_STYLE = { press: 'press', swiss: 'swiss2' };
const SITE_RATIO = { '11': 'square' };
const REF_SIZE = { '169': [1920, 1080], '916': [1080, 1920], '43': [1440, 1080], '11': [1080, 1080], '34': [1080, 1440], '1610': [1920, 1200], '67': [1080, 1260] };

/* ---------------------------- 默认数据（首次运行落盘） ---------------------------- */
const JUYA = ['Anthropic/Claude/symbol-color', 'Anthropic/Anthropic/symbol-color', 'Google/Gemini/symbol-color',
  'DeepSeek/DeepSeek/symbol-color', '月之暗面/Kimi/symbol-color', '智谱 AI/ChatGLM/symbol-color',
  'MiniMax/MiniMax/symbol-color', 'xAI/Grok/symbol-color', 'xAI/Cursor/symbol-color'];

function defaultData(layout) {
  const base = {
    layout, ratio: RATIO, date: '2026.10.28', issue: '561', header: 'AI日报 | 第 561 期'
  };
  if (layout === 'press') {
    return Object.assign(base, {
      titleLines: ['OpenAI 发布', 'GPT-6.1 Terra'],
      icon: 'OpenAI/OpenAI/symbol-color',
      heroIcon: 'OpenAI/OpenAI/symbol-color',
      brand: 'OpenAI', product: 'GPT-6.1 Terra', tone: '#10a37f',
      kicker: 'AI 日报 · 新模型进入新阶段',
      bg: '17-skeuomorphism'
    });
  }
  return Object.assign(base, {
    titleLines: ['Anthropic 发布', 'Claude Duet'],
    brand: 'Anthropic', product: 'Claude Duet', tone: '#c15f3c',
    icon: JUYA[0],
    icons: JUYA.slice(1), iconCount: 9,      /* 与站点 swiss2 的 JUYA_POOL 同序，避免图标集成为混淆项 */
    kicker: 'AI 日报 · 长上下文再进化',
    bg: '06-artnouveau'
  });
}

function loadData(layout) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const p = path.join(DATA_DIR, 'data-' + layout + '.json');
  if (!fs.existsSync(p)) {
    fs.writeFileSync(p, JSON.stringify(defaultData(layout), null, 2) + '\n', 'utf8');
    console.log('  新建数据文件 ' + rel(p));
  }
  const d = JSON.parse(fs.readFileSync(p, 'utf8'));
  if (d.layout && d.layout !== layout) throw new Error(p + ' 里的 layout=' + d.layout + '，与命令行 ' + layout + ' 不符');
  if (d.ratio && d.ratio !== RATIO) console.log('  注意：' + rel(p) + ' 里 ratio=' + d.ratio + '，按命令行 --ratio ' + RATIO + ' 渲染');
  return { data: Object.assign({ ratio: RATIO }, d, { ratio: RATIO }), file: p };
}

const rel = (p) => path.relative(ROOT, p).replace(/\\/g, '/');

/* ---------------------------- 静态服务 ---------------------------- */
const MIME = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.svg': 'image/svg+xml',
  '.ttf': 'font/ttf', '.otf': 'font/otf', '.woff2': 'font/woff2', '.ico': 'image/x-icon'
};

function staticServer(rootDir) {
  return http.createServer((req, res) => {
    try {
      const url = decodeURIComponent((req.url || '/').split('?')[0]);
      const abs = path.join(rootDir, path.normalize(url).replace(/^([/\\])+/, ''));
      if (!abs.startsWith(rootDir) || !fs.existsSync(abs) || !fs.statSync(abs).isFile()) {
        res.writeHead(404); res.end('not found'); return;
      }
      res.writeHead(200, {
        'Content-Type': MIME[path.extname(abs).toLowerCase()] || 'application/octet-stream',
        'Cache-Control': 'no-store'
      });
      fs.createReadStream(abs).pipe(res);
    } catch (e) { res.writeHead(500); res.end(String(e)); }
  });
}

const listen = (s) => new Promise((r) => s.listen(0, '127.0.0.1', r));
const port = (s) => 'http://127.0.0.1:' + s.address().port;

/* ---------------------------- PNG 编解码（零依赖） ---------------------------- */
const CRC = (() => {
  const t = new Int32Array(256);
  for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c; }
  return t;
})();
const crc32 = (buf) => { let c = -1; for (let i = 0; i < buf.length; i++) c = CRC[(c ^ buf[i]) & 255] ^ (c >>> 8); return (c ^ -1) >>> 0; };

function paeth(a, b, c) {
  const p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c);
  return pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
}

function decodePNG(buf) {
  if (buf.readUInt32BE(0) !== 0x89504e47) throw new Error('不是 PNG');
  let off = 8, w = 0, h = 0, depth = 0, colorType = 0, interlace = 0;
  const idat = [];
  while (off + 8 <= buf.length) {
    const len = buf.readUInt32BE(off);
    const type = buf.toString('ascii', off + 4, off + 8);
    const data = buf.subarray(off + 8, off + 8 + len);
    if (type === 'IHDR') {
      w = data.readUInt32BE(0); h = data.readUInt32BE(4);
      depth = data[8]; colorType = data[9]; interlace = data[12];
    } else if (type === 'IDAT') idat.push(data);
    else if (type === 'IEND') break;
    off += 12 + len;
  }
  if (depth !== 8) throw new Error('只支持 8bit PNG（实际 ' + depth + '）');
  if (interlace) throw new Error('不支持隔行 PNG');
  const CH = { 0: 1, 2: 3, 4: 2, 6: 4 }[colorType];
  if (!CH) throw new Error('不支持的 PNG colorType ' + colorType);
  const raw = zlib.inflateSync(Buffer.concat(idat));
  const stride = w * CH, out = Buffer.alloc(w * h * 4);
  let prev = Buffer.alloc(stride), p = 0;
  for (let y = 0; y < h; y++) {
    const ft = raw[p++];
    const line = Buffer.from(raw.subarray(p, p + stride)); p += stride;
    if (ft === 1) for (let i = CH; i < stride; i++) line[i] = (line[i] + line[i - CH]) & 255;
    else if (ft === 2) for (let i = 0; i < stride; i++) line[i] = (line[i] + prev[i]) & 255;
    else if (ft === 3) for (let i = 0; i < stride; i++) line[i] = (line[i] + ((i >= CH ? line[i - CH] : 0) + prev[i] >> 1)) & 255;
    else if (ft === 4) for (let i = 0; i < stride; i++) line[i] = (line[i] + paeth(i >= CH ? line[i - CH] : 0, prev[i], i >= CH ? prev[i - CH] : 0)) & 255;
    else if (ft !== 0) throw new Error('未知 PNG 过滤类型 ' + ft);
    for (let x = 0; x < w; x++) {
      const s = x * CH, d = (y * w + x) * 4;
      if (CH === 1) { out[d] = out[d + 1] = out[d + 2] = line[s]; }
      else if (CH === 2) { out[d] = out[d + 1] = out[d + 2] = line[s]; }
      else if (CH === 3) { out[d] = line[s]; out[d + 1] = line[s + 1]; out[d + 2] = line[s + 2]; }
      else { out[d] = line[s]; out[d + 1] = line[s + 1]; out[d + 2] = line[s + 2]; }
      out[d + 3] = CH === 4 ? line[s + 3] : 255;
    }
    prev = line;
  }
  return { w, h, data: out };
}

function encodePNG(w, h, rgba) {
  const stride = w * 4;
  const raw = Buffer.alloc((stride + 1) * h);
  for (let y = 0; y < h; y++) rgba.copy(raw, y * (stride + 1) + 1, y * stride, y * stride + stride);
  const chunk = (type, data) => {
    const b = Buffer.alloc(data.length + 12);
    b.writeUInt32BE(data.length, 0);
    b.write(type, 4, 'ascii');
    data.copy(b, 8);
    b.writeUInt32BE(crc32(Buffer.concat([Buffer.from(type, 'ascii'), data])), 8 + data.length);
    return b;
  };
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4);
  ihdr[8] = 8; ihdr[9] = 6; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', zlib.deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0))
  ]);
}

function scaleNearest(img, w, h) {
  const out = Buffer.alloc(w * h * 4);
  for (let y = 0; y < h; y++) {
    const sy = Math.min(img.h - 1, Math.floor(y * img.h / h));
    for (let x = 0; x < w; x++) {
      const sx = Math.min(img.w - 1, Math.floor(x * img.w / w));
      const s = (sy * img.w + sx) * 4, d = (y * w + x) * 4;
      out[d] = img.data[s]; out[d + 1] = img.data[s + 1]; out[d + 2] = img.data[s + 2]; out[d + 3] = img.data[s + 3];
    }
  }
  return { w, h, data: out };
}

/* ---------------------------- 比对 ---------------------------- */
const CELLS = ['TL', 'TC', 'TR', 'ML', 'MC', 'MR', 'BL', 'BC', 'BR'];

function compare(a, b, threshold) {
  const w = a.w, h = a.h;
  const diff = Buffer.alloc(w * h * 4);
  const hit = new Array(9).fill(0), cnt = new Array(9).fill(0);
  const sumA = Array.from({ length: 9 }, () => [0, 0, 0]), sumB = Array.from({ length: 9 }, () => [0, 0, 0]);
  let mismatch = 0, sumMean = 0;
  for (let y = 0; y < h; y++) {
    const ry = Math.min(2, Math.floor(y * 3 / h));
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4, cell = ry * 3 + Math.min(2, Math.floor(x * 3 / w));
      const dr = Math.abs(a.data[i] - b.data[i]);
      const dg = Math.abs(a.data[i + 1] - b.data[i + 1]);
      const db = Math.abs(a.data[i + 2] - b.data[i + 2]);
      sumMean += (dr + dg + db) / 3;
      cnt[cell]++;
      sumA[cell][0] += a.data[i]; sumA[cell][1] += a.data[i + 1]; sumA[cell][2] += a.data[i + 2];
      sumB[cell][0] += b.data[i]; sumB[cell][1] += b.data[i + 1]; sumB[cell][2] += b.data[i + 2];
      if (Math.max(dr, dg, db) > threshold) {
        mismatch++; hit[cell]++;
        diff[i] = 255; diff[i + 1] = 32; diff[i + 2] = 32;
      } else {
        const lum = (a.data[i] * 299 + a.data[i + 1] * 587 + a.data[i + 2] * 114) / 1000;
        const g = Math.round(235 - (255 - lum) * 0.18);
        diff[i] = diff[i + 1] = diff[i + 2] = g;
      }
      diff[i + 3] = 255;
    }
  }
  const hex = (c) => '#' + c.map(v => Math.round(v).toString(16).padStart(2, '0')).join('');
  const grid = CELLS.map((name, i) => ({
    cell: name, pct: cnt[i] ? hit[i] / cnt[i] * 100 : 0,
    ref: hex(sumA[i].map(v => v / Math.max(1, cnt[i]))), site: hex(sumB[i].map(v => v / Math.max(1, cnt[i])))
  }));
  const worst = grid.reduce((m, g) => (g.pct > m.pct ? g : m), grid[0]);
  return {
    w, h, pixels: w * h,
    mismatchPct: mismatch / (w * h) * 100,
    meanChannelDiff: sumMean / (w * h),
    grid, worst, diff
  };
}

/* ---------------------------- 源码指纹 ---------------------------- */
/* 基线数字只对某一刻的源码成立；把 render.html 引用到的文件全算进去，代码一动指纹就变。 */
function siteSources() {
  const html = fs.readFileSync(path.join(ROOT, 'render.html'), 'utf8');
  const list = [];
  for (const m of html.matchAll(/<script[^>]+src="([^"]+)"/g)) list.push(m[1]);
  for (const m of html.matchAll(/<link[^>]+href="([^"]+\.css)"/g)) list.push(m[1]);
  return list.filter((s) => !/^https?:/i.test(s));
}
function hashFiles(files) {
  const h = crypto.createHash('sha1');
  for (const rel of files) {
    h.update(rel + '\0');
    try { h.update(fs.readFileSync(path.resolve(ROOT, rel))); } catch (e) { h.update('-'); }
  }
  return h.digest('hex').slice(0, 10);
}
const SITE_SOURCES = siteSources();
const SITE_FP = hashFiles(SITE_SOURCES);
const REF_FP = crypto.createHash('sha1').update(fs.readFileSync(path.join(SKILL_ROOT, 'template.html'))).digest('hex').slice(0, 10);

/* ---------------------------- 浏览器 ---------------------------- */
const blocked = new Set();
const http4xx = [];

async function newPage(browser, allowBases, w, h) {
  const page = await browser.newPage();
  await page.setViewport({ width: w, height: h, deviceScaleFactor: 1 });
  await page.setRequestInterception(true);
  page.on('request', (req) => {
    const u = req.url();
    if (!/^https?:/i.test(u)) return req.continue();
    if (allowBases.some((b) => u.startsWith(b))) return req.continue();
    blocked.add(u);                       /* Google Fonts 等外链一律掐掉，否则要么挂要么不可重复 */
    return req.abort();
  });
  page.on('response', (res) => { if (res.status() >= 400) http4xx.push(res.status() + ' ' + res.url()); });
  return page;
}

const settle = (page) => page.evaluate(async () => {
  await Promise.all(Array.from(document.images).map((im) => (im.decode ? im.decode().catch(() => { }) : Promise.resolve())));
  if (document.fonts) await document.fonts.ready;
  await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
});

/* A：skills 真源 ------------------------------------------------------------ */
async function renderRef(browser, refBase, data, dims, outPng) {
  const page = await newPage(browser, [refBase], dims[0], dims[1]);
  try {
    await page.goto(refBase + '/template.html', { waitUntil: 'load', timeout: 30000 });
    await page.waitForFunction('window.__ready === true', { timeout: 30000 });
    await page.evaluate((d) => window.renderCover(d), data);
    await settle(page);
    const last = await page.evaluate('window.__last || null');
    await page.screenshot({ path: outPng, type: 'png', clip: { x: 0, y: 0, width: dims[0], height: dims[1] } });
    return last;
  } finally { await page.close(); }
}

/* B：站点 render.html ------------------------------------------------------- */
/* skills 图标写成 a/b/variant（其 ICON_COLORS 也按这形式取键）；站点 CV.iconSrc 只认 a/b#variant。
   两套只是数据契约写法不同，图与品牌色是同一份，这里做一次等价换算，别让写法差异污染比对。 */
const toSiteIcon = (s) => {
  if (!s || s.includes('#')) return s || '';
  const i = s.lastIndexOf('/');
  return i < 0 ? s : s.slice(0, i) + '#' + s.slice(i + 1);
};

function siteContent(data, layout) {
  const lines = data.titleLines || (data.title ? [data.title] : []);
  const title = layout === 'swiss'
    ? [data.brand || lines[0] || '', data.product || lines.slice(1).join(' ') || ''].filter(Boolean).join('\n')
    : lines.join('\n');
  return {
    title,
    sub: data.sub || data.product || '',
    kicker: data.kicker || '',
    date: data.date || '',
    icon: toSiteIcon(data.icon),
    series: data.brand || data.series || '',
    foot: data.foot || '',
    badge: data.badge || String(data.issue || ''),
    brand: data.brand || '', product: data.product || '', tone: data.tone || '',
    icons: (data.icons || []).map(toSiteIcon)
  };
}

/* 站点 skill 引擎只把 content 的一部分搬进 doc.skill（icons / iconCount / bg / tone / header /
   heroIcon 还在用它内置的默认值，date 还会被 . 和 / 统一成 -）。要两边拿到同一份数据，
   就得在 doc.skill 上把这些字段补齐——doc.skill 本来就是可序列化的数据，不算改渲染逻辑。 */
function skillOverlay(data) {
  const lines = (data.titleLines || (data.title ? [data.title] : []))
    .map((s) => String(s).trim()).filter(Boolean);
  const icons = [data.icon].concat(data.icons || []).filter(Boolean).slice(0, 9);
  return {
    title: lines.join('\n'),
    brand: data.brand || lines[0] || '',
    product: data.product || lines[lines.length - 1] || '',
    kicker: data.kicker || '', foot: data.foot || '',
    date: String(data.date || ''), issue: Number(data.issue) || 1,
    header: data.header || ('AI日报 | 第 ' + (data.issue || 1) + ' 期'),
    icon: data.icon || '', icons, iconCount: icons.length,
    heroIcon: data.heroIcon || data.icon || '',
    tone: data.tone || '', gradientTone: data.gradientTone || '',
    bg: data.bg || ''
  };
}

async function composeSite(browser, siteBase, data, layout) {
  const page = await newPage(browser, [siteBase], 1920, 1080);
  try {
    await page.goto(siteBase + '/render.html', { waitUntil: 'load', timeout: 30000 });
    await page.waitForFunction('window.CV && typeof CV.compose === "function"', { timeout: 20000 });
    return await page.evaluate((p) => {
      /* 固定"今天"，否则票据日期/期号随运行日漂移，指标不可重复 */
      CV.todayIssue = function () { return { date: p.date, issue: p.issue }; };
      var doc = CV.compose(p.styleId, 'hero', p.content, p.ratioId);
      if (doc && doc.skill) Object.assign(doc.skill, p.skill || {});
      return doc;
    }, {
      styleId: SITE_STYLE[layout], ratioId: SITE_RATIO[data.ratio] || data.ratio,
      content: siteContent(data, layout), skill: skillOverlay(data),
      date: data.date || '2026.10.28', issue: Number(data.issue) || 1
    });
  } finally { await page.close(); }
}

async function renderSite(browser, siteBase, doc, outPng) {
  const name = path.basename(outPng, '.png') + '.json';
  fs.mkdirSync(TMP, { recursive: true });
  fs.writeFileSync(path.join(TMP, name), JSON.stringify(doc), 'utf8');
  const url = siteBase + '/render.html?doc=' + encodeURIComponent('/out/parity/_tmp/' + name);
  const page = await newPage(browser, [siteBase], doc.w, doc.h);
  try {
    await page.goto(url, { waitUntil: 'load', timeout: 30000 });
    await page.waitForFunction('window.__ready === true || window.__error', { timeout: 30000 });
    const err = await page.evaluate('window.__error || null');
    if (err) throw new Error('站点渲染报错: ' + err);
    await settle(page);
    await page.screenshot({ path: outPng, type: 'png', clip: { x: 0, y: 0, width: doc.w, height: doc.h } });
  } finally { await page.close(); }
}

/* ---------------------------- 主流程 ---------------------------- */
fs.mkdirSync(OUT, { recursive: true });
fs.mkdirSync(TMP, { recursive: true });

if (!fs.existsSync(path.join(SKILL_ROOT, 'template.html'))) {
  console.error('找不到 skills 真源：' + SKILL_ROOT + '\ntemplate.html 不存在。用 COVER_SKILL_ROOT 环境变量指定 _cover_skill 目录。');
  process.exit(1);
}

/* 用自带的静态服务起站点：render.html 只引用 assets/js/*.js 单独文件，不需要 tools/server.mjs
   的打包逻辑——那会顺手重写 assets/js/bundle.js（本工具的边界外），也对拍无关。 */
const siteServer = staticServer(ROOT);
const refServer = staticServer(SKILL_ROOT);
await listen(siteServer);
await listen(refServer);
const siteBase = port(siteServer);
const refBase = port(refServer);

/* chrome.mjs 的 chromePath() 不认 Program Files 里的系统 Chrome，这里补一条兜底 */
function resolveChrome(mod) {
  const direct = [process.env.CHROME_PATH, process.env.PUPPETEER_EXECUTABLE_PATH].filter(Boolean);
  for (const p of direct) if (fs.existsSync(p)) return p;
  try { const p = mod.chromePath && mod.chromePath(); if (p && fs.existsSync(p)) return p; } catch (e) { }
  for (const p of [
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
    (process.env.LOCALAPPDATA || '') + '/Google/Chrome/Application/chrome.exe',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/usr/bin/google-chrome', '/usr/bin/chromium'
  ].filter(Boolean)) if (fs.existsSync(p)) return p;
  return null;
}

const chromeMod = await import(pathToFileURL(CHROME_HELPER).href);
const exePath = resolveChrome(chromeMod);
if (!exePath) {
  console.error('找不到 Chrome。设 CHROME_PATH 环境变量指向 chrome.exe。');
  process.exit(1);
}
const browser = await chromeMod.loadPuppeteer().launch({
  headless: true, executablePath: exePath, args: chromeMod.LAUNCH_ARGS
});
const rows = [];
const report = {
  generatedAt: new Date().toISOString(), ratio: RATIO, threshold: THRESHOLD, scale: SCALE,
  skillRoot: SKILL_ROOT, sourceFp: { site: SITE_FP, ref: REF_FP }, siteSources: SITE_SOURCES, rows: []
};

try {
  for (const layout of LAYOUTS) {
    if (!SITE_STYLE[layout]) throw new Error('未知 layout：' + layout + '（可选 press / swiss）');
    const styleId = SITE_STYLE[layout];
    const dims = REF_SIZE[RATIO] || REF_SIZE['169'];
    const tag = layout + (RATIO === '169' ? '' : '-' + RATIO);
    const refPng = path.join(OUT, tag + '-ref.png');
    const sitePng = path.join(OUT, tag + '-' + styleId + '.png');
    const diffPng = path.join(OUT, tag + '-diff.png');

    const { data, file } = loadData(layout);
    console.log('\n[' + layout + '] 数据 ' + rel(file));

    const t0 = Date.now();
    const last = await renderRef(browser, refBase, data, dims, refPng);
    const doc = await composeSite(browser, siteBase, data, layout);
    await renderSite(browser, siteBase, doc, sitePng);

    const refImg = decodePNG(fs.readFileSync(refPng));
    const siteRaw = decodePNG(fs.readFileSync(sitePng));
    const siteImg = (siteRaw.w === refImg.w && siteRaw.h === refImg.h)
      ? siteRaw : scaleNearest(siteRaw, refImg.w, refImg.h);

    const refBytes = fs.statSync(refPng).size, siteBytes = fs.statSync(sitePng).size;
    const suspectBlank = siteBytes < refBytes * 0.25;   /* 站点出图只有 ref 的零头 → 多半渲染/样式没生效 */

    const m = compare(refImg, siteImg, THRESHOLD);
    fs.writeFileSync(diffPng, encodePNG(m.w, m.h, m.diff));

    if (SCALE !== 1) {
      fs.writeFileSync(refPng, encodePNG(m.w * SCALE, m.h * SCALE, scaleNearest(refImg, m.w * SCALE, m.h * SCALE).data));
      fs.writeFileSync(sitePng, encodePNG(m.w * SCALE, m.h * SCALE, scaleNearest(siteRaw, m.w * SCALE, m.h * SCALE).data));
    }

    const metrics = { mismatchPct: +m.mismatchPct.toFixed(2), meanChannelDiff: +m.meanChannelDiff.toFixed(2) };
    const metricsSha = crypto.createHash('sha1')
      .update(metrics.mismatchPct + '|' + metrics.meanChannelDiff + '|' + m.grid.map(g => g.pct.toFixed(3)).join(','))
      .digest('hex').slice(0, 12);

    const docInfo = {
      engine: doc.engine || 'layer', style: doc.style, layout: doc.layout, w: doc.w, h: doc.h,
      layers: (doc.layers || []).length,
      skill: doc.skill ? { iconCount: doc.skill.iconCount, bg: doc.skill.bg, date: doc.skill.date, icon: doc.skill.icon } : null
    };

    const row = {
      layout, style: styleId, ratio: RATIO, dataFile: rel(file),
      ref: { file: rel(refPng), w: refImg.w, h: refImg.h, last },
      site: { file: rel(sitePng), w: siteRaw.w, h: siteRaw.h, style: doc.style, layout: doc.layout, doc: docInfo },
      resized: siteRaw.w !== refImg.w || siteRaw.h !== refImg.h,
      diff: { file: rel(diffPng), w: m.w, h: m.w },
      mismatchPct: metrics.mismatchPct, meanChannelDiff: metrics.meanChannelDiff,
      grid: m.grid.map(g => ({ cell: g.cell, pct: +g.pct.toFixed(2), ref: g.ref, site: g.site })),
      worst: { cell: m.worst.cell, pct: +m.worst.pct.toFixed(2), ref: m.worst.ref, site: m.worst.site },
      bytes: { ref: refBytes, site: siteBytes }, suspectBlank,
      sourceFp: { site: SITE_FP, ref: REF_FP },
      metricsSha, ms: Date.now() - t0
    };
    rows.push(row); report.rows.push(row);
  }
} finally {
  await browser.close();
  siteServer.close();
  refServer.close();
}

/* ---------------------------- 输出 ---------------------------- */
const pad = (s, n) => String(s).padEnd(n);
const lpad = (s, n) => String(s).padStart(n);

console.log('\n' + pad('layout', 8) + pad('ratio', 7) + pad('ref', 11) + pad('site', 11) + lpad('不一致%', 9) + lpad('平均通道差', 11) + '   最差分区');
console.log('-'.repeat(96));
for (const r of rows) {
  console.log(pad(r.layout, 8) + pad(r.ratio, 7)
    + pad(r.ref.w + '×' + r.ref.h, 11) + pad(r.site.w + '×' + r.site.h, 11)
    + lpad(r.mismatchPct.toFixed(2), 9) + lpad(r.meanChannelDiff.toFixed(1), 11)
    + '   ' + r.worst.cell + ' ' + r.worst.pct.toFixed(1) + '%  (ref ' + r.worst.ref + ' / site ' + r.worst.site + ')');
}
console.log('-'.repeat(96));
for (const r of rows) {
  console.log('\n九宫格差异%  ' + r.layout + '  （阈值 ' + THRESHOLD + '/255）');
  for (let i = 0; i < 3; i++) {
    console.log('  ' + [0, 1, 2].map((j) => pad(CELLS[i * 3 + j] + ' ' + r.grid[i * 3 + j].pct.toFixed(1) + '%', 14)).join(''));
  }
  console.log('  指标指纹 ' + r.metricsSha + '   （同一输入两次运行应完全一致）');
  if (r.ref.last) console.log('  skills __last ' + JSON.stringify(r.ref.last));
  console.log('  站点 doc ' + JSON.stringify(r.site.doc));
  if (r.resized) console.log('  注意：站点出图尺寸与 ref 不同，已最近邻缩放后比对');
  if (r.suspectBlank) console.log('  ⚠ 站点出图只有 ' + (r.bytes.site / 1024).toFixed(0) + ' KB（ref ' + (r.bytes.ref / 1024).toFixed(0) + ' KB）——疑似渲染没画完/样式没生效，这个数字不可当基线用');
}

fs.writeFileSync(path.join(OUT, 'report.json'), JSON.stringify(report, null, 2) + '\n', 'utf8');
console.log('\n产物目录 ' + rel(OUT));
if (blocked.size) console.log('已拦截外链请求 ' + blocked.size + ' 条：' + [...blocked].slice(0, 3).join(' , '));
if (http4xx.length) console.log('页面内 4xx 资源 ' + http4xx.length + ' 条（图标/字体缺失会导致空白）：' + http4xx.slice(0, 5).join(' , '));
console.log('源码指纹  站点 ' + SITE_FP + '（render.html 引用 ' + SITE_SOURCES.length + ' 个文件） / skills ' + REF_FP);
console.log('          基线数字只对这两个指纹成立；源码一动就得重跑。');
console.log('报告 ' + rel(path.join(OUT, 'report.json')));
