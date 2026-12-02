import { launch } from 'file:///C:/Users/35238/.agents/skills/ai-daily-video/scripts/chrome.mjs';
const b = await launch(); const p = await b.newPage();
await p.setViewport({ width: 1500, height: 950 });
await p.evaluateOnNewDocument(() => { try { localStorage.clear(); } catch (e) {} });
await p.goto('http://127.0.0.1:7791/index.html', { waitUntil: 'domcontentloaded' });
await p.waitForFunction('!!(window.CV && window.App && App.doc)');
await new Promise(r => setTimeout(r, 1300));
await p.evaluate(async () => { App.recompose({ style: 'serifgrid', ratio: '169' }); await new Promise(r => setTimeout(r, 500)); });
const res = await p.evaluate(async () => {
  const rows = [...document.querySelectorAll('#paneProps .field')];
  const row = rows.find(r => r.textContent.indexOf('图标数量') > -1);
  const inp = row && row.querySelector('input[type=range]');
  if (!inp) return { err: 'no slider' };
  const t0 = performance.now();
  const counts = [];
  for (const v of [3, 4, 5, 6, 7]) {
    inp.value = String(v);
    inp.dispatchEvent(new Event('input', { bubbles: true }));
    await new Promise(r => requestAnimationFrame(() => setTimeout(r, 16)));
    counts.push(App.doc.layers.filter(l => l.type === 'icon').length);
  }
  inp.dispatchEvent(new Event('change', { bubbles: true }));
  await new Promise(r => setTimeout(r, 260));
  return { ms: Math.round(performance.now() - t0), counts, final: App.doc.layers.filter(l => l.type === 'icon').length };
});
console.log(JSON.stringify(res));
await b.close(); process.exit(0);