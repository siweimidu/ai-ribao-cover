/* 共享：路径 / MIME / 静态文件 / Playwright 出图 */
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const OUT = path.join(ROOT, 'out');

/* ---- 用户设置（目前只有导出目录）：studio.settings.json ---- */
export const SETTINGS_FILE = path.join(ROOT, 'studio.settings.json');
export function defaultExportDir() {
  const home = process.env.USERPROFILE || process.env.HOME || ROOT;
  const desk = path.join(home, 'Desktop');
  try { if (fs.existsSync(desk)) return desk; } catch (e) { }
  return path.join(home, 'Downloads');
}
export function readSettings() {
  let s = {};
  try { if (fs.existsSync(SETTINGS_FILE)) s = JSON.parse(fs.readFileSync(SETTINGS_FILE, 'utf8')); } catch (e) { }
  if (!s.exportDir) s.exportDir = defaultExportDir();
  return s;
}
export function writeSettings(patch) {
  const s = Object.assign(readSettings(), patch || {});
  fs.writeFileSync(SETTINGS_FILE, JSON.stringify(s, null, 2), 'utf8');
  return s;
}
export const TMP = path.join(ROOT, 'out', '_tmp');

const CHROME_HELPER = process.env.COVER_CHROME_HELPER
  || 'C:/Users/35238/.agents/skills/ai-daily-video/scripts/chrome.mjs';
const FONT_DIRS = [
  path.join('C:', 'Windows', 'Fonts'),
  path.join(os.homedir(), 'AppData', 'Local', 'Microsoft', 'Windows', 'Fonts')
];

export const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ttf': 'font/ttf',
  '.otf': 'font/otf',
  '.woff2': 'font/woff2',
  '.md': 'text/markdown; charset=utf-8',
  '.ico': 'image/x-icon'
};

export function ensureDirs() {
  for (const d of [OUT, TMP]) fs.mkdirSync(d, { recursive: true });
}

export function sendJson(res, code, obj) {
  const b = Buffer.from(JSON.stringify(obj));
  res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Content-Length': b.length, 'Cache-Control': 'no-store' });
  res.end(b);
}

import zlib from 'node:zlib';

export function sendFile(req, res, abs, extraHeaders) {
  fs.stat(abs, (err, st) => {
    if (err || !st.isFile()) { res.writeHead(404); res.end('not found'); return; }
    const ext = path.extname(abs).toLowerCase();
    var noCache = /\.(html|css|js|mjs|json)$/i.test(ext);
    const h = Object.assign({
      'Content-Type': MIME[ext] || 'application/octet-stream'
    }, extraHeaders || {});
    const textLike = /\.(html|css|js|mjs|json|svg)$/i.test(ext);
    const ae = String((req && req.headers && req.headers['accept-encoding']) || '');
    const big = st.size > 1024;
    let enc = null;
    if (textLike && big) {
      if (/br/.test(ae)) enc = 'br';
      else if (/gzip/.test(ae)) enc = 'gzip';
    }
    if (enc) { h['Content-Encoding'] = enc; h['Vary'] = 'Accept-Encoding'; }
    else h['Content-Length'] = st.size;
    if (noCache) { h['Cache-Control'] = 'no-store, must-revalidate'; h['Pragma'] = 'no-cache'; h['Expires'] = '0'; }
    else if (/\.(png|jpg|jpeg|webp|woff2?|svg)$/i.test(ext)) { h['Cache-Control'] = 'public, max-age=31536000, immutable'; }
    res.writeHead(200, h);
    const src = fs.createReadStream(abs);
    if (!enc) { src.pipe(res); return; }
    const z = enc === 'br' ? zlib.createBrotliCompress({ params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 6 } }) : zlib.createGzip({ level: 6 });
    src.pipe(z).pipe(res);
  });
}

export function findFont(name) {
  const safe = path.basename(String(name || ''));
  if (!/\.(ttf|otf)$/i.test(safe)) return null;
  for (const d of FONT_DIRS) {
    const p = path.join(d, safe);
    if (fs.existsSync(p)) return p;
  }
  return null;
}

/* ------------------ Playwright ------------------ */
/* chrome.mjs 不会去猜系统 Chrome；本机装了 Chrome / Edge 就直接指过去，
   省得用户为了出图先去配 CHROME_PATH */
function sniffChrome() {
  if (process.env.CHROME_PATH) return process.env.CHROME_PATH;
  const cands = [
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
    path.join(os.homedir(), 'AppData/Local/Google/Chrome/Application/chrome.exe'),
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    'C:/Program Files/Microsoft/Edge/Application/msedge.exe'
  ];
  for (const c of cands) if (fs.existsSync(c)) { process.env.CHROME_PATH = c; return c; }
  return null;
}
let browserPromise = null;
async function getBrowser() {
  if (!browserPromise) {
    sniffChrome();
    try {
      const mod = await import(pathToFileURL(CHROME_HELPER).href);
      browserPromise = mod.launch();
    } catch (e) {
      const p = await import('puppeteer');
      browserPromise = p.default.launch({ args: ['--no-sandbox', '--disable-dev-shm-usage'] });
    }
  }
  return browserPromise;
}
export async function closeBrowser() {
  if (!browserPromise) return;
  try { const b = await browserPromise; await b.close(); } catch (e) { }
  browserPromise = null;
}

