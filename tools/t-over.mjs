import { launch } from 'file:///C:/Users/35238/.agents/skills/ai-daily-video/scripts/chrome.mjs';
const b = await launch(); const p = await b.newPage();
await p.setViewport({ width: 1400, height: 1000 });
await p.evaluateOnNewDocument(() => { try { localStorage.clear(); } catch (e) {} });
await p.goto('http://127.0.0.1:7791/index.html', { waitUntil: 'domcontentloaded' });
await p.waitForFunction('!!(window.CV && window.App && App.doc)');
await new Promise(r => setTimeout(r, 1100));
const out = await p.evaluate(async () => {
  const res = {};
  for (const st of ['jianjinziyou', 'juya']) {
    App.recompose({ style: st, layout: 'hero', ratio: '169' });
    await new Promise(r => setTimeout(r, 350));
    const root = document.querySelector('#cover .cv');
    const cr = root.getBoundingClientRect();
    const els = [...root.querySelectorAll('.cv-el')].map(e => {
      const l = App.getLayer(e.dataset.id) || {};
      const r = e.getBoundingClientRect();
      return { role: l.role, cls: e.className.replace('cv-el ', ''), x: Math.round(r.left - cr.left), r2: Math.round(r.right - cr.left), y: Math.round(r.top - cr.top), b2: Math.round(r.bottom - cr.top) };
    });
    res[st] = { W: Math.round(cr.width), H: Math.round(cr.height),
      over: els.filter(e => e.r2 > Math.round(cr.width) + 1 || e.b2 > Math.round(cr.height) + 1 || e.x < -1).map(e => e.role + '[' + e.x + '..' + e.r2 + ' / ' + e.y + '..' + e.b2 + ']') };
  }
  return res;
});
console.log(JSON.stringify(out, null, 1).slice(0, 1200));
await b.close(); process.exit(0);
