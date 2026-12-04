import { launch } from 'file:///C:/Users/35238/.agents/skills/ai-daily-video/scripts/chrome.mjs';
const b = await launch(); const p = await b.newPage();
await p.setCacheEnabled(false);
await p.setViewport({ width: 1600, height: 1000 });
await p.evaluateOnNewDocument(() => { try { localStorage.clear(); } catch (e) {} });
await p.goto('http://127.0.0.1:7791/index.html', { waitUntil: 'domcontentloaded' });
await p.waitForFunction('!!(window.App && App.doc)');
await new Promise(r => setTimeout(r, 1500));
const out = await p.evaluate(async () => {
  const d = CV.composeSkill(CV.styleById('duo'), CV.defaultContent(), '169');
  d.skill.date = '2026-12-07'; d.skill.issue = ''; d.skill.header = '';
  App.setDoc(d);
  await new Promise(r => setTimeout(r, 600));
  const A = { date: App.doc.skill.date, issue: App.doc.skill.issue, header: App.doc.skill.header };
  /* 直接调用 API 路径 */
  CV.skSet('date', '2027-02-09', true);
  await new Promise(r => setTimeout(r, 600));
  const B = { date: App.doc.skill.date, issue: App.doc.skill.issue, header: App.doc.skill.header,
    mast: (document.querySelector('.cv-skill .masthead') || {}).textContent };
  /* 面板输入路径 */
  App.doc.skill.issue = ''; App.doc.skill.header = ''; App.doc.skill.date = '2026-12-07';
  App.apply();
  await new Promise(r => setTimeout(r, 500));
  const inp = document.querySelector('.pane.on input[data-f="f:日期"]');
  const panelInfo = { found: !!inp, value: inp && inp.value };
  if (inp) { inp.value = '2027-03-03'; inp.dispatchEvent(new Event('input', { bubbles: true })); }
  await new Promise(r => setTimeout(r, 700));
  const C = { date: App.doc.skill.date, issue: App.doc.skill.issue, header: App.doc.skill.header,
    mast: (document.querySelector('.cv-skill .masthead') || {}).textContent };
  return { A, B, C, panelInfo };
});
console.log(JSON.stringify(out, null, 1));
await b.close(); process.exit(0);
