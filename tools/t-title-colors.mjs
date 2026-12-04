import { launch } from 'file:///C:/Users/35238/.agents/skills/ai-daily-video/scripts/chrome.mjs';
const b = await launch(); const p = await b.newPage();
const errs = []; p.on('pageerror', e => errs.push(e.message));
await p.setCacheEnabled(false);
await p.setViewport({ width: 1600, height: 1000 });
await p.goto('http://127.0.0.1:7791/index.html?t=' + Date.now(), { waitUntil: 'domcontentloaded' });
await p.waitForFunction('!!(window.App && window.CV)', { timeout: 30000 });
await new Promise(r => setTimeout(r, 1500));
const out = await p.evaluate(async () => {
  const ok = [], bad = [];
  /* duo（用户截图那套） */
  const doc = CV.composeSkill(CV.styleById('duo'), CV.defaultContent(), '169');
  App.setDoc(doc); await new Promise(r => setTimeout(r, 900));
  const labels = Array.from(document.querySelectorAll('#paneProps .field > label > span:first-child')).map(e => e.textContent.trim());
  ok.push(['面板可见颜色项', labels.filter(x => /字色|黑边|白边/.test(x)).join(' / ')]);
  const readStyle = () => {
    const f = document.querySelector('.duo-title text.front');
    const h = document.querySelector('.duo-title text.halo');
    return { fill: f && getComputedStyle(f).fill, stroke: f && getComputedStyle(f).stroke,
      halo: h && getComputedStyle(h).stroke };
  };
  const before = readStyle();
  /* 改成白字黑边：字色白 + 内层黑 + 外圈黑（或白色外圈） */
  CV.skSetTune('fill', '#ffffff'); CV.skSetTune('strokeFrontColor', '#14100a'); CV.skSetTune('strokeHaloColor', '#ffffff');
  App.apply(); App.commit();
  await new Promise(r => setTimeout(r, 900));
  const after = readStyle();
  ok.push(['改前', JSON.stringify(before)]);
  ok.push(['改后', JSON.stringify(after)]);
  ok.push(['字色变白', /255, 255, 255/.test(after.fill || '')]);
  ok.push(['内层边变黑', /20, 16, 10/.test(after.stroke || '')]);
  return { ok, bad };
});
console.log(JSON.stringify(out, null, 1));
if (errs.length) console.log('JS ' + [...new Set(errs)].slice(0,3).join(' | '));
await b.close(); process.exit(0);
