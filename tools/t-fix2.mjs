/* 验收：克隆独立 + 面板输入框连续输入不丢焦点 */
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

/* A. 克隆独立 */
const clone = await p.evaluate(async () => {
  const doc = CV.composeSkill(CV.styleById('duo'), CV.defaultContent(), '169');
  doc.skill.date = '2026-12-07';
  App.setDoc(doc);
  await new Promise(r => setTimeout(r, 700));
  const read = k => { const e = CV.skillEl(k); return e ? (e.textContent || '').replace(/\s+/g, ' ').trim() : 'none'; };
  CV.skAddClone('date');
  await new Promise(r => setTimeout(r, 700));
  const cl = (App.doc.skill.clones || []).slice(-1)[0];
  const ck = 'clone:' + cl.id;
  const atAdd = { src: read('date'), cl: read(ck), snap: { w: cl.w, h: cl.h, hasHtml: !!cl.html } };
  App.doc.skill.date = '2026-03-21';
  App.apply(); App.commit();
  await new Promise(r => setTimeout(r, 900));
  return { atAdd, src: read('date'), cl: read(ck) };
});
chk('克隆创建时保存了快照', clone.atAdd.snap.hasHtml && clone.atAdd.snap.w > 0, JSON.stringify(clone.atAdd.snap));
chk('改源块后，克隆块不再跟着变', clone.cl !== clone.src, '源=' + clone.src + ' | 克隆=' + clone.cl);
chk('源块本身仍正常更新', /0321|03-21/.test(clone.src), clone.src);

/* B. 面板输入框连续输入不丢焦点 */
const focus = await p.evaluate(async () => {
  const doc = CV.composeSkill(CV.styleById('duo'), CV.defaultContent(), '169');
  App.setDoc(doc);
  await new Promise(r => setTimeout(r, 800));
  const res = {};
  const typeInto = async (sel, text) => {
    const n = document.querySelector(sel);
    if (!n) return { found: false };
    n.focus();
    const keep = [];
    for (const ch of text) {
      n.value = n.value + ch;
      n.dispatchEvent(new Event('input', { bubbles: true }));
      await new Promise(r => setTimeout(r, 120));
      keep.push(document.activeElement === n && document.body.contains(n));
    }
    return { found: true, allKept: keep.every(Boolean), steps: keep.length, value: n.value };
  };
  res.dateInput = await typeInto('.pane.on input[data-f="f:日期"]', '99');
  res.dateField = App.doc.skill.date;
  res.titleTa = await typeInto('.pane.on textarea[data-f="f:上组标题"]', 'X');
  res.aLines = App.doc.skill.a.lines;
  res.headerField = await typeInto('.pane.on input[data-f="f:报头"]', '!');
  res.header = App.doc.skill.header;
  return res;
});
chk('「日期」输入框连续输入不丢焦点', focus.dateInput.allKept, JSON.stringify({ steps: focus.dateInput.steps, v: focus.dateInput.value, doc: focus.dateField }));
chk('「上组标题」文本域连续输入不丢焦点', focus.titleTa.allKept, JSON.stringify({ v: focus.titleTa.value, a: focus.aLines }));
chk('「报头」输入框连续输入不丢焦点', focus.headerField.allKept, JSON.stringify({ v: focus.headerField.value, doc: focus.header }));

console.log('OK ' + ok.length); ok.forEach(x => console.log('  ✓ ' + x));
if (bad.length) { console.log('BAD ' + bad.length); bad.forEach(x => console.log('  ✗ ' + x)); }
if (errs.length) { console.log('JS ' + [...new Set(errs)].slice(0,4).join(' | ')); }
console.log((bad.length || errs.length) ? 'FIX2: NOT CLEAN' : 'FIX2: ALL PASS');
await b.close(); process.exit(0);
