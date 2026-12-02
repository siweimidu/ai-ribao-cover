import path from 'node:path';
import { launch } from 'file:///C:/Users/35238/.agents/skills/ai-daily-video/scripts/chrome.mjs';
const b = await launch(); const p = await b.newPage();
await p.setViewport({ width: 1600, height: 1000 });
await p.evaluateOnNewDocument(() => { try { localStorage.clear(); } catch (e) {} });
await p.goto('http://127.0.0.1:7791/index.html', { waitUntil: 'domcontentloaded' });
await p.waitForFunction('!!(window.CV && window.App && App.doc)');
await new Promise(r => setTimeout(r, 1600));
await p.click('.panel.left .tab[data-tab="text"]');
await new Promise(r => setTimeout(r, 400));
const rows = await p.evaluate(async () => {
  App.recompose({ style: 'press', layout: 'press', ratio: '169' });
  await new Promise(r => setTimeout(r, 900));
  if (window.Panels) { Panels.textDirty(); Panels.syncText(); }
  await new Promise(r => setTimeout(r, 400));
  const items = [...document.querySelectorAll('#paneText .elitem')].map(x => x.textContent.trim());
  CV.skAddClone('masthead');
  await new Promise(r => setTimeout(r, 700));
  CV.skAddClone('title');
  await new Promise(r => setTimeout(r, 800));
  return { items, clones: (App.doc.skill.clones || []).length, dom: document.querySelectorAll('.sk-clone-box').length };
});
console.log(JSON.stringify(rows).slice(0, 900));
const el = await p.$('#cover .cv');
await el.screenshot({ path: path.resolve('out', 'qa', 'clone-press.png') });
await p.screenshot({ path: path.resolve('out', 'qa', 'clone-panel.png') });
await b.close(); process.exit(0);