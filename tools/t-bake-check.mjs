import { launch } from 'file:///C:/Users/35238/.agents/skills/ai-daily-video/scripts/chrome.mjs';
const b = await launch(); const p = await b.newPage();
await p.setCacheEnabled(false);
await p.setViewport({ width: 1600, height: 1000 });
await p.goto('http://127.0.0.1:7798/index.html?t=' + Date.now(), { waitUntil: 'domcontentloaded' });
await p.waitForFunction('!!(window.CV && CV.__exportDebug)', { timeout: 30000 });
await new Promise(r => setTimeout(r, 1200));
const out = await p.evaluate(async () => {
  const doc = CV.composeSkill(CV.styleById('duo'), CV.defaultContent(), '169');
  App.setDoc(doc);
  await new Promise(r => setTimeout(r, 900));
  const stage = document.querySelector('.cv-skill');
  const clone = await CV.__exportDebug.inlineNode(stage);
  const divs = [].slice.call(clone.querySelectorAll('div[style*="background"]'));
  return {
    imgsLeft: clone.querySelectorAll('img').length,
    divsWithBg: divs.length,
    boxes: divs.slice(0, 4).map(function (d) {
      var inner = d.firstElementChild;
      return { box: d.style.width + 'x' + d.style.height, left: d.style.left, top: d.style.top,
        innerBox: inner ? inner.style.width + 'x' + inner.style.height : '-',
        innerOffset: inner ? (inner.style.left + ',' + inner.style.top) : '-',
        bgLen: (d.style.background || '').length };
    })
  };
});
console.log(JSON.stringify(out, null, 1));
await b.close(); process.exit(0);
