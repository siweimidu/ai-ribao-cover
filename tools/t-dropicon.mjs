import { launch } from 'file:///C:/Users/35238/.agents/skills/ai-daily-video/scripts/chrome.mjs';
const b = await launch(); const p = await b.newPage();
await p.setViewport({ width: 1500, height: 950 });
await p.evaluateOnNewDocument(() => { try { localStorage.clear(); } catch (e) {} });
await p.goto('http://127.0.0.1:7791/index.html', { waitUntil: 'domcontentloaded' });
await p.waitForFunction('!!(window.CV && window.App && App.doc)');
await new Promise(r => setTimeout(r, 1300));
const out = await p.evaluate(async () => {
  const res = {};
  for (const st of ['press', 'swiss2']) {
    App.recompose({ style: st, ratio: '169' });
    await new Promise(r => setTimeout(r, 600));
    const before = { n: (App.doc.skill.icons || []).length, badges: document.querySelectorAll('.badge').length };
    CV.skDropIcon('Anthropic/Claude#symbol-color', 900, 500);
    await new Promise(r => setTimeout(r, 450));
    CV.skDropIcon('Google/Gemini#symbol-color', 700, 300);
    await new Promise(r => setTimeout(r, 450));
    const after = { n: (App.doc.skill.icons || []).length, badges: document.querySelectorAll('.badge').length };
    res[st] = { before, after };
  }
  return res;
});
console.log(JSON.stringify(out, null, 1));
await p.screenshot({ path: 'out/qa/drop-icons.png' });
await b.close(); process.exit(0);
