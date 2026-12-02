import { launch } from 'file:///C:/Users/35238/.agents/skills/ai-daily-video/scripts/chrome.mjs';
const b = await launch(); const p = await b.newPage();
await p.setViewport({ width: 1400, height: 1000 });
await p.evaluateOnNewDocument(() => { try { localStorage.clear(); } catch (e) {} });
await p.goto('http://127.0.0.1:7791/index.html', { waitUntil: 'domcontentloaded' });
await p.waitForFunction('!!(window.CV && window.App && App.doc)');
await new Promise(r => setTimeout(r, 1000));
const out = await p.evaluate(async () => {
  const res = [];
  for (const lay of ['hero', 'split', 'feature']) {
    App.recompose({ style: 'pastel', layout: lay, ratio: '916' });
    await new Promise(r => setTimeout(r, 320));
    const root = document.querySelector('#cover .cv');
    const els = [...root.querySelectorAll('.cv-el')].map(e => {
      const l = App.getLayer(e.dataset.id) || {};
      const r = e.getBoundingClientRect();
      return { id: l.id, role: l.role, type: l.type, cls: e.className.replace('cv-el ', ''), x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height), op: l.opacity, hid: !!l.hidden, eff: getComputedStyle(e).opacity, disp: getComputedStyle(e).display };
    });
    const icons = els.filter(e => /cv-icon/.test(' ' + e.cls) && e.eff > 0.35 && e.disp !== 'none' && (e.op == null || e.op > 0.35));
    const texts = els.filter(e => /cv-text/.test(' ' + e.cls) && e.eff > 0.35 && e.disp !== 'none' && (e.op == null || e.op > 0.35));
    const hits = [];
    for (const t of texts) for (const ic of icons) {
      const ox = Math.max(0, Math.min(t.x + t.w, ic.x + ic.w) - Math.max(t.x, ic.x));
      const oy = Math.max(0, Math.min(t.y + t.h, ic.y + ic.h) - Math.max(t.y, ic.y));
      const a = ox * oy, small = Math.min(t.w * t.h, ic.w * ic.h) || 1;
      if (a / small > 0.18) hits.push({ text: t.role + '[' + t.x + ',' + t.y + ' ' + t.w + 'x' + t.h + ']', icon: ic.role + '[' + ic.x + ',' + ic.y + ' ' + ic.w + 'x' + ic.h + ' op=' + ic.op + ' eff=' + ic.eff + ']', pct: Math.round(100 * a / small) });
    }
    res.push({ lay, iconCount: icons.length, hits, allIcons: els.filter(e => /cv-icon/.test(' ' + e.cls)).map(e => e.role + ' op=' + e.op + ' eff=' + e.eff + ' disp=' + e.disp) });
  }
  return res;
});
console.log(JSON.stringify(out, null, 1).slice(0, 1800));
await b.close(); process.exit(0);
