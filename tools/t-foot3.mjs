import path from 'node:path';
import { launch } from 'file:///C:/Users/35238/.agents/skills/ai-daily-video/scripts/chrome.mjs';
const b = await launch(); const p = await b.newPage();
await p.setViewport({ width: 1600, height: 1000 });
await p.evaluateOnNewDocument(() => { try { localStorage.clear(); } catch (e) {} });
await p.goto('http://127.0.0.1:7791/index.html', { waitUntil: 'domcontentloaded' });
await p.waitForFunction('!!(window.CV && window.App && App.doc)');
await new Promise(r => setTimeout(r, 1600));
await p.evaluate(function () { var bs = document.querySelectorAll('button'); for (var i = 0; i < bs.length; i++) { if (bs[i].textContent.indexOf('一键生成') >= 0) { bs[i].click(); return; } } });
await new Promise(r => setTimeout(r, 700));
var geo = await p.evaluate(function () {
  var btns = document.querySelectorAll('.modal-f .btn');
  var a = btns[0].getBoundingClientRect(), c = btns[1].getBoundingClientRect();
  return { aTop: Math.round(a.top), aH: Math.round(a.height), bTop: Math.round(c.top), bH: Math.round(c.height),
    sameTop: Math.round(a.top) === Math.round(c.top), sameH: Math.round(a.height) === Math.round(c.height) };
});
console.log(JSON.stringify(geo));
await p.screenshot({ path: path.resolve('out', 'qa', 'ai-foot.png'), clip: { x: 900, y: 830, width: 700, height: 170 } });
await b.close(); process.exit(0);