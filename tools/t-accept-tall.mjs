import fs from 'node:fs'; import path from 'node:path';
import { launch } from 'file:///C:/Users/35238/.agents/skills/ai-daily-video/scripts/chrome.mjs';
const OUT = path.resolve('out', 'accept-tall');
fs.mkdirSync(OUT, { recursive: true });
const b = await launch();
const p = await b.newPage();
await p.setViewport({ width: 1400, height: 1000, deviceScaleFactor: 1 });
await p.evaluateOnNewDocument(() => { try { localStorage.clear(); } catch (e) {} });
await p.goto('http://127.0.0.1:7791/index.html', { waitUntil: 'domcontentloaded' });
await p.waitForFunction('!!(window.CV && window.App && App.doc)');
await new Promise(r => setTimeout(r, 1300));
const meta = await p.evaluate(() => ({ styles: CV.STYLES.map(s => ({ id: s.id, engine: s.engine || 'layer' })), alt: CV.ALT }));
console.log('ALT ' + JSON.stringify(meta.alt));
const ratios = ['916', '34', '67'];
let n = 0, fails = [];
for (const s of meta.styles) {
  for (const ra of ratios) {
    try {
      await p.evaluate(async (st, r2, lay) => {
        App.recompose({ style: st, layout: lay, ratio: r2 });
        await new Promise(res => setTimeout(res, 420));
      }, s.id, ra, meta.alt['hero'] || 'stack');
      const el = await p.$('#cover .cv');
      if (!el) { fails.push(s.id + '/' + ra + ':no-cv'); continue; }
      await el.screenshot({ path: path.join(OUT, s.id + '-' + ra + '.png') });
      n++;
    } catch (e) { fails.push(s.id + '/' + ra + ':' + String(e.message).slice(0, 40)); }
  }
}
console.log('captured ' + n + '  fails=' + JSON.stringify(fails.slice(0, 6)));
await b.close(); process.exit(0);
