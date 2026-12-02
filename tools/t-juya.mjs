import { launch } from 'file:///C:/Users/35238/.agents/skills/ai-daily-video/scripts/chrome.mjs';
const b = await launch(); const p = await b.newPage();
await p.setViewport({ width: 1400, height: 1000 });
await p.evaluateOnNewDocument(() => { try { localStorage.clear(); } catch (e) {} });
await p.goto('http://127.0.0.1:7791/index.html', { waitUntil: 'domcontentloaded' });
await p.waitForFunction('!!(window.CV && window.App && App.doc)');
await new Promise(r => setTimeout(r, 1100));
const out = await p.evaluate(async () => {
  App.recompose({ style: 'juya', layout: 'hero', ratio: '169' });
  await new Promise(r => setTimeout(r, 400));
  const rings = App.doc.layers.filter(l => l && /^ring\d/.test(String(l.role)));
  const icons = App.doc.layers.filter(l => l && /^ringicon/.test(String(l.role)));
  const maxR = Math.max(...rings.map(l => l.x + (l.w || 0)));
  const maxI = Math.max(...icons.map(l => l.x + (l.w || 0)));
  const dom = [...document.querySelectorAll('#cover .cv-shape')].map(e => { const r = e.getBoundingClientRect(); return Math.round(r.right); });
  return { docW: App.doc.w, masterW: App.doc.master.w, ringCount: rings.length,
    ringXmax: Math.round(maxR), iconXmax: Math.round(maxI), sample: rings.slice(-3).map(l => [l.x, l.w]) };
});
console.log(JSON.stringify(out));
await b.close(); process.exit(0);
