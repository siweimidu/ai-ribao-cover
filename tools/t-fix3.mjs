import path from 'node:path';
import { launch } from 'file:///C:/Users/35238/.agents/skills/ai-daily-video/scripts/chrome.mjs';
const b = await launch(); const p = await b.newPage();
await p.setViewport({ width: 1600, height: 1000 });
await p.evaluateOnNewDocument(() => { try { localStorage.clear(); } catch (e) {} });
await p.goto('http://127.0.0.1:7791/index.html', { waitUntil: 'domcontentloaded' });
await p.waitForFunction('!!(window.CV && window.App && App.doc)');
await new Promise(r => setTimeout(r, 1600));
const info = await p.evaluate(async () => {
  App.recompose({ style: 'press', ratio: '169' });
  await new Promise(r => setTimeout(r, 900));
  // 先塞两个多余图标，验证「不再出现徽章行」
  App.doc.skill.icons = ['Anthropic/Claude#symbol-color', 'Google/Gemini#symbol-color'];
  App.apply();
  await new Promise(r => setTimeout(r, 700));
  const badges = document.querySelectorAll('.sk-extra-badge').length;
  CV.skAddExtra('datebox');
  await new Promise(r => setTimeout(r, 700));
  const ticket = document.querySelector('.sk-extra-ticket');
  const tr = ticket ? ticket.getBoundingClientRect() : null;
  return { badges, ticket: !!ticket, ticketBox: tr ? [Math.round(tr.width), Math.round(tr.height)] : null,
    ticketText: ticket ? ticket.innerText.trim() : null, extra: (App.doc.skill.extra || []).length };
});
console.log(JSON.stringify(info));
await p.click('.panel.left .tab[data-tab="content"]');
await new Promise(r => setTimeout(r, 400));
await p.screenshot({ path: path.resolve('out', 'qa', 'fix3-panel.png') });
const el = await p.$('#cover .cv');
await el.screenshot({ path: path.resolve('out', 'qa', 'fix3-ticket.png') });
await b.close(); process.exit(0);