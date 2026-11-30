import path from 'node:path';
import { launch } from 'file:///C:/Users/35238/.agents/skills/ai-daily-video/scripts/chrome.mjs';
const b = await launch();
const p = await b.newPage();
await p.setViewport({ width: 1920, height: 1080, deviceScaleFactor: 1 });
await p.evaluateOnNewDocument(() => { try { localStorage.clear(); } catch (e) {} });
await p.goto('http://127.0.0.1:7791/index.html', { waitUntil: 'domcontentloaded' });
await p.waitForFunction('!!(window.CV && window.App && App.doc)');
await new Promise(r => setTimeout(r, 1200));
for (const st of ['jianjinziyou', 'candy', 'xiaoxinya', 'data', 'constructivism']) {
  await p.evaluate(async (s) => { App.recompose({ style: s, layout: 'hero', ratio: '169' }); await new Promise(r => setTimeout(r, 500)); }, st);
  const el = await p.$('#cover .cv');
  await el.screenshot({ path: path.resolve('out', 'styles', 'look-' + st + '.png') });
  const info = await p.evaluate(() => {
    const t = [...document.querySelectorAll('#cover .cv-text')].map(e => { const r = e.getBoundingClientRect(); const l = App.getLayer(e.dataset.id) || {}; return { role: l.role, y: Math.round(r.top), b: Math.round(r.bottom), h: Math.round(r.height), size: l.size }; });
    return t;
  });
  console.log(st + ' ' + JSON.stringify(info));
}
await b.close(); process.exit(0);
