import { launch } from 'file:///C:/Users/35238/.agents/skills/ai-daily-video/scripts/chrome.mjs';
const b = await launch(); const p = await b.newPage();
await p.setViewport({ width: 1500, height: 950 });
await p.evaluateOnNewDocument(() => { try { localStorage.clear(); } catch (e) {} });
await p.goto('http://127.0.0.1:7791/index.html', { waitUntil: 'domcontentloaded' });
await p.waitForFunction('!!(window.CV && window.App && App.doc)');
await new Promise(r => setTimeout(r, 1200));
const out = await p.evaluate(async () => {
  const res = [];
  for (const st of ['beigeRed', 'editorial']) {
    for (const ra of ['169', 'square']) {
      App.recompose({ style: st, layout: 'hero', ratio: ra });
      await new Promise(r => setTimeout(r, 300));
      const root = document.querySelector('#cover .cv');
      const els = [...root.querySelectorAll('.cv-el')].map(e => {
        const l = App.getLayer(e.dataset.id) || {};
        const r = e.getBoundingClientRect();
        return { role: l.role, type: l.type, cls: e.className, x: r.left, y: r.top, r2: r.right, b: r.bottom, w: r.width, h: r.height,
          op: l.opacity == null ? 1 : l.opacity, eff: parseFloat(getComputedStyle(e).opacity || '1') };
      }).filter(o => o.eff > 0.35 && o.op > 0.35);
      const texts = els.filter(o => /cv-text/.test(' ' + o.cls));
      const icons = els.filter(o => /cv-icon/.test(' ' + o.cls));
      const hits = [];
      for (const t of texts) for (const ic of icons) {
        const ix = Math.max(0, Math.min(t.r2, ic.r2) - Math.max(t.x, ic.x));
        const iy = Math.max(0, Math.min(t.b, ic.b) - Math.max(t.y, ic.y));
        const area = ix * iy;
        const small = Math.min(t.w * t.h, ic.w * ic.h) || 1;
        if (area / small > 0.18) hits.push(t.role + '×' + ic.role + ' ' + Math.round(100 * area / small) + '%');
      }
      res.push({ st, ra, hits });
    }
  }
  return res;
});
console.log(JSON.stringify(out));
await b.close(); process.exit(0);
