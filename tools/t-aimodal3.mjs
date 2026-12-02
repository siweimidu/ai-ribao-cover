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
await new Promise(r => setTimeout(r, 600));
var vals = await p.evaluate(function () {
  var ins = document.querySelectorAll('.modal input');
  var out = [];
  for (var i = 0; i < ins.length; i++) out.push(ins[i].value);
  var ping = null;
  return { values: out };
});
console.log(JSON.stringify(vals));
var pingRes = await p.evaluate(function () {
  return fetch('api/ai/ping', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ baseURL: 'http://127.0.0.1:3425/v1', apiKey: 'magpie' }) }).then(function (r) { return r.json(); });
});
console.log('PING ' + JSON.stringify(pingRes));
await p.screenshot({ path: path.resolve('out', 'qa', 'ai-modal3.png') });
await b.close(); process.exit(0);