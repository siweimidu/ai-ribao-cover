import { launch } from 'file:///C:/Users/35238/.agents/skills/ai-daily-video/scripts/chrome.mjs';
const b = await launch();
const p = await b.newPage();
const errs = [];
p.on('pageerror', e => errs.push(String(e.message).slice(0, 160)));
p.on('requestfailed', r2 => errs.push('REQFAIL ' + r2.url().slice(0, 80)));
await p.setViewport({ width: 1500, height: 950 });
await p.evaluateOnNewDocument(() => { try { localStorage.clear(); } catch (e) {} });
let gotoErr = null;
try { await p.goto('https://siweimidu.github.io/ai-ribao-cover/', { waitUntil: 'domcontentloaded', timeout: 120000 }); }
catch (e) { gotoErr = String(e.message).slice(0, 120); }
await new Promise(r => setTimeout(r, 5000));
const st = await p.evaluate(() => {
  const A = window.App || {}, C = window.CV || {};
  return {
    title: document.title,
    hasApp: typeof window.App, hasDoc: !!A.doc,
    engine: A.doc ? (A.doc.engine || 'layer') : null,
    date: A.doc && A.doc.skill ? A.doc.skill.date : null,
    fns: ['skToggleBlock', 'clusterSetCount', 'refreshIssueDate', 'styleCaps'].map(n => n + ':' + (typeof C[n] === 'function' || typeof A[n] === 'function')),
    fonts: (document.fonts && document.fonts.status) || 'n/a',
    scripts: [...document.querySelectorAll('script[src]')].map(s => s.getAttribute('src').split('/').pop()).slice(0, 6)
  };
}).catch(e => ({ evalErr: String(e.message).slice(0, 120) }));
console.log('GOTO_ERR ' + gotoErr);
console.log('LIVE ' + JSON.stringify(st));
console.log('ERRS ' + JSON.stringify(errs.slice(0, 4)));
await b.close(); process.exit(0);
