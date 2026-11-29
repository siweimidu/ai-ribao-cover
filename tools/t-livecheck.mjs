import fs from 'node:fs';
import { launch } from 'file:///C:/Users/35238/.agents/skills/ai-daily-video/scripts/chrome.mjs';
const items = JSON.parse(fs.readFileSync('assets/skills/review-11.json', 'utf8'));
const it = items[0];
const b = await launch();
const p = await b.newPage();
await p.setViewport({ width: 1080, height: 1080, deviceScaleFactor: 1 });
await p.evaluateOnNewDocument(d => { window.__SKILL_ITEM = d; }, it);
await p.goto('https://siweimidu.github.io/ai-ribao-cover/render.html', { waitUntil: 'domcontentloaded', timeout: 60000 });
await p.waitForFunction('window.__ready === true', { timeout: 60000 }).catch(() => {});
await new Promise(r => setTimeout(r, 1500));
const out = await p.evaluate(() => ({
  err: window.__error || null,
  last: window.__last || null,
  fonts: ['MiSans Heavy', 'MiSans Bold', 'MiSans Medium'].map(f => f + ':' + document.fonts.check('900 20px "' + f + '"')),
  doc: window.CV && CV.__doc ? { w: CV.__doc.w, h: CV.__doc.h, layout: CV.__doc.skill && CV.__doc.skill.layout } : null,
  hasFn: typeof (window.CV && CV.skillDocFromItem)
}));
console.log(JSON.stringify(out, null, 1));
await p.screenshot({ path: 'out/live-check.png' });
await b.close(); process.exit(0);
