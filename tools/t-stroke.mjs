import { launch } from 'file:///C:/Users/35238/.agents/skills/ai-daily-video/scripts/chrome.mjs';
const b = await launch(); const p = await b.newPage();
const errs = []; p.on('pageerror', e => errs.push(e.message));
await p.setCacheEnabled(false);
await p.setViewport({ width: 1600, height: 1000 });
await p.goto('http://127.0.0.1:7791/index.html?t=' + Date.now(), { waitUntil: 'domcontentloaded' });
await p.waitForFunction('!!(window.App && window.CV)', { timeout: 30000 });
await new Promise(r => setTimeout(r, 1400));
const out = await p.evaluate(async () => {
  const ok = [], bad = [];
  /* 1) 文字库里有两项新预设 */
  const groups = (window.ELEMENTS || []);
  const names = [];
  groups.forEach(g => (g.items || []).forEach(it => names.push(it[0])));
  ok.push(['预设', names.filter(n => /白字黑边|黄字黑边|描边大字/.test(n)).join(' / ')]);

  /* 2) 用 CV.T 造一个双层描边的文字层，检查 textShadow 条数与颜色 */
  const doc = CV.compose(CV.styleById('swiss'), CV.defaultContent(), '169');
  const layer = CV.T('stroke-test', '黄字黑边', { x: 80, y: 200, w: 900, size: 110, font: 'heavy', weight: 900,
    color: '#f5c33b', stroke: 12, strokeColor: '#14100a', stroke2: 5, stroke2Color: '#ffffff', lh: 1.05 });
  doc.layers.push(layer);
  App.setDoc(doc);
  await new Promise(r => setTimeout(r, 800));
  const el = App.map[layer.id];
  if (!el) return { ok, bad: [['渲染', '找不到文字元素']] };
  const ts = el.style.textShadow || '';
  const parts = ts.split('),').length;
  const hasBlack = /#14100a|rgb\(20, 16, 10\)/i.test(ts);
  const hasWhite = /#ffffff|rgb\(255, 255, 255\)/i.test(ts);
  ok.push(['内层描边色', hasBlack ? '有黑边' : '缺']);
  ok.push(['外圈描边色', hasWhite ? '有白边' : '缺']);
  ok.push(['阴影层数', String(parts)]);

  /* 3) 属性面板里有四个描边控件，且能改 */
  App.sel = layer.id; App.apply();
  await new Promise(r => setTimeout(r, 500));
  const labels = Array.from(document.querySelectorAll('#paneProps .field > label > span:first-child')).map(e => e.textContent.trim());
  ok.push(['面板控件', labels.filter(x => /描边|外圈/.test(x)).join(' / ')]);
  const row = Array.from(document.querySelectorAll('#paneProps .field')).find(f => /外圈描边/.test(f.textContent));
  const inp = row && row.querySelector('input');
  if (inp) { inp.value = '9'; inp.dispatchEvent(new Event('input', { bubbles: true })); await new Promise(r => setTimeout(r, 600)); }
  ok.push(['改外圈后 stroke2', String(App.doc.layers.find(l => l.id === layer.id).stroke2)]);
  return { ok, bad, shadowLen: ts.length };
});
console.log(JSON.stringify(out, null, 1));
if (errs.length) console.log('JS ' + [...new Set(errs)].slice(0,3).join(' | '));
await b.close(); process.exit(0);
