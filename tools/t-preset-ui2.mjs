import { launch } from 'file:///C:/Users/35238/.agents/skills/ai-daily-video/scripts/chrome.mjs';
const b = await launch(); const p = await b.newPage();
await p.setCacheEnabled(false);
await p.setViewport({ width: 1600, height: 1000 });
await p.goto('http://127.0.0.1:7791/index.html?t=' + Date.now(), { waitUntil: 'domcontentloaded' });
await p.waitForFunction('!!(window.App && window.CV)', { timeout: 30000 });
await new Promise(r => setTimeout(r, 1200));
await p.evaluate(async () => { App.setDoc(CV.compose(CV.styleById('swiss'), CV.defaultContent(), '169')); await new Promise(r => setTimeout(r, 700)); });
const out = await p.evaluate(async () => {
  const tab = Array.from(document.querySelectorAll('.panel.left .tab')).find(t => /文字/.test(t.textContent));
  tab && tab.click(); await new Promise(r => setTimeout(r, 600));
  const all = Array.from(document.querySelectorAll('#paneContent *, .panel.left *')).map(n => (n.textContent || '').trim());
  const hits = new Set();
  document.querySelectorAll('.panel.left *').forEach(n => { const s = (n.textContent || '').trim(); if (s.length < 14 && /白字黑边|黄字黑边|描边大字/.test(s)) hits.add(s); });
  /* 点一下「白字黑边」，看是否插入文字图层 */
  let inserted = null;
  const btn = Array.from(document.querySelectorAll('.panel.left *')).find(n => n.children.length === 0 && /^白字黑边$/.test((n.textContent || '').trim()));
  if (btn) { (btn.closest('button') || btn).click(); await new Promise(r => setTimeout(r, 700));
    const L = (App.doc.layers || []).filter(l => l.type === 'text');
    inserted = L.length ? { n: L.length, stroke: L[L.length-1].stroke, sc: L[L.length-1].strokeColor, color: L[L.length-1].color } : null; }
  return { hits: [...hits], inserted };
});
console.log(JSON.stringify(out));
await b.close(); process.exit(0);
