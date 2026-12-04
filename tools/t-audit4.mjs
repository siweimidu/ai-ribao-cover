/* 第 4 轮审计：图层版式面板输入框 / swiss+duo 行距滑杆 / 导出倍率 */
import fs2 from 'node:fs'; import path from 'node:path';
import { launch } from 'file:///C:/Users/35238/.agents/skills/ai-daily-video/scripts/chrome.mjs';
const TMP = path.resolve('_tmp_audit4');
const b = await launch(); const p = await b.newPage();
const errs = []; p.on('pageerror', e => errs.push(e.message));
p.on('console', m => { if (m.type() === 'error' && !/404/.test(m.text())) errs.push('C ' + m.text().slice(0, 120)); });
await p.setViewport({ width: 1600, height: 1000 });
await p.evaluateOnNewDocument(() => { try { localStorage.clear(); } catch (e) {} });
await p.goto('http://127.0.0.1:7791/index.html', { waitUntil: 'domcontentloaded' });
await p.waitForFunction('!!(window.App && App.doc)');
await new Promise(r => setTimeout(r, 1500));
const out = {};

/* 1) 图层版式（非 skills）：属性面板输入框连续输入 */
out.layerFocus = await p.evaluate(async () => {
  const st = CV.STYLES.find(s => !s.engine);
  const doc = CV.compose(CV.styleById(st.id), CV.defaultContent(), '169');
  App.setDoc(doc);
  await new Promise(r => setTimeout(r, 800));
  /* 点一个文字图层，让属性面板出现 */
  const key = Object.keys(App.map)[0];
  App.sel = key; App.apply();
  await new Promise(r => setTimeout(r, 500));
  const inputs = Array.from(document.querySelectorAll('#paneProps input.input, #paneProps textarea.input'))
    .filter(n => n.type !== 'range' && n.offsetParent);
  const res = [];
  for (const n of inputs.slice(0, 3)) {
    n.focus();
    const keep = [];
    for (const ch of 'abc') {
      n.value = n.value + ch;
      n.dispatchEvent(new Event('input', { bubbles: true }));
      await new Promise(r => setTimeout(r, 130));
      keep.push(document.activeElement === n && document.body.contains(n));
    }
    res.push({ label: (n.closest('.field') && n.closest('.field').querySelector('label > span') || {}).textContent || '?',
      kept: keep.every(Boolean) });
  }
  return { styleId: st.id, n: inputs.length, res };
});

/* 2) swiss / duo 的行距滑杆真的能动 */
const sliderOn = async (styleId) => p.evaluate(async (sid) => {
  const doc = CV.composeSkill(CV.styleById(sid), CV.defaultContent(), '169');
  if (doc.skill.layout === 'duo') { doc.skill.a.lines = ['一', '二', '三']; doc.skill.b.lines = ['甲', '乙', '丙']; }
  else if (doc.skill.layout === 'swiss') { doc.skill.brand = '品牌名'; doc.skill.product = '产品名'; }
  else { doc.skill.title = '一行\n二行\n三行'; }
  App.setDoc(doc);
  await new Promise(r => setTimeout(r, 800));
  const row = Array.from(document.querySelectorAll('#paneProps .field')).find(f => /行距/.test(f.textContent));
  const r = row && row.querySelector('input[type=range]');
  if (!r) return { found: false };
  const st = document.querySelector('.cv-skill');
  const k = (st.offsetWidth ? st.getBoundingClientRect().width / st.offsetWidth : 1) || 1;
  const span = () => {
    let tops = [];
    if (App.doc.skill.layout === 'duo') tops = Array.from(st.querySelectorAll('.duo-title text.front')).map(t => t.getBoundingClientRect().top / k);
    else if (App.doc.skill.layout === 'swiss') tops = ['.swiss-brand', '.swiss-product', '.swiss-kicker'].map(s => { const e = st.querySelector(s); return e ? e.getBoundingClientRect().top / k : null; }).filter(v => v != null);
    else tops = Array.from((st.querySelector('.press-title') || st).querySelectorAll('text.front')).map(t => t.getBoundingClientRect().top / k);
    return tops.length > 1 ? +(tops[tops.length - 1] - tops[0]).toFixed(1) : 0;
  };
  const s0 = span();
  r.value = '1.45'; r.dispatchEvent(new Event('input', { bubbles: true }));
  await new Promise(x => setTimeout(x, 700));
  const s1 = span();
  return { found: true, layout: App.doc.skill.layout, lineH: App.doc.skill.lineH, s0, s1, grew: s1 > s0 * 1.1 };
}, styleId);

out.sliderSwiss = await sliderOn('swiss2');
out.sliderDuo = await sliderOn('duo');

/* 3) 导出倍率：1× 与 2× 的像素尺寸不同 */
await p.evaluate(async (tmp) => {
  await fetch('api/settings', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ exportDir: tmp }) });
  App.settings.exportDir = tmp;
}, TMP);
const sizes = {};
for (const sc of [1, 2]) {
  const r = await p.evaluate(async (scale) => {
    const doc = CV.composeSkill(CV.styleById('duo'), CV.defaultContent(), '169');
    doc.skill.a.lines = ['倍率']; doc.skill.b.lines = ['测试'];
    App.setDoc(doc);
    await new Promise(r2 => setTimeout(r2, 500));
    const res = await fetch('api/render', { method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ doc: App.doc, name: 'scale-' + scale, scale: scale, dir: App.settings.exportDir }) });
    const j = await res.json();
    return { ok: j.ok, size: j.size, bytes: j.bytes };
  }, sc);
  sizes[sc] = r;
}
out.scale = sizes;

console.log(JSON.stringify(out, null, 1));
if (errs.length) console.log('JS ' + [...new Set(errs)].slice(0, 4).join(' | '));
await b.close();
try { fs2.rmSync(TMP, { recursive: true, force: true }); } catch (e) { }
process.exit(0);
