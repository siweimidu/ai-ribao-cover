import { launch } from 'file:///C:/Users/35238/.agents/skills/ai-daily-video/scripts/chrome.mjs';
const b = await launch(); const p = await b.newPage();
const errs = []; p.on('pageerror', e => errs.push(e.message));
await p.setCacheEnabled(false);
await p.setViewport({ width: 1600, height: 1000 });
await p.goto('http://127.0.0.1:7798/index.html', { waitUntil: 'domcontentloaded' });
await p.waitForFunction('!!(window.App && window.CV)', { timeout: 30000 });
await new Promise(r => setTimeout(r, 1200));
await p.evaluate(async () => {
  const doc = CV.composeSkill(CV.styleById('duo'), CV.defaultContent(), '169');
  doc.skill.a.lines = ['进度测试']; doc.skill.b.lines = ['第二组'];
  App.setDoc(doc); await new Promise(r => setTimeout(r, 900));
  window.__done = null;
  CV.exportStatic(1).then(b2 => { window.__done = { ok: true, size: b2.size }; })
    .catch(e => { window.__done = { ok: false, err: String(e && e.message || e) }; });
});
for (const i of [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 15, 20, 25, 30]) {
  await new Promise(r => setTimeout(r, i === 0 ? 500 : 1000));
  const st = await p.evaluate(() => ({ prog: window.CV.__prog, done: window.__done }));
  console.log(i + 's prog=' + st.prog + ' done=' + JSON.stringify(st.done));
  if (st.done) break;
}
if (errs.length) console.log('JS ' + [...new Set(errs)].slice(0,3).join(' | '));
await b.close(); process.exit(0);
