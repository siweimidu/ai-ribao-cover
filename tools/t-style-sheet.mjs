/* 26 套风格巡检：每套渲染一张 16:9 存到 out/styles/，并拼一张 contact sheet */
import fs from 'node:fs'; import path from 'node:path';
import { launch } from 'file:///C:/Users/35238/.agents/skills/ai-daily-video/scripts/chrome.mjs';
const DIR = path.resolve('out', 'styles');
fs.mkdirSync(DIR, { recursive: true });
const b = await launch();
const p = await b.newPage();
await p.setViewport({ width: 1920, height: 1080, deviceScaleFactor: 1 });
await p.goto('http://127.0.0.1:7791/index.html', { waitUntil: 'domcontentloaded' });
await p.waitForFunction('!!(window.CV && window.App && App.doc)');
await new Promise(r => setTimeout(r, 1200));
const styles = await p.evaluate(() => CV.STYLES.map(s => ({ id: s.id, name: s.name, engine: s.engine || 'layer' })));
console.log('styles=' + styles.length + ' skill=' + styles.filter(s => s.engine === 'skill').map(s => s.id).join(','));
const list = [];
for (const st of styles) {
  const info = await p.evaluate(async (s) => {
    App.recompose({ style: s.id, ratio: '169' });
    await new Promise(r => setTimeout(r, 420));
    const host = document.getElementById('cover');
    const cv = host.querySelector('.cv');
    if (!cv) return { id: s.id, err: 'no cv' };
    const r = cv.getBoundingClientRect();
    return { id: s.id, w: Math.round(r.width), h: Math.round(r.height), docW: App.doc.w, docH: App.doc.h,
      layers: App.doc.layers.length, engine: App.doc.engine || 'layer' };
  }, st);
  const el = await p.$('#cover .cv');
  if (el) await el.screenshot({ path: path.join(DIR, st.id + '.png') }).catch(() => {});
  list.push({ ...st, ...info });
  console.log(st.id + '  ' + st.name + '  ' + (info.docW || '?') + 'x' + (info.docH || '?') + '  layers=' + info.layers);
}
fs.writeFileSync(path.join(DIR, 'index.json'), JSON.stringify(list, null, 1));
// 拼 contact sheet
const cells = styles.map(s => '<figure><img src="' + s.id + '.png"><figcaption>' + s.id + ' · ' + s.name + '</figcaption></figure>').join('');
const html = '<html><body style="margin:0;background:#111;color:#eee;font:12px system-ui">' +
  '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px;padding:10px">' + cells + '</div>' +
  '<style>figure{margin:0}img{width:100%;display:block;border-radius:4px;background:#fff}figcaption{padding:4px 2px;color:#9fb}</style></body></html>';
const p2 = await b.newPage();
await p2.setViewport({ width: 1800, height: 1000, deviceScaleFactor: 1 });
await p2.setContent(html);
await new Promise(r => setTimeout(r, 600));
await p2.screenshot({ path: path.join(DIR, 'sheet-1.png') });
await p2.evaluate(() => document.querySelector('div').style.gridTemplateColumns = 'repeat(3,1fr)');
console.log('done -> ' + DIR);
await b.close(); process.exit(0);
