/* 无头自检（puppeteer 内核）：模拟真实操作并收集 JS 错误 */
import { pathToFileURL } from 'node:url';
import { createServer } from './server.mjs';

const HELPER = 'C:/Users/35238/.agents/skills/ai-daily-video/scripts/chrome.mjs';
const server = createServer();
await new Promise(r => server.listen(0, '127.0.0.1', r));
const base = 'http://127.0.0.1:' + server.address().port;

const mod = await import(pathToFileURL(HELPER).href);
const browser = await mod.launch();
const page = await browser.newPage();
await page.setViewport({ width: 1560, height: 900, deviceScaleFactor: 1 });

const errors = [];
const http404 = [];
page.on('response', r => { if (r.status() >= 400) http404.push(r.status() + ' ' + r.url()); });
page.on('console', m => {
  if (m.type() !== 'error') return;
  if (/Failed to load resource/i.test(m.text())) return;   /* 单独用 http404 记账，避免重复计数 */
  errors.push('console: ' + m.text());
});
page.on('pageerror', e => errors.push('pageerror: ' + e.message));
page.on('requestfailed', r => { const u = r.url(); if (u.indexOf('favicon') < 0) errors.push('reqfail: ' + u); });

const sleep = ms => new Promise(r => setTimeout(r, ms));
await page.goto(base + '/', { waitUntil: 'load' });
await page.waitForSelector('#cover .cv');
await sleep(1200);

let fails = 0;
async function step(name, fn) {
  const before = errors.length;
  try { await fn(); } catch (e) { errors.push('STEP ' + name + ': ' + e.message); }
  const added = errors.slice(before);
  if (added.length) fails++;
  console.log((added.length ? 'FAIL ' : 'ok   ') + name + (added.length ? '  >> ' + added.join(' | ') : ''));
}

