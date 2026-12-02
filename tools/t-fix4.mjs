import { launch } from 'file:///C:/Users/35238/.agents/skills/ai-daily-video/scripts/chrome.mjs';
const b = await launch(); const p = await b.newPage();
await p.setViewport({ width: 1600, height: 1000 });
await p.evaluateOnNewDocument(() => { try { localStorage.clear(); } catch (e) {} });
await p.goto('http://127.0.0.1:7791/index.html', { waitUntil: 'domcontentloaded' });
await p.waitForFunction('!!(window.CV && window.App && App.doc)');
await new Promise(r => setTimeout(r, 1500));
const out = await p.evaluate(async () => {
  App.recompose({ style: 'swiss2', layout: 'swiss', ratio: '169' });
  await new Promise(r => setTimeout(r, 900));
  let v0 = null, err = null;
  try { CV.skEdit('masthead'); await new Promise(r => setTimeout(r, 250)); } catch (e) { err = String(e.message).slice(0, 100); }
  const ta = document.querySelector('textarea[data-sk-edit]');
  v0 = ta ? ta.value : null;
  return { v0, err, open: !!ta };
});
console.log(JSON.stringify(out));
await b.close(); process.exit(0);