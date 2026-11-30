import { launch } from 'file:///C:/Users/35238/.agents/skills/ai-daily-video/scripts/chrome.mjs';
const b = await launch(); const p = await b.newPage();
await p.setViewport({ width: 1500, height: 900 });
await p.evaluateOnNewDocument(() => { try { localStorage.clear(); } catch (e) {} });
await p.goto('http://127.0.0.1:7791/index.html', { waitUntil: 'domcontentloaded' });
await p.waitForFunction('!!(window.CV && window.App)');
await new Promise(r => setTimeout(r, 1000));
const out = await p.evaluate(async () => {
  App.recompose({ style: 'candy', layout: 'hero', ratio: '169' });
  await new Promise(r => setTimeout(r, 400));
  const els = [...document.querySelectorAll('#cover .cv-el')].map(e => {
    const l = App.getLayer(e.dataset.id) || {};
    const r = e.getBoundingClientRect();
    return { role: l.role, type: l.type, x: l.x, y: l.y, w: l.w, h: l.h, domW: Math.round(r.width), domH: Math.round(r.height) };
  }).filter(o => o.type === 'shape');
  return { doc: [App.doc.w, App.doc.h], master: App.doc.master, shapes: els };
});
console.log(JSON.stringify(out, null, 1).slice(0, 1200));
await b.close(); process.exit(0);
