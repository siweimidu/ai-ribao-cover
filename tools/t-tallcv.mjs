import { launch } from 'file:///C:/Users/35238/.agents/skills/ai-daily-video/scripts/chrome.mjs';
const b = await launch(); const p = await b.newPage();
await p.setViewport({ width: 1400, height: 1000 });
await p.evaluateOnNewDocument(() => { try { localStorage.clear(); } catch (e) {} });
await p.goto('http://127.0.0.1:7791/index.html', { waitUntil: 'domcontentloaded' });
await p.waitForFunction('!!(window.CV && window.App && App.doc)');
await new Promise(r => setTimeout(r, 1100));
const out = await p.evaluate(async () => {
  const res = [];
  for (const ra of ['916', '34', '67', '169']) {
    App.recompose({ style: 'bauhaus', layout: 'stack', ratio: ra });
    await new Promise(r => setTimeout(r, 320));
    const cv = document.querySelector('#cover .cv');
    const r2 = cv.getBoundingClientRect();
    const cs = getComputedStyle(cv);
    res.push({ ra, doc: [App.doc.w, App.doc.h], rect: [Math.round(r2.width), Math.round(r2.height)],
      styleWH: [cv.style.width, cv.style.height], bg: cs.backgroundColor.slice(0, 24),
      children: cv.children.length, lastChildBottom: (() => { const k = cv.lastElementChild; if (!k) return null; const rr = k.getBoundingClientRect(); return Math.round(rr.bottom - r2.top); })() });
  }
  return res;
});
console.log(JSON.stringify(out, null, 1).slice(0, 1200));
await b.close(); process.exit(0);
