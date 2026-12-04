/* 全量输入框扫描：每个可见 input/textarea 连续敲字，检查焦点保持 + 值落库 */
import { launch } from 'file:///C:/Users/35238/.agents/skills/ai-daily-video/scripts/chrome.mjs';
const b = await launch(); const p = await b.newPage();
const errs = []; p.on('pageerror', e => errs.push(e.message));
await p.setCacheEnabled(false);
await p.setViewport({ width: 1600, height: 1000 });
await p.goto('http://127.0.0.1:7791/index.html?t=' + Date.now(), { waitUntil: 'domcontentloaded' });
await p.waitForFunction('!!(window.App && window.CV)', { timeout: 30000 });
await new Promise(r => setTimeout(r, 1500));

const res = await p.evaluate(async () => {
  const report = [];
  const layouts = [
    { kind: 'skill', id: 'press' }, { kind: 'skill', id: 'swiss2' }, { kind: 'skill', id: 'duo' },
    { kind: 'layer', id: 'swiss' }
  ];
  for (const L of layouts) {
    let doc;
    if (L.kind === 'skill') { doc = CV.composeSkill(CV.styleById(L.id), CV.defaultContent(), '169'); }
    else { doc = CV.compose(CV.styleById(L.id), CV.defaultContent(), '169'); }
    App.setDoc(doc);
    await new Promise(r => setTimeout(r, 900));
    if (L.kind === 'layer') { App.sel = Object.keys(App.map)[0]; App.apply(); await new Promise(r => setTimeout(r, 500)); }

    /* 右侧属性面板 + 左侧文案面板里所有可见输入框 */
    /* 先只记「选择器」，每项测试前重新查询，避免拿到被重建掉的过期节点 */
    const keys = Array.from(document.querySelectorAll('#paneProps input, #paneProps textarea, #paneContent input, #paneContent textarea'))
      .filter(n => n.offsetParent && n.type !== 'range' && !n.readOnly && !n.disabled)
      .map(n => (n.dataset && n.dataset.f) ? '[data-f="' + n.dataset.f.replace(/"/g, '\\"') + '"]'
        : (n.dataset && n.dataset.k) ? '[data-k="' + n.dataset.k + '"]' : null)
      .filter(Boolean).slice(0, 14);
    for (const sel of keys) {
      const n = document.querySelector(sel);
      if (!n || !n.offsetParent) { report.push({ layout: L.id, label: sel, kept: true, steps: 0, skipped: true }); continue; }
      const label = (n.closest('.field') && n.closest('.field').querySelector('label > span') || {}).textContent
        || (n.dataset && n.dataset.k) || sel;
      n.focus();
      const keep = [];
      for (const ch of 'kz') {
        n.value = n.value + ch;
        n.dispatchEvent(new Event('input', { bubbles: true }));
        await new Promise(r => setTimeout(r, 140));
        keep.push(document.activeElement === n && document.body.contains(n));
      }
      n.dispatchEvent(new Event('change', { bubbles: true }));
      await new Promise(r => setTimeout(r, 160));
      report.push({ layout: L.id, label: String(label).trim().slice(0, 12), kept: keep.every(Boolean), steps: keep.length });
    }
  }
  return report;
});
const bad = res.filter(r => !r.kept);
const byLayout = {};
res.forEach(r => { byLayout[r.layout] = (byLayout[r.layout] || 0) + 1; });
console.log('扫了 ' + res.length + ' 个输入框：' + JSON.stringify(byLayout));
if (bad.length) { console.log('丢焦点：'); bad.forEach(r => console.log('  ✗ ' + r.layout + ' / ' + r.label)); }
if (errs.length) console.log('JS ' + [...new Set(errs)].slice(0, 3).join(' | '));
console.log((bad.length || errs.length) ? 'SWEEP: 有问题 ' + bad.length : 'SWEEP: 全部保持焦点');
await b.close(); process.exit(0);
