import { launch } from 'file:///C:/Users/35238/.agents/skills/ai-daily-video/scripts/chrome.mjs';
const b = await launch(); const p = await b.newPage();
await p.setViewport({ width: 1400, height: 1000 });
await p.evaluateOnNewDocument(() => { try { localStorage.clear(); } catch (e) {} });
await p.goto('http://127.0.0.1:7791/index.html', { waitUntil: 'domcontentloaded' });
await p.waitForFunction('!!(window.CV && window.App && App.doc)');
await new Promise(r => setTimeout(r, 1100));
const out = await p.evaluate(async () => {
  App.recompose({ style: 'pastel', layout: 'split', ratio: '916' });
  await new Promise(r => setTimeout(r, 400));
  const root = document.querySelector('#cover .cv');
  const cr = root.getBoundingClientRect();
  const els = [...root.querySelectorAll('.cv-el')].map(e => {
    const l = App.getLayer(e.dataset.id) || {};
    const r = e.getBoundingClientRect();
    return { role: l.role, cls: e.className.replace('cv-el ', ''), x: Math.round(r.left - cr.left), y: Math.round(r.top - cr.top), w: Math.round(r.width), h: Math.round(r.height) };
  });
  const ic = els.filter(e => /cv-icon/.test(' ' + e.cls))[0];
  const hits = els.filter(e => e !== ic && /cv-text/.test(' ' + e.cls)).filter(t => {
    const ox = Math.max(0, Math.min(ic.x + ic.w, t.x + t.w) - Math.max(ic.x, t.x));
    const oy = Math.max(0, Math.min(ic.y + ic.h, t.y + t.h) - Math.max(ic.y, t.y));
    return ox * oy > 0;
  }).map(t => t.role + '(' + t.x + ',' + t.y + ' ' + t.w + 'x' + t.h + ')');
  return { canvas: [Math.round(cr.width), Math.round(cr.height)], icon: ic, hits };
});
console.log(JSON.stringify(out));
await b.close(); process.exit(0);
