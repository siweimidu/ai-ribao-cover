import { launch } from 'file:///C:/Users/35238/.agents/skills/ai-daily-video/scripts/chrome.mjs';
const b = await launch(); const p = await b.newPage();
const errs = []; p.on('pageerror', e => errs.push(String(e.message).slice(0, 160)));
await p.setViewport({ width: 1500, height: 950 });
await p.evaluateOnNewDocument(() => { try { localStorage.clear(); } catch (e) {} });
await p.goto('http://127.0.0.1:7791/index.html', { waitUntil: 'domcontentloaded' });
await p.waitForFunction('!!(window.CV && window.App && App.doc)');
await new Promise(r => setTimeout(r, 1500));
const out = await p.evaluate(async () => {
  App.recompose({ style: 'press', layout: 'press', ratio: '169' });
  await new Promise(r => setTimeout(r, 900));
  CV.skAddClone('date');
  await new Promise(r => setTimeout(r, 700));
  const key = App.doc.skill.clones[0] ? 'clone:' + App.doc.skill.clones[0].id : null;
  let err = null;
  try { CV.skEdit(key); } catch (e) { err = String(e.message).slice(0, 140); }
  await new Promise(r => setTimeout(r, 400));
  const ta = document.querySelector('textarea[data-sk-edit]');
  return { key, err, open: !!ta, val: ta ? ta.value : null };
});
console.log(JSON.stringify(out));
console.log('ERRS ' + JSON.stringify(errs.slice(0, 2)));
await b.close(); process.exit(0);