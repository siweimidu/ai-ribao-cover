import { launch } from 'file:///C:/Users/35238/.agents/skills/ai-daily-video/scripts/chrome.mjs';
const b = await launch(); const p = await b.newPage();
const errs = [];
p.on('pageerror', e => errs.push(String(e.message).slice(0, 120)));
await p.setViewport({ width: 1500, height: 950 });
await p.evaluateOnNewDocument(() => { try { localStorage.clear(); } catch (e) {} });
let ge = null;
const t0 = Date.now();
try { await p.goto('https://siweimidu.github.io/ai-ribao-cover/', { waitUntil: 'domcontentloaded', timeout: 100000 }); } catch (e) { ge = String(e.message).slice(0, 90); }
await new Promise(r => setTimeout(r, 6000));
let st = null;
try {
  st = await p.evaluate(() => {
    const A = window.App || {}, C = window.CV || {};
    const mh = document.querySelector('.masthead text');
    return {
      title: document.title, hasDoc: !!A.doc,
      engine: A.doc ? (A.doc.engine || 'layer') : null,
      date: A.doc && A.doc.skill ? A.doc.skill.date : null,
      features: ['skAddExtra', 'skToggleBlock', 'clusterSetCount', 'refreshIssueDate', 'styleCaps'].map(n => n + ':' + (typeof C[n] === 'function' || typeof A[n] === 'function')),
      fonts: (document.fonts && document.fonts.status) || 'n/a',
      mastheadWidth: mh ? Math.round(mh.getBBox().width) : null
    };
  });
} catch (e) { st = { evalErr: String(e.message).slice(0, 90) }; }
console.log(JSON.stringify({ ms: Date.now() - t0, ge, st, errs: errs.slice(0, 3) }, null, 1));
await b.close(); process.exit(0);