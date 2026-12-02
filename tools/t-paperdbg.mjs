import { launch } from 'file:///C:/Users/35238/.agents/skills/ai-daily-video/scripts/chrome.mjs';
const b = await launch(); const p = await b.newPage();
await p.setViewport({ width: 1500, height: 950 });
await p.evaluateOnNewDocument(() => { try { localStorage.clear(); } catch (e) {} });
await p.goto('http://127.0.0.1:7791/index.html', { waitUntil: 'domcontentloaded' });
await p.waitForFunction('!!(window.CV && window.App && App.doc)');
await new Promise(r => setTimeout(r, 1200));
const out = await p.evaluate(async () => {
  App.recompose({ style: 'jianjinziyou', ratio: '169' });
  await new Promise(r => setTimeout(r, 400));
  document.querySelector('.panel.right .tab[data-tab="canvas"]').click();
  await new Promise(r => setTimeout(r, 300));
  const pane = document.getElementById('paneCanvas');
  return {
    mode: pane.dataset.mode,
    docStyle: App.doc.style, engine: App.doc.engine || 'layer',
    isSkill: CV.isSkillDoc(App.doc),
    groups: [...pane.querySelectorAll('.group-t')].map(x => x.textContent),
    hasSwitch: !!document.getElementById('paperSwitch'),
    stHasPaperCfg: !!(CV.styleById(App.doc.style) && CV.styleById(App.doc.style).paperCfg),
    firstChildHTML: (pane.firstElementChild ? pane.firstElementChild.outerHTML.slice(0, 160) : 'none')
  };
});
console.log(JSON.stringify(out, null, 1));
await b.close(); process.exit(0);
