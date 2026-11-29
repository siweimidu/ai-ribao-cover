import { launch } from 'file:///C:/Users/35238/.agents/skills/ai-daily-video/scripts/chrome.mjs';
const b = await launch(); const p = await b.newPage();
await p.setViewport({ width: 1560, height: 900 });
await p.evaluateOnNewDocument(() => { try { localStorage.clear(); } catch (e) {} });
await p.goto('http://127.0.0.1:7791/index.html', { waitUntil: 'domcontentloaded' });
await p.waitForFunction('!!(window.App && App.doc)');
await new Promise(r => setTimeout(r, 1200));
// 记录所有 recompose 调用
await p.evaluate(() => { window.__log = []; const orig = App.recompose; App.recompose = function (o) { window.__log.push(JSON.stringify(o || {})); return orig.apply(this, arguments); }; });
await p.click('.panel.left .tab[data-tab="style"]');
await new Promise(r => setTimeout(r, 400));
await p.click('.style-card[data-style="bauhaus"]');
await new Promise(r => setTimeout(r, 600));
console.log('A ' + JSON.stringify(await p.evaluate(() => ({ sel: App.sel, layer: App.selLayer() ? 'ok' : 'null', log: window.__log.slice() }))));
// 版式卡片
await p.evaluate(() => { const b = [...document.querySelectorAll('.layoutcard, .layouts button, .layouts .lyr')]; return b.length; });
const lay = await p.evaluate(() => {
  const cards = [...document.querySelectorAll('#paneStyle button, .layouts button')];
  const t = cards.find(b => (b.textContent || '').indexOf('通栏') > -1);
  if (t) { t.click(); return t.textContent.trim().slice(0, 10); }
  return 'no layout card';
});
await new Promise(r => setTimeout(r, 500));
console.log('B layout=' + JSON.stringify(lay) + ' ' + JSON.stringify(await p.evaluate(() => ({ sel: App.sel, log: window.__log.slice() }))));
await p.click('#cover .cv-text');
await new Promise(r => setTimeout(r, 300));
console.log('C ' + JSON.stringify(await p.evaluate(() => ({ sel: App.sel, layer: App.selLayer() ? 'ok' : 'null', log: window.__log.slice() }))));
await new Promise(r => setTimeout(r, 800));
console.log('D ' + JSON.stringify(await p.evaluate(() => ({ sel: App.sel, layer: App.selLayer() ? 'ok' : 'null', log: window.__log.slice(), eng: App.doc.engine }))));
await b.close(); process.exit(0);
