import { launch } from 'file:///C:/Users/35238/.agents/skills/ai-daily-video/scripts/chrome.mjs';
const b = await launch(); const p = await b.newPage();
await p.setViewport({ width: 1500, height: 950 });
// 存一个「昨天」的旧存档，验证开机自动翻到今天
await p.evaluateOnNewDocument(() => {
  try {
    localStorage.setItem('cover-studio-doc', JSON.stringify({
      v: 1, pv: 'p24', engine: 'skill', w: 1080, h: 1080, ratio: 'square', style: 'press', layout: 'press',
      skill: { layout: 'press', ratio: '11', title: '旧稿标题', brand: 'OpenAI', product: 'X', kicker: 'AI 日报',
        date: '2026-11-20', issue: '', header: '', icon: 'OpenAI/OpenAI/symbol-color', icons: [], iconCount: '', bg: '17-skeuomorphism', off: {} },
      content: {}, layers: []
    }));
  } catch (e) {}
});
await p.goto('http://127.0.0.1:7791/index.html', { waitUntil: 'domcontentloaded' });
await p.waitForFunction('!!(window.CV && window.App && App.doc)');
await new Promise(r => setTimeout(r, 1500));
const s1 = await p.evaluate(() => ({ date: App.doc.skill.date, issue: CV.resolveIssue(App.doc.skill), header: CV.skillHeader(App.doc.skill),
  today: CV.todayStr(), lock: !!App.doc.skill.dateLock,
  masthead: (document.querySelector('.masthead text') || {}).textContent }));
console.log('BOOT_ROLL ' + JSON.stringify(s1));
// 锁定后不再跟
await p.evaluate(() => { App.doc.skill.dateLock = true; App.doc.skill.date = '2026-11-20'; App.apply(); App.commit(); });
await new Promise(r => setTimeout(r, 300));
const s2 = await p.evaluate(() => { App.refreshIssueDate(true); return { date: App.doc.skill.date, lock: !!App.doc.skill.dateLock }; });
console.log('LOCKED ' + JSON.stringify(s2));
// 解锁 → 立刻回到今天
const s3 = await p.evaluate(() => { App.doc.skill.dateLock = false; App.refreshIssueDate(true); return { date: App.doc.skill.date, issue: CV.resolveIssue(App.doc.skill) }; });
console.log('UNLOCKED ' + JSON.stringify(s3));
await p.screenshot({ path: 'out/qa/date-follow.png' });
await b.close(); process.exit(0);
