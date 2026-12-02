import path from 'node:path';
import { launch } from 'file:///C:/Users/35238/.agents/skills/ai-daily-video/scripts/chrome.mjs';
const b = await launch(); const p = await b.newPage();
await p.setViewport({ width: 1600, height: 1000 });
await p.evaluateOnNewDocument(() => { try { localStorage.clear(); } catch (e) {} });
await p.goto('http://127.0.0.1:7791/index.html', { waitUntil: 'domcontentloaded' });
await p.waitForFunction('!!(window.CV && window.App && App.doc)');
await new Promise(r => setTimeout(r, 1500));
const out = await p.evaluate(async () => {
  App.recompose({ style: 'swiss2', layout: 'swiss', ratio: '169' });
  await new Promise(r => setTimeout(r, 900));
  CV.skAddClone('masthead');
  await new Promise(r => setTimeout(r, 600));
  const src = document.querySelector('[data-sk="masthead"] text');
  const cl = document.querySelector('.sk-clone-box svg text');
  const cs = src ? getComputedStyle(src) : null, cc = cl ? getComputedStyle(cl) : null;
  const same = !!(cs && cc && cs.fontSize === cc.fontSize && cs.strokeWidth === cc.strokeWidth && cs.fill === cc.fill && cs.fontFamily === cc.fontFamily);
  // 选中克隆并按 Delete
  const cloneKey = document.querySelector('.sk-clone-box').getAttribute('data-sk');
  CV.skolSel = { key: cloneKey };
  document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Delete', bubbles: true }));
  await new Promise(r => setTimeout(r, 700));
  return { same, srcStyle: cs && [cs.fontSize, cs.strokeWidth, cs.fill], cloneStyle: cc && [cc.fontSize, cc.strokeWidth, cc.fill],
    afterDelete: (App.doc.skill.clones || []).length, dom: document.querySelectorAll('.sk-clone-box').length };
});
console.log(JSON.stringify(out));
const el = await p.$('#cover .cv');
await el.screenshot({ path: path.resolve('out', 'qa', 'clone-final.png') });
await b.close(); process.exit(0);