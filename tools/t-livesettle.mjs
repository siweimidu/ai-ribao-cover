import fs from 'node:fs'; import path from 'node:path';
import { launch } from 'file:///C:/Users/35238/.agents/skills/ai-daily-video/scripts/chrome.mjs';
const SKILL = path.resolve('C:/Users/35238/Documents/deepseek-harness/default-workspace/_cover_skill');
const items = JSON.parse(fs.readFileSync(path.join(SKILL, 'content/review-11.json'), 'utf8'));
const it = items.find(x => x.id === process.env.ITEM) || items[0];
const b = await launch();
const p = await b.newPage();
await p.setViewport({ width: 1080, height: 1080, deviceScaleFactor: 1 });
await p.evaluateOnNewDocument(d => { window.__SKILL_ITEM = d; }, it);
await p.goto('https://siweimidu.github.io/ai-ribao-cover/render.html', { waitUntil: 'domcontentloaded', timeout: 120000 });
await p.waitForFunction('window.__ready === true', { timeout: 120000 }).catch(() => {});
for (const wait of [2000, 6000, 12000, 20000]) {
  await new Promise(r => setTimeout(r, wait));
  const s = await p.evaluate(() => ({ last: window.__last || null, heavy: document.fonts.check('900 20px "MiSans Heavy"') }));
  console.log(wait + 'ms ' + JSON.stringify(s));
}
await p.screenshot({ path: 'out/live-settled.png' });
await b.close(); process.exit(0);
