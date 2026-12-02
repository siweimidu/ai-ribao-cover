import path from 'node:path';
import { launch } from 'file:///C:/Users/35238/.agents/skills/ai-daily-video/scripts/chrome.mjs';
const b = await launch(); const p = await b.newPage();
await p.setViewport({ width: 1600, height: 1000 });
await p.evaluateOnNewDocument(() => { try { localStorage.clear(); } catch (e) {} });
await p.goto('http://127.0.0.1:7791/index.html', { waitUntil: 'domcontentloaded' });
await p.waitForFunction('!!(window.CV && window.App && App.doc)');
await new Promise(r => setTimeout(r, 1600));
await p.evaluate(function () { var bs = document.querySelectorAll('button'); for (var i = 0; i < bs.length; i++) { if (bs[i].textContent.indexOf('一键生成') >= 0) { bs[i].click(); return; } } });
await new Promise(r => setTimeout(r, 500));
await p.evaluate(function () { var t = document.querySelectorAll('.seg button'); for (var i = 0; i < t.length; i++) { if (t[i].textContent.indexOf('模型直连') >= 0) { t[i].click(); return; } } });
await new Promise(r => setTimeout(r, 700));
var geo = await p.evaluate(function () {
  var lab = null, lbl = document.querySelectorAll('.modal .field label');
  for (var i = 0; i < lbl.length; i++) if (lbl[i].textContent.trim() === '连接') lab = lbl[i];
  var btns = document.querySelectorAll('.modal .field button');
  var mag = null, ping = null;
  for (var j = 0; j < btns.length; j++) { var t = btns[j].textContent; if (t.indexOf('Magpie') >= 0) mag = btns[j]; if (t.indexOf('测试连接') >= 0) ping = btns[j]; }
  var f = function (e) { if (!e) return null; var r = e.getBoundingClientRect(); return Math.round(r.left) + ',' + Math.round(r.top); };
  var box = document.querySelector('.modal').getBoundingClientRect();
  var foot = document.querySelector('.modal-f').getBoundingClientRect();
  return { label: f(lab), mag: f(mag), ping: f(ping), modalRight: Math.round(box.right), footRight: Math.round(foot.right) };
});
console.log(JSON.stringify(geo));
await p.screenshot({ path: path.resolve('out', 'qa', 'ai-modal4.png') });
await b.close(); process.exit(0);