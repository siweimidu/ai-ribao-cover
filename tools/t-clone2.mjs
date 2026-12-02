import path from 'node:path';
import { launch } from 'file:///C:/Users/35238/.agents/skills/ai-daily-video/scripts/chrome.mjs';
const b = await launch(); const p = await b.newPage();
await p.setViewport({ width: 1600, height: 1000 });
await p.evaluateOnNewDocument(() => { try { localStorage.clear(); } catch (e) {} });
await p.goto('http://127.0.0.1:7791/index.html', { waitUntil: 'domcontentloaded' });
await p.waitForFunction('!!(window.CV && window.App && App.doc)');
await new Promise(r => setTimeout(r, 1600));
const info = await p.evaluate(async () => {
  App.recompose({ style: 'press', layout: 'press', ratio: '169' });
  await new Promise(r => setTimeout(r, 900));
  CV.skAddClone('masthead');
  await new Promise(r => setTimeout(r, 800));
  const boxes = [...document.querySelectorAll('.sk-clone-box')].map(x => {
    const r = x.getBoundingClientRect();
    return { w: Math.round(r.width), h: Math.round(r.height), x: Math.round(r.left), y: Math.round(r.top), kids: x.children.length, style: x.getAttribute('style').slice(0, 110) };
  });
  return { boxes };
});
console.log(JSON.stringify(info).slice(0, 700));
const el = await p.$('#cover .cv');
await el.screenshot({ path: path.resolve('out', 'qa', 'clone-press2.png') });
await b.close(); process.exit(0);