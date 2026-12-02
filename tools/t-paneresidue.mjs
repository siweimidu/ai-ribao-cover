import { launch } from 'file:///C:/Users/35238/.agents/skills/ai-daily-video/scripts/chrome.mjs';
const b = await launch(); const p = await b.newPage();
await p.setViewport({ width: 1560, height: 950 });
await p.evaluateOnNewDocument(() => { try { localStorage.clear(); } catch (e) {} });
await p.goto('http://127.0.0.1:7791/index.html', { waitUntil: 'domcontentloaded' });
await p.waitForFunction('!!(window.CV && window.App && App.doc)');
await new Promise(r => setTimeout(r, 1300));
const seq = ['press', 'candy', 'swiss2', 'matrix', 'press'];
const rows = [];
for (const st of seq) {
  const r = await p.evaluate(async (s) => {
    App.recompose({ style: s, ratio: '169' });
    await new Promise(r => setTimeout(r, 620));
    const isSkill = !!(CV.isSkillDoc && CV.isSkillDoc(App.doc));
    const canvasPane = document.getElementById('paneCanvas');
    document.querySelector('.panel.right .tab[data-tab="canvas"]').click();
    await new Promise(r => setTimeout(r, 240));
    const canvasMode = canvasPane.dataset.mode;
    const paperSwitch = !!document.getElementById('paperSwitch');
    document.querySelector('.panel.left .tab[data-tab="text"]').click();
    await new Promise(r => setTimeout(r, 240));
    const textItems = [...document.querySelectorAll('#paneText .elitem')].map(x => x.textContent.trim());
    const skillRows = textItems.filter(t => /^[－＋]/.test(t)).length;
    const addRows = textItems.filter(t => /再加一块|日期水印|大标题/.test(t)).length;
    document.querySelector('.panel.right .tab[data-tab="props"]').click();
    await new Promise(r => setTimeout(r, 240));
    const groups = [...document.querySelectorAll('#paneProps .group-t')].map(x => x.textContent.trim());
    return { st: s, isSkill, canvasMode, paperSwitch, skillRows, addRows, groups };
  }, st);
  rows.push(r);
}
const bad = [];
for (const r of rows) {
  if (r.isSkill && r.canvasMode !== 'skill') bad.push(r.st + ':canvas-mode');
  if (!r.isSkill && r.canvasMode !== 'layer') bad.push(r.st + ':canvas-mode');
  if (r.isSkill && r.addRows) bad.push(r.st + ':text-residue');
  if (!r.isSkill && !r.addRows) bad.push(r.st + ':text-missing-lib');
  if (r.isSkill && r.groups.some(g => /圆阵|网格排列|整体旋转/.test(g))) bad.push(r.st + ':props-residue');
}
console.log(JSON.stringify({ rows, bad }, null, 1).slice(0, 2000));
await b.close(); process.exit(0);