import { launch } from 'file:///C:/Users/35238/.agents/skills/ai-daily-video/scripts/chrome.mjs';
const b = await launch();
const p = await b.newPage();
const errs = [];
p.on('pageerror', e => errs.push(String(e.message).slice(0, 160)));
await p.setViewport({ width: 1500, height: 950 });
await p.evaluateOnNewDocument(() => { try { localStorage.clear(); } catch (e) {} });
const t0 = Date.now();
try {
  await p.goto('https://siweimidu.github.io/ai-ribao-cover/', { waitUntil: 'domcontentloaded', timeout: 90000 });
} catch (e) {
  console.log('GOTO_FAIL ' + String(e.message).slice(0, 120));
}
await new Promise(r => setTimeout(r, 4000));
const st = await p.evaluate(() => {
  const has = (n) => typeof (window.CV && CV[n]) === 'function' || typeof (window.App && App[n]) === 'function';
  return {
    title: document.title,
    app: typeof window.App, doc: !!(window.App && App.doc),
    skill: !!(App.doc && App.doc.engine === 'skill'),
    feats: { skToggleBlock: has('skToggleBlock'), clusterSetCount: has('clusterSetCount'), refreshIssueDate: has('refreshIssueDate'), styleCaps: has('styleCaps') },
    fonts: (document.fonts && document.fonts.status) || 'n/a',
    mastheadW: (() => { const t = document.querySelector('.masthead text'); return t ? Math.round(t.getBBox().width) : null; })(),
    date: App.doc && App.doc.skill ? App.doc.skill.date : null
  };
});
console.log('LIVE ' + JSON.stringify(st));
console.log('ERRS ' + JSON.stringify(errs.slice(0, 3)));
console.log('MS ' + (Date.now() - t0));
await b.close(); process.exit(0);
