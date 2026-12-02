import { launch } from 'file:///C:/Users/35238/.agents/skills/ai-daily-video/scripts/chrome.mjs';
const b = await launch(); const p = await b.newPage();
await p.setViewport({ width: 1500, height: 950 });
await p.evaluateOnNewDocument(() => { try { localStorage.clear(); } catch (e) {} });
await p.goto('http://127.0.0.1:7791/index.html', { waitUntil: 'domcontentloaded' });
await p.waitForFunction('!!(window.CV && window.App && App.doc)');
await new Promise(r => setTimeout(r, 1300));
await p.click('.panel.left .tab[data-tab="text"]');
await new Promise(r => setTimeout(r, 400));
const skillRows = await p.evaluate(() => ({
  items: [...document.querySelectorAll('#paneText .elitem')].map(b => b.textContent.trim()),
  isSkill: !!App.doc.engine && App.doc.engine === 'skill'
}));
console.log('SKILL_TEXT_PANE ' + JSON.stringify(skillRows));
// 隐藏报头 → 放回
const t1 = await p.evaluate(async () => {
  const before = !!document.querySelector('.masthead') && getComputedStyle(document.querySelector('.masthead')).display !== 'none';
  CV.skToggleBlock('masthead');
  await new Promise(r => setTimeout(r, 400));
  const mid = (() => { const e = document.querySelector('.masthead'); return e ? getComputedStyle(e).display : 'gone'; })();
  CV.skToggleBlock('masthead');
  await new Promise(r => setTimeout(r, 400));
  const after = (() => { const e = document.querySelector('.masthead'); return e ? getComputedStyle(e).display : 'gone'; })();
  return { before, mid, after, hide: App.doc.skill.hide };
});
console.log('TOGGLE ' + JSON.stringify(t1));
// 图层风格：文字库有描边大字
const layerPane = await p.evaluate(async () => {
  App.recompose({ style: 'candy', layout: 'hero', ratio: '169' });
  await new Promise(r => setTimeout(r, 500));
  Panels.init && null;
  const tab = document.querySelector('.panel.left .tab[data-tab="text"]');
  tab && tab.click();
  await new Promise(r => setTimeout(r, 300));
  return { items: [...document.querySelectorAll('#paneText .elitem')].map(b => b.textContent.trim()).slice(0, 12) };
});
console.log('LAYER_TEXT_PANE ' + JSON.stringify(layerPane));
await p.screenshot({ path: 'out/qa/text-pane.png' });
await b.close(); process.exit(0);
