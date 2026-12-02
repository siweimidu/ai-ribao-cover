/* 「空白」底纹验收：编辑器 + 出图 + 三种版式 + 老底纹不受影响 */
import fs2 from 'node:fs'; import path from 'node:path';
import { launch } from 'file:///C:/Users/35238/.agents/skills/ai-daily-video/scripts/chrome.mjs';
const b = await launch(); const p = await b.newPage();
const errs = [];
p.on('pageerror', e => errs.push('PAGEERROR ' + e.message));
await p.setViewport({ width: 1600, height: 1000 });
await p.evaluateOnNewDocument(() => { try { localStorage.clear(); } catch (e) {} });
await p.goto('http://127.0.0.1:7791/index.html', { waitUntil: 'domcontentloaded' });
await p.waitForFunction('!!(window.App && App.doc)');
await new Promise(r => setTimeout(r, 1200));
const ok = [], bad = [];
const chk = (n, v, x) => (v ? ok : bad).push(n + (x ? ' · ' + x : ''));

/* 1) 面板第一格是「空白」，且可点 */
const sw = await p.evaluate(() => {
  const doc = CV.composeSkill(CV.styleById('duo'), CV.defaultContent(), '169');
  App.setDoc(doc);
  return new Promise(res => setTimeout(() => {
    const wrap = document.querySelector('.sk-bgs');
    const first = wrap && wrap.children[0];
    res({ n: wrap ? wrap.children.length : 0, cls: first ? first.className : '', title: first ? first.title : '' });
  }, 700));
});
chk('底纹面板共 11 格（空白 + 10 张）', sw.n === 11, '实际 ' + sw.n);
chk('第一格是空白按钮', /sk-bg-blank/.test(sw.cls), sw.cls + ' / ' + sw.title);

/* 2) 点空白 → 画布不铺图、露出纸色 */
const blank = await p.evaluate(async () => {
  document.querySelector('.sk-bg-blank').click();
  await new Promise(r => setTimeout(r, 600));
  const st = document.querySelector('.cv-skill');
  const bg = st.querySelector('.bg');
  return { bgField: App.doc.skill.bg,
    img: bg ? (bg.style.backgroundImage || '') : 'no-bg-el',
    stageBg: getComputedStyle(st).backgroundColor,
    layout: App.doc.skill.layout };
});
chk('sk.bg 写成 blank', blank.bgField === 'blank', String(blank.bgField));
chk('空白时不铺底纹图', blank.img === '' || blank.img === 'none', JSON.stringify(blank.img));
chk('画布露出纸黄 #efe9dc', blank.stageBg === 'rgb(239, 233, 220)', blank.stageBg);

/* 3) 三种版式的空白底色 */
const colors = await p.evaluate(async () => {
  const out = {};
  for (const id of ['duo', 'press', 'swiss2']) {
    const doc = CV.composeSkill(CV.styleById(id), CV.defaultContent(), '169');
    doc.skill.bg = 'blank';
    App.setDoc(doc);
    await new Promise(r => setTimeout(r, 450));
    out[id] = getComputedStyle(document.querySelector('.cv-skill')).backgroundColor;
  }
  return out;
});
chk('duo 空白=纸黄', colors.duo === 'rgb(239, 233, 220)', colors.duo);
chk('press 空白=纸黄', colors.press === 'rgb(239, 233, 220)', colors.press);
chk('swiss 空白=纯白', colors.swiss2 === 'rgb(255, 255, 255)', colors.swiss2);

/* 4) 出图路径：空白出图四角是纸色，不是底纹 */
const exp = await p.evaluate(async () => {
  const doc = CV.composeSkill(CV.styleById('duo'), CV.defaultContent(), '169');
  doc.skill.bg = 'blank';
  doc.skill.a.lines = ['空白底纹', '测试'];
  doc.skill.b.lines = ['第二组', '测试'];
  App.setDoc(doc);
  await new Promise(r => setTimeout(r, 500));
  const res = await fetch('api/render', { method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ doc: App.doc, name: 'blank-test', scale: 1 }) });
  const j = await res.json();
  return { ok: j && j.ok, file: j && (j.file || j.path), size: j && j.size };
});
chk('空白可出图', !!exp.ok, exp.size || JSON.stringify(exp));
const dir = path.resolve('out', 'blank'); fs2.mkdirSync(dir, { recursive: true });
if (exp.file) {
  const b2 = await launch(); const q = await b2.newPage(); await q.setContent('<html><body></body></html>');
  const px = await q.evaluate(async src => {
    const im = await new Promise(r => { const i = new Image(); i.onload = () => r(i); i.src = 'data:image/png;base64,' + src; });
    const c = document.createElement('canvas'); c.width = im.width; c.height = im.height;
    const x = c.getContext('2d'); x.drawImage(im, 0, 0);
    /* 空白底纹的判据：整张图绝大多数像素是同一个纸色（有底纹会千差万别），
       边上的白色内框是 press/duo 的版式装饰，不算底纹 */
    const d = x.getImageData(0, 0, im.width, im.height).data;
    let paper = 0, total = 0;
    const hist = new Map();
    for (let i = 0; i < d.length; i += 4 * 37) {
      const key = d[i] + ',' + d[i + 1] + ',' + d[i + 2];
      hist.set(key, (hist.get(key) || 0) + 1); total++;
      if (Math.abs(d[i] - 239) <= 2 && Math.abs(d[i + 1] - 233) <= 2 && Math.abs(d[i + 2] - 220) <= 2) paper++;
    }
    return { w: im.width, h: im.height, share: +(100 * paper / total).toFixed(1), top: [...hist.entries()].sort((a, b2) => b2[1] - a[1]).slice(0, 3) };
  }, fs2.readFileSync(path.resolve(exp.file)).toString('base64'));
  chk('出图底色=纸色且无底纹纹理', px.top[0][0] === '239,233,220' && px.share > 40, px.w + 'x' + px.h + ' 纸色占 ' + px.share + '% · 最常见色 ' + JSON.stringify(px.top));
  await b2.close();
}
/* 5) 切回真底纹仍然有效 */
const back = await p.evaluate(async () => {
  const btns = document.querySelectorAll('.sk-bg');
  btns[1].click();
  await new Promise(r => setTimeout(r, 500));
  const bg = document.querySelector('.cv-skill .bg');
  return { field: App.doc.skill.bg, img: (bg.style.backgroundImage || '').includes('.png') };
});
chk('切回真底纹恢复铺图', back.field !== 'blank' && back.img, JSON.stringify(back));

console.log('OK ' + ok.length); ok.forEach(x => console.log('  ✓ ' + x));
if (bad.length) { console.log('BAD ' + bad.length); bad.forEach(x => console.log('  ✗ ' + x)); }
if (errs.length) { console.log('JS ' + errs.length); [...new Set(errs)].slice(0,5).forEach(x=>console.log('  ! '+x)); }
console.log((bad.length||errs.length) ? 'BLANK: NOT CLEAN' : 'BLANK: ALL PASS');
await b.close(); process.exit(0);
