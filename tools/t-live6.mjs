import { launch } from 'file:///C:/Users/35238/.agents/skills/ai-daily-video/scripts/chrome.mjs';
const b = await launch(); const p = await b.newPage();
const errs = [];
p.on('pageerror', e => errs.push(String(e.message).slice(0, 120)));
await p.setViewport({ width: 1500, height: 950 });
await p.evaluateOnNewDocument(() => { try { localStorage.clear(); } catch (e) {} });
const t0 = Date.now();
let ge = null;
try { await p.goto('https://siweimidu.github.io/ai-ribao-cover/', { waitUntil: 'domcontentloaded', timeout: 100000 }); } catch (e) { ge = String(e.message).slice(0, 80); }
// 等字体真正就绪（最多 25s），再量一次报头
const settled = await p.waitForFunction('document.fonts && document.fonts.status === "loaded"', { timeout: 25000 }).then(() => true).catch(() => false);
await new Promise(r => setTimeout(r, 1200));
const st = await p.evaluate(() => {
  const A = window.App || {};
  const mh = document.querySelector('.masthead text');
  const title = document.querySelector('.press-title');
  return { fonts: (document.fonts && document.fonts.status) || 'n/a',
    mastheadWidth: mh ? Math.round(mh.getBBox().width) : null,
    titleBox: title ? Math.round(title.getBoundingClientRect().width) : null,
    date: A.doc && A.doc.skill ? A.doc.skill.date : null,
    issue: A.doc && A.doc.skill && window.CV ? CV.resolveIssue(A.doc.skill) : null };
});
console.log(JSON.stringify({ ms: Date.now() - t0, ge, settled, st, errs: errs.slice(0, 2) }, null, 1));
await p.screenshot({ path: 'out/live-settled.png' }).catch(() => {});
await b.close(); process.exit(0);