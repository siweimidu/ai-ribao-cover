import { launch } from 'file:///C:/Users/35238/.agents/skills/ai-daily-video/scripts/chrome.mjs';
const b = await launch(); const p = await b.newPage();
await p.setViewport({ width: 1560, height: 950 });
await p.evaluateOnNewDocument(() => { try { localStorage.clear(); } catch (e) {} });
await p.goto('http://127.0.0.1:7791/index.html', { waitUntil: 'domcontentloaded' });
await p.waitForFunction('!!(window.CV && window.App && App.doc)');
await new Promise(r => setTimeout(r, 1200));
const out = await p.evaluate(async () => {
  App.recompose({ style: 'serifgrid', layout: 'hero', ratio: '169' });
  await new Promise(r => setTimeout(r, 400));
  const snap = () => {
    const icons = App.doc.layers.filter(l => l.type === 'icon');
    const rings = App.doc.layers.filter(l => l.role && /^cring_/.test(String(l.role)));
    const all = icons.concat(rings);
    const x0 = Math.min(...all.map(l => l.x)), x1 = Math.max(...all.map(l => l.x + (l.w || 0)));
    const y0 = Math.min(...all.map(l => l.y)), y1 = Math.max(...all.map(l => l.y + (l.h || l.w || 0)));
    return { n: icons.length, ringN: rings.length, iw: icons[0] && icons[0].w, rw: rings[0] && rings[0].w,
      bbox: [x0, y0, x1, y1], doc: [App.doc.w, App.doc.h] };
  };
  const before = snap();
  App.clusterSetCount(9);
  await new Promise(r => setTimeout(r, 600));
  const after = snap();
  return { before, after };
});
console.log(JSON.stringify(out, null, 1));
await b.close(); process.exit(0);
