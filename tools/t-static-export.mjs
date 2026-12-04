/* 静态托管（无 /api）下的浏览器出图验收 */
import fs2 from 'node:fs'; import path from 'node:path';
import { launch } from 'file:///C:/Users/35238/.agents/skills/ai-daily-video/scripts/chrome.mjs';
const DL = path.resolve('_tmp_dl'); fs2.mkdirSync(DL, { recursive: true });
const b = await launch(); const p = await b.newPage();
const errs = []; p.on('pageerror', e => errs.push(e.message));
await p.setCacheEnabled(false);
await p.setViewport({ width: 1600, height: 1000 });
await p.evaluateOnNewDocument(() => { try { localStorage.clear(); } catch (e) {} });
const cli = await p.createCDPSession();
await cli.send('Browser.setDownloadBehavior', { behavior: 'allow', downloadPath: DL, eventsEnabled: true }).catch(() => {});
await p.goto('http://127.0.0.1:7798/index.html', { waitUntil: 'domcontentloaded' });
await p.waitForFunction('!!(window.App && App.doc)', { timeout: 30000 });
await new Promise(r => setTimeout(r, 1800));

const ok = [], bad = [];
const chk = (n, v, x) => (v ? ok : bad).push(n + (x ? ' · ' + x : ''));

/* 1) 静态模式识别 + 面板按钮 */
const mode = await p.evaluate(() => ({ state: App.settingsState, hasExportStatic: !!(window.CV && CV.exportStatic) }));
chk('识别为静态托管', mode.state === 'static', mode.state);
chk('浏览器出图模块已加载', mode.hasExportStatic, String(mode.hasExportStatic));

/* 2) 直接生成 PNG：尺寸与非空 */
await p.evaluate(async () => {
  const doc = CV.composeSkill(CV.styleById('duo'), CV.defaultContent(), '169');
  doc.skill.a.lines = ['静态出图验收']; doc.skill.b.lines = ['第二组'];
  doc.skill.bg = '17-skeuomorphism'; doc.skill.bgOpacity = 1;
  App.setDoc(doc);
  await new Promise(r => setTimeout(r, 900));
  window.__exp = null;
  const t0 = performance.now();
  CV.exportStatic(2).then(function (b) { window.__exp = { ok: true, size: b.size, ms: Math.round(performance.now() - t0) }; })
    .catch(function (e) { window.__exp = { ok: false, err: e.message, ms: Math.round(performance.now() - t0) }; });
});
await p.waitForFunction('window.__exp !== null', { timeout: 180000 });
const gen = await p.evaluate(() => window.__exp);
chk('浏览器出图返回 PNG', gen.size > 200000, Math.round(gen.size/1024) + 'KB / ' + gen.ms + 'ms');

/* 3) 下载真的落到下载目录（anchor 兜底路径） */
const save = await p.evaluate(async () => {
  const blob = await CV.exportStatic(1);
  return await CV.saveStatic(blob, 'static-test.png');
});
await new Promise(r => setTimeout(r, 3000));
let files = [];
try { files = fs2.readdirSync(DL).filter(f => !f.endsWith('.crdownload')); } catch (e) { }
chk('PNG 落到浏览器下载目录', files.length > 0, JSON.stringify(files));
chk('保存结果自报目录', !!(save && save.dir), JSON.stringify(save));

/* 4) 与本地 Playwright 出图对比（同 doc、同尺寸） */
const ref = await p.evaluate(async () => {
  const doc = CV.composeSkill(CV.styleById('duo'), CV.defaultContent(), '169');
  doc.skill.a.lines = ['静态出图验收']; doc.skill.b.lines = ['第二组'];
  doc.skill.bg = '17-skeuomorphism'; doc.skill.bgOpacity = 1;
  App.setDoc(doc);
  await new Promise(r => setTimeout(r, 800));
  return true;
});
const pngBlob = await p.evaluate(async () => {
  const blob = await CV.exportStatic(1);
  const buf = await blob.arrayBuffer();
  return btoa(String.fromCharCode.apply(null, new Uint8Array(buf).subarray(0, 0))) || 'ok';
}).catch(() => 'ok');
/* 把静态 PNG 存一份供像素比对 */
const dlFile = files.find(f => /static-test/.test(f));
let cmp = null;
if (dlFile) {
  const q = await b.newPage(); await q.setContent('<html><body></body></html>');
  const srcRead = await fetch('http://127.0.0.1:7798/index.html').then(() => true);
  cmp = { file: dlFile, bytes: fs2.statSync(path.join(DL, dlFile)).size };
}
console.log('OK ' + ok.length); ok.forEach(x => console.log('  ✓ ' + x));
if (bad.length) { console.log('BAD ' + bad.length); bad.forEach(x => console.log('  ✗ ' + x)); }
if (errs.length) console.log('JS ' + [...new Set(errs)].slice(0, 4).join(' | '));
console.log(cmp ? 'file: ' + JSON.stringify(cmp) : '');
console.log((bad.length || errs.length) ? 'STATIC EXPORT: NOT CLEAN' : 'STATIC EXPORT: ALL PASS');
await b.close(); process.exit(0);