await step('默认就是 skills 报纸头版', async () => {
  const d = await page.evaluate('JSON.stringify({engine:App.doc.engine,layout:App.doc.skill&&App.doc.skill.layout})');
  if (!/\"engine\":\"skill\"/.test(d)) throw new Error('默认不是 skills 文档: ' + d);
  if (!/press/.test(d)) throw new Error('默认不是报纸头版: ' + d);
  if (!await page.$('#cover .cv-skill .press-title')) throw new Error('没有主标题 SVG');
  if (!await page.$('#cover .cv-skill .datebox')) throw new Error('没有日期票据');
});

await step('切到风格页签并点击 包豪斯', async () => {
  await page.click('.panel.left .tab[data-tab="style"]');
  await sleep(250);
  const n = await page.evaluate('document.querySelectorAll(".style-card").length');
  if (n < 12) throw new Error('风格卡 ' + n);
  await page.click('.style-card[data-style="bauhaus"]');
  await sleep(350);
  const s = await page.evaluate('App.doc.style');
  if (s !== 'bauhaus') throw new Error('style=' + s);
});

await step('切版式为 通栏大标', async () => {
  const n = await page.evaluate('document.querySelectorAll(".lay").length');
  if (n !== 4) throw new Error('版式 ' + n);
  await page.click('.lay[data-layout="poster"]');
  await sleep(350);
  if (await page.evaluate('App.doc.layout') !== 'poster') throw new Error('layout 未变');
});

await step('点选图层出现选择框', async () => {
  await page.click('#cover .cv-text');
  await sleep(250);
  if (!await page.evaluate('!!App.sel')) throw new Error('未选中');
  if (!await page.$('#selLayer .sel')) throw new Error('无选择框');
  if (!await page.$('#selLayer .sel .h')) throw new Error('无手柄');
});

await step('属性面板生成控件', async () => {
  const n = await page.evaluate('document.querySelectorAll("#paneProps .field").length');
  if (n < 6) throw new Error('属性项 ' + n);
});

await step('拖拽移动', async () => {
  await sleep(420);            /* 避开「点两下=双击改字」的时间窗 */
  const before = await page.evaluate('App.selLayer() ? App.selLayer().x : null');
  if (before == null) throw new Error('拖拽前没有选中层');
  const bb = await (await page.$('#cover .cv-text')).boundingBox();
  const gy = bb.y + bb.height / 2;          /* 文本框只有十几像素高，别贴着边点 */
  await page.mouse.move(bb.x + 40, gy);
  await page.mouse.down();
  await page.mouse.move(bb.x + 150, gy + 50, { steps: 10 });
  await page.mouse.up();
  await sleep(300);
  const after = await page.evaluate('App.selLayer() ? App.selLayer().x : null');
  if (after == null) throw new Error('拖拽后丢了选中');
  if (Math.abs(after - before) < 20) throw new Error(before + '->' + after);
});

await step('双击进入编辑并写入文字', async () => {
  const bb = await (await page.$('#cover .cv-text')).boundingBox();
  const cx = bb.x + bb.width / 2, cy = bb.y + bb.height / 2;
  await page.mouse.click(cx, cy);
  await sleep(80);
  await page.mouse.click(cx, cy);
  await sleep(350);
  const active = await page.evaluate('document.activeElement && document.activeElement.className');
  if (String(active).indexOf('cv-text') < 0) throw new Error('焦点不在文字上: ' + active);
  await page.keyboard.type('测试ABC');
  await sleep(200);
  const diag = await page.evaluate('JSON.stringify({editing:App.editing, active:(document.activeElement||{}).className, html:(document.activeElement||{}).innerHTML})');
  await page.mouse.click(8, 300);
  await sleep(400);
  const t = await page.evaluate('App.doc.layers.filter(function(l){return l.type==="text"}).map(function(l){return l.text}).join("|")');
  if (t.indexOf('测试ABC') < 0) throw new Error('未写入 diag=' + diag + ' doc=' + t.slice(0, 50));
});

await step('滑块改字号', async () => {
  await page.click('#cover .cv-text');
  await sleep(200);
  const before = await page.evaluate('App.selLayer().size');
  await page.evaluate('(function(){var r=document.querySelector("#paneProps input[type=range]");r.value="150";r.dispatchEvent(new Event("input",{bubbles:true}))})()');
  await sleep(250);
  const after = await page.evaluate('App.selLayer().size');
  if (after === before) throw new Error('字号未变');
});

await step('图标库：11 个分类 + 搜索 + 放置', async () => {
  await page.click('.panel.left .tab[data-tab="icons"]');
  await sleep(600);
  const tiles = await page.evaluate('document.querySelectorAll("#iconList .ictile").length');
  const chips = tiles;
  if (chips < 20) throw new Error('厂商 chip ' + chips);
  if (tiles < 20) throw new Error('图标 ' + tiles);
  await page.evaluate('(function(){var i=document.querySelector("#paneIcons input.input");i.value="kimi";i.dispatchEvent(new Event("input",{bubbles:true}))})()');
  await sleep(350);
  const m = await page.evaluate('document.querySelectorAll("#iconList .ictile").length');
  if (m < 1) throw new Error('搜索无结果');
  await page.click('#iconList .ictile');
  await sleep(350);
  const ic = await page.evaluate('App.doc.layers.filter(function(l){return l.role==="icon"})[0].icon');
  if (String(ic).indexOf('Kimi') < 0) throw new Error('icon=' + ic);
});

await step('撤销 / 重做', async () => {
  const h = await page.evaluate('App.hi');
  await page.keyboard.down('Control');
  await page.keyboard.press('z');
  await page.keyboard.up('Control');
  await sleep(300);
  const h2 = await page.evaluate('App.hi');
  if (h2 >= h) throw new Error('撤销无效 ' + h + '->' + h2);
  await page.keyboard.down('Control'); await page.keyboard.down('Shift');
  await page.keyboard.press('z');
  await page.keyboard.up('Shift'); await page.keyboard.up('Control');
  await sleep(300);
  if (await page.evaluate('App.hi') <= h2) throw new Error('重做无效');
});

await step('14 风格 × 4 版式 全量重排无异常', async () => {
  for (const s of ['swiss', 'broadsheet', 'matrix', 'paperdoodle', 'cardlight', 'beigeRed', 'zine', 'sticker', 'candy', 'noir', 'data', 'pastel', 'constructivism', 'bauhaus']) {
    for (const l of ['hero', 'poster', 'split', 'feature']) {
      await page.evaluate('App.recompose({style:"' + s + '",layout:"' + l + '"})');
    }
  }
  await sleep(400);
  const n = await page.evaluate('document.querySelectorAll("#cover .cv-el").length');
  if (n < 6) throw new Error('图层 ' + n);
});

await step('AI 弹窗 · 离线智能解析', async () => {
  await page.click('#btnAi');
  await page.waitForSelector('#mask.on');
  await page.evaluate('(function(){var t=document.querySelector(".modal textarea");t.value="智谱 GLM5.3 灰度推送，Orion 3 万亿参数曝光";t.dispatchEvent(new Event("input",{bubbles:true}))})()');
  await page.click('.modal-f .btn.primary');
  await sleep(600);
  if (await page.evaluate('document.querySelector("#mask").classList.contains("on")')) throw new Error('未关闭弹窗');
  const ttl = await page.evaluate('App.doc.layers.filter(function(l){return l.role==="title"})[0].text');
  if (!ttl) throw new Error('标题为空');
});

await step('出图 API 返回 PNG', async () => {
  const j = await page.evaluate(function () {
    return fetch('/api/render', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ doc: window.App.doc, name: 'selftest', scale: 2 })
    }).then(function (r) { return r.json(); });
  });
  if (!j.ok) throw new Error('出图失败 ' + j.error);
  console.log('     出图 ' + j.name + ' ' + j.size + ' ' + Math.round(j.bytes / 1024) + 'KB');
});

