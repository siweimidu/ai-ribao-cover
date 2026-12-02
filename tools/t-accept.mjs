import fs from 'node:fs'; import path from 'node:path';
import { launch } from 'file:///C:/Users/35238/.agents/skills/ai-daily-video/scripts/chrome.mjs';
const OUT = path.resolve('out', 'accept');
fs.mkdirSync(OUT, { recursive: true });
const b = await launch();
const p = await b.newPage();
await p.setViewport({ width: 1500, height: 1000, deviceScaleFactor: 1 });
await p.evaluateOnNewDocument(() => { try { localStorage.clear(); } catch (e) {} });
await p.goto('http://127.0.0.1:7791/index.html', { waitUntil: 'domcontentloaded' });
await p.waitForFunction('!!(window.CV && window.App && App.doc)');
await new Promise(r => setTimeout(r, 1300));
const styles = await p.evaluate(() => CV.STYLES.filter(s => s.engine !== 'skill').map(s => s.id));
const ratios = ['169', '43', 'square'];
let n = 0;
for (const st of styles) {
  for (const ra of ratios) {
    await p.evaluate(async (s, r2) => {
      App.recompose({ style: s, layout: 'hero', ratio: r2 });
      await new Promise(res => setTimeout(res, 260));
    }, st, ra);
    const el = await p.$('#cover .cv');
    if (!el) continue;
    await el.screenshot({ path: path.join(OUT, st + '-' + ra + '.png') });
    n++;
  }
}
console.log('captured ' + n + ' images into out/accept');
await b.close(); process.exit(0);
