import { launch } from 'file:///C:/Users/35238/.agents/skills/ai-daily-video/scripts/chrome.mjs';
const b = await launch(); const p = await b.newPage();
await p.setViewport({ width: 1400, height: 1000 });
await p.evaluateOnNewDocument(() => { try { localStorage.clear(); } catch (e) {} });
await p.goto('http://127.0.0.1:7791/index.html', { waitUntil: 'domcontentloaded' });
await p.waitForFunction('!!(window.CV && window.App && App.doc)');
await new Promise(r => setTimeout(r, 1000));
const out = await p.evaluate(async () => {
  App.recompose({ style: 'pastel', layout: 'split', ratio: '916' });
  await new Promise(r => setTimeout(r, 350));
  const icons = App.doc.layers.filter(l => l && l.type === 'icon').map(l => ({ role: l.role, x: l.x, y: l.y, w: l.w, op: l.opacity }));
  const els = [...document.querySelectorAll('#cover .cv-icon')].map(e => ({ op: getComputedStyle(e).opacity, disp: getComputedStyle(e).display, cls: e.className }));
  return { icons, dom: els, ratio: App.doc.ratio, vertical: App.doc.h > App.doc.w };
});
console.log(JSON.stringify(out));
await b.close(); process.exit(0);
