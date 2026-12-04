/* 审计：真实按钮出图 / 真实拖行距滑杆 / 改日期后全量快照 */
import fs2 from 'node:fs'; import path from 'node:path';
import { launch } from 'file:///C:/Users/35238/.agents/skills/ai-daily-video/scripts/chrome.mjs';
const TMP = path.resolve('_tmp_audit');
const b = await launch(); const p = await b.newPage();
const errs = []; p.on('pageerror', e => errs.push(e.message));
await p.setViewport({ width: 1600, height: 1000 });
await p.evaluateOnNewDocument(() => { try { localStorage.clear(); } catch (e) {} });
await p.goto('http://127.0.0.1:7791/index.html', { waitUntil: 'domcontentloaded' });
await p.waitForFunction('!!(window.App && App.doc)');
await new Promise(r => setTimeout(r, 1500));
const out = {};

/* 1) 面板里所有输入框的 label→value，看有没有共用一处 */
await p.evaluate(() => { const d = CV.composeSkill(CV.styleById('duo'), CV.defaultContent(), '169');
  d.skill.date = '2026-12-07'; d.skill.issue = ''; d.skill.header = ''; App.setDoc(d); });
await new Promise(r => setTimeout(r, 900));
const snap = () => p.evaluate(() => {
  const fields = {};
  document.querySelectorAll('.pane.on .field').forEach(f => {
    const lb = f.querySelector('label > span'); if (!lb) return;
    const ctl = f.querySelector('input, textarea');
    if (ctl) fields[lb.textContent.trim()] = ctl.value;
  });
  const canvas = {};
  document.querySelectorAll('.cv-skill [data-sk]').forEach(e => {
    canvas[e.dataset.sk] = (e.textContent || '').replace(/\s+/g, ' ').trim();
  });
  return { fields, canvas, issue: App.doc.skill.issue, header: App.doc.skill.header, date: App.doc.skill.date };
});
const before = await snap();
const changed = await p.evaluate(async () => {
  /* 用户操作：在「日期」框里改日期 */
  const inp = document.querySelector('.pane.on input[data-f="f:日期"]');
  inp.focus(); inp.value = '2027-02-09';
  inp.dispatchEvent(new Event('input', { bubbles: true }));
  inp.dispatchEvent(new Event('change', { bubbles: true }));
  await new Promise(r => setTimeout(r, 900));
  return { focusKept: document.activeElement === inp };
});
const after = await snap();
const diffFields = Object.keys({ ...before.fields, ...after.fields })
  .filter(k => before.fields[k] !== after.fields[k]).map(k => k + ': ' + before.fields[k] + ' → ' + after.fields[k]);
const diffCanvas = Object.keys({ ...before.canvas, ...after.canvas })
  .filter(k => before.canvas[k] !== after.canvas[k]).map(k => k + ': ' + before.canvas[k] + ' → ' + after.canvas[k]);
out.dateAudit = { focusKept: changed.focusKept, diffFields, diffCanvas, issueBefore: before.issue, issueAfter: after.issue };

/* 2) 真实拖动「行距」滑杆 */
const sliderTest = await p.evaluate(async () => {
  const doc = CV.composeSkill(CV.styleById('press'), CV.defaultContent(), '169');
  doc.skill.title = '第一行\n第二行\n第三行';
  App.setDoc(doc);
  await new Promise(r => setTimeout(r, 800));
  const row = Array.from(document.querySelectorAll('.pane.on .field')).find(f => /行距/.test(f.textContent));
  const r = row && row.querySelector('input[type=range]');
  if (!r) return { found: false };
  const read = () => { const svg = document.querySelector('.cv-skill .press-title');
    const ts = Array.from(svg.querySelectorAll('text.front'));
    return ts.length > 1 ? +(ts[ts.length - 1].getBoundingClientRect().top - ts[0].getBoundingClientRect().top).toFixed(1) : 0; };
  const span0 = read();
  r.value = '1.5';
  r.dispatchEvent(new Event('input', { bubbles: true }));
  r.dispatchEvent(new Event('change', { bubbles: true }));
  await new Promise(r2 => setTimeout(r2, 800));
  const span1 = read();
  return { found: true, min: r.min, max: r.max, step: r.step, lineH: App.doc.skill.lineH, span0, span1, grew: span1 > span0 * 1.15 };
});
out.slider = sliderTest;

/* 3) 真实点「出图 PNG」按钮 → 文件落到配置目录 */
await p.evaluate(async (tmp) => {
  await fetch('api/settings', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ exportDir: tmp }) });
  App.settings.exportDir = tmp;
}, TMP);
const btn = await p.evaluate(async () => {
  const d = CV.composeSkill(CV.styleById('duo'), CV.defaultContent(), '169');
  d.skill.a.lines = ['按钮出图验收']; d.skill.b.lines = ['第二组'];
  App.setDoc(d);
  await new Promise(r => setTimeout(r, 600));
  document.querySelector('#btnPng').click();
  return true;
});
/* 冷启动 puppeteer 可能超过 5 秒：轮询到真正导出完成（最多 40 秒） */
for (let i = 0; i < 40; i++) {
  await new Promise(r => setTimeout(r, 1000));
  const done = await p.evaluate(() => !!(App.lastExport && App.lastExport.ok));
  if (done) break;
}
let files = [];
try { files = fs2.readdirSync(TMP); } catch (e) { }
out.export = { clicked: btn, files, lastExport: await p.evaluate(() => App.lastExport || null) };

console.log(JSON.stringify(out, null, 1));
if (errs.length) console.log('JS ' + [...new Set(errs)].slice(0, 3).join(' | '));
await b.close(); process.exit(0);
