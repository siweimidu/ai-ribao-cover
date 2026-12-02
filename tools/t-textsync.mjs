import { launch } from 'file:///C:/Users/35238/.agents/skills/ai-daily-video/scripts/chrome.mjs';
const b = await launch(); const p = await b.newPage();
await p.setViewport({ width: 1500, height: 950 });
await p.evaluateOnNewDocument(() => { try { localStorage.clear(); } catch (e) {} });
await p.goto('http://127.0.0.1:7791/index.html', { waitUntil: 'domcontentloaded' });
await p.waitForFunction('!!(window.CV && window.App && App.doc)');
await new Promise(r => setTimeout(r, 1300));
await p.click('.panel.left .tab[data-tab="text"]');
await new Promise(r => setTimeout(r, 400));
const rows = [];
const snap = async (label) => {
  const r2 = await p.evaluate(() => ({
    items: [...document.querySelectorAll('#paneText .elitem')].map(b => b.textContent.trim()).slice(0, 5),
    isSkill: !!(window.CV && App.doc && App.doc.engine === 'skill')
  }));
  rows.push({ label, ...r2 });
};
await snap('初始(skills press)');
await p.evaluate(async () => { App.recompose({ style: 'candy', ratio: '169' }); await new Promise(r => setTimeout(r, 500)); });
await snap('切到 candy(图层)');
await p.evaluate(async () => { App.recompose({ style: 'swiss2', ratio: '169' }); await new Promise(r => setTimeout(r, 600)); });
await snap('切到 极简圆阵(skills)');
console.log(JSON.stringify(rows, null, 1).slice(0, 1400));
await b.close(); process.exit(0);
