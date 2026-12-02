import { launch } from 'file:///C:/Users/35238/.agents/skills/ai-daily-video/scripts/chrome.mjs';
const b = await launch(); const p = await b.newPage();
await p.setViewport({ width: 1200, height: 900 });
await p.evaluateOnNewDocument(() => { try { localStorage.clear(); } catch (e) {} });
await p.goto('http://127.0.0.1:7791/index.html', { waitUntil: 'domcontentloaded' });
await p.waitForFunction('!!(window.CV && window.App && App.doc)');
await new Promise(r => setTimeout(r, 1100));
const out = await p.evaluate(async () => {
  const map = {};
  for (const ra of ['169', '43', 'square', '916', '34', '67']) map[ra] = CV.skillRatioOf(ra);
  App.recompose({ style: 'press', ratio: '916' });
  await new Promise(r => setTimeout(r, 600));
  const st = document.querySelector('.cv-skill');
  return { map, doc: [App.doc.w, App.doc.h], skRatio: App.doc.skill.ratio,
    stageClass: st ? st.className : null, stageSize: st ? [st.offsetWidth, st.offsetHeight] : null,
    transform: st ? st.style.transform : null, native: CV.skRatioNative(App.doc.skill.ratio) };
});
console.log(JSON.stringify(out, null, 1).slice(0, 800));
await b.close(); process.exit(0);
