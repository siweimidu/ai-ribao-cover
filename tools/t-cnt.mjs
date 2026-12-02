import path from 'node:path';
import { launch } from 'file:///C:/Users/35238/.agents/skills/ai-daily-video/scripts/chrome.mjs';
const b = await launch(); const p = await b.newPage();
await p.setViewport({ width: 1600, height: 1000 });
await p.evaluateOnNewDocument(() => { try { localStorage.clear(); } catch (e) {} });
await p.goto('http://127.0.0.1:7791/index.html', { waitUntil: 'domcontentloaded' });
await p.waitForFunction('!!(window.CV && window.App && App.doc)');
await new Promise(r => setTimeout(r, 1600));
await p.evaluate(async function () { App.recompose({ style: 'swiss2', layout: 'swiss', ratio: '169' }); await new Promise(r => setTimeout(r, 900)); });
var info = await p.evaluate(function () {
  var rows = document.querySelectorAll('#paneProps .field');
  var cnt = null, zoom = null;
  for (var i = 0; i < rows.length; i++) {
    var t = rows[i].textContent;
    if (t.indexOf('图标数量') >= 0) cnt = rows[i];
    if (t.indexOf('缩放') >= 0) zoom = rows[i];
  }
  var f = function (r) { var i2 = r.querySelector('input[type=range]'); var rr = i2.getBoundingClientRect(); return { w: Math.round(rr.width), step: i2.step, max: i2.max }; };
  return { count: cnt ? f(cnt) : null, zoom: zoom ? f(zoom) : null, hasMinus: cnt ? /[−＋]/.test(cnt.textContent) : null };
});
console.log(JSON.stringify(info));
await p.screenshot({ path: path.resolve('out', 'qa', 'count-slider.png'), clip: { x: 1060, y: 100, width: 520, height: 420 } });
await b.close(); process.exit(0);