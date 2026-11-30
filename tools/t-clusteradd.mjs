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
  const count = () => ({
    icons: App.doc.layers.filter(l => l.type === 'icon').length,
    circles: App.doc.layers.filter(l => l.type === 'shape' && l.shape === 'circle').length
  });
  const a = count();
  App.clusterSetCount(a.icons - 1);   // 8
  await new Promise(r => setTimeout(r, 400));
  const b2 = count();
  App.clusterSetCount(a.icons);       // 回到 9（新增一枚）
  await new Promise(r => setTimeout(r, 400));
  const c = count();
  const icons = App.doc.layers.filter(l => l.type === 'icon');
  const lastI = icons[icons.length - 1];
  const circles = App.doc.layers.filter(l => l.type === 'shape' && l.shape === 'circle');
  let best = 1e9;
  circles.forEach(cc => { const d = Math.hypot((cc.x + (cc.w || 0) / 2) - (lastI.x + (lastI.w || 0) / 2), (cc.y + (cc.h || cc.w || 0) / 2) - (lastI.y + (lastI.h || lastI.w || 0) / 2)); if (d < best) best = d; });
  return { start: a, afterRemove: b2, afterAdd: c, newIconToNearestRing: Math.round(best) };
});
console.log(JSON.stringify(out));
await p.screenshot({ path: 'out/qa/cluster-add.png' });
await b.close(); process.exit(0);
