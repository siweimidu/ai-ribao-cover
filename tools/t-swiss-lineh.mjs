import { launch } from 'file:///C:/Users/35238/.agents/skills/ai-daily-video/scripts/chrome.mjs';
const b = await launch(); const p = await b.newPage();
const errs = []; p.on('pageerror', e => errs.push(e.message));
await p.setViewport({ width: 1600, height: 1000 });
await p.evaluateOnNewDocument(() => { try { localStorage.clear(); } catch (e) {} });
await p.goto('http://127.0.0.1:7791/index.html', { waitUntil: 'domcontentloaded' });
await p.waitForFunction('!!(window.App && App.doc)');
await new Promise(r => setTimeout(r, 1300));
const out = await p.evaluate(async () => {
  const doc = CV.composeSkill(CV.styleById('swiss2'), CV.defaultContent(), '169');
  App.setDoc(doc);
  await new Promise(r => setTimeout(r, 700));
  const dump = () => {
    const st = document.querySelector('.cv-skill');
    const sr = st.getBoundingClientRect();
    const k = sr.width / st.offsetWidth || 1;
    return ['.swiss-brand', '.swiss-product', '.swiss-rule', '.swiss-kicker'].map(s => {
      const e = st.querySelector(s);
      if (!e) return s + ' missing';
      const cs = getComputedStyle(e);
      return s + ' pos=' + cs.position + ' top=' + cs.top + ' local=' + Math.round((e.getBoundingClientRect().top - sr.top) / k);
    });
  };
  const a = dump();
  App.doc.skill.lineH = 1.4; App.apply(); await new Promise(r => setTimeout(r, 500));
  const c = dump();
  return { base: a, h14: c, err: window.__renderErr || null };
});
console.log(JSON.stringify(out, null, 1));
if (errs.length) console.log('JS ' + [...new Set(errs)].slice(0,3).join(' | '));
await b.close(); process.exit(0);
