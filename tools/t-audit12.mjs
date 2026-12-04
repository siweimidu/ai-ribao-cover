import { launch } from 'file:///C:/Users/35238/.agents/skills/ai-daily-video/scripts/chrome.mjs';
const b = await launch(); const p = await b.newPage();
const errs = []; p.on('pageerror', e => errs.push(e.message));
await p.setCacheEnabled(false);
await p.setViewport({ width: 1600, height: 1000 });
await p.goto('http://127.0.0.1:7791/index.html?t=' + Date.now(), { waitUntil: 'domcontentloaded' });
await p.waitForFunction('!!(window.App && window.CV)', { timeout: 30000 });
await new Promise(r => setTimeout(r, 1500));
const ok = [], bad = [];
const chk = (n, v, x) => (v ? ok : bad).push(n + (x ? ' · ' + x : ''));

/* A. 期号来源切「跟随日期」后，改日期应立即翻期号 */
const follow = await p.evaluate(async () => {
  const d = CV.composeSkill(CV.styleById('duo'), CV.defaultContent(), '169');
  d.skill.date = '2026-12-07'; d.skill.issue = ''; d.skill.header = ''; d.skill.issueFollow = false;
  App.setDoc(d); await new Promise(r => setTimeout(r, 700));
  const mast0 = (document.querySelector('.cv-skill .masthead') || {}).textContent;
  const seg = Array.from(document.querySelectorAll('#paneProps .field')).find(f => /期号来源/.test(f.textContent));
  const btn = seg && Array.from(seg.querySelectorAll('button')).find(x => /跟随日期/.test(x.textContent));
  if (btn) btn.click();
  await new Promise(r => setTimeout(r, 600));
  const followFlag = App.doc.skill.issueFollow;
  const inp = document.querySelector('#paneProps input[data-f="f:日期"]');
  inp.value = '2027-02-09';
  inp.dispatchEvent(new Event('input', { bubbles: true }));
  await new Promise(r => setTimeout(r, 800));
  const mast1 = (document.querySelector('.cv-skill .masthead') || {}).textContent;
  return { found: !!btn, followFlag, mast0, mast1, issue: App.doc.skill.issue };
});
chk('「期号来源」按钮存在且能切到跟随', follow.found && follow.followFlag === true, JSON.stringify(follow.followFlag));
chk('跟随模式下改日期 → 期号一起翻', follow.mast0 !== follow.mast1, follow.mast0 + ' → ' + follow.mast1);

/* B. 切回「手动」后，改日期不再动期号 */
const manual = await p.evaluate(async () => {
  const seg = Array.from(document.querySelectorAll('#paneProps .field')).find(f => /期号来源/.test(f.textContent));
  const btn = seg && Array.from(seg.querySelectorAll('button')).find(x => /手动/.test(x.textContent));
  if (btn) btn.click();
  await new Promise(r => setTimeout(r, 600));
  const before = (document.querySelector('.cv-skill .masthead') || {}).textContent;
  const inp = document.querySelector('#paneProps input[data-f="f:日期"]');
  inp.value = '2027-05-05';
  inp.dispatchEvent(new Event('input', { bubbles: true }));
  await new Promise(r => setTimeout(r, 800));
  const after = (document.querySelector('.cv-skill .masthead') || {}).textContent;
  return { before, after, issue: App.doc.skill.issue };
});
chk('切回手动后改日期不动期号', manual.before === manual.after, manual.before + ' → ' + manual.after);

/* C. 行距与期号设置在重载后仍在 */
const persist = await p.evaluate(async () => {
  const d = CV.composeSkill(CV.styleById('press'), CV.defaultContent(), '169');
  d.skill.lineH = 1.45; d.skill.issue = '77';
  App.setDoc(d); App.apply(); App.commit();
  await new Promise(r => setTimeout(r, 500));
  return { lineH: App.doc.skill.lineH, issue: App.doc.skill.issue };
});
await p.reload({ waitUntil: 'domcontentloaded' });
await p.waitForFunction('!!(window.App && App.doc)', { timeout: 30000 });
await new Promise(r => setTimeout(r, 1500));
const after = await p.evaluate(() => ({
  style: App.doc.style, lineH: App.doc.skill && App.doc.skill.lineH, issue: App.doc.skill && App.doc.skill.issue,
  layout: App.doc.skill && App.doc.skill.layout
}));
chk('刷新后行距仍在', Number(after.lineH) === 1.45, JSON.stringify(persist) + ' → ' + JSON.stringify(after));
chk('刷新后期号仍在', String(after.issue) === '77', String(after.issue));

console.log('OK ' + ok.length); ok.forEach(x => console.log('  ✓ ' + x));
if (bad.length) { console.log('BAD ' + bad.length); bad.forEach(x => console.log('  ✗ ' + x)); }
if (errs.length) console.log('JS ' + [...new Set(errs)].slice(0, 3).join(' | '));
console.log((bad.length || errs.length) ? 'AUDIT12: NOT CLEAN' : 'AUDIT12: ALL PASS');
await b.close(); process.exit(0);
