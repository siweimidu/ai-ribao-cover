import { launch } from 'file:///C:/Users/35238/.agents/skills/ai-daily-video/scripts/chrome.mjs';
const b = await launch(); const p = await b.newPage();
await p.setViewport({ width: 1600, height: 1000 });
await p.evaluateOnNewDocument(() => { try { localStorage.clear(); } catch (e) {} });
await p.goto('http://127.0.0.1:7791/index.html', { waitUntil: 'domcontentloaded' });
await p.waitForFunction('!!(window.App && App.doc)');
await new Promise(r => setTimeout(r, 1200));
const cases = [
  { name: '默认两行', a: ['GLM5.3', '灰度推送'], b: ['GPT-5.3', '全面开放'] },
  { name: '单行整句', a: ['GLM5.3灰度推送'], b: ['GPT-5.3全面开放'] },
  { name: '单行长句', a: ['OpenAI 今日发布 GPT-6 大模型'], b: ['Claude 5 同步上线发布'] }
];
for (const c of cases) {
  const out = await p.evaluate(async cc => {
    const doc = CV.composeSkill(CV.styleById('duo'), CV.defaultContent(), '169');
    doc.skill.a.lines = cc.a; doc.skill.b.lines = cc.b;
    App.setDoc(doc);
    await new Promise(r => setTimeout(r, 700));
    const svgs = Array.from(document.querySelectorAll('.duo-title'));
    return {
      last: { size: window.__last.titleSize, wrap: window.__last.wrap, lines: window.__last.titleLines },
      groups: svgs.map(s => ({
        w: +s.getAttribute('width'),
        texts: Array.from(s.querySelectorAll('text.front')).map(t => t.textContent + ' @' + t.getAttribute('font-size') + ' ÷' + Math.round(t.getComputedTextLength()))
      }))
    };
  }, c);
  console.log('== ' + c.name);
  console.log(JSON.stringify(out));
}
await b.close(); process.exit(0);
