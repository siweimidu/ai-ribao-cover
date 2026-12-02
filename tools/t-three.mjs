import { launch } from 'file:///C:/Users/35238/.agents/skills/ai-daily-video/scripts/chrome.mjs';
const b = await launch(); const p = await b.newPage();
await p.setViewport({ width: 1920, height: 1080 });
await p.evaluateOnNewDocument(() => { try { localStorage.clear(); } catch (e) {} });
await p.goto('http://127.0.0.1:7791/index.html', { waitUntil: 'domcontentloaded' });
await p.waitForFunction('!!(window.CV && window.App && App.doc)');
await new Promise(r => setTimeout(r, 1100));
const out = await p.evaluate(async () => {
  const res = [];
  for (const st of ['paperdoodle', 'constructivism', 'data']) {
    App.recompose({ style: st, layout: 'hero', ratio: '169' });
    await new Promise(r => setTimeout(r, 350));
    const root = document.querySelector('#cover .cv');
    const els = [...root.querySelectorAll('.cv-el')].map(e => {
      const l = App.getLayer(e.dataset.id) || {};
      const r = e.getBoundingClientRect();
      return { role: l.role, type: l.type, cls: e.className.replace('cv-el ', ''), x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height), r2: Math.round(r.right), b2: Math.round(r.bottom), op: l.opacity == null ? 1 : l.opacity };
    });
    const target = els.filter(e => e.role === 'date')[0];
    const hits = target ? els.filter(e => e !== target && e.op > 0.35 &&
      Math.max(0, Math.min(target.r2, e.r2) - Math.max(target.x, e.x)) * Math.max(0, Math.min(target.b2, e.b2) - Math.max(target.y, e.y)) > 0)
      .map(e => e.role + '(' + e.cls + ' ' + e.w + 'x' + e.h + ')') : [];
    const radar = els.filter(e => /radar/.test(e.cls))[0];
    const iconOverChart = radar ? els.filter(e => /cv-icon/.test(' ' + e.cls) &&
      Math.max(0, Math.min(radar.r2, e.r2) - Math.max(radar.x, e.x)) * Math.max(0, Math.min(radar.b2, e.b2) - Math.max(radar.y, e.y)) > 0).map(e => e.role) : [];
    res.push({ st, date: target && { x: target.x, y: target.y, w: target.w }, hits, iconOverChart });
  }
  return res;
});
console.log(JSON.stringify(out, null, 1).slice(0, 1600));
await b.close(); process.exit(0);
