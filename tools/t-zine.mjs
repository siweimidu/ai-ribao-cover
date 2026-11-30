import { launch } from 'file:///C:/Users/35238/.agents/skills/ai-daily-video/scripts/chrome.mjs';
const b = await launch(); const p = await b.newPage();
await p.setViewport({ width: 1280, height: 760, deviceScaleFactor: 1 });
await p.evaluateOnNewDocument(() => { try { localStorage.clear(); } catch (e) {} });
await p.goto('http://127.0.0.1:7791/index.html', { waitUntil: 'domcontentloaded' });
await p.waitForFunction('!!(window.CV && window.App && App.doc)');
await new Promise(r => setTimeout(r, 1200));
const info = await p.evaluate(() => {
  App.recompose({ style: 'zine', ratio: '169' });
  const r2 = App.doc.layers.filter(l => l.type === 'radar').map(l => ({ role: l.role, axes: (l.radar.axes || []).length, hand: !!l.radar.hand, x: l.x, y: l.y, w: l.w }));
  return { count: App.doc.layers.length, radars: r2, labels: App.doc.layers.filter(l => /^l[bv]/.test(String(l.role))).length };
});
console.log(JSON.stringify(info));
await new Promise(r => setTimeout(r, 600));
const el = await p.$('#cover .cv');
await el.screenshot({ path: 'out/qa/zine-radar.png' });
await b.close(); process.exit(0);
