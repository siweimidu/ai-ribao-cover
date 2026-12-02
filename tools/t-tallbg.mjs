import { launch } from 'file:///C:/Users/35238/.agents/skills/ai-daily-video/scripts/chrome.mjs';
const b = await launch(); const p = await b.newPage();
await p.setViewport({ width: 1400, height: 1000 });
await p.evaluateOnNewDocument(() => { try { localStorage.clear(); } catch (e) {} });
await p.goto('http://127.0.0.1:7791/index.html', { waitUntil: 'domcontentloaded' });
await p.waitForFunction('!!(window.CV && window.App && App.doc)');
await new Promise(r => setTimeout(r, 1100));
const out = await p.evaluate(async () => {
  App.recompose({ style: 'bauhaus', layout: 'stack', ratio: '916' });
  await new Promise(r => setTimeout(r, 400));
  const cv = document.querySelector('#cover .cv');
  const r2 = cv.getBoundingClientRect();
  const cs = getComputedStyle(cv);
  const kids = [...cv.children].slice(0, 6).map(e => {
    const rr = e.getBoundingClientRect();
    return { cls: e.className.slice(0, 26), y: Math.round(rr.top - r2.top), h: Math.round(rr.height), w: Math.round(rr.width), bg: getComputedStyle(e).backgroundImage.slice(0, 30) };
  });
  return { doc: [App.doc.w, App.doc.h], cvBgImage: cs.backgroundImage.slice(0, 60), cvBgSize: cs.backgroundSize, cvH: Math.round(r2.height), kids };
});
console.log(JSON.stringify(out, null, 1).slice(0, 1400));
await b.close(); process.exit(0);
