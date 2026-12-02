import { launch } from 'file:///C:/Users/35238/.agents/skills/ai-daily-video/scripts/chrome.mjs';
const b = await launch(); const p = await b.newPage();
await p.setViewport({ width: 1500, height: 950 });
await p.evaluateOnNewDocument(() => { try { localStorage.clear(); } catch (e) {} });
await p.goto('http://127.0.0.1:7791/index.html', { waitUntil: 'domcontentloaded' });
await p.waitForFunction('!!(window.CV && window.App && App.doc)');
await new Promise(r => setTimeout(r, 1200));
const out = [];
for (const st of ['candy', 'matrix', 'jianjinziyou', 'swiss2']) {
  const r2 = await p.evaluate(async (s) => {
    App.recompose({ style: s, ratio: '169' });
    await new Promise(r => setTimeout(r, 320));
    const tab = document.querySelector('.panel.right .tab[data-tab="canvas"]');
    tab && tab.click();
    await new Promise(r => setTimeout(r, 260));
    const has = (t) => !!document.querySelector('#paneCanvas .group-t') && [...document.querySelectorAll('#paneCanvas .group-t')].some(x => x.textContent.indexOf(t) > -1);
    const caps = CV.styleCaps(s) || {};
    return { style: s, paper: !!caps.paper, gradient: caps.gradient, paneHasPaper: has('纸纹'), paneHasGrad: has('自定义渐变'), mode: document.getElementById('paneCanvas').dataset.mode };
  }, st);
  out.push(r2);
}
console.log(JSON.stringify(out, null, 1).slice(0, 1200));
await b.close(); process.exit(0);
