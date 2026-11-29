import fs from 'node:fs';
import { launch } from 'file:///C:/Users/35238/.agents/skills/ai-daily-video/scripts/chrome.mjs';
const items = JSON.parse(fs.readFileSync('assets/skills/review-11.json', 'utf8'));
const b = await launch();
const p = await b.newPage();
await p.setViewport({ width: 1080, height: 1080, deviceScaleFactor: 1 });
await p.evaluateOnNewDocument(d => { window.__SKILL_ITEM = d; }, items[0]);
try {
  await p.goto('https://siweimidu.github.io/ai-ribao-cover/render.html', { waitUntil: 'domcontentloaded', timeout: 90000 });
  await p.waitForFunction('window.__ready === true', { timeout: 90000 });
  await new Promise(r => setTimeout(r, 6000));
  const s = await p.evaluate(() => ({ last: window.__last, heavy: document.fonts.check('900 20px "MiSans Heavy"'),
    faces: (() => { const o = []; document.fonts.forEach(f => { if (/MiSans/.test(f.family)) o.push(f.family + ':' + f.status); }); return o; })() }));
  console.log('LIVE ' + JSON.stringify(s));
  await p.screenshot({ path: 'out/live-woff2.png' });
} catch (e) {
  console.log('NETFAIL ' + String(e && e.message || e).slice(0, 160));
}
await b.close(); process.exit(0);