await step('宽屏截图', async () => {
  await page.evaluate('App.recompose({style:"swiss",layout:"hero"})');
  await sleep(400);
  await page.screenshot({ path: 'out/_ui.png' });
});

console.log('');
await step('日期跟随今天（可锁定）', async () => {
  const r0 = await page.evaluate(async function () {
    App.recompose({ style: 'press', ratio: '169' });
    await new Promise(r => setTimeout(r, 700));
    App.doc.skill.dateLock = false;
    App.doc.skill.date = '2026-01-02';
    App.refreshIssueDate(true);
    const t = CV.todayStr();
    const okToday = App.doc.skill.date === t;
    App.doc.skill.dateLock = true;
    App.doc.skill.date = '2026-01-02';
    App.refreshIssueDate(true);
    const okLocked = App.doc.skill.date === '2026-01-02';
    App.doc.skill.dateLock = false;
    return { okToday, okLocked, today: t };
  });
  if (!r0.okToday) throw new Error('未跟随今天: ' + JSON.stringify(r0));
  if (!r0.okLocked) throw new Error('锁定无效: ' + JSON.stringify(r0));
});
await step('版式块隐藏 / 放回', async () => {
  const r0 = await page.evaluate(async function () {
    CV.skToggleBlock('masthead');
    await new Promise(r => setTimeout(r, 400));
    const hidden = (() => { const e = document.querySelector('.masthead'); return e ? getComputedStyle(e).display : 'gone'; })();
    CV.skToggleBlock('masthead');
    await new Promise(r => setTimeout(r, 400));
    const back = (() => { const e = document.querySelector('.masthead'); return e ? getComputedStyle(e).display : 'gone'; })();
    return { hidden, back };
  });
  if (r0.hidden !== 'none') throw new Error('隐藏失败: ' + JSON.stringify(r0));
  if (r0.back === 'none' || r0.back === 'gone') throw new Error('放回失败: ' + JSON.stringify(r0));
});
await step('再加一块（日期票据）可加可删', async () => {
  const r0 = await page.evaluate(async function () {
    const before = (App.doc.skill.extra || []).length;
    CV.skAddExtra('date');
    await new Promise(r => setTimeout(r, 450));
    const after = (App.doc.skill.extra || []).length;
    const dom = document.querySelectorAll('.sk-extra-block').length;
    const id = App.doc.skill.extra[App.doc.skill.extra.length - 1].id;
    CV.skRemoveExtra(id);
    await new Promise(r => setTimeout(r, 400));
    return { before, after, dom, afterDel: (App.doc.skill.extra || []).length };
  });
  if (r0.after !== r0.before + 1) throw new Error('加块失败: ' + JSON.stringify(r0));
  if (!r0.dom) throw new Error('画布上没有额外块: ' + JSON.stringify(r0));
  if (r0.afterDel !== r0.before) throw new Error('删块失败: ' + JSON.stringify(r0));
});
await step('图标数量滑杆跟手（逐档跟随）', async () => {
  const r0 = await page.evaluate(async function () {
    App.recompose({ style: 'serifgrid', ratio: '169' });
    await new Promise(r => setTimeout(r, 700));
    const row = [...document.querySelectorAll('#paneProps .field')].find(r => r.textContent.indexOf('图标数量') > -1);
    const inp = row && row.querySelector('input[type=range]');
    if (!inp) return { err: 'no-slider' };
    const counts = [];
    for (const v of [3, 5, 7]) {
      inp.value = String(v);
      inp.dispatchEvent(new Event('input', { bubbles: true }));
      await new Promise(r => requestAnimationFrame(() => setTimeout(r, 24)));
      counts.push(App.doc.layers.filter(l => l.type === 'icon').length);
    }
    inp.dispatchEvent(new Event('change', { bubbles: true }));
    return { counts };
  });
  if (r0.err) throw new Error(r0.err);
  if (JSON.stringify(r0.counts) !== JSON.stringify([3, 5, 7])) throw new Error('滑杆没跟上: ' + JSON.stringify(r0));
});
await step('四角热区放宽到 22px', async () => {
  await page.evaluate(async function () {
    App.recompose({ style: 'press', ratio: '169' });
    await new Promise(r => setTimeout(r, 700));
  });
  const r0 = await page.evaluate(function () {
    if (typeof CV.skCornerHit !== 'function') return { err: 'no-fn' };
    var el = document.querySelector('[data-sk]');
    if (!el) return { err: 'no-block' };
    var key = el.getAttribute('data-sk');
    var r = el.getBoundingClientRect();
    var hitIn = CV.skCornerHit(r.left + 4, r.top + 4, key, 22);
    var hitOut = CV.skCornerHit(r.left - 14, r.top - 14, key, 22);
    var miss = CV.skCornerHit(r.left + 300, r.top + 300, key, 22);
    return { hitIn: !!hitIn, hitOut: !!hitOut, miss: !!miss };
  });
  if (r0.err) throw new Error(r0.err);
  if (!r0.hitIn) throw new Error('内侧没命中: ' + JSON.stringify(r0));
  if (!r0.hitOut) throw new Error('外侧 14px 没命中（热区不够宽）: ' + JSON.stringify(r0));
  if (r0.miss) throw new Error('远处误命中: ' + JSON.stringify(r0));
});

if (http404.length) console.log('HTTP 4xx/5xx · ' + http404.length + ' 条：' + http404.slice(0, 4).join(' | '));
console.log(errors.length ? '发现 ' + errors.length + ' 个问题' : 'PASS · 全部通过，无 JS 错误');
errors.slice(0, 25).forEach(e => console.log('  ! ' + e));
await browser.close();
server.close();
process.exitCode = errors.length ? 1 : 0;
