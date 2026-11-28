import { launch } from 'file:///C:/Users/35238/.agents/skills/ai-daily-video/scripts/chrome.mjs';
const b = await launch(); const p = await b.newPage();
const errs = []; p.on('pageerror', e => errs.push(e.message));
await p.setViewport({ width: 1500, height: 950 });
await p.evaluateOnNewDocument(() => { try { localStorage.clear(); } catch (e) {} });
await p.goto('http://127.0.0.1:7791/index.html', { waitUntil: 'networkidle2' });
await new Promise(r => setTimeout(r, 1100));
await p.evaluate(() => App.recompose({ style: 'swiss2' }));
await new Promise(r => setTimeout(r, 800));
// 左栏「副标题」→ 应写进 skills 的 kicker
await p.evaluate(() => { const n = document.querySelector('#paneContent [data-k="kicker"]');
  n.value = '副标题联动测试'; n.dispatchEvent(new Event('input', { bubbles: true })); n.dispatchEvent(new Event('change', { bubbles: true })); });
await new Promise(r => setTimeout(r, 600));
console.log('KICKER ' + JSON.stringify(await p.evaluate(() => ({ skill: App.doc.skill.kicker,
  dom: (document.querySelector('.swiss-kicker') || {}).textContent }))));
// 左栏「主标题」→ skills title
await p.evaluate(() => { const n = document.querySelector('#paneContent [data-k="title"]');
  n.value = '甲模型发布\n第二行字'; n.dispatchEvent(new Event('input', { bubbles: true })); n.dispatchEvent(new Event('change', { bubbles: true })); });
await new Promise(r => setTimeout(r, 600));
console.log('TITLE ' + JSON.stringify(await p.evaluate(() => ({ skill: App.doc.skill.title,
  lines: [...document.querySelectorAll('.press-title text.front')].map(t => t.textContent) }))));
// 双击改字后，左栏要跟着变
await p.evaluate(() => App.recompose({ style: 'press' }));
await new Promise(r => setTimeout(r, 700));
const pt = await p.evaluate(() => { const e = document.querySelector('.press-title'); const r = e.getBoundingClientRect(); return { x: r.left + r.width/2, y: r.top + r.height/2 }; });
await p.mouse.click(pt.x, pt.y); await new Promise(r => setTimeout(r, 90)); await p.mouse.click(pt.x, pt.y);
await new Promise(r => setTimeout(r, 350));
await p.keyboard.down('Control'); await p.keyboard.press('KeyA'); await p.keyboard.up('Control');
await p.keyboard.type('改完就回填');
await p.keyboard.down('Control'); await p.keyboard.press('Enter'); await p.keyboard.up('Control');
await new Promise(r => setTimeout(r, 600));
console.log('BACKFILL ' + JSON.stringify(await p.evaluate(() => ({ skill: App.doc.skill.title,
  panel: (document.querySelector('#paneContent [data-k="title"]') || {}).value }))));
console.log('ERR ' + JSON.stringify(errs.slice(0, 4)));
await b.close(); process.exit(0);
