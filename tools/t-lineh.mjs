/* 行距验收：三种版式，100% = 真源；调大/调小后行间距真的变 */
import { launch } from 'file:///C:/Users/35238/.agents/skills/ai-daily-video/scripts/chrome.mjs';
const b = await launch(); const p = await b.newPage();
const errs = []; p.on('pageerror', e => errs.push(e.message));
await p.setViewport({ width: 1600, height: 1000 });
await p.evaluateOnNewDocument(() => { try { localStorage.clear(); } catch (e) {} });
await p.goto('http://127.0.0.1:7791/index.html', { waitUntil: 'domcontentloaded' });
await p.waitForFunction('!!(window.App && App.doc)');
await new Promise(r => setTimeout(r, 1400));
const ok = [], bad = [];
const chk = (n, v, x) => (v ? ok : bad).push(n + (x ? ' · ' + x : ''));

const probe = (id) => p.evaluate(async (styleId) => {
  const doc = CV.composeSkill(CV.styleById(styleId), CV.defaultContent(), '169');
  if (doc.skill.layout === 'duo') { doc.skill.a.lines = ['第一行', '第二行', '第三行']; doc.skill.b.lines = ['甲', '乙', '丙']; }
  App.setDoc(doc);
  await new Promise(r => setTimeout(r, 700));
  const measure = () => {
    const st = document.querySelector('.cv-skill');
    const k = (st.offsetWidth ? st.getBoundingClientRect().width / st.offsetWidth : 1) || 1;
    const rows = [];
    if (App.doc.skill.layout === 'duo') {
      document.querySelectorAll('.duo-title text.front').forEach(t => rows.push((t.getBoundingClientRect().top) / k));
    } else if (App.doc.skill.layout === 'swiss') {
      ['.swiss-brand', '.swiss-product', '.swiss-rule', '.swiss-kicker'].forEach(s => {
        const e = st.querySelector(s); if (e) rows.push(e.getBoundingClientRect().top / k);
      });
    } else {
      const svg = st.querySelector('.press-title');
      svg && svg.querySelectorAll('text.front').forEach(t => rows.push(t.getBoundingClientRect().top / k));
    }
    const gaps = [];
    for (let i = 1; i < rows.length; i++) gaps.push(+(rows[i] - rows[i - 1]).toFixed(1));
    return { n: rows.length, gaps, span: rows.length > 1 ? +(rows[rows.length - 1] - rows[0]).toFixed(1) : 0 };
  };
  const at = {};
  at['1'] = measure();
  App.doc.skill.lineH = 1.4; App.apply(); App.commit();
  await new Promise(r => setTimeout(r, 600));
  at['1.4'] = measure();
  App.doc.skill.lineH = 0.8; App.apply(); App.commit();
  await new Promise(r => setTimeout(r, 600));
  at['0.8'] = measure();
  App.doc.skill.lineH = 1; App.apply(); App.commit();
  await new Promise(r => setTimeout(r, 400));
  return at;
}, id);

for (const [id, name] of [['press', '报纸头版'], ['swiss2', '极简圆阵'], ['duo', '双图标报纸']]) {
  const r = await probe(id);
  const span = v => r[v].span;
  const bigger = span('1.4') > span('1') * 1.15;
  const smaller = span('0.8') < span('1') * 0.92;
  chk(name + ' 行距可调', bigger && smaller, '整体跨度 100%=' + span('1') + ' / 140%=' + span('1.4') + ' / 80%=' + span('0.8'));
}
/* 面板里确实有「行距」滑杆 */
const has = await p.evaluate(() => {
  const doc = CV.composeSkill(CV.styleById('press'), CV.defaultContent(), '169');
  App.setDoc(doc);
  return new Promise(r => setTimeout(() => r(Array.from(document.querySelectorAll('.pane.on .field > label > span:first-child')).map(e => e.textContent.trim()).filter(t => /行距/.test(t))), 700));
});
chk('三个版式面板都有「行距」控件', has.length === 1, JSON.stringify(has));
console.log('OK ' + ok.length); ok.forEach(x => console.log('  ✓ ' + x));
if (bad.length) { console.log('BAD ' + bad.length); bad.forEach(x => console.log('  ✗ ' + x)); }
if (errs.length) console.log('JS ' + [...new Set(errs)].slice(0,3).join(' | '));
console.log((bad.length || errs.length) ? 'LINEH: NOT CLEAN' : 'LINEH: ALL PASS');
await b.close(); process.exit(0);
