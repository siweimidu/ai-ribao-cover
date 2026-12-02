/* 验收这一轮两个修复：行照排 / 底纹满强度 + 所见即所得 */
import fs2 from 'node:fs'; import path from 'node:path';
import { launch } from 'file:///C:/Users/35238/.agents/skills/ai-daily-video/scripts/chrome.mjs';
const b = await launch(); const p = await b.newPage();
const errs = [];
p.on('pageerror', e => errs.push('PAGEERROR ' + e.message));
await p.setViewport({ width: 1600, height: 1000 });
await p.evaluateOnNewDocument(() => { try { localStorage.clear(); } catch (e) {} });
await p.goto('http://127.0.0.1:7791/index.html', { waitUntil: 'domcontentloaded' });
await p.waitForFunction('!!(window.App && App.doc)');
await new Promise(r => setTimeout(r, 1200));
const ok = [], bad = [];
const chk = (n, v, x) => (v ? ok : bad).push(n + (x ? ' · ' + x : ''));
async function render(linesA, linesB, tune) {
  return await p.evaluate(async (a, bb, tn) => {
    const doc = CV.composeSkill(CV.styleById('duo'), CV.defaultContent(), '169');
    doc.skill.a.lines = a; doc.skill.b.lines = bb;
    if (tn) Object.assign(doc.skill.tune, tn);
    App.setDoc(doc);
    await new Promise(r => setTimeout(r, 650));
    const svgs = Array.from(document.querySelectorAll('.duo-title'));
    const bg = document.querySelector('.cv-skill .bg');
    return {
      groups: svgs.map(s => Array.from(s.querySelectorAll('text.front')).map(t => t.textContent)),
      sizes: svgs.map(s => +s.querySelector('text.front').getAttribute('font-size')),
      bgOpacity: bg ? getComputedStyle(bg).opacity : 'none',
      wrap: window.__last.wrap, size: window.__last.titleSize
    };
  }, linesA, linesB, tune);
}
/* 1) 单行 → 一行 */
let r = await render(['GLM5.3灰度推送'], ['GPT-5.3全面开放']);
chk('单行输入 → 每组只排一行', r.groups.every(g => g.length === 1) && r.groups[0][0] === 'GLM5.3灰度推送', JSON.stringify(r.groups));
/* 2) 两行 → 两行，且不被改写 */
r = await render(['GLM5.3', '灰度推送'], ['GPT-5.3', '全面开放']);
chk('两行输入 → 原样两行', JSON.stringify(r.groups) === JSON.stringify([['GLM5.3', '灰度推送'], ['GPT-5.3', '全面开放']]), JSON.stringify(r.groups));
/* 3) 显式自动折行：只允许断在 GLM5.3|灰度推送 */
r = await render(['GLM5.3灰度推送'], ['GPT-5.3全面开放'], { wrap: 'auto' });
chk('开自动折行后断点正确', JSON.stringify(r.groups) === JSON.stringify([['GLM5.3', '灰度推送'], ['GPT-5.3', '全面开放']]), JSON.stringify(r.groups));
/* 4) 长句自动折行不切 token */
r = await render(['OpenAI 今日发布 GPT-6 大模型'], ['Claude 5 同步上线发布'], { wrap: 'auto' });
chk('长句折行不切断 GPT-6', !JSON.stringify(r.groups).match(/"GPT-\.?"|"6 /), JSON.stringify(r.groups));
/* 5) 底纹默认 100% */
r = await render(['A 组', '第二行'], ['B 组', '第二行']);
chk('底纹默认满强度', r.bgOpacity === '1', 'opacity=' + r.bgOpacity);
/* 6) 底纹浓度可调 */
r = await render(['A 组', '第二行'], ['B 组', '第二行'], {})
  .then(() => p.evaluate(async () => {
    const doc = App.doc; doc.skill.bgOpacity = .4; App.setDoc(doc);
    await new Promise(r => setTimeout(r, 500));
    return getComputedStyle(document.querySelector('.cv-skill .bg')).opacity;
  }));
chk('底纹浓度滑杆生效', Math.abs(Number(r) - .4) < .02, 'opacity=' + r);
/* 7) 底纹样式：编辑器 vs 纯渲染页（真源 CSS），必须一致 */
const cmp = await p.evaluate(async () => {
  const doc = CV.composeSkill(CV.styleById('duo'), CV.defaultContent(), '169');
  App.setDoc(doc);
  await new Promise(r => setTimeout(r, 500));
  const bg = document.querySelector('.cv-skill .bg');
  const veil = document.querySelector('.cv-skill .veil');
  return {
    bgOp: bg ? getComputedStyle(bg).opacity : 'none',
    bgImg: bg ? (getComputedStyle(bg).backgroundImage || '').slice(-40) : 'none',
    veil: veil ? { op: getComputedStyle(veil).opacity, bgi: (getComputedStyle(veil).backgroundImage || '').slice(0, 30) } : null
  };
});
chk('编辑器底纹 opacity=1（不再被压暗）', cmp.bgOp === '1', 'bg=' + cmp.bgOp);
const r2 = await (async () => {
  const q = await b.newPage();
  await q.setViewport({ width: 1920, height: 1080 });
  await q.evaluateOnNewDocument(() => { window.__SKILL_ITEM = { id: 'cmp', layout: 'duo', ratio: '169', bg: '17-skeuomorphism', issue: '40',
    a: { icon: 'OpenAI/OpenAI/symbol-color', lines: ['A 组', '第二行'] },
    b: { icon: 'Anthropic/Claude/symbol-color', lines: ['B 组', '第二行'] } }; });
  await q.goto('http://127.0.0.1:7791/render.html', { waitUntil: 'domcontentloaded' });
  await q.waitForFunction('window.__ready === true', { timeout: 20000 }).catch(() => {});
  await new Promise(r => setTimeout(r, 700));
  const v = await q.evaluate(() => {
    const bg = document.querySelector('.cv-skill .bg'), veil = document.querySelector('.cv-skill .veil');
    return { bgOp: bg ? getComputedStyle(bg).opacity : 'none',
      veil: veil ? { op: getComputedStyle(veil).opacity } : null };
  });
  await q.close();
  return v;
})();
chk('与真源渲染页的底纹浓度一致', r2.bgOp === cmp.bgOp, 'render=' + r2.bgOp + ' / editor=' + cmp.bgOp);
chk('遮罩(veil)与真源一致', JSON.stringify(r2.veil) === JSON.stringify(cmp.veil && { op: cmp.veil.op }), JSON.stringify({ render: r2.veil, editor: cmp.veil && { op: cmp.veil.op } }));
/* 8) 样式表层面：编辑器 CSS 里不再有任何压低 .bg / .veil 的规则 */
const cssTxt = fs2.readFileSync('assets/css/skill-editor.css', 'utf8');
const hits2 = cssTxt.split('\n').map((l, i) => ({ l: l.trim(), i: i + 1 }))
  .filter(o => /\.bg\b|\.veil/.test(o.l) && /opacity/.test(o.l));
chk('editor.css 里没有压暗底纹的规则', hits2.length === 0, hits2.map(o => o.i + ':' + o.l).join(' | ') || '干净');
/* 9) 整站仍无 JS 报错 + 截图留档 */
await p.evaluate(() => { if (App.applyZoom) App.applyZoom(App.zoom || 1); });
await new Promise(r => setTimeout(r, 400));
const dir = path.resolve('out', 'fix'); fs2.mkdirSync(dir, { recursive: true });
await p.evaluate(async () => {
  const doc = CV.composeSkill(CV.styleById('duo'), CV.defaultContent(), '169');
  doc.skill.a.lines = ['GLM5.3灰度推送']; doc.skill.b.lines = ['GPT-5.3全面开放'];
  App.setDoc(doc); App.sel = null;
  await new Promise(r => setTimeout(r, 900));
});
await p.screenshot({ path: path.join(dir, 'duo-single-line.png') });
await b.close();
console.log('OK ' + ok.length); ok.forEach(x => console.log('  ✓ ' + x));
if (bad.length) { console.log('BAD ' + bad.length); bad.forEach(x => console.log('  ✗ ' + x)); }
if (errs.length) { console.log('JS ' + errs.length); [...new Set(errs)].slice(0,5).forEach(x=>console.log('  ! '+x)); }
console.log((bad.length||errs.length) ? 'FIX: NOT CLEAN' : 'FIX: ALL PASS');
process.exit(0);
