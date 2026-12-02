import path from 'node:path';
import { launch } from 'file:///C:/Users/35238/.agents/skills/ai-daily-video/scripts/chrome.mjs';
const b = await launch(); const p = await b.newPage();
await p.setViewport({ width: 1600, height: 950 });
await p.evaluateOnNewDocument(() => { try { localStorage.clear(); } catch (e) {} });
await p.goto('http://127.0.0.1:7791/index.html', { waitUntil: 'domcontentloaded' });
await p.waitForFunction('!!(window.CV && window.App && App.doc)');
await new Promise(r => setTimeout(r, 1400));
await p.click('.panel.left .tab[data-tab="text"]');
await new Promise(r => setTimeout(r, 400));
const r1 = await p.evaluate(async () => {
  CV.skAddExtra('date');
  await new Promise(r => setTimeout(r, 400));
  CV.skAddExtra('note');
  await new Promise(r => setTimeout(r, 450));
  return { extra: (App.doc.skill.extra || []).length, dom: document.querySelectorAll('.sk-extra-block').length,
    rows: [...document.querySelectorAll('#paneText .extra-row')].map(x => x.textContent.trim()) };
});
console.log('ADD ' + JSON.stringify(r1));
await p.screenshot({ path: path.resolve('out', 'qa', 'ui-new.png') });
await b.close(); process.exit(0);
