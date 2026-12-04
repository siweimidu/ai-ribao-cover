/* 线上 Pages 冒烟：27 套风格 / 行距滑杆 / 期号来源 / 出图产出 PNG（不是 JSON） */
import fs2 from 'node:fs'; import path from 'node:path';
import { launch } from 'file:///C:/Users/35238/.agents/skills/ai-daily-video/scripts/chrome.mjs';
const DL = path.resolve('_tmp_live'); fs2.mkdirSync(DL, { recursive: true });
const URL0 = 'https://siweimidu.github.io/ai-ribao-cover/';
const b = await launch(); const p = await b.newPage();
const errs = [];
p.on('pageerror', e => errs.push('PAGEERROR ' + e.message));
await p.setCacheEnabled(false);
await p.setViewport({ width: 1600, height: 1000 });
const cli = await p.createCDPSession();
await cli.send('Browser.setDownloadBehavior', { behavior: 'allow', downloadPath: DL, eventsEnabled: true }).catch(() => {});
const t0 = Date.now();
await p.goto(URL0, { waitUntil: 'domcontentloaded', timeout: 90000 }).catch(e => errs.push('GOTO ' + e.message));
await p.waitForFunction('!!(window.CV && window.App && App.doc)', { timeout: 90000 }).catch(() => {});
await new Promise(r => setTimeout(r, 3000));
const boot = await p.evaluate(() => ({
  styles: (CV.STYLES || []).length,
  bundle: ((document.querySelector('script[src*="bundle.js"]') || {}).src || '').split('?')[1] || '',
  hasExportStatic: !!(CV.exportStatic), state: App.settingsState
}));
console.log('boot ' + Math.round((Date.now() - t0) / 1000) + 's ' + JSON.stringify(boot));

const feats = await p.evaluate(async () => {
  const doc = CV.composeSkill(CV.styleById('duo'), CV.defaultContent(), '169');
  App.setDoc(doc);
  await new Promise(r => setTimeout(r, 900));
  const labels = Array.from(document.querySelectorAll('.pane.on .field > label > span:first-child')).map(e => e.textContent.trim());
  const hasLineH = labels.includes('行距');
  const row = Array.from(document.querySelectorAll('.pane.on .field')).find(f => /行距/.test(f.textContent));
  const range = row && row.querySelector('input[type=range]');
  const span0 = () => { const st = document.querySelector('.cv-skill');
    const k = st.offsetWidth ? st.getBoundingClientRect().width / st.offsetWidth : 1;
    const ts = Array.from(st.querySelectorAll('.duo-title text.front')).map(t2 => t2.getBoundingClientRect().top / k);
    return ts.length > 1 ? +(ts[ts.length - 1] - ts[0]).toFixed(1) : 0; };
  const s0 = span0();
  if (range) { range.value = '1.4'; range.dispatchEvent(new Event('input', { bubbles: true })); }
  await new Promise(r => setTimeout(r, 800));
  const s1 = span0();
  return { hasLineH, hasIssueSrc: labels.includes('期号来源'), s0, s1, lineH: App.doc.skill.lineH };
});
console.log('features ' + JSON.stringify(feats));

/* 出图：应产出 PNG 文件，而不是 .json */
await p.evaluate(() => { const tb = Array.from(document.querySelectorAll('.panel.right .tab')).find(x => /出图/.test(x.textContent)); tb && tb.click(); });
await new Promise(r => setTimeout(r, 500));
const dirUI = await p.evaluate(() => ({ g: !!document.querySelector('#exportDirGroup'), note: (document.querySelector('#exportNote') || {}).textContent || '' }));
await p.evaluate(() => document.querySelector('#btnPng').click());
for (let i = 0; i < 40; i++) { await new Promise(r => setTimeout(r, 1500)); const f = fs2.readdirSync(DL).filter(x => !x.endsWith('.crdownload')); if (f.length) break; }
const files = fs2.readdirSync(DL).filter(x => !x.endsWith('.crdownload'));
console.log('export files ' + JSON.stringify(files));
console.log('dirUI ' + JSON.stringify(dirUI).slice(0, 160));
if (errs.length) console.log('JS ' + [...new Set(errs)].slice(0, 4).join(' | '));
const png = files.find(f => /\.png$/.test(f));
console.log((boot.styles === 27 && feats.hasLineH && feats.s1 > feats.s0 && feats.hasIssueSrc && png)
  ? 'LIVE: 全部生效（行距 ' + feats.s0 + '→' + feats.s1 + '，出图 ' + png + '）'
  : 'LIVE: 有未生效项');
await b.close(); process.exit(0);
