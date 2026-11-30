import path from 'node:path';
import { launch } from 'file:///C:/Users/35238/.agents/skills/ai-daily-video/scripts/chrome.mjs';
const b = await launch();
const p = await b.newPage();
await p.setViewport({ width: 1920, height: 1080, deviceScaleFactor: 1 });
await p.evaluateOnNewDocument(() => { try { localStorage.clear(); } catch (e) {} });
await p.goto('http://127.0.0.1:7791/index.html', { waitUntil: 'domcontentloaded' });
await p.waitForFunction('!!(window.CV && window.App && App.doc)');
await new Promise(r => setTimeout(r, 1200));
for (const st of ['press', 'swiss2']) {
  await p.evaluate(async (s) => { App.recompose({ style: s, ratio: '169' }); await new Promise(r => setTimeout(r, 700)); }, st);
  const diag = await p.evaluate(() => {
    const st2 = document.querySelector('.cv-skill');
    const pat = document.querySelector('.icon-pattern');
    const badges = [...document.querySelectorAll('.badge')].map(b => { const r = b.getBoundingClientRect(); return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width) }; });
    return {
      bgPattern: App.doc.bgPattern || null,
      fx: App.doc.fx || null,
      stage: st2 ? { w: st2.offsetWidth, h: st2.offsetHeight } : null,
      pattern: pat ? { w: pat.offsetWidth, h: pat.offsetHeight, ov: getComputedStyle(pat).overflow } : null,
      badges: badges.slice(0, 4), badgeCount: badges.length
    };
  });
  console.log(st + ' ' + JSON.stringify(diag));
  const el = await p.$('#cover .cv');
  await el.screenshot({ path: path.resolve('out', 'styles', 'fix-' + st + '.png') });
}
await b.close(); process.exit(0);
