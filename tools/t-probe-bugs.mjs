import { launch } from 'file:///C:/Users/35238/.agents/skills/ai-daily-video/scripts/chrome.mjs';
const b = await launch(); const p = await b.newPage();
const errs = []; p.on('pageerror', e => errs.push(e.message));
await p.setViewport({ width: 1600, height: 1000 });
await p.evaluateOnNewDocument(() => { try { localStorage.clear(); } catch (e) {} });
await p.goto('http://127.0.0.1:7791/index.html', { waitUntil: 'domcontentloaded' });
await p.waitForFunction('!!(window.App && App.doc)');
await new Promise(r => setTimeout(r, 1400));

const out = await p.evaluate(async () => {
  const res = {};
  /* A 版式：duo（有日期票据） */
  const doc = CV.composeSkill(CV.styleById('duo'), CV.defaultContent(), '169');
  doc.skill.date = '2026-12-07';
  App.setDoc(doc);
  await new Promise(r => setTimeout(r, 700));
  const read = k => { const e = CV.skillEl(k); return e ? (e.textContent || '').replace(/\s+/g, ' ').trim() : 'none'; };
  res.beforeSource = read('date');

  /* 1) 加一个日期票据的克隆 */
  CV.skAddClone('date');
  await new Promise(r => setTimeout(r, 700));
  const cl = (App.doc.skill.clones || []).slice(-1)[0];
  const cloneKey = 'clone:' + cl.id;
  res.beforeClone = read(cloneKey);

  /* 2) 改源块的日期，看克隆块会不会跟着变 */
  App.doc.skill.date = '2026-03-21';
  App.apply(); App.commit();
  await new Promise(r => setTimeout(r, 900));
  res.afterSource = read('date');
  res.afterClone = read(cloneKey);
  res.cloneFollows = res.afterClone === res.afterSource;

  /* 3) 面板里两个日期类控件是否互相影响 */
  res.fields = Array.from(document.querySelectorAll('.pane.on .field > label > span:first-child')).map(e => e.textContent.trim());

  /* 4) 输入框：模拟连续输入，看焦点还在不在 */
  const inp = Array.from(document.querySelectorAll('.pane.on input.input, .pane.on textarea.input')).find(x => x.offsetParent);
  res.inputFound = !!inp;
  if (inp) {
    inp.focus();
    const before = document.activeElement === inp;
    inp.value = inp.value + 'X';
    inp.dispatchEvent(new Event('input', { bubbles: true }));
    await new Promise(r => setTimeout(r, 260));
    res.keptFocus = document.activeElement === inp;
    res.focusBefore = before;
    res.stillInDom = document.body.contains(inp);
  }
  return res;
});
console.log(JSON.stringify(out, null, 1));
if (errs.length) console.log('JS ' + [...new Set(errs)].slice(0,3).join(' | '));
await b.close(); process.exit(0);
