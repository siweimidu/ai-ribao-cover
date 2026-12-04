/* 滑杆行：data-f 命中 input，拖动真的写进 tune，且不影响同组其它键 */
import { launch } from 'file:///C:/Users/35238/.agents/skills/ai-daily-video/scripts/chrome.mjs';
const b = await launch(); const p = await b.newPage();
await p.setCacheEnabled(false);
await p.setViewport({ width: 1600, height: 1000 });
await p.evaluateOnNewDocument(() => { try { localStorage.clear(); } catch (e) {} });
await p.goto('http://127.0.0.1:7791/index.html', { waitUntil: 'domcontentloaded' });
await p.waitForFunction('!!(window.App && App.doc)');
await new Promise(r => setTimeout(r, 1500));
const out = await p.evaluate(async () => {
  const doc = CV.composeSkill(CV.styleById('duo'), CV.defaultContent(), '169');
  doc.skill.a.lines = ['一', '二']; doc.skill.b.lines = ['甲', '乙'];
  App.setDoc(doc); await new Promise(r => setTimeout(r, 800));
  const r1 = document.querySelector('input[data-f="f:图标大小"]');
  const r2 = document.querySelector('input[data-f="f:图标最大宽"]');
  const found = { iconH: !!r1, iconMaxW: !!r2 };
  if (r1) { r1.focus(); r1.value = '0.45'; r1.dispatchEvent(new Event('input', { bubbles: true })); }
  await new Promise(r => setTimeout(r, 600));
  const after = JSON.parse(JSON.stringify(App.doc.skill.tune || {}));
  return { found, after, focused: document.activeElement === r1 };
});
console.log(JSON.stringify(out, null, 1));
await b.close(); process.exit(0);
