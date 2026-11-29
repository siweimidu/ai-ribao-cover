import { launch } from 'file:///C:/Users/35238/.agents/skills/ai-daily-video/scripts/chrome.mjs';
const b = await launch(); const p = await b.newPage();
await p.setViewport({ width: 1500, height: 950 });
await p.evaluateOnNewDocument(() => { try { localStorage.clear(); } catch (e) {} });
await p.goto('http://127.0.0.1:7791/index.html', { waitUntil: 'domcontentloaded' });
await p.waitForFunction('!!(window.CV && window.App && App.doc)');
await new Promise(r => setTimeout(r, 1200));
const out = await p.evaluate(async () => {
  App.recompose({ style: 'juya', ratio: '169' });
  await new Promise(r => setTimeout(r, 400));
  // 人为放大到会重叠：9 个大图标
  const icons = App.doc.layers.filter(l => l.type === 'icon');
  icons.forEach(l => { l.w = 300; l.h = 300; });
  App.apply();
  await new Promise(r => setTimeout(r, 400));
  const cols = 3;
  App.selectMany(icons.map(l => l.id));
  App.gridArrange(cols, 32);
  await new Promise(r => setTimeout(r, 600));
  const boxes = [...document.querySelectorAll('#cover .cv-icon')].map(e => e.getBoundingClientRect());
  const cy = [...document.querySelectorAll('#cover .cv')];
  let overlap = 0;
  for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) {
    const a = boxes[i], b2 = boxes[j];
    const ix = Math.max(0, Math.min(a.right, b2.right) - Math.max(a.left, b2.left));
    const iy = Math.max(0, Math.min(a.bottom, b2.bottom) - Math.max(a.top, b2.top));
    if (ix * iy > Math.min(a.width * a.height, b2.width * b2.height) * 0.1) overlap++;
  }
  const cv = App.root.getBoundingClientRect();
  const outOfCanvas = boxes.filter(r => r.left < cv.left - 1 || r.right > cv.right + 1 || r.top < cv.top - 1 || r.bottom > cv.bottom + 1).length;
  return { icons: boxes.length, overlap, outOfCanvas, size: boxes.length ? Math.round(boxes[0].width) : 0,
    canvas: [Math.round(cv.width), Math.round(cv.height)] };
});
console.log('GRID ' + JSON.stringify(out));
await p.screenshot({ path: 'out/qa/grid-fit.png' });
await b.close(); process.exit(0);
