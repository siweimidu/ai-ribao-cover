import path from 'node:path';
import { launch } from 'file:///C:/Users/35238/.agents/skills/ai-daily-video/scripts/chrome.mjs';
const b = await launch(); const p = await b.newPage();
await p.setViewport({ width: 1600, height: 1000 });
await p.evaluateOnNewDocument(() => { try { localStorage.clear(); } catch (e) {} });
await p.goto('http://127.0.0.1:7791/index.html', { waitUntil: 'domcontentloaded' });
await p.waitForFunction('!!(window.CV && window.App && App.doc)');
await new Promise(r => setTimeout(r, 1600));
const out = await p.evaluate(async () => {
  App.recompose({ style: 'swiss2', layout: 'swiss', ratio: '169' });
  await new Promise(r => setTimeout(r, 900));
  for (let i = 0; i < 3; i++) { CV.skAddClone('masthead'); await new Promise(r => setTimeout(r, 450)); }
  await new Promise(r => setTimeout(r, 500));
  const boxes = [...document.querySelectorAll('.sk-clone-box')].map(x => { const r = x.getBoundingClientRect(); const kid = x.firstElementChild; return { w: Math.round(r.width), h: Math.round(r.height), tag: kid.tagName.toLowerCase(), fs: kid.style.fontSize, txt: (kid.textContent || '').slice(0, 14) }; });
  return { n: (App.doc.skill.clones || []).length, ids: (App.doc.skill.clones || []).map(c => c.id), boxes };
});
console.log(JSON.stringify(out).slice(0, 900));
const el = await p.$('#cover .cv');
await el.screenshot({ path: path.resolve('out', 'qa', 'clone-masthead3.png') });
await b.close(); process.exit(0);