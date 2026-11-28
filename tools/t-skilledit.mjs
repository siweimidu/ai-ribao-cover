import { launch } from 'file:///C:/Users/35238/.agents/skills/ai-daily-video/scripts/chrome.mjs';
const b = await launch(); const p = await b.newPage();
const errs = []; p.on('pageerror', e => errs.push(e.message));
await p.setViewport({ width: 1500, height: 950 });
await p.evaluateOnNewDocument(() => { try { localStorage.clear(); } catch (e) {} });
await p.goto('http://127.0.0.1:7791/index.html', { waitUntil: 'networkidle2' });
await new Promise(r => setTimeout(r, 900));
await p.evaluate(() => App.recompose({ style: 'swiss2' }));
await new Promise(r => setTimeout(r, 800));
const pt = async (sel) => p.evaluate(s => { const e = document.querySelector(s); const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }, sel);
const g = await pt('.swiss-brand');
// 真·两次点击（≤400ms）
await p.mouse.click(g.x, g.y);
await new Promise(r => setTimeout(r, 90));
await p.mouse.click(g.x, g.y);
await new Promise(r => setTimeout(r, 300));
console.log('DBL ' + JSON.stringify(await p.evaluate(() => { const t = document.querySelector('textarea[data-sk-edit]');
  return { ta: !!t, field: t && t.dataset.skEdit, val: t && t.value, active: document.activeElement === t }; })));
await p.keyboard.down('Control'); await p.keyboard.press('KeyA'); await p.keyboard.up('Control');
await p.keyboard.type('新品牌名');
await p.keyboard.press('Enter');
await new Promise(r => setTimeout(r, 400));
console.log('COMMIT ' + JSON.stringify(await p.evaluate(() => ({ brand: App.doc.skill.brand,
  dom: (document.querySelector('.swiss-brand')||{}).textContent, ta: !!document.querySelector('textarea[data-sk-edit]') }))));
// 拖拽
const g2 = await pt('.swiss-brand');
await p.mouse.move(g2.x, g2.y); await p.mouse.down(); await p.mouse.move(g2.x + 26, g2.y + 14, { steps: 5 }); await p.mouse.up();
await new Promise(r => setTimeout(r, 250));
const dragged = await p.evaluate(() => ({ off: App.doc.skill.off, btn: (document.querySelector('.swiss-brand')||{}).style.translate }));
const g3 = await pt('.swiss-brand');
console.log('DRAG ' + JSON.stringify({ off: dragged.off, screenDelta: [ +(g3.x - g2.x).toFixed(1), +(g3.y - g2.y).toFixed(1) ] }));
await p.keyboard.press('Delete');
await new Promise(r => setTimeout(r, 300));
console.log('RESET ' + JSON.stringify(await p.evaluate(() => ({ off: App.doc.skill.off, tr: (document.querySelector('.swiss-brand')||{}).style.translate }))));
// Esc 关掉面板编辑框
await p.mouse.click(g3.x, g3.y); await new Promise(r => setTimeout(r, 80)); await p.mouse.click(g3.x, g3.y);
await new Promise(r => setTimeout(r, 250));
await p.keyboard.press('Escape');
await new Promise(r => setTimeout(r, 200));
console.log('ESC ' + JSON.stringify(await p.evaluate(() => ({ ta: !!document.querySelector('textarea[data-sk-edit]'), editing: !!App.editing }))));
console.log('ERRORS ' + JSON.stringify(errs.slice(0,4)));
await b.close(); process.exit(0);
