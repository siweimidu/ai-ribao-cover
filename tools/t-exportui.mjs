/* 导出目录 UI 验收 + 日期只影响自己 */
import fs2 from 'node:fs'; import path from 'node:path';
import { launch } from 'file:///C:/Users/35238/.agents/skills/ai-daily-video/scripts/chrome.mjs';
const TMP = path.resolve('_tmp_export_ui');
const b = await launch(); const p = await b.newPage();
const errs = []; p.on('pageerror', e => errs.push(e.message));
await p.setViewport({ width: 1600, height: 1000 });
await p.evaluateOnNewDocument(() => { try { localStorage.clear(); } catch (e) {} });
await p.goto('http://127.0.0.1:7791/index.html', { waitUntil: 'domcontentloaded' });
await p.waitForFunction('!!(window.App && App.doc)');
await new Promise(r => setTimeout(r, 1600));
const ok = [], bad = [];
const chk = (n, v, x) => (v ? ok : bad).push(n + (x ? ' · ' + x : ''));

/* 1) 出图页有导出目录控件 */
await p.evaluate(() => { const t = Array.from(document.querySelectorAll('.panel.right .tab')).find(x => /出图/.test(x.textContent)); t && t.click(); });
await new Promise(r => setTimeout(r, 400));
const ui = await p.evaluate(() => {
  const g = document.querySelector('#exportDirGroup');
  const inp = g && g.querySelector('input.input');
  return { exists: !!g, value: inp ? inp.value : '', btns: g ? Array.from(g.querySelectorAll('button')).map(x => x.textContent.trim()) : [],
    state: App.settingsState };
});
chk('出图页有「导出目录」控件', ui.exists && /Downloads/.test(ui.value), ui.value);
chk('三个按钮齐全', ['选择文件夹…', '打开该目录', '用下载文件夹'].every(x => ui.btns.includes(x)), ui.btns.join(' / '));
chk('识别为本地模式', ui.state === 'local', ui.state);

/* 2) 改路径 → 服务端设置同步 */
const setRes = await p.evaluate(async (tmp) => {
  const inp = document.querySelector('#exportDirGroup input.input');
  inp.value = tmp;
  inp.dispatchEvent(new Event('change', { bubbles: true }));
  await new Promise(r => setTimeout(r, 700));
  const j = await (await fetch('api/settings')).json();
  return { server: j.settings.exportDir, ui: inp.value };
}, TMP);
chk('改路径写进服务端设置', setRes.server === TMP, setRes.server);

/* 3) 点出图 → 文件真的落到该目录 */
const exp = await p.evaluate(async () => {
  const doc = CV.composeSkill(CV.styleById('duo'), CV.defaultContent(), '169');
  doc.skill.a.lines = ['导出目录验收', '第二行'];
  App.setDoc(doc);
  await new Promise(r => setTimeout(r, 500));
  const res = await fetch('api/render', { method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ doc: App.doc, name: 'ui-export-test', scale: 1, dir: App.settings.exportDir }) });
  const j = await res.json();
  return { ok: j.ok, dir: j.dir, name: j.name, path: j.path };
});
chk('出图返回的目录 = 设定目录', exp.ok && exp.dir === TMP, exp.dir);
let files = [];
try { files = fs2.readdirSync(TMP); } catch (e) { }
chk('PNG 真的落在该目录', files.some(f => /ui-export-test/.test(f)), files.join(',') || '空目录');

/* 4) 改日期不牵动其它字段 */
const indep = await p.evaluate(async () => {
  const doc = CV.composeSkill(CV.styleById('duo'), CV.defaultContent(), '169');
  doc.skill.date = '2026-12-07';
  doc.skill.header = 'AI日报 | 第 68 期';
  doc.skill.issue = '68';
  doc.skill.a.lines = ['A 组标题', '第二行'];
  doc.skill.b.lines = ['B 组标题', '第二行'];
  App.setDoc(doc);
  await new Promise(r => setTimeout(r, 600));
  const snap = () => JSON.parse(JSON.stringify({ a: App.doc.skill.a, b: App.doc.skill.b, header: App.doc.skill.header,
    issue: App.doc.skill.issue, title: App.doc.skill.title }));
  const before = snap();
  App.doc.skill.date = '2027-01-15';
  App.apply(); App.commit();
  await new Promise(r => setTimeout(r, 700));
  const after = snap();
  return { same: JSON.stringify(before) === JSON.stringify(after), before, after };
});
chk('改日期不影响标题/报头/期号/两组文案', indep.same, indep.same ? '' : JSON.stringify(indep));

console.log('OK ' + ok.length); ok.forEach(x => console.log('  ✓ ' + x));
if (bad.length) { console.log('BAD ' + bad.length); bad.forEach(x => console.log('  ✗ ' + x)); }
if (errs.length) console.log('JS ' + [...new Set(errs)].slice(0,3).join(' | '));
console.log((bad.length || errs.length) ? 'EXPORTUI: NOT CLEAN' : 'EXPORTUI: ALL PASS');
await b.close();
try { fs2.rmSync(TMP, { recursive: true, force: true }); } catch (e) { }
process.exit(0);