export async function renderDoc(doc, outName, scale, baseUrl, outDir) {
  ensureDirs();
  const name = String(outName || 'cover').replace(/[\\/:*?"<>|\s]+/g, '_');
  const tmpJson = path.join(TMP, name + '.json');
  fs.writeFileSync(tmpJson, JSON.stringify(doc), 'utf8');
  /* 导出目录：请求里指定的 > settings.exportDir > 项目 out/（保证目录一定存在） */
  let dir = outDir || readSettings().exportDir || OUT;
  if (!path.isAbsolute(String(dir))) dir = OUT;
  try { if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true }); } catch (e) { dir = OUT; }
  let outPng = path.join(dir, name + '.png');
  /* 同名文件不覆盖：cover.png → cover-2.png … */
  if (fs.existsSync(outPng)) {
    const stem = name;
    for (let i = 2; i < 100; i++) {
      const cand = path.join(dir, stem + '-' + i + '.png');
      if (!fs.existsSync(cand)) { outPng = cand; break; }
    }
  }
  /* 预览仍从项目 out/ 读：写入后再复制一份过去（静态托管也能看预览） */
  const previewPath = path.join(OUT, path.basename(outPng));
  const rel = '/out/_tmp/' + encodeURIComponent(name + '.json');
  const url = baseUrl + '/render.html?doc=' + encodeURIComponent(rel);

  const browser = await getBrowser();
  const page = await browser.newPage();
  try {
    await page.setViewport({ width: doc.w, height: doc.h, deviceScaleFactor: scale || 2 });
    await page.goto(url, { waitUntil: 'load', timeout: 30000 });
    await page.waitForFunction('window.__ready === true || window.__error', { timeout: 30000 });
    const err = await page.evaluate('window.__error || null');
    if (err) throw new Error(err);
    await page.evaluate('document.fonts.ready');
    // 等所有 <img>（品牌图标等）真正加载/解码完再截图，否则圆阵图标会拍成破图占位符
    await page.evaluate(async () => {
      const imgs = Array.from(document.images || []);
      await Promise.all(imgs.map((im) => (im.complete && im.naturalWidth > 0)
        ? Promise.resolve()
        : new Promise((res) => {
            im.addEventListener('load', res, { once: true });
            im.addEventListener('error', res, { once: true });
            setTimeout(res, 4000);
          })));
    });
    await page.evaluate(() => new Promise((r) => setTimeout(r, 120)));
    await page.screenshot({ path: outPng, type: 'png', clip: { x: 0, y: 0, width: doc.w, height: doc.h } });
  } finally {
    await page.close();
  }
  const st = fs.statSync(outPng);
  try { fs.copyFileSync(outPng, previewPath); } catch (e) { }
  return {
    ok: true, name: path.basename(outPng), path: outPng, dir: dir,
    url: '/out/' + encodeURIComponent(path.basename(outPng)),
    size: doc.w * (scale || 2) + '×' + doc.h * (scale || 2), bytes: st.size
  };
}

/* ------------------ AI ------------------ */
export function aiConfig() {
  const p = path.join(ROOT, 'studio.ai.json');
  let cfg = {};
  try { if (fs.existsSync(p)) cfg = JSON.parse(fs.readFileSync(p, 'utf8')); } catch (e) { }
  const key = process.env.COVER_AI_KEY || process.env.DEEPSEEK_API_KEY || cfg.apiKey || '';
  return {
    baseURL: (cfg.baseURL || 'https://api.deepseek.com').replace(/\/$/, ''),
    model: cfg.model || 'deepseek-chat',
    apiKey: key
  };
}

export function promptTemplate(styles, layouts) {
  return [
    '你是资深中文视觉编辑，为「AI 日报」设计 B 站竖版封面文案与版式。',
    '只输出 JSON，不要解释、不要 markdown 代码块。',
    '',
    '可选 style（风格）：' + styles,
    '可选 layout（版式）：' + layouts,
    '',
    '输出结构：',
    '{"style":"bauhaus","layout":"poster","content":{',
    '  "series":"频道名，6-14字",',
    '  "title":"主标题，用 \\n 分成 2 行，每行不超过 8 字，要有信息量和张力",',
    '  "sub":"副标题，14-26字，可把最关键的一句用 [[ ]] 包住作为高亮",',
    '  "kicker":"顶部小字，日期 · 期号",',
    '  "date":"YYYY.MM.DD",',
    '  "foot":"底部信息，12-20字",',
    '  "badge":"2-3 位数字，用于大水印",',
    '  "icon":"从以下品牌里选最贴切的：OpenAI/OpenAI, Anthropic/Claude, Google/Gemini, DeepSeek/DeepSeek, 月之暗面/Kimi, 智谱 AI/智谱 AI, MiniMax/MiniMax, 阿里通义/Qwen, xAI/Grok, 字节跳动/豆包"',
    '}}',
    '',
    '硬性要求：标题不能超过 16 字；不要出现书名号；不要出现"震惊""炸裂"这类口水词。',
    '',
    '创作简报：{{BRIEF}}',
    '指定风格（可空）：{{STYLE}}'
  ].join('\n');
}
