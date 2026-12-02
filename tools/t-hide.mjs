import { launch } from 'file:///C:/Users/35238/.agents/skills/ai-daily-video/scripts/chrome.mjs';
const b = await launch(); const p = await b.newPage();
await p.setViewport({ width: 1500, height: 950 });
await p.evaluateOnNewDocument(() => { try { localStorage.clear(); } catch (e) {} });
await p.goto('http://127.0.0.1:7791/index.html', { waitUntil: 'domcontentloaded' });
await p.waitForFunction('!!(window.CV && window.App && App.doc)');
await new Promise(r => setTimeout(r, 1300));
// 图层页：有眼睛按钮，点一下隐藏
await p.click('.panel.right .tab[data-tab="layers"]');
await new Promise(r => setTimeout(r, 350));
const before = await p.evaluate(() => ({
  rows: [...document.querySelectorAll('#paneLayers .lrow')].map(r => r.innerText.replace(/\s+/g, ' ').trim()),
  masthead: (() => { const e = document.querySelector('.masthead'); return e ? getComputedStyle(e).display : 'gone'; })()
}));
await p.evaluate(() => {
  const rows = [...document.querySelectorAll('#paneLayers .lrow')];
  const row = rows.find(r => r.innerText.indexOf('报头') > -1);
  row && row.querySelector('.eye').click();
});
await new Promise(r => setTimeout(r, 500));
const after = await p.evaluate(() => ({
  hide: App.doc.skill.hide || {},
  masthead: (() => { const e = document.querySelector('.masthead'); return e ? getComputedStyle(e).display : 'gone'; })()
}));
console.log('ROWS ' + JSON.stringify(before.rows));
console.log('HIDE ' + JSON.stringify({ before: before.masthead, after: after }));
// 出图是否带隐藏
const exp = await p.evaluate(async () => {
  const r = await fetch('api/render', { method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ doc: App.doc, name: 'hide-test', scale: 1 }) });
  const j = await r.json().catch(() => null);
  return { ok: j && j.ok, name: j && j.name, err: j && j.error };
});
console.log('EXPORT ' + JSON.stringify(exp));
await b.close(); process.exit(0);
