import { launch } from 'file:///C:/Users/35238/.agents/skills/ai-daily-video/scripts/chrome.mjs';
const b = await launch(); const p = await b.newPage();
await p.setViewport({ width: 1400, height: 900 });
await p.evaluateOnNewDocument(() => { try { localStorage.clear(); } catch (e) {} });
await p.goto('http://127.0.0.1:7791/index.html', { waitUntil: 'domcontentloaded' });
await p.waitForFunction('!!(window.CV && window.App && App.doc)');
await new Promise(r => setTimeout(r, 1500));
const out = await p.evaluate(async () => {
  App.recompose({ style: 'swiss2', layout: 'swiss', ratio: '169' });
  await new Promise(r => setTimeout(r, 900));
  const svg = document.querySelector('[data-sk="masthead"]');
  if (!svg) return { err: 'no-masthead' };
  const kids = [...svg.querySelectorAll('text')].map(t => {
    const cs = getComputedStyle(t);
    return { cls: String(t.getAttribute('class')), text: (t.textContent || '').slice(0, 8), fill: cs.fill, stroke: cs.stroke, sw: cs.strokeWidth, op: cs.opacity, fs: cs.fontSize, paint: cs.paintOrder };
  });
  return { outer: svg.outerHTML.slice(0, 260), n: kids.length, kids };
});
console.log(JSON.stringify(out, null, 1).slice(0, 1600));
await b.close(); process.exit(0);