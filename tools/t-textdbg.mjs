import path from 'node:path';
import { launch } from 'file:///C:/Users/35238/.agents/skills/ai-daily-video/scripts/chrome.mjs';
const b = await launch();
const p = await b.newPage();
await p.setViewport({ width: 1920, height: 1080, deviceScaleFactor: 1 });
await p.evaluateOnNewDocument(() => { try { localStorage.clear(); } catch (e) {} });
await p.goto('http://127.0.0.1:7791/index.html', { waitUntil: 'domcontentloaded' });
await p.waitForFunction('!!(window.CV && window.App && App.doc)');
await new Promise(r => setTimeout(r, 1200));
for (const st of ['juya', 'sticker', 'beigeRed', 'editorial']) {
  const info = await p.evaluate(async (s) => {
    App.recompose({ style: s, layout: 'hero', ratio: '169' });
    await new Promise(r => setTimeout(r, 400));
    const root = document.querySelector('#cover .cv');
    const texts = [...root.querySelectorAll('.cv-text')].map(e => {
      const r = e.getBoundingClientRect();
      const l = App.getLayer(e.dataset.id);
      return { role: l ? l.role : '?', y: Math.round(r.y), h: Math.round(r.height), txt: (e.textContent || '').trim().slice(0, 10) };
    });
    return texts;
  }, st);
  console.log(st + ' ' + JSON.stringify(info));
  const el = await p.$('#cover .cv');
  await el.screenshot({ path: path.resolve('out', 'styles', 'dbg-' + st + '.png') });
}
await b.close(); process.exit(0);
