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
const out = await p.evaluate(async () => {
  App.recompose({ style: 'swiss2', layout: 'swiss', ratio: '169' });
  await new Promise(r => setTimeout(r, 900));
  if (window.Panels) { Panels.textDirty(); Panels.syncText(); }
  await new Promise(r => setTimeout(r, 400));
  const rows = [...document.querySelectorAll('#paneText .elitem')].map(x => x.textContent.trim());
  CV.skAddClone('brand');
  await new Promise(r => setTimeout(r, 700));
  CV.skAddClone('rule');
  await new Promise(r => setTimeout(r, 800));
  const boxes = [...document.querySelectorAll('.sk-clone-box')].map(x => { const r = x.getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height)]; });
  return { rows, clones: (App.doc.skill.clones || []).length, boxes };
});
console.log(JSON.stringify(out).slice(0, 800));
const el = await p.$('#cover .cv');
await el.screenshot({ path: path.resolve('out', 'qa', 'clone-swiss.png') });
await b.close(); process.exit(0);