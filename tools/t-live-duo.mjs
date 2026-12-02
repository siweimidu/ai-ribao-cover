/* 线上 Pages 冒烟：第 27 套是否真的到用户浏览器里 */
import { launch } from 'file:///C:/Users/35238/.agents/skills/ai-daily-video/scripts/chrome.mjs';
const URL0 = 'https://siweimidu.github.io/ai-ribao-cover/';
const b = await launch(); const p = await b.newPage();
const errs = [];
p.on('pageerror', e => errs.push('PAGEERROR ' + e.message));
p.on('requestfailed', r => { if (!/favicon/.test(r.url())) errs.push('REQFAIL ' + r.url().slice(0, 90)); });
await p.setViewport({ width: 1600, height: 1000 });
const t0 = Date.now();
await p.goto(URL0, { waitUntil: 'networkidle2', timeout: 60000 }).catch(e => errs.push('GOTO ' + e.message));
await p.waitForFunction('!!(window.CV && CV.STYLES)', { timeout: 40000 }).catch(() => {});
await p.setCacheEnabled(false);
await p.reload({ waitUntil: 'networkidle2', timeout: 90000 }).catch(() => {});
await p.waitForFunction('!!(window.CV && CV.STYLES && CV.STYLES.length)', { timeout: 60000 }).catch(() => {});
await new Promise(r => setTimeout(r, 2500));
const info = await p.evaluate(() => {
  const s = (window.CV && CV.STYLES) || [];
  const last = s[s.length - 1] || {};
  const v = (document.querySelector('script[src*="bundle.js"]') || {}).src || '';
  return { n: s.length, id: last.id, name: last.name, sk: last.sk, engine: last.engine, bundle: v.split('?')[1] || '' };
});
console.log('load ' + (Date.now() - t0) + 'ms  ' + JSON.stringify(info));
const made = await p.evaluate(async () => {
  const doc = CV.composeSkill(CV.styleById('duo'), CV.defaultContent(), '169');
  doc.skill.a.lines = ['线上验收 A 组', '第二行'];
  doc.skill.b.lines = ['线上验收 B 组', '第二行'];
  App.setDoc(doc);
  await new Promise(r => setTimeout(r, 900));
  const st = document.querySelector('.cv-skill');
  const blocks = (CV.skListBlocks() || []).map(o => o.key);
  const r = CV.skillRect(CV.skillEl('duotitleA'));
  return { stage: st && st.className, blocks, title: r ? Math.round(r.w) + 'x' + Math.round(r.h) : 'none',
    rows: Array.from(document.querySelectorAll('.field > label > span:first-child')).map(e => e.textContent.trim()).filter(Boolean).length };
});
console.log(JSON.stringify(made));
await p.screenshot({ path: 'out/live-duo.png' });
console.log(errs.length ? 'ERRORS ' + errs.length + '\n' + [...new Set(errs)].slice(0, 6).join('\n') : 'NO ERRORS');
console.log(info.n === 27 && info.sk === 'duo' && made.blocks.length >= 6 ? 'LIVE: 第 27 套已上线可用' : 'LIVE: 未生效');
await b.close(); process.exit(0);
