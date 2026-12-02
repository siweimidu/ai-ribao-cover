/* 全风格缺陷扫描：逐套 × 版式 × 画幅，量 DOM 盒子，报告重叠/出界 */
import fs from 'node:fs'; import path from 'node:path';
import { launch } from 'file:///C:/Users/35238/.agents/skills/ai-daily-video/scripts/chrome.mjs';
const OUT = path.resolve('out', 'defects.json');
const b = await launch();
const p = await b.newPage();
await p.setViewport({ width: 1600, height: 1000 });
await p.evaluateOnNewDocument(() => { try { localStorage.clear(); } catch (e) {} });
await p.goto('http://127.0.0.1:7791/index.html', { waitUntil: 'domcontentloaded' });
await p.waitForFunction('!!(window.CV && window.App && App.doc)');
await new Promise(r => setTimeout(r, 1200));
const res = await p.evaluate(async () => {
  const styles = CV.STYLES.filter(s => s.engine !== 'skill')
    .filter(s => !(CV.styleCaps && CV.styleCaps(s.id).allowOverlap))
    .map(s => s.id);   /* 声明了 qaOverlap 的风格：叠放是设计，别当缺陷 */
  const layouts = ['hero', 'feature', 'split', 'stack'];
  const ratios = ['169', '43', 'square', '916'];
  const rows = [];
  function box(el) { const r = el.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height, r: r.right, b: r.bottom }; }
  function inter(a, b2) {
    const w = Math.max(0, Math.min(a.r, b2.r) - Math.max(a.x, b2.x));
    const h = Math.max(0, Math.min(a.b, b2.b) - Math.max(a.y, b2.y));
    return w * h;
  }
  const TALL_LAYOUTS = { stack: 1, sheet: 1 };
  const TALL_RATIOS = { '916': 1, '34': 1, '67': 1 };
  for (const st of styles) {
    for (const lay of layouts) {
      for (const ra of ratios) {
        /* 只扫 App 真能产生的组合：切换画幅时 App.setRatio 会按 CV.ALT 自动换版式 */
        if (!!TALL_LAYOUTS[lay] !== !!TALL_RATIOS[ra]) continue;
        try {
          App.recompose({ style: st, layout: lay, ratio: ra });
          await new Promise(r => setTimeout(r, 160));
          const root = document.querySelector('#cover .cv');
          if (!root) continue;
          const cr = root.getBoundingClientRect();
          const els = [...root.querySelectorAll('.cv-el')].map(e => {
            const l = App.getLayer(e.dataset.id) || {};
            return {
              role: (l.role || e.className.match(/cv-(text|icon|shape|radar|image|raw)/) || [])[1] || 'el',
              cls: e.className, b: box(e),
              op: l.opacity == null ? 1 : l.opacity, hidden: !!l.hidden,
              eff: parseFloat(getComputedStyle(e).opacity || '1')
            };
          }).filter(e => !e.hidden && e.op > 0.35 && e.eff > 0.35);
          const texts = els.filter(e => / cv-text/.test(' ' + e.cls));
          const icons = els.filter(e => / cv-icon/.test(' ' + e.cls));
          const charts = els.filter(e => / cv-radar/.test(' ' + e.cls));
          const problems = [];
          const pairs = [];
          for (let i = 0; i < texts.length; i++) for (let j = i + 1; j < texts.length; j++) pairs.push([texts[i], texts[j], 'text×text']);
          for (const t of texts) for (const ic of icons) pairs.push([t, ic, 'text×icon']);
          for (const t of texts) for (const ch of charts) pairs.push([t, ch, 'text×chart']);
          for (const ic of icons) for (const ch of charts) pairs.push([ic, ch, 'icon×chart']);
          for (const c1 of charts) for (const ic of icons) pairs.push([ic, c1, 'icon×chart']);
          for (const [a, b2, kind] of pairs) {
            const ia = inter(a.b, b2.b);
            const smaller = Math.min(a.b.w * a.b.h, b2.b.w * b2.b.h) || 1;
            if (ia / smaller > 0.18) problems.push({ kind, a: a.role, b: b2.role, pct: Math.round(100 * ia / smaller) });
          }
          let outOf = 0;
          for (const t of texts) {
            if (t.b.w >= cr.width - 4 && t.b.h >= cr.height - 4) continue;
            if (t.b.x < cr.left - 2 || t.b.r > cr.right + 2 || t.b.y < cr.top - 2 || t.b.b > cr.bottom + 2) outOf++;
          }
          if (problems.length || outOf) rows.push({ style: st, layout: lay, ratio: ra, outOf, problems: problems.slice(0, 4) });
        } catch (e) { rows.push({ style: st, layout: lay, ratio: ra, error: String(e && e.message).slice(0, 80) }); }
      }
    }
  }
  return rows;
});
fs.writeFileSync(OUT, JSON.stringify(res, null, 1));
const byStyle = {};
for (const r of res) { byStyle[r.style] = byStyle[r.style] || { combos: 0, bad: 0, kinds: {} }; byStyle[r.style].combos++; byStyle[r.style].bad++; for (const pr of (r.problems || [])) byStyle[r.style].kinds[pr.kind] = (byStyle[r.style].kinds[pr.kind] || 0) + 1; if (r.outOf) byStyle[r.style].kinds.out = (byStyle[r.style].kinds.out || 0) + 1; }
console.log('有问题的组合 ' + res.length + ' / ' + (Object.keys(byStyle).length) + ' 套风格');
for (const [k, v] of Object.entries(byStyle)) console.log(k.padEnd(16) + ' bad=' + v.bad + '  ' + JSON.stringify(v.kinds));
await b.close(); process.exit(0);
