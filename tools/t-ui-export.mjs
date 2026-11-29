/* 用真实 UI 走一遍：载入 skills 数据集 → 逐条出图（api/render）→ 落 out/ui-*.png */
import { launch } from 'file:///C:/Users/35238/.agents/skills/ai-daily-video/scripts/chrome.mjs';
const b = await launch();
const p = await b.newPage();
await p.setViewport({ width: 1560, height: 900 });
await p.evaluateOnNewDocument(() => { try { localStorage.clear(); } catch (e) {} });
await p.goto('http://127.0.0.1:7791/index.html', { waitUntil: 'domcontentloaded' });
await p.waitForFunction('!!(window.App && App.doc)');
await new Promise(r => setTimeout(r, 1500));
await p.evaluate(() => {
  const btn = [...document.querySelectorAll('#paneContent button')].find(b => b.textContent.indexOf('载入 skills') > -1);
  if (btn) btn.click();
});
await p.waitForFunction('(App.skillItems || []).length > 0', { timeout: 20000 });
const n = await p.evaluate(() => App.skillItems.length);
const out = [];
for (let i = 0; i < n; i++) {
  const r = await p.evaluate(async (idx) => {
    App.loadSkillItem(idx);
    await new Promise(res => setTimeout(res, 500));
    const res2 = await fetch('api/render', { method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ doc: App.doc, name: 'ui-' + App.doc.skill.id, scale: 1 }) });
    const j = await res2.json().catch(() => null);
    return { id: App.doc.skill.id, ok: j && j.ok, size: j && j.size };
  }, i);
  out.push(r);
  console.log(i + ' ' + JSON.stringify(r));
}
console.log('EXPORTED ' + out.filter(x => x.ok).length + '/' + n);
await b.close(); process.exit(0);
