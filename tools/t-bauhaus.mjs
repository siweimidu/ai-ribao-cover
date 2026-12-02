import path from 'node:path';
import { launch } from 'file:///C:/Users/35238/.agents/skills/ai-daily-video/scripts/chrome.mjs';
const b = await launch(); const p = await b.newPage();
await p.setViewport({ width: 900, height: 1400 });
await p.evaluateOnNewDocument(() => { try { localStorage.clear(); } catch (e) {} });
await p.goto('http://127.0.0.1:7791/index.html', { waitUntil: 'domcontentloaded' });
await p.waitForFunction('!!(window.CV && window.App && App.doc)');
await new Promise(r => setTimeout(r, 1200));
for (const ra of ['916', '34']) {
  await p.evaluate(async (r2) => { App.recompose({ style: 'bauhaus', layout: 'stack', ratio: r2 }); await new Promise(res => setTimeout(res, 400)); }, ra);
  const el = await p.$('#cover .cv');
  await el.screenshot({ path: path.resolve('out', 'qa', 'bauhaus-tall-' + ra + '.png') });
}
await b.close(); process.exit(0);
