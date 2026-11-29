import fs from 'node:fs';
import { launch } from 'file:///C:/Users/35238/.agents/skills/ai-daily-video/scripts/chrome.mjs';
const items = JSON.parse(fs.readFileSync('assets/skills/review-11.json', 'utf8'));
const b = await launch();
const p = await b.newPage();
await p.setViewport({ width: 1080, height: 1080 });
await p.evaluateOnNewDocument(d => { window.__SKILL_ITEM = d; }, items[0]);
await p.goto('https://siweimidu.github.io/ai-ribao-cover/render.html', { waitUntil: 'domcontentloaded', timeout: 90000 });
await p.waitForFunction('window.__ready === true', { timeout: 60000 }).catch(() => {});
await new Promise(r => setTimeout(r, 4000));
const dom = await p.evaluate(() => {
  const bg = document.querySelector('.bg');
  const hero = document.querySelector('.hero-icon');
  return {
    bg: bg ? getComputedStyle(bg).backgroundImage.slice(0, 120) : null,
    hero: hero ? [hero.src.slice(-60), hero.naturalWidth] : null,
    cssHref: [...document.styleSheets].map(s => s.href || 'inline').slice(0, 6),
    fontsLoaded: ['MiSans Heavy', 'MiSans Bold', 'MiSans Medium'].map(f => f + ':' + document.fonts.check('900 20px "' + f + '"')),
    ready: window.__ready, err: window.__error || null
  };
});
console.log(JSON.stringify(dom, null, 1));
await b.close(); process.exit(0);
