/* 对拍矩阵：press/swiss × 7 画幅，逐像素比 skills 真源 vs 站点（自己算，不依赖第三方） */
import fs from 'node:fs'; import path from 'node:path'; import http from 'node:http';
import { launch } from 'file:///C:/Users/35238/.agents/skills/ai-daily-video/scripts/chrome.mjs';
const SKILL = path.resolve('C:/Users/35238/Documents/deepseek-harness/default-workspace/_cover_skill');
const MIME={'.html':'text/html','.css':'text/css','.js':'text/javascript','.png':'image/png','.ttf':'font/ttf','.json':'application/json'};
function serve(root){ root = path.resolve(root); return new Promise(res=>{ const s=http.createServer((req,resp)=>{
  let rel=decodeURIComponent((req.url||'/').split('?')[0]); if(rel==='/')rel='/template.html';
  const f=path.resolve(path.join(root, rel));
  if(!f.startsWith(root)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){resp.writeHead(404);resp.end('x');return;}
  resp.writeHead(200,{'content-type':MIME[path.extname(f).toLowerCase()]||'application/octet-stream'}); fs.createReadStream(f).pipe(resp);});
  s.listen(0,'127.0.0.1',()=>res({s, port:s.address().port})); }); }

const NATIVE = { '169':[1920,1080], '916':[1080,1920], '43':[1440,1080], '11':[1080,1080], '34':[1080,1440], '1610':[1920,1200], '67':[1080,1260] };
const SITE_RATIO = { '169':'169','916':'916','43':'43','11':'square','34':'34','1610':'1610','67':'67' };
const ICONS = ['OpenAI/OpenAI/symbol-color','Anthropic/Claude/symbol-color','Google/Gemini/symbol-color',
  'DeepSeek/DeepSeek/symbol-color','月之暗面/Kimi/symbol-color','智谱 AI/智谱 AI/symbol-color',
  'MiniMax/MiniMax/symbol-color','阿里通义/Qwen/appicon','xAI/Grok/symbol-color'];
const BASE = { icon:'智谱 AI/智谱 AI/symbol-color', icons:ICONS, iconCount:9, date:'2026-11-20', issue:561,
  header:'AI日报 | 第 561 期', titleLines:['GLM5.3','灰度推送'], title:'GLM5.3\n灰度推送',
  brand:'智谱 AI', product:'灰度推送', kicker:'AI 日报 · 新鲜事第一时间', tone:'#2f62ff' };

const A = await serve(SKILL), B = await serve('.');
const b = await launch();
const dir = path.resolve('out','parity','matrix'); fs.mkdirSync(dir,{recursive:true});

async function shoot(url, before, setup, file, size) {
  const p = await b.newPage();
  await p.setViewport({ width: size[0], height: size[1], deviceScaleFactor: 1 });
  if (before) await before(p);
  await p.goto(url, { waitUntil: 'networkidle2' });
  await p.evaluate(() => (document.fonts ? document.fonts.ready : null));
  await setup(p);
  await new Promise(r => setTimeout(r, 500));
  const box = await p.evaluate(() => {
    const e = document.querySelector('.cv-skill-root') || document.getElementById('stage');
    const r = e.getBoundingClientRect();
    return { x: Math.round(r.left), y: Math.round(r.top), width: Math.round(r.width), height: Math.round(r.height) };
  });
  await p.screenshot({ path: file, clip: box });
  await p.close();
  return box;
}

const cases = [];
for (const layout of ['press','swiss']) for (const ratio of ['169','43','916','34','1610','67','11']) cases.push([layout, ratio]);

const rows = [];
for (const [layout, ratio] of cases) {
  const size = NATIVE[ratio];
  const data = Object.assign({}, BASE, { layout, ratio, bg: layout === 'press' ? '17-skeuomorphism' : '16-flat',
    gradientTone: layout === 'swiss' ? '#2f62ff' : undefined });
  const refFile = path.join(dir, layout+'-'+ratio+'-ref.png');
  const siteFile = path.join(dir, layout+'-'+ratio+'-site.png');
  const doc = { v:1, engine:'skill', w:size[0], h:size[1], ratio:SITE_RATIO[ratio], style: layout==='press'?'press':'swiss2',
    layout, bg:'#fff', tokens:{}, content:{}, layers:[],
    skill:{ layout, ratio, title:data.titleLines.join('\n'), brand:data.brand, product:data.product, kicker:data.kicker,
      date:data.date, issue:data.issue, header:data.header, icon:data.icon, icons:data.icons, iconCount:data.iconCount,
      bg:data.bg, tone:data.tone, gradientTone:data.gradientTone, off:{} } };
  const b1 = await shoot('http://127.0.0.1:'+A.port+'/template.html', null, async p => { await p.evaluate(d => window.renderCover(d), data); }, refFile, size);
  const b2 = await shoot('http://127.0.0.1:'+B.port+'/render.html', async p => { await p.evaluateOnNewDocument(d => { window.__DOC__ = d; }, doc); }, async () => {}, siteFile, size);
  rows.push({ layout, ratio, ref: b1, site: b2 });
}
// 用一页 canvas 批量比对
const p = await b.newPage();
await p.setContent('<html><body></body></html>');
const stats = await p.evaluate(async (rows) => {
  const load = src => new Promise(res => { const i = new Image(); i.onload = () => res(i); i.src = src; });
  const out = [];
  for (const r of rows) {
    const a = await load(r.refB64), bb = await load(r.siteB64);
    const w = Math.min(a.width, bb.width), h = Math.min(a.height, bb.height);
    const mk = im => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.drawImage(im,0,0); return x.getImageData(0,0,w,h); };
    const da = mk(a), db = mk(bb);
    let over = 0, sum = 0;
    for (let i = 0; i < da.data.length; i += 4) {
      const dr = Math.abs(da.data[i]-db.data[i]), dg = Math.abs(da.data[i+1]-db.data[i+1]), dbl = Math.abs(da.data[i+2]-db.data[i+2]);
      sum += (dr+dg+dbl)/3;
      if (Math.max(dr,dg,dbl) > 16) over++;
    }
    out.push({ over: +(100*over/(w*h)).toFixed(2), mean: +(sum/(w*h)).toFixed(2), w, h });
  }
  return out;
}, rows.map(r => ({ refB64: 'data:image/png;base64,' + fs.readFileSync(path.join(dir, r.layout+'-'+r.ratio+'-ref.png')).toString('base64'),
                     siteB64: 'data:image/png;base64,' + fs.readFileSync(path.join(dir, r.layout+'-'+r.ratio+'-site.png')).toString('base64') })));
let bad = 0;
console.log('layout  ratio  尺寸       不一致%   平均差');
for (let i = 0; i < rows.length; i++) {
  const s = stats[i];
  const flag = s.over > 0.5 ? '  <<< 差异' : '';
  if (s.over > 0.5) bad++;
  console.log((rows[i].layout+'      ').slice(0,8) + (rows[i].ratio+'     ').slice(0,7) + (s.w+'×'+s.h+'          ').slice(0,10) + String(s.over).padStart(6) + '   ' + String(s.mean).padStart(6) + flag);
}
console.log(bad === 0 ? 'ALL PIXEL-IDENTICAL' : ('CASES WITH DIFF: ' + bad));
await b.close(); A.s.close(); B.s.close(); process.exit(0);
