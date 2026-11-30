import { launch } from 'file:///C:/Users/35238/.agents/skills/ai-daily-video/scripts/chrome.mjs';
const b = await launch();
async function probe(url, prep) {
  const p = await b.newPage();
  await p.setViewport({ width: 1400, height: 900 });
  await p.evaluateOnNewDocument(() => { try { localStorage.clear(); } catch (e) {} });
  await p.goto(url, { waitUntil: 'domcontentloaded' });
  await p.waitForFunction('!!(window.CV && window.App)');
  await new Promise(r => setTimeout(r, 1200));
  if (prep) await prep(p);
  return await p.evaluate(() => {
    const q2 = (s) => document.querySelector(s);
    const info = (s) => { const e = q2(s); if (!e) return null; const cs = getComputedStyle(e); return { pos: cs.position, z: cs.zIndex, op: cs.opacity, pe: cs.pointerEvents }; };
    const stage = q2('.cv-skill');
    return {
      stage: info('.cv-skill'), bg: info('.cv-skill .bg'), veil: info('.cv-skill .veil'),
      datebox: info('.cv-skill .datebox'), masthead: info('.cv-skill .masthead'),
      order: stage ? [...stage.children].map(e => (e.className || e.tagName) + ':' + getComputedStyle(e).zIndex).join(' | ') : null,
      rootTransform: getComputedStyle(q2('.cv-skill-root') || document.body).transform
    };
  }).finally(() => p.close());
}
console.log('EDITOR ' + JSON.stringify(await probe('http://127.0.0.1:7791/index.html', async (p) => {
  await p.evaluate(async () => { App.recompose({ style: 'press', ratio: '169' }); await new Promise(r => setTimeout(r, 600)); });
})));
await b.close(); process.exit(0);
