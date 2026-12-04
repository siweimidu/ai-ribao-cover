import { launch } from 'file:///C:/Users/35238/.agents/skills/ai-daily-video/scripts/chrome.mjs';
const b = await launch(); const p = await b.newPage();
await p.setCacheEnabled(false);
await p.setViewport({ width: 1600, height: 1000 });
await p.goto('https://siweimidu.github.io/ai-ribao-cover/', { waitUntil: 'domcontentloaded', timeout: 90000 });
await p.waitForFunction('!!(window.CV && window.App && App.doc)', { timeout: 90000 });
await new Promise(r => setTimeout(r, 2500));
const out = await p.evaluate(async () => {
  const res = [];
  for (const id of ['press', 'swiss2', 'duo']) {
    const doc = CV.composeSkill(CV.styleById(id), CV.defaultContent(), '169');
    if (doc.skill.layout === 'duo') { doc.skill.a.lines = ['一', '二', '三']; doc.skill.b.lines = ['甲', '乙', '丙']; }
    if (doc.skill.layout === 'press') doc.skill.title = '一行\n二行\n三行';
    App.setDoc(doc);
    await new Promise(r => setTimeout(r, 900));
    const row = Array.from(document.querySelectorAll('#paneProps .field')).find(f => /行距/.test(f.textContent));
    const rng = row && row.querySelector('input[type=range]');
    const st = document.querySelector('.cv-skill');
    const k = st.offsetWidth ? st.getBoundingClientRect().width / st.offsetWidth : 1;
    const span = () => {
      let tops = [];
      if (App.doc.skill.layout === 'duo') tops = Array.from(st.querySelectorAll('.duo-title text.front')).map(t2 => t2.getBoundingClientRect().top / k);
      else if (App.doc.skill.layout === 'swiss') tops = ['.swiss-brand', '.swiss-product', '.swiss-kicker'].map(s => { const e = st.querySelector(s); return e ? e.getBoundingClientRect().top / k : null; }).filter(v => v != null);
      else tops = Array.from((st.querySelector('.press-title') || st).querySelectorAll('text.front')).map(t2 => t2.getBoundingClientRect().top / k);
      return tops.length > 1 ? +(tops[tops.length - 1] - tops[0]).toFixed(1) : 0;
    };
    const s0 = span();
    if (rng) { rng.value = '1.4'; rng.dispatchEvent(new Event('input', { bubbles: true })); }
    await new Promise(r => setTimeout(r, 800));
    res.push({ id, hasSlider: !!rng, s0, s1: span(), lineH: App.doc.skill.lineH });
  }
  return res;
});
console.log(JSON.stringify(out, null, 1));
console.log(out.every(x => x.hasSlider && x.s1 > x.s0 * 1.1) ? 'LIVE 三套行距：全部生效' : 'LIVE 三套行距：有未生效');
await b.close(); process.exit(0);
