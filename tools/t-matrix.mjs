import { launch } from 'file:///C:/Users/35238/.agents/skills/ai-daily-video/scripts/chrome.mjs';
const b = await launch(); const p = await b.newPage();
await p.setViewport({ width: 1560, height: 950 });
await p.evaluateOnNewDocument(() => { try { localStorage.clear(); } catch (e) {} });
await p.goto('http://127.0.0.1:7791/index.html', { waitUntil: 'domcontentloaded' });
await p.waitForFunction('!!(window.CV && window.App && App.doc)');
await new Promise(r => setTimeout(r, 1200));
const out = await p.evaluate(async () => {
  App.recompose({ style: 'serifgrid', layout: 'hero', ratio: '169' });
  await new Promise(r => setTimeout(r, 500));
  const base = App.doc.layers.filter(l => l.type === 'icon').length;
  const chips0 = document.querySelectorAll('#paneProps .sk-slot').length;
  // 加两枚
  App.clusterSetCount(base + 2);
  await new Promise(r => setTimeout(r, 600));
  const more = App.doc.layers.filter(l => l.type === 'icon').length;
  const ringsAfterAdd = App.doc.layers.filter(l => l.type === 'shape' && /^cring_/.test(String(l.role))).length;
  const chips1 = document.querySelectorAll('#paneProps .sk-slot').length;
  // 删一枚
  const someId = App.doc.layers.filter(l => l.type === 'icon')[1].id;
  App.clusterRemove(someId);
  await new Promise(r => setTimeout(r, 500));
  const less = App.doc.layers.filter(l => l.type === 'icon').length;
  const ringsAfterDel = App.doc.layers.filter(l => l.type === 'shape' && /^cring_/.test(String(l.role))).length;
  // 检测重叠
  const bs = [...document.querySelectorAll('#cover .cv-icon')].map(e => e.getBoundingClientRect());
  let overlap = 0;
  for (let i = 0; i < bs.length; i++) for (let j = i + 1; j < bs.length; j++) {
    const a = bs[i], b2 = bs[j];
    const ix = Math.max(0, Math.min(a.right, b2.right) - Math.max(a.left, b2.left));
    const iy = Math.max(0, Math.min(a.bottom, b2.bottom) - Math.max(a.top, b2.top));
    if (ix * iy > Math.min(a.width * a.height, b2.width * b2.height) * 0.1) overlap++;
  }
  return { base, chips0, more, chips1, ringsAfterAdd, less, ringsAfterDel, overlap };
});
console.log('MATRIX ' + JSON.stringify(out));
await p.screenshot({ path: 'out/qa/matrix-panel.png' });
await b.close(); process.exit(0);
