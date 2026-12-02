/* duo 7 画幅：元素是否真正越界（修正后的坐标换算） */
import { launch } from 'file:///C:/Users/35238/.agents/skills/ai-daily-video/scripts/chrome.mjs';
const b = await launch(); const p = await b.newPage();
await p.setViewport({ width: 1600, height: 1000 });
await p.evaluateOnNewDocument(() => { try { localStorage.clear(); } catch (e) {} });
await p.goto('http://127.0.0.1:7791/index.html', { waitUntil: 'domcontentloaded' });
await p.waitForFunction('!!(window.App && App.doc)');
await new Promise(r => setTimeout(r, 1200));
const res = await p.evaluate(async (ratios) => {
  const out = [];
  for (const r of ratios) {
    const doc = CV.composeSkill(CV.styleById('duo'), CV.defaultContent(), r);
    doc.skill.a.lines = ['OpenAI 今日发布 GPT-6 大模型', '上下文两百万 token 全线开放'];
    doc.skill.b.lines = ['Claude 5 同步上线发布', '编程与数学双榜登顶'];
    App.setDoc(doc);
    await new Promise(x => setTimeout(x, 500));
    const st = document.querySelector('.cv-skill');
    const sr = st.getBoundingClientRect();
    const k = sr.width / st.offsetWidth;
    const box = el => { const r = el.getBoundingClientRect();
      return { x0: (r.left - sr.left) / k, y0: (r.top - sr.top) / k, x1: (r.left - sr.left + r.width) / k, y1: (r.top - sr.top + r.height) / k, w: r.width / k, h: r.height / k }; };
    const bad = [];
    ['duoiconA', 'duoiconB', 'duotitleA', 'duotitleB', 'date', 'masthead'].forEach(key => {
      const e = CV.skillEl(key); if (!e) { bad.push(key + ':缺'); return; }
      /* 报头容器是居中条（真源 1500px），要量它里面真正的文字包围盒 */
      let target = e;
      if (key === 'masthead') {
        const kids = Array.from(e.querySelectorAll('*')).filter(n => (n.textContent || '').trim());
        if (kids.length) target = kids[kids.length - 1];
      }
      const g = box(target);
      if (g.x0 < -4 || g.y0 < -4 || g.x1 > st.offsetWidth + 4 || g.y1 > st.offsetHeight + 4)
        bad.push(key + '越界[' + [g.x0, g.y0, g.x1, g.y1].map(v => Math.round(v)).join(',') + ']');
    });
    /* 两组图标/标题上下不叠 */
    const A = box(CV.skillEl('duotitleA')), B = box(CV.skillEl('duotitleB'));
    if (A.y1 > B.y0 + 2) bad.push('两组标题上下相叠 ' + Math.round(A.y1 - B.y0) + 'px');
    const IA = box(CV.skillEl('duoiconA')), IB = box(CV.skillEl('duoiconB'));
    if (IA.y1 > IB.y0 + 2) bad.push('两组图标上下相叠 ' + Math.round(IA.y1 - IB.y0) + 'px');
    out.push({ ratio: r, sw: st.offsetWidth, sh: st.offsetHeight, bad });
  }
  return out;
}, ['169', '1610', '43', '11', '34', '67', '916']);
let n = 0;
res.forEach(r => { if (r.bad.length) n++; console.log(r.ratio.padEnd(6) + (r.sw + '×' + r.sh).padEnd(11) + (r.bad.length ? '✗ ' + r.bad.join(' , ') : '✓')); });
console.log(n === 0 ? 'DUO 7 画幅：全部合规' : ('DUO 画幅问题 ' + n + '/' + res.length));
await b.close(); process.exit(0);
