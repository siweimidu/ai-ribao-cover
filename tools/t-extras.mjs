import { launch } from 'file:///C:/Users/35238/.agents/skills/ai-daily-video/scripts/chrome.mjs';
const b = await launch(); const p = await b.newPage();
await p.setViewport({ width: 1500, height: 950 });
await p.evaluateOnNewDocument(() => { try { localStorage.clear(); } catch (e) {} });
await p.goto('http://127.0.0.1:7791/index.html', { waitUntil: 'domcontentloaded' });
await p.waitForFunction('!!(window.CV && window.App && App.doc)');
await new Promise(r => setTimeout(r, 1200));
const rows = [];
for (const st of ['matrix', 'serifgrid', 'zine', 'candy', 'paperdoodle', 'glitch']) {
  const info = await p.evaluate(async (s) => {
    App.recompose({ style: s, layout: 'hero', ratio: '169' });
    App.sel = null; App.multi = [];
    Panels.syncInspector();
    await new Promise(r => setTimeout(r, 260));
    const groups = [...document.querySelectorAll('#paneProps .group-t')].map(t => t.textContent.trim());
    return { style: s, groups };
  }, st);
  rows.push(info);
}
console.log(JSON.stringify(rows, null, 1).slice(0, 1800));
await p.screenshot({ path: 'out/qa/style-extras.png' });
await b.close(); process.exit(0);
