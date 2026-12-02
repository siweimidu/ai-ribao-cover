import { launch } from 'file:///C:/Users/35238/.agents/skills/ai-daily-video/scripts/chrome.mjs';
const b = await launch(); const p = await b.newPage();
await p.setViewport({ width: 1600, height: 1000 });
await p.evaluateOnNewDocument(() => { try { localStorage.clear(); } catch (e) {} });
await p.goto('http://127.0.0.1:7791/index.html', { waitUntil: 'domcontentloaded' });
await p.waitForFunction('!!(window.CV && window.App && App.doc)');
await new Promise(r => setTimeout(r, 1600));
var out = await p.evaluate(async function () {
  App.recompose({ style: 'swiss2', layout: 'swiss', ratio: '169' });
  await new Promise(r => setTimeout(r, 900));
  CV.skAddClone('brand');
  await new Promise(r => setTimeout(r, 800));
  var st = document.querySelector('.cv-skill');
  var box = document.querySelector('.sk-clone-box');
  var sr = st.getBoundingClientRect(), br = box ? box.getBoundingClientRect() : null;
  return { stage: [st.offsetWidth, st.offsetHeight], stageRect: [Math.round(sr.width), Math.round(sr.height)],
    boxStyle: box ? box.getAttribute('style').slice(0, 120) : null,
    boxOffset: box ? [box.offsetLeft, box.offsetTop, box.offsetWidth, box.offsetHeight] : null,
    cloneRec: App.doc.skill.clones };
});
console.log(JSON.stringify(out).slice(0, 700));
await b.close(); process.exit(0);