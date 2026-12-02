import { launch } from 'file:///C:/Users/35238/.agents/skills/ai-daily-video/scripts/chrome.mjs';
const b = await launch(); const p = await b.newPage();
await p.setViewport({ width: 1600, height: 1000 });
await p.evaluateOnNewDocument(() => { try { localStorage.clear(); } catch (e) {} });
await p.goto('http://127.0.0.1:7791/index.html', { waitUntil: 'domcontentloaded' });
await p.waitForFunction('!!(window.App && App.doc)');
await new Promise(r => setTimeout(r, 1200));
const out = await p.evaluate(async () => {
  const dump = [];
  for (const r of ['169', '11']) {
    const doc = CV.composeSkill(CV.styleById('duo'), CV.defaultContent(), r);
    App.setDoc(doc);
    await new Promise(x => setTimeout(x, 500));
    const st = document.querySelector('.cv-skill');
    const root = document.querySelector('.cv-skill-root');
    const sr = st.getBoundingClientRect(), rr = root.getBoundingClientRect();
    const k = sr.width / st.offsetWidth;
    const rows = [['date', CV.skillEl('date')], ['masthead', CV.skillEl('masthead')], ['duotitleA', CV.skillEl('duotitleA')]]
      .map(([key, e]) => {
        if (!e) return key + ' missing';
        const er = e.getBoundingClientRect();
        return key + ' rect=' + [er.left, er.top, er.width, er.height].map(v => Math.round((v - (key === 'date' ? sr.left : sr.left)))).join(',') +
          ' style=' + (e.getAttribute('style') || '').slice(0, 90) + ' sc=' + e.scrollHeight + '/' + e.clientHeight;
      });
    dump.push({ ratio: r, docW: App.doc.w, docH: App.doc.h, ratioField: App.doc.ratio, skRatio: App.doc.skill.ratio,
      stage: [st.offsetWidth, st.offsetHeight], stageRect: [Math.round(sr.width), Math.round(sr.height)], k: +k.toFixed(3),
      rootClass: st.className, rows });
  }
  return dump;
});
console.log(JSON.stringify(out, null, 1));
await b.close(); process.exit(0);
