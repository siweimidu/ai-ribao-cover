import { launch } from 'file:///C:/Users/35238/.agents/skills/ai-daily-video/scripts/chrome.mjs';
const b = await launch(); const p = await b.newPage();
await p.setCacheEnabled(false);
await p.goto('http://127.0.0.1:7798/index.html?t=' + Date.now(), { waitUntil: 'domcontentloaded' });
await p.waitForFunction('!!(window.CV)', { timeout: 30000 });
const r2 = await p.evaluate(async () => {
  const doc = CV.composeSkill(CV.styleById('duo'), CV.defaultContent(), '169');
  App.setDoc(doc); await new Promise(r => setTimeout(r, 800));
  const im = document.querySelector('.cv-skill img');
  const src = im ? im.getAttribute('src') : '';
  let status = 'n/a';
  try { const res = await fetch(src); status = res.status + ' ' + res.headers.get('content-type'); } catch (e) { status = 'ERR ' + e.message; }
  return { src, status };
});
console.log(JSON.stringify(r2));
await b.close(); process.exit(0);
