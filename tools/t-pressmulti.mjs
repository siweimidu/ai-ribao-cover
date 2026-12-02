import path from 'node:path';
import { launch } from 'file:///C:/Users/35238/.agents/skills/ai-daily-video/scripts/chrome.mjs';
const b = await launch(); const p = await b.newPage();
await p.setViewport({ width: 1920, height: 1080 });
await p.evaluateOnNewDocument(() => { try { localStorage.clear(); } catch (e) {} });
await p.goto('http://127.0.0.1:7791/index.html', { waitUntil: 'domcontentloaded' });
await p.waitForFunction('!!(window.CV && window.App && App.doc)');
await new Promise(r => setTimeout(r, 1400));
await p.evaluate(async () => {
  App.recompose({ style: 'press', ratio: '169' });
  await new Promise(r => setTimeout(r, 700));
  CV.skDropIcon('Anthropic/Claude#symbol-color', 900, 700);
  await new Promise(r => setTimeout(r, 300));
  CV.skDropIcon('Google/Gemini#symbol-color', 900, 700);
  await new Promise(r => setTimeout(r, 300));
  CV.skDropIcon('月之暗面/Kimi#symbol-color', 900, 700);
  await new Promise(r => setTimeout(r, 500));
});
const info = await p.evaluate(() => ({ icons: (App.doc.skill.icons || []).length,
  extra: [...document.querySelectorAll('.sk-extra-badge')].map(e => ({ l: e.style.left, t: e.style.top, w: e.style.width })) }));
console.log(JSON.stringify(info));
const el = await p.$('#cover .cv');
await el.screenshot({ path: path.resolve('out', 'qa', 'press-multi.png') });
await b.close(); process.exit(0);
