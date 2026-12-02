import { launch } from 'file:///C:/Users/35238/.agents/skills/ai-daily-video/scripts/chrome.mjs';
const b = await launch(); const p = await b.newPage();
await p.setViewport({ width: 1400, height: 1000 });
await p.evaluateOnNewDocument(() => { try { localStorage.clear(); } catch (e) {} });
await p.goto('http://127.0.0.1:7791/index.html', { waitUntil: 'domcontentloaded' });
await p.waitForFunction('!!(window.CV && window.App && App.doc)');
await new Promise(r => setTimeout(r, 1100));
const out = await p.evaluate(async () => {
  const res = [];
  for (const st of ['matrix', 'pastel', 'serifgrid']) {
    App.recompose({ style: st, layout: 'split', ratio: '916' });
    await new Promise(r => setTimeout(r, 350));
    const rows = App.doc.layers.filter(Boolean).map(l => ({
      role: l.role, type: l.type,
      x: Math.round(l.x), y: Math.round(l.y), w: Math.round(l.w || 0), h: Math.round(l.h || l.w || 0),
      txt: (l.text || '').slice(0, 8), op: l.opacity == null ? 1 : l.opacity
    }));
    res.push({ st, doc: [App.doc.w, App.doc.h], layers: rows });
  }
  return res;
});
for (const r of out) {
  console.log('=== ' + r.st + ' ' + r.doc.join('x') + ' ===');
  for (const l of r.layers) console.log('  ' + l.role + ' ' + l.type + ' [' + l.x + ',' + l.y + ' ' + l.w + 'x' + l.h + '] op=' + l.op + (l.txt ? ' "' + l.txt + '"' : ''));
}
await b.close(); process.exit(0);
