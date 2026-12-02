import { launch } from 'file:///C:/Users/35238/.agents/skills/ai-daily-video/scripts/chrome.mjs';
const b = await launch(); const p = await b.newPage();
await p.setViewport({ width: 1600, height: 1000 });
await p.evaluateOnNewDocument(() => { try { localStorage.clear(); } catch (e) {} });
await p.goto('http://127.0.0.1:7791/index.html', { waitUntil: 'domcontentloaded' });
await p.waitForFunction('!!(window.CV && window.App && App.doc)');
await new Promise(r => setTimeout(r, 1600));
await p.evaluate(function () { var bs = document.querySelectorAll('button'); for (var i = 0; i < bs.length; i++) { if (bs[i].textContent.indexOf('一键生成') >= 0) { bs[i].click(); return; } } });
await new Promise(r => setTimeout(r, 600));
var geo = await p.evaluate(function () {
  var ta = document.querySelector('.modal textarea');
  var sel = document.querySelector('.modal select');
  var btns = document.querySelectorAll('.modal-f .btn');
  var first = btns[0].getBoundingClientRect(), last = btns[btns.length - 1].getBoundingClientRect();
  return { taRight: ta ? Math.round(ta.getBoundingClientRect().right) : null,
    taLeft: ta ? Math.round(ta.getBoundingClientRect().left) : null,
    selRight: sel ? Math.round(sel.getBoundingClientRect().right) : null,
    btnFirstLeft: Math.round(first.left), btnLastRight: Math.round(last.right),
    btnSameRow: Math.round(first.top) === Math.round(last.top) };
});
console.log(JSON.stringify(geo));
await b.close(); process.exit(0);