import puppeteer from 'file:///D:/ruanjian/node/node_global/node_modules/hyperframes/node_modules/puppeteer-core/lib/esm/puppeteer/puppeteer-core.js';
const b = await puppeteer.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
  args: ['--no-sandbox', '--proxy-server=http://127.0.0.1:7897', '--disable-dev-shm-usage']
});
const p = await b.newPage();
const errs = [];
p.on('pageerror', e => errs.push(String(e.message).slice(0, 140)));
await p.setViewport({ width: 1500, height: 950 });
await p.evaluateOnNewDocument(() => { try { localStorage.clear(); } catch (e) {} });
let gotoErr = null;
try { await p.goto('https://siweimidu.github.io/ai-ribao-cover/', { waitUntil: 'domcontentloaded', timeout: 100000 }); }
catch (e) { gotoErr = String(e.message).slice(0, 100); }
await new Promise(r => setTimeout(r, 6000));
const st = await p.evaluate(() => {
  const A = window.App || {}, C = window.CV || {};
  const mh = document.querySelector('.masthead text');
  return {
    title: document.title, hasDoc: !!A.doc, engine: A.doc ? (A.doc.engine || 'layer') : null,
    date: A.doc && A.doc.skill ? A.doc.skill.date : null,
    features: ['skToggleBlock', 'clusterSetCount', 'refreshIssueDate'].map(n => n + ':' + (typeof C[n] === 'function' || typeof A[n] === 'function')),
    fonts: (document.fonts && document.fonts.status) || 'n/a',
    mastheadWidth: mh ? Math.round(mh.getBBox().width) : null
  };
}).catch(e => ({ evalErr: String(e.message).slice(0, 100) }));
console.log('GOTO_ERR ' + gotoErr);
console.log('LIVE ' + JSON.stringify(st));
console.log('ERRS ' + JSON.stringify(errs.slice(0, 3)));
await p.screenshot({ path: 'out/live-pages.png' }).catch(() => {});
await b.close(); process.exit(0);
