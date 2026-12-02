import { launch } from 'file:///C:/Users/35238/.agents/skills/ai-daily-video/scripts/chrome.mjs';
const b = await launch(); const p = await b.newPage();
await p.setViewport({ width: 1600, height: 1000 });
await p.goto('http://127.0.0.1:7791/index.html', { waitUntil: 'domcontentloaded' });
await p.waitForFunction('!!(window.App && App.doc)');
await new Promise(r => setTimeout(r, 1000));
const out = await p.evaluate(async () => {
  const doc = CV.composeSkill(CV.styleById('duo'), CV.defaultContent(), '169');
  doc.skill.a.lines = ['GLM5.3灰度推送'];
  App.setDoc(doc);
  await new Promise(r => setTimeout(r, 600));
  const data = CV.skillData ? null : null;
  const skd = (CV.__skDataFor ? CV.__skDataFor(App.doc) : null);
  /* 复刻渲染器的 splitTwo */
  function splitTwo(s) {
    const t = String(s).trim();
    if (t.length < 9) return [t];
    const mid = Math.ceil(t.length / 2);
    let cut = -1, best = 1e9;
    for (let i = 1; i < t.length; i++) { if (!/\s/.test(t[i])) continue; const d = Math.abs(i - mid); if (d < best) { best = d; cut = i; } }
    if (cut < 0 || best > Math.ceil(t.length * 0.3)) {
      cut = mid;
      while (cut > 1 && /[A-Za-z0-9.\-]/.test(t[cut - 1]) && /[A-Za-z0-9.\-]/.test(t[cut])) cut--;
      if (cut <= 1) cut = mid;
    }
    const a = t.slice(0, cut).trim(), bb = t.slice(cut).trim();
    return bb ? [a, bb] : [a];
  }
  const probe = splitTwo('GLM5.3灰度推送');
  const domTexts = Array.from(document.querySelectorAll('.duo-title text.front')).map(t => t.textContent);
  const shown = App.doc.skill.a.lines;
  return { probe, domTexts, shown, len: 'GLM5.3灰度推送'.length,
    chk: [4, 5, 6, 7].map(i => i + ':' + ('GLM5.3灰度推送'.slice(0, i)) + '|' + ('GLM5.3灰度推送'.slice(i))) };
});
console.log(JSON.stringify(out, null, 1));
await b.close(); process.exit(0);
