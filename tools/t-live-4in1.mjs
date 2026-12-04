import fs2 from 'node:fs'; import path from 'node:path';
import { launch } from 'file:///C:/Users/35238/.agents/skills/ai-daily-video/scripts/chrome.mjs';
const DL = path.resolve('_tmp_live2'); fs2.mkdirSync(DL, { recursive: true });
const b = await launch(); const p = await b.newPage();
const errs = []; p.on('pageerror', e => errs.push(e.message));
await p.setCacheEnabled(false);
await p.setViewport({ width: 1600, height: 1000 });
const cli = await p.createCDPSession();
await cli.send('Browser.setDownloadBehavior', { behavior: 'allow', downloadPath: DL, eventsEnabled: true }).catch(() => {});
await p.goto('https://siweimidu.github.io/ai-ribao-cover/', { waitUntil: 'domcontentloaded', timeout: 90000 });
await p.waitForFunction('!!(window.CV && window.App && App.doc)', { timeout: 90000 });
await new Promise(r => setTimeout(r, 2500));
const ok = [], bad = [];
const chk = (n, v, x) => (v ? ok : bad).push(n + (x ? ' · ' + x : ''));
const boot = await p.evaluate(() => ({ n: (CV.STYLES || []).length, v: ((document.querySelector('script[src*="bundle.js"]') || {}).src || '').split('?')[1] }));
chk('线上版本 27 套 + bundle', boot.n === 27, boot.v);

/* 行距 + 日期独立 + 焦点 */
const r1 = await p.evaluate(async () => {
  const doc = CV.composeSkill(CV.styleById('duo'), CV.defaultContent(), '169');
  doc.skill.a.lines = ['一', '二', '三']; doc.skill.b.lines = ['甲', '乙', '丙'];
  doc.skill.date = '2026-12-07'; doc.skill.issue = '68';
  App.setDoc(doc); await new Promise(r => setTimeout(r, 900));
  const st = document.querySelector('.cv-skill');
  const k = st.offsetWidth ? st.getBoundingClientRect().width / st.offsetWidth : 1;
  const span = () => { const ts = Array.from(st.querySelectorAll('.duo-title text.front')).map(t2 => t2.getBoundingClientRect().top / k);
    return ts.length > 1 ? +(ts[ts.length - 1] - ts[0]).toFixed(1) : 0; };
  const s0 = span();
  const row = Array.from(document.querySelectorAll('#paneProps .field')).find(f => /行距/.test(f.textContent));
  const rng = row && row.querySelector('input[type=range]');
  if (rng) { rng.value = '1.4'; rng.dispatchEvent(new Event('input', { bubbles: true })); }
  await new Promise(r => setTimeout(r, 800));
  const s1 = span();
  const mast0 = (document.querySelector('.cv-skill .masthead') || {}).textContent;
  const inp = document.querySelector('#paneProps input[data-f="f:日期"]');
  inp.focus(); inp.value = '2027-02-09';
  inp.dispatchEvent(new Event('input', { bubbles: true }));
  await new Promise(r => setTimeout(r, 800));
  const mast1 = (document.querySelector('.cv-skill .masthead') || {}).textContent;
  /* 焦点：报头连续输入 */
  const hd = document.querySelector('#paneProps input[data-f="f:报头"]');
  hd.focus(); const keep = [];
  for (const ch of 'XY') { hd.value = hd.value + ch; hd.dispatchEvent(new Event('input', { bubbles: true })); await new Promise(r2 => setTimeout(r2, 160)); keep.push(document.activeElement === hd); }
  return { s0, s1, mast0, mast1, focusKept: keep.every(Boolean) };
});
chk('行距滑杆生效', r1.s1 > r1.s0 * 1.1, r1.s0 + '→' + r1.s1);
chk('改日期不动期号', r1.mast0 === r1.mast1, r1.mast0 + ' → ' + r1.mast1);
chk('报头连续输入保持焦点', r1.focusKept);

/* 出图产出 PNG */
await p.evaluate(() => { const tb = Array.from(document.querySelectorAll('.panel.right .tab')).find(x => /出图/.test(x.textContent)); tb && tb.click(); });
await new Promise(r => setTimeout(r, 400));
await p.evaluate(() => document.querySelector('#btnPng').click());
for (let i = 0; i < 30; i++) { await new Promise(r => setTimeout(r, 1500)); if (fs2.readdirSync(DL).filter(x => !x.endsWith('.crdownload')).length) break; }
const files = fs2.readdirSync(DL).filter(x => !x.endsWith('.crdownload'));
chk('线上出图产出 PNG', !!files.find(f => /\.png$/.test(f)), JSON.stringify(files));
console.log('OK ' + ok.length); ok.forEach(x => console.log('  ✓ ' + x));
if (bad.length) { bad.forEach(x => console.log('  ✗ ' + x)); }
if (errs.length) console.log('JS ' + [...new Set(errs)].slice(0, 3).join(' | '));
console.log((bad.length || errs.length) ? 'LIVE FINAL: 未全绿' : 'LIVE FINAL: 四项全部生效');
await b.close();
try { fs2.rmSync(DL, { recursive: true, force: true }); } catch (e) { }
process.exit(0);
