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
  var m = document.querySelector('.modal').getBoundingClientRect();
  var f = document.querySelector('.modal-f').getBoundingClientRect();
  var inp = document.querySelector('.modal input'); var ir = inp ? inp.getBoundingClientRect() : null;
  var btns = document.querySelectorAll('.modal-f .btn');
  var last = btns[btns.length - 1].getBoundingClientRect();
  return { modalRight: Math.round(m.right), modalBottom: Math.round(m.bottom),
    footRight: Math.round(f.right), footBottom: Math.round(f.bottom),
    inputRight: ir ? Math.round(ir.right) : null,
    btnRight: Math.round(last.right), btnBottom: Math.round(last.bottom),
    btnH: Math.round(last.height) };
});
console.log(JSON.stringify(geo));
await b.close(); process.exit(0);