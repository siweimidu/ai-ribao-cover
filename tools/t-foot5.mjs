import { launch } from 'file:///C:/Users/35238/.agents/skills/ai-daily-video/scripts/chrome.mjs';
const b = await launch(); const p = await b.newPage();
await p.setViewport({ width: 1600, height: 1000 });
await p.evaluateOnNewDocument(() => { try { localStorage.clear(); } catch (e) {} });
await p.goto('http://127.0.0.1:7791/index.html', { waitUntil: 'domcontentloaded' });
await p.waitForFunction('!!(window.CV && window.App && App.doc)');
await new Promise(r => setTimeout(r, 1600));
await p.evaluate(function () { var bs = document.querySelectorAll('button'); for (var i = 0; i < bs.length; i++) { if (bs[i].textContent.indexOf('一键生成') >= 0) { bs[i].click(); return; } } });
await new Promise(r => setTimeout(r, 800));
var info = await p.evaluate(function () {
  var f = document.querySelector('.modal-f');
  var kids = [];
  for (var i = 0; i < f.children.length; i++) { var e = f.children[i]; var r = e.getBoundingClientRect(); kids.push(e.tagName + '.' + String(e.className) + ' [' + Math.round(r.top) + ',' + Math.round(r.height) + ']'); }
  return { n: f.children.length, kids: kids };
});
console.log(JSON.stringify(info));
await b.close(); process.exit(0);