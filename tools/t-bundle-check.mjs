import { launch } from 'file:///C:/Users/35238/.agents/skills/ai-daily-video/scripts/chrome.mjs';
const b = await launch(); const p = await b.newPage();
await p.setCacheEnabled(false);
await p.setViewport({ width: 1400, height: 900 });
await p.goto('http://127.0.0.1:7798/index.html?t=' + Date.now(), { waitUntil: 'domcontentloaded' });
await p.waitForFunction('!!(window.CV && window.CV.exportStatic)', { timeout: 30000 });
const info = await p.evaluate(() => {
  const s = (document.querySelector('script[src*="bundle.js"]') || {}).src || '';
  const doc = CV.composeSkill(CV.styleById('duo'), CV.defaultContent(), '169');
  App.setDoc(doc);
  const imgs = document.querySelectorAll('.cv-skill img');
  const first = imgs[0];
  const cs = first ? getComputedStyle(first) : null;
  return { bundle: s.split('?')[1], imgCount: imgs.length,
    filter: cs ? cs.filter : 'none', w: cs ? cs.width : '', cls: first ? first.className : '',
    hasBake: !!CV.__exportDebug };
});
console.log(JSON.stringify(info, null, 1));
await b.close(); process.exit(0);
