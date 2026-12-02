import { launch } from 'file:///C:/Users/35238/.agents/skills/ai-daily-video/scripts/chrome.mjs';
const b = await launch(); const p = await b.newPage();
await p.setViewport({ width: 1500, height: 950 });
await p.evaluateOnNewDocument(() => { try { localStorage.clear(); } catch (e) {} });
await p.goto('http://127.0.0.1:7791/index.html', { waitUntil: 'domcontentloaded' });
await p.waitForFunction('!!(window.CV && window.App && App.doc)');
await new Promise(r => setTimeout(r, 1200));
const rows = [];
for (const st of ['matrix', 'candy', 'jianjinziyou', 'zine', 'candy']) {
  const r2 = await p.evaluate(async (s) => {
    App.recompose({ style: s, ratio: '169' });
    await new Promise(r => setTimeout(r, 420));
    document.querySelector('.panel.right .tab[data-tab="canvas"]').click();
    await new Promise(r => setTimeout(r, 320));
    const pane = document.getElementById('paneCanvas');
    return { style: s, mode: pane.dataset.mode, groups: [...pane.querySelectorAll('.group-t')].map(x => x.textContent),
      paperCfg: !!(CV.styleById(s) && CV.styleById(s).paperCfg) };
  }, st);
  rows.push(r2);
}
console.log(JSON.stringify(rows, null, 1));
await b.close(); process.exit(0);
