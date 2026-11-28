/* 把 cover-studio（skills 真源）同步进站点：CSS / 渲染器 / 图标色表 / 底纹 / 字体
   用法：node tools/sync-skill.mjs [skills目录]
   产物（全部是生成文件，别手改）：
     assets/css/skill.css        版式 CSS（选择器作用域化到 .cv-skill）
     assets/js/skill.render.js   真源渲染器（只把 stage 换成注入元素）
     assets/js/skill.spec.js     数据表（ICON_COLORS / ICON_PATTERNS / ICON_SIZES / RATIO_SIZES）
     assets/backgrounds/*.png    信息底纹原图
     assets/font/MiSans-Bold.ttf  assets/font/MiSans-Medium.ttf
*/
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SKILL = path.resolve(process.argv[2] || path.join(ROOT, '..', '_cover_skill'));
const BANNER = '/* 生成文件，勿手改：node tools/sync-skill.mjs 从 cover-studio skills 重新生成 */\n';

function die(m) { console.error('[sync-skill] ' + m); process.exit(1); }
function once(str, from, to, label) {
  const n = str.split(from).length - 1;
  if (n !== 1) die(label + ' 期望出现 1 次，实际 ' + n + ' 次：' + from.slice(0, 60));
  return str.replace(from, to);
}

const tplPath = path.join(SKILL, 'template.html');
if (!fs.existsSync(tplPath)) die('找不到 ' + tplPath + '（第一个参数传 skills 目录）');
const tpl = fs.readFileSync(tplPath, 'utf8');

/* ---------- 1. CSS ---------- */
const cssRaw = (tpl.match(/<style>([\s\S]*?)<\/style>/) || [])[1];
if (!cssRaw) die('template.html 里没有 <style>');

function scopeSelector(sel) {
  sel = sel.trim();
  if (sel === '*') return '.cv-skill,.cv-skill *';
  if (sel === 'html,body') return '.cv-skill-reset';
  if (sel.startsWith('#stage')) return sel.replace('#stage', '.cv-skill');
  if (sel.startsWith('.ratio-') || sel.startsWith('.layout-')) return '.cv-skill' + sel;
  return '.cv-skill ' + sel;
}

let css = cssRaw.replace(/@font-face\{[^}]*\}/g, (m) => m.replace(/url\('\/assets\/fonts\//g, "url('../font/"));
css = css.replace(/(^|\n)([^{}@\/]+)\{/g, (m, lead, sel) => {
  if (/^\s*$/.test(sel)) return m;
  return lead + scopeSelector(sel) + '{';
});
/* html,body 的白底规则对站点没意义，丢掉 */
css = css.replace(/\.cv-skill-reset\{[^}]*\}/g, '');

/* ---------- 2. 渲染器 ---------- */
const scriptRaw = (tpl.match(/<script>([\s\S]*?)<\/script>/) || [])[1];
if (!scriptRaw) die('template.html 里没有 <script>');
let renderJs = once(
  scriptRaw,
  "const stage = document.getElementById('stage');",
  "const stage = window.__SKSTAGE || document.getElementById('stage');",
  'stage 注入点'
);
/* GitHub Pages 是 /仓库名/ 子路径部署：绝对 /assets/... 会 404，必须相对 */
renderJs = once(renderJs, "encodeURI('/assets/icons/'", "encodeURI('assets/icons/'", '图标路径');
renderJs = once(renderJs, "encodeURI('/assets/backgrounds/'", "encodeURI('assets/backgrounds/'", '底纹路径');

/* ---------- 3. 数据表 ---------- */
const head = scriptRaw.slice(0, scriptRaw.indexOf('window.renderCover'));
const specSrc = head.replace("const stage = document.getElementById('stage');", 'const stage = null;');
let spec;
try {
  spec = new Function(specSrc + '\nreturn { ICON_COLORS, ICON_PATTERNS, ICON_SIZES, RATIO_SIZES };')();
} catch (e) { die('数据表求值失败：' + e.message); }
const specJs = BANNER + 'window.CV = window.CV || {};\nCV.SK = ' + JSON.stringify(spec, null, 1) + ';\n';

/* ---------- 4. 写文件 ---------- */
fs.mkdirSync(path.join(ROOT, 'assets', 'css'), { recursive: true });
fs.mkdirSync(path.join(ROOT, 'assets', 'js'), { recursive: true });
fs.writeFileSync(path.join(ROOT, 'assets', 'css', 'skill.css'), BANNER + css.trim() + '\n');
fs.writeFileSync(path.join(ROOT, 'assets', 'js', 'skill.render.js'), BANNER + renderJs.trim() + '\n');
fs.writeFileSync(path.join(ROOT, 'assets', 'js', 'skill.spec.js'), specJs);

/* ---------- 5. 资源 ---------- */
function copyAll(from, to, filter) {
  if (!fs.existsSync(from)) die('缺资源目录 ' + from);
  fs.mkdirSync(to, { recursive: true });
  let n = 0;
  for (const f of fs.readdirSync(from)) {
    if (filter && !filter(f)) continue;
    fs.copyFileSync(path.join(from, f), path.join(to, f));
    n++;
  }
  return n;
}
const nBg = copyAll(path.join(SKILL, 'assets', 'backgrounds'), path.join(ROOT, 'assets', 'backgrounds'), (f) => /\.png$/i.test(f));
const nFont = copyAll(path.join(SKILL, 'assets', 'fonts'), path.join(ROOT, 'assets', 'font'),
  (f) => /^(MiSans-(Bold|Medium|Heavy)|Inkfree)\.(ttf|otf)$/i.test(f));

/* 图标：站点已有同一套，只校验数量 */
const countPng = (d) => {
  let n = 0;
  const walk = (p) => { for (const e of fs.readdirSync(p, { withFileTypes: true })) {
    const q = path.join(p, e.name);
    if (e.isDirectory()) walk(q); else if (/\.png$/i.test(e.name)) n++;
  } };
  walk(d); return n;
};
const skIcons = countPng(path.join(SKILL, 'assets', 'icons'));
const siteIcons = countPng(path.join(ROOT, 'assets', 'icons'));

console.log('[sync-skill] css ' + css.length + 'B  render ' + renderJs.length + 'B  spec ' +
  Object.keys(spec.ICON_COLORS).length + ' 色 + ' + Object.keys(spec.ICON_PATTERNS).length + ' 阵型 + ' +
  Object.keys(spec.RATIO_SIZES).length + ' 画幅');
console.log('[sync-skill] 底纹 ' + nBg + ' 张，字体 ' + nFont + ' 个');
console.log('[sync-skill] 图标 skills=' + skIcons + ' site=' + siteIcons + (skIcons === siteIcons ? ' ✓' : ' ✗ 不一致'));
