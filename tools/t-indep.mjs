/* 字段互不干扰：同一面板里改一个，其它字段的值/画布元素不该动 */
import { launch } from 'file:///C:/Users/35238/.agents/skills/ai-daily-video/scripts/chrome.mjs';
const b = await launch(); const p = await b.newPage();
const errs = []; p.on('pageerror', e => errs.push(e.message));
await p.setViewport({ width: 1600, height: 1000 });
await p.evaluateOnNewDocument(() => { try { localStorage.clear(); } catch (e) {} });
await p.goto('http://127.0.0.1:7791/index.html', { waitUntil: 'domcontentloaded' });
await p.waitForFunction('!!(window.App && App.doc)');
await new Promise(r => setTimeout(r, 1500));

const out = await p.evaluate(async () => {
  const res = {};
  const typeIn = async (sel, text) => {
    const n = document.querySelector(sel); if (!n) return false;
    n.focus(); n.value = text;
    n.dispatchEvent(new Event('input', { bubbles: true }));
    n.dispatchEvent(new Event('change', { bubbles: true }));
    await new Promise(r => setTimeout(r, 600));
    return true;
  };
  const vals = () => {
    const o = {};
    document.querySelectorAll('#paneProps .field').forEach(f => {
      const lb = f.querySelector('label > span'); const c = f.querySelector('input, textarea');
      if (lb && c && c.type !== 'range') o[lb.textContent.trim()] = c.value;
    });
    return o;
  };
  /* A. duo：上组 / 下组标题 */
  let doc = CV.composeSkill(CV.styleById('duo'), CV.defaultContent(), '169');
  doc.skill.a.lines = ['上组A', '第二行']; doc.skill.b.lines = ['下组B', '第二行'];
  App.setDoc(doc); await new Promise(r => setTimeout(r, 800));
  const beforeA = { a: JSON.stringify(App.doc.skill.a), b: JSON.stringify(App.doc.skill.b),
    ta: (document.querySelector('[data-f="f:上组标题"]') || {}).value, tb: (document.querySelector('[data-f="f:下组标题"]') || {}).value };
  await typeIn('[data-f="f:上组标题"]', '改过的上组');
  const afterA = { a: JSON.stringify(App.doc.skill.a), b: JSON.stringify(App.doc.skill.b),
    ta: (document.querySelector('[data-f="f:上组标题"]') || {}).value, tb: (document.querySelector('[data-f="f:下组标题"]') || {}).value };
  res.sections = { aChanged: beforeA.a !== afterA.a, bChanged: beforeA.b !== afterA.b,
    taChanged: beforeA.ta !== afterA.ta, tbChanged: beforeA.tb !== afterA.tb,
    tbSame: beforeA.tb === afterA.tb };

  /* B. 图标大小 vs 图标最大宽（tune 两个键） */
  const t0 = JSON.stringify(App.doc.skill.tune || {});
  await typeIn('input[data-f="f:图标大小"]', '0.45');
  const t1 = JSON.parse(JSON.stringify(App.doc.skill.tune || {}));
  res.tune = { before: t0, after: JSON.stringify(t1), maxWUntouched: t1.iconMaxW === undefined || t1.iconMaxW === 0.24,
    iconH: t1.iconH };

  /* C. 图层版式：X 与 Y 不互改 */
  const st = CV.STYLES.find(s => !s.engine);
  App.setDoc(CV.compose(CV.styleById(st.id), CV.defaultContent(), '169'));
  await new Promise(r => setTimeout(r, 700));
  App.sel = Object.keys(App.map)[0]; App.apply();
  await new Promise(r => setTimeout(r, 500));
  const L0 = App.selLayer();
  const xy0 = { x: L0.x, y: L0.y };
  const v0 = vals();
  await typeIn('input[data-f="f:X"]', '321');
  const v1 = vals();
  const L1 = App.selLayer();
  const diff = Object.keys({ ...v0, ...v1 }).filter(k => v0[k] !== v1[k]);
  res.layerXY = { xy0, xy1: { x: L1.x, y: L1.y }, diffFields: diff };
  return res;
});
console.log(JSON.stringify(out, null, 1));
if (errs.length) console.log('JS ' + [...new Set(errs)].slice(0, 3).join(' | '));
await b.close(); process.exit(0);
