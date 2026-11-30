import { launch } from 'file:///C:/Users/35238/.agents/skills/ai-daily-video/scripts/chrome.mjs';
const b = await launch(); const p = await b.newPage();
await p.setViewport({ width: 1500, height: 950 });
await p.evaluateOnNewDocument(() => { try { localStorage.clear(); } catch (e) {} });
await p.goto('http://127.0.0.1:7791/index.html', { waitUntil: 'domcontentloaded' });
await p.waitForFunction('!!(window.CV && window.App && App.doc)');
await new Promise(r => setTimeout(r, 1100));
const out = await p.evaluate(async () => {
  App.recompose({ style: 'editorial', layout: 'hero', ratio: '169' });
  await new Promise(r => setTimeout(r, 400));
  const root = document.querySelector('#cover .cv');
  const pick = (sel) => [...root.querySelectorAll(sel)].map(e => { const r = e.getBoundingClientRect(); const l = App.getLayer(e.dataset.id) || {};
    return { role: l.role, type: l.type, x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height), b: Math.round(r.bottom) }; });
  return { icon: pick('.cv-icon'), sv: pick('.cv-text').filter(o => /^sv/.test(String(o.role))), canvas: (() => { const r = root.getBoundingClientRect(); return { x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height) }; })() };
});
console.log(JSON.stringify(out).slice(0, 900));
await b.close(); process.exit(0);
