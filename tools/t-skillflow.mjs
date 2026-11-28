import { launch } from 'file:///C:/Users/35238/.agents/skills/ai-daily-video/scripts/chrome.mjs';
const b = await launch(); const p = await b.newPage();
const errs = []; p.on('pageerror', e => errs.push(e.message));
await p.setViewport({ width: 1500, height: 950 });
await p.evaluateOnNewDocument(() => {
  try {
    localStorage.setItem('cover-studio-doc', JSON.stringify({
      v: 1, pv: 'p23', w: 1160, h: 720, ratio: 'land', style: 'swiss2', layout: 'hero', tokens: {},
      content: { title: 'Kimi K2', kicker: '2026.11.20 · 第 612 期', date: '2026.11.20', series: '月之暗面' },
      layers: []
    }));
  } catch (e) {}
});
await p.goto('http://127.0.0.1:7791/index.html', { waitUntil: 'networkidle2' });
await new Promise(r => setTimeout(r, 1200));
console.log('MIGRATE ' + JSON.stringify(await p.evaluate(() => ({ engine: App.doc.engine, layout: App.doc.skill.layout,
  title: App.doc.skill.title, brand: App.doc.skill.brand, product: App.doc.skill.product, ratio: App.doc.skill.ratio }))));

// 拖动品牌名：屏幕位移要等于鼠标位移
const geo = await p.evaluate(() => { const e = document.querySelector('.swiss-brand'); const r = e.getBoundingClientRect();
  return { cx: r.left + r.width / 2, cy: r.top + r.height / 2, w: r.width, h: r.height }; });
await p.mouse.move(geo.cx, geo.cy); await p.mouse.down();
await p.mouse.move(geo.cx + 40, geo.cy + 25, { steps: 8 }); await p.mouse.up();
await new Promise(r => setTimeout(r, 250));
const after = await p.evaluate(() => { const e = document.querySelector('.swiss-brand'); const r = e.getBoundingClientRect();
  return { cx: r.left + r.width / 2, cy: r.top + r.height / 2, off: App.doc.skill.off, sel: App.sel }; });
console.log('DRAG screenDelta=(' + (after.cx - geo.cx).toFixed(1) + ',' + (after.cy - geo.cy).toFixed(1) + ') expect=(40,25) sel=' + after.sel + ' off=' + JSON.stringify(after.off));

// 方向键微移：1 个 native 单位
const k1 = await p.evaluate(() => { const e = document.querySelector('.swiss-brand'); return e.getBoundingClientRect().left; });
await p.keyboard.press('ArrowRight');
await new Promise(r => setTimeout(r, 200));
const k2 = await p.evaluate(() => { const e = document.querySelector('.swiss-brand'); return e.getBoundingClientRect().left; });
console.log('NUDGE screenDelta=' + (k2 - k1).toFixed(2));

// 双击改字
await p.mouse.move(after.cx, after.cy);
await p.mouse.click(after.cx, after.cy, { clickCount: 2 });
await new Promise(r => setTimeout(r, 300));
const ta = await p.evaluate(() => { const t = document.querySelector('textarea'); return t ? { val: t.value } : null; });
console.log('DBLCLICK ' + JSON.stringify(ta));
await p.evaluate(() => { const t = document.querySelector('textarea'); t.value = '改完的品牌'; t.dispatchEvent(new Event('input')); });
await p.keyboard.press('Enter');
await new Promise(r => setTimeout(r, 400));
console.log('AFTEREDIT ' + JSON.stringify(await p.evaluate(() => ({ brand: App.doc.skill.brand, dom: (document.querySelector('.swiss-brand') || {}).textContent }))));

// Delete 复位位移
await p.evaluate(() => CV.skSelect('brand'));
await p.keyboard.press('Delete');
await new Promise(r => setTimeout(r, 300));
console.log('RESET ' + JSON.stringify(await p.evaluate(() => ({ off: App.doc.skill.off, translate: (document.querySelector('.swiss-brand') || {}).style.translate }))));
console.log('ERRORS ' + JSON.stringify(errs.slice(0, 5)));
await b.close(); process.exit(0);
