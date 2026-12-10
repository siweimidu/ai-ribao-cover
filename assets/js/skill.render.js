/* 生成文件，勿手改：node tools/sync-skill.mjs 从 cover-studio skills 重新生成 */
const stage = window.__SKSTAGE || document.getElementById('stage');
const PUB = [
  'OpenAI/OpenAI/symbol-color','Anthropic/Claude/symbol-color','Google/Gemini/symbol-color',
  'DeepSeek/DeepSeek/symbol-color','月之暗面/Kimi/symbol-color','阿里通义/Qwen/symbol-color',
  'MiniMax/MiniMax/symbol-color','智谱 AI/智谱 AI/symbol-color','xAI/Grok/symbol-color',
  'Meta/Meta AI/symbol-color','Mistral AI/Mistral AI/symbol-color','Perplexity/Perplexity/symbol-color',
  '字节跳动/Seedance/symbol-color','Google/Google DeepMind/symbol-color','OpenAI/ChatGPT/appicon'
];
const RINGS = ['#1f6bff','#1f6bff','#1f6bff','#1f6bff','#1f6bff','#1f6bff','#1f6bff','#1f6bff','#1f6bff'];
const ICON_COLORS = {
  'OpenAI/OpenAI/symbol-color': '#000000',
  'OpenAI/OpenAI/symbol-black': '#000000',
  'OpenAI/ChatGPT/appicon': '#000000',
  'Anthropic/Claude/symbol-color': '#c15f3c',
  'Anthropic/Anthropic/symbol-color': '#c15f3c',
  'Google/Gemini/symbol-color': '#2f6bff',
  'Google/Google DeepMind/symbol-color': '#2f6bff',
  'DeepSeek/DeepSeek/symbol-color': '#4d6bfe',
  '月之暗面/Kimi/symbol-color': '#000000',
  '月之暗面/Kimi/appicon': '#000000',
  '阿里通义/Qwen/symbol-color': '#245bff',
  '阿里通义/Qwen/appicon': '#6b4dff',
  'MiniMax/MiniMax/symbol-color': '#ff4d6a',
  '智谱 AI/智谱 AI/symbol-color': '#2f62ff',
  '智谱 AI/ChatGLM/symbol-color': '#2f62ff',
  'xAI/Grok/symbol-color': '#000000',
  'Meta/Meta AI/symbol-color': '#0081fb',
  'Mistral AI/Mistral AI/symbol-color': '#ff7000',
  'Perplexity/Perplexity/symbol-color': '#20b8cd',
  '字节跳动/Seedance/symbol-color': '#1e6fff',
  '阿里通义/Qoder/appicon': '#10b981',
  '阿里通义/Qoder/symbol-color': '#10b981'
};
function ringColorFor(icon){ return ICON_COLORS[icon] || '#1f6bff'; }
function gradientColorFor(icon){
  const c = ringColorFor(icon);
  return (c === '#000000' || c === '#111111') ? '#5a5a5a' : c;
}
function hexToRgba(hex, alpha){
  const h = String(hex || '#2f6bff').replace('#','');
  const n = h.length === 3 ? h.split('').map(c => c + c).join('') : h;
  const r = parseInt(n.slice(0,2),16), g = parseInt(n.slice(2,4),16), b = parseInt(n.slice(4,6),16);
  return `rgba(${r},${g},${b},${alpha})`;
}
const FONT = '"MiSans Heavy","Microsoft YaHei",sans-serif';

function iconUrl(p){ return /^data:/i.test(String(p)) ? String(p) : encodeURI('assets/icons/' + String(p).replace('#','/') + '.png'); }
function measure(text, size){
  const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('width','3200'); svg.setAttribute('height', String(Math.ceil(size * 2)));
  svg.style.cssText = 'position:absolute;left:-9999px;top:0;visibility:hidden;';
  const t = document.createElementNS('http://www.w3.org/2000/svg','text');
  t.setAttribute('x','0'); t.setAttribute('y', String(Math.round(size)));
  t.setAttribute('font-family','MiSans Heavy'); t.setAttribute('font-weight','900');
  t.setAttribute('font-size', String(size)); t.setAttribute('letter-spacing','0');
  t.textContent = String(text || '');
  svg.appendChild(t); document.body.appendChild(svg);
  const w = t.getBBox().width;
  svg.remove();
  return w;
}
function fitSize(text, maxW, base){
  const w = measure(text, base);
  return Math.max(48, Math.min(base, base * maxW / Math.max(1,w)));
}
function esc(s){ return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }

const ICON_PATTERNS = {
  1: [[0, 0]],
  2: [[0, 0], [1, 0]],
  3: [[-0.537, -0.31], [0.537, -0.31], [0, 0.62]],
  4: [[0, 0], [1, 0], [0, 1], [1, 1]],
  5: [[0, 0], [1, 0], [0.5, 1], [0, 2], [1, 2]],
  6: [[0, 0], [1, 0], [0, 1], [1, 1], [0, 2], [1, 2]],
  7: [[0, 0], [1, 0], [2, 0], [1, 1], [0, 2], [1, 2], [2, 2]],
  8: [[0, 0], [1, 0], [2, 0], [0.5, 1], [1.5, 1], [0, 2], [1, 2], [2, 2]],
  9: [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1], [0, 2], [1, 2], [2, 2]]
};
const ICON_SIZES = { 1: 250, 2: 260, 3: 270, 4: 270, 5: 220, 6: 205, 7: 185, 8: 175, 9: 190 };

function buildIconPattern(items, ratio){
  const n = items.length;
  const pattern = ICON_PATTERNS[n] || ICON_PATTERNS[9];
  const d = Math.round((ICON_SIZES[n] || 180) * (ratio === '11' ? 0.72 : ratio === '67' ? 0.85 : 1));
  const gap = Math.round(d * 0.06);
  const cols = pattern.map(p => p[0]), rows = pattern.map(p => p[1]);
  const minX = Math.min(...cols), maxX = Math.max(...cols);
  const minY = Math.min(...rows), maxY = Math.max(...rows);
  const width = (maxX - minX + 1) * d + (maxX - minX) * gap;
  const height = (maxY - minY + 1) * d + (maxY - minY) * gap;
  const g = document.createElement('div');
  g.className = 'icon-pattern';
  g.style.width = width + 'px';
  g.style.height = height + 'px';
  if (ratio === '916') {
    g.style.right = '54px';
    g.style.top = Math.round(1300 - height / 2) + 'px';
  } else if (ratio === '43') {
    g.style.right = '38px';
    g.style.top = Math.round(540 - height / 2) + 'px';
  } else if (ratio === '11') {
    g.style.right = '36px';
    g.style.top = Math.round(560 - height / 2) + 'px';
  } else if (ratio === '34') {
    g.style.right = '54px';
    g.style.top = Math.round(1080 - height / 2) + 'px';
  } else if (ratio === '1610') {
    g.style.right = '48px';
    g.style.top = Math.round(600 - height / 2) + 'px';
  } else if (ratio === '67') {
    g.style.right = '50px';
    g.style.top = Math.round(970 - height / 2) + 'px';
  } else {
    g.style.right = '48px';
    g.style.top = Math.round(540 - height / 2) + 'px';
  }
  items.forEach((ic, i) => {
    const [cx, cy] = pattern[i] || [0, 0];
    const b = document.createElement('div');
    b.className = 'badge';
    b.style.width = d + 'px';
    b.style.height = d + 'px';
    b.style.left = ((cx - minX) * (d + gap)) + 'px';
    b.style.top = ((cy - minY) * (d + gap)) + 'px';
    b.style.border = 'calc(' + d + 'px * 0.028) solid ' + ringColorFor(ic);
    const img = document.createElement('img');
    img.src = iconUrl(ic);
    img.alt = '';
    b.appendChild(img);
    g.appendChild(b);
  });
  return g;
}

function parseDate(d){
  const m = String(d).match(/^(\d{4})[.\-/]?(\d{1,2})[.\-/]?(\d{1,2})$/);
  if(!m) return [String(d).slice(0,4), String(d).slice(4)];
  return [m[1], m[2].padStart(2,'0') + '-' + m[3].padStart(2,'0')];
}

/* ---------- duo：每组标题的行文本 ----------
   取值顺序：a.lines / a.title / a.titleLines。**按用户给的行照排**，不自动折行
   （要折行由 tune.wrap='auto' 显式开启）；最多三行，超出截断。 */
function duoLines(side){
  if (!side) return ['', ''];
  const raw = Array.isArray(side.lines) ? side.lines
    : Array.isArray(side.title) ? side.title
    : (typeof side.lines === 'string' ? side.lines
    : (typeof side.title === 'string' ? side.title : ''));
  let lines = (Array.isArray(raw) ? raw : [raw]).map(s => String(s).trim()).filter(Boolean);
  if (lines.length > 3) { console.warn('duo 标题超过三行，已截断：' + lines.length); lines = lines.slice(0, 3); }
  while (lines.length < 2) lines.push('');
  return lines;
}
/* 单行 → 两行：优先在正中附近的空格断开；没有空格时取离中点最近、
   且**不切断英文/数字/小数点串**的位置（"GLM5.3灰度推送" 只能断成 "GLM5.3|灰度推送"） */
function splitTwo(s){
  const t = String(s).trim();
  if (t.length < 9) return [t];
  const isTok = ch => /[A-Za-z0-9.\-]/.test(ch);
  const mid = Math.ceil(t.length / 2);
  const cut2 = c => { const a = t.slice(0, c).trim(), b = t.slice(c).trim(); return b ? [a, b] : [a]; };
  let cut = -1, best = 1e9;
  for (let i = 1; i < t.length; i++) {
    if (!/\s/.test(t[i])) continue;
    const d = Math.abs(i - mid);
    if (d < best) { best = d; cut = i; }
  }
  if (cut > 0 && best <= Math.ceil(t.length * 0.3)) return cut2(cut);
  let bCut = -1, bScore = 1e9;
  for (let i = 1; i < t.length; i++) {
    if (isTok(t[i - 1]) && isTok(t[i])) continue;          /* 不许切开 GLM5.3 / GPT-6 这类 token */
    const d = Math.abs(i - mid);
    const soft = /[，。、！？：；,.!?:;）》】\s]/.test(t[i - 1]) ? 2.5 : 0;
    const score = d - soft;
    if (score < bScore) { bScore = score; bCut = i; }
  }
  return cut2(bCut > 0 ? bCut : mid);
}

/* swiss 的行距后置处理：元素已在文档里时才能量到真实位置 */
function applySwissLineH(stageEl, lH) {
  if (!stageEl || !(lH > 0) || lH === 1) return false;
  const brand = stageEl.querySelector('.swiss-brand');
  const list = ['.swiss-product', '.swiss-rule', '.swiss-kicker'].map(s => stageEl.querySelector(s));
  if (!brand || !list[0]) return false;
  const sr = stageEl.getBoundingClientRect();
  const k = (stageEl.offsetWidth ? sr.width / stageEl.offsetWidth : 1) || 1;
  const localTop = e => (e.getBoundingClientRect().top - sr.top) / k;
  const bTop = localTop(brand);
  list.forEach(e => {
    if (!e) return;
    const cur = parseFloat(getComputedStyle(e).top);
    const d = localTop(e) - bTop;
    if (!isFinite(cur) || !isFinite(d)) return;
    e.style.top = (cur + d * (lH - 1)) + 'px';
  });
  return true;
}
if (typeof window !== 'undefined') window.applySwissLineH = applySwissLineH;

/* 标题三色可调：字色 fill、内层描边 strokeFrontColor、外圈色 strokeHaloColor */
function applyTitleColors(svg, T) {
  if (!svg || !T) return;
  var f = svg.querySelectorAll('text.front'), h = svg.querySelectorAll('text.halo');
  if (T.fill) [].forEach.call(f, function (t) { t.style.fill = T.fill; });
  if (T.strokeFrontColor) [].forEach.call(f, function (t) { t.style.stroke = T.strokeFrontColor; });
  if (T.strokeHaloColor) [].forEach.call(h, function (t) { t.style.stroke = T.strokeHaloColor; t.style.fill = T.strokeHaloColor; });
}

const RATIO_SIZES = { '169': [1920, 1080], '916': [1080, 1920], '43': [1440, 1080], '11': [1080, 1080], '34': [1080, 1440], '1610': [1920, 1200], '67': [1080, 1260] };

function renderCover(data){
  const ratio = data.ratio || '169';
  const [cw, ch] = RATIO_SIZES[ratio] || RATIO_SIZES['169'];
  stage.className = 'layout-' + data.layout + ' ratio-' + ratio;
  stage.style.width = cw + 'px';
  stage.style.height = ch + 'px';
  stage.innerHTML = '';

  const bg = document.createElement('div');
  bg.className = 'bg';
  /* bg='blank'：不铺底纹，只留画布纸色（press/duo 纸黄，swiss 纯白） */
  if (data.bg === 'blank' || data.bg === 'none' || data.bg === '') {
    stage.style.background = data.bgColor || (data.layout === 'swiss' ? '#ffffff' : '#efe9dc');
  } else {
    bg.style.backgroundImage = data.__bgData
      ? `url("${data.__bgData}")`
      : `url("${encodeURI('assets/backgrounds/' + data.bg + '.png')}")`;
  }
  if (data.bgOpacity != null && data.bgOpacity !== '') {
    bg.style.opacity = String(Math.max(0, Math.min(1, Number(data.bgOpacity))));
  }
  stage.appendChild(bg);

  const primaryIcon = data.icon;
  if(data.layout === 'swiss'){
    const tone = data.gradientTone || gradientColorFor(primaryIcon) || data.tone || '#2f6bff';
    const grad = document.createElement('div');
    grad.className = 'swiss-grad';
    grad.style.background = `radial-gradient(88% 88% at 50% 50%, #ffffff 0%, #ffffff 44%, rgba(255,255,255,0) 100%), linear-gradient(45deg, ${hexToRgba(tone,.40)} 0%, ${hexToRgba(tone,.12)} 24%, #ffffff 50%, #ffffff 62%, ${hexToRgba(tone,.11)} 78%, ${hexToRgba(tone,.34)} 100%)`;
    stage.appendChild(grad);
  } else {
    const veil = document.createElement('div');
    veil.className = 'veil';
    stage.appendChild(veil);
    const e = document.createElement('div'); e.className='edge'; stage.appendChild(e);
  }

  // header：press 用新的橙色日期票据样式，swiss 用手绘框样式
  const head = document.createElement('div');
  head.className = 'header';
  const [y, md] = parseDate(data.date);
  head.innerHTML = `
    <div class="datebox">
      <svg viewBox="0 0 250 146" aria-hidden="true">
        <path d="M12 22 L231 9 L241 124 L26 137 Z" fill="none" stroke="#e8612a" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" opacity=".95"/>
        <path d="M8 31 L236 18" fill="none" stroke="#f08a4c" stroke-width="4" stroke-linecap="round" opacity=".8"/>
        <path d="M22 131 L228 120" fill="none" stroke="#f08a4c" stroke-width="3" stroke-linecap="round" opacity=".7"/>
      </svg>
      <div class="date-text">${esc(y)}<br>${esc(md)}</div>
    </div>`;
  stage.appendChild(head);

  const mast = document.createElementNS('http://www.w3.org/2000/svg','svg');
  mast.setAttribute('class','masthead');
  mast.setAttribute('width','1500'); mast.setAttribute('height','210'); mast.setAttribute('viewBox','0 0 1500 210');
  const lineH = Number(data.lineH) > 0 ? Number(data.lineH) : 1;
  const headTxt = data.header || ('AI日报 | ' + data.issue);
  const isVertical = ratio === '916';
  const is43 = ratio === '43';
  const is11 = ratio === '11';
  const is34 = ratio === '34';
  const is1610 = ratio === '1610';
  const is67 = ratio === '67';
  const mfs = isVertical
    ? fitSize(headTxt, 700, 96)
    : is43
      ? fitSize(headTxt, 1050, 128)
      : is11
        ? fitSize(headTxt, 760, 108)
        : is34
          ? fitSize(headTxt, 740, 105)
          : is67
            ? fitSize(headTxt, 740, 105)
            : ((data.layout === 'press' || data.layout === 'duo') ? fitSize(headTxt, 1310, 155) : fitSize(headTxt, 1090, 140));
  const mt = document.createElementNS('http://www.w3.org/2000/svg','text');
  mt.setAttribute('x','4'); mt.setAttribute('y', String(Math.round(mfs * 1.16))); mt.setAttribute('font-size', String(Math.round(mfs)));
  mt.textContent = headTxt;
  mast.appendChild(mt); stage.appendChild(mast);
  window.__last = { masthead: Math.round(mfs), mastWidth: Math.round(measure(headTxt, mfs)), header: headTxt };

  // icon pool：data.icons 的长度决定圆阵数量；未提供时默认 9 个，不足时从 PUB 补足。
  const explicitCount = Array.isArray(data.icons) ? data.icons.length + 1 : 0;
  const iconCount = Math.max(1, Math.min(9, Number(data.iconCount || explicitCount || 9)));
  const pool = [];
  const primary = data.icon;
  pool.push(primary);
  (data.icons || []).forEach(x => { if(!pool.includes(x)) pool.push(x); });
  PUB.forEach(x => { if(!pool.includes(x) && pool.length < iconCount) pool.push(x); });
  const iconItems = pool.slice(0, iconCount);

  if(data.layout === 'press'){
    const hero = document.createElement('img');
    hero.className = 'hero-icon'; hero.src = iconUrl(data.heroIcon || primary); hero.alt='';
    stage.appendChild(hero);

    let lines = (data.titleLines || [data.title || '']).slice();
    const maxW = isVertical ? 930 : is43 ? 720 : is11 ? 960 : (is34 || is67) ? 900 : 1160;
    const base = isVertical ? 210 : is43 ? 220 : is11 ? 190 : (is34 || is67) ? 200 : 270;
    /* 行距：1 = 真源；用户可在面板里调（写进 data.lineH）
       注意：定字号只按真源行距 1.02 算，行距只影响行与行的步进，两者不互相抵消 */
    const gapK0 = 1.02;
    const lineH = Number(data.lineH) > 0 ? Number(data.lineH) : 1;
    const gapK = gapK0 * lineH;
    const maxBlock = isVertical ? 900 : is43 ? 600 : is11 ? 380 : is34 ? 500 : is67 ? 460 : 580;
    const calcTitleSize = (arr) => {
      let s = base;
      arr.forEach(l => { s = Math.min(s, fitSize(l, maxW, base)); });
      return Math.min(s, maxBlock / (arr.length * gapK0));
    };
    let size = calcTitleSize(lines);
    /* 两行被压得太小时，允许把最长的一行拆成两行，变成 3 行大字。 */
    if (lines.length === 2 && size < 130) {
      const widths = lines.map((l, i) => ({ i, w: measure(l, base) })).sort((a, b) => b.w - a.w);
      const idx = widths[0].i;
      const parts = String(lines[idx]).split(/\s+/).filter(Boolean);
      if (parts.length > 1) {
        lines = [...lines.slice(0, idx), parts[0], parts.slice(1).join(' '), ...lines.slice(idx + 1)].slice(0, 3);
        size = calcTitleSize(lines);
      }
    }
    const totalH = lines.length * size * gapK;   /* lineH=1 时与真源逐像素一致 */
    const top = (isVertical ? 1380 : is43 ? 560 : is11 ? 780 : is34 ? 1080 : is67 ? 970 : is1610 ? 620 : 570) - totalH / 2;
    const titleW = isVertical ? 960 : is43 ? 780 : is11 ? 1000 : (is34 || is67) ? 940 : 1050;
    const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
    svg.setAttribute('class','press-title');
    svg.style.top = top + 'px';
    svg.setAttribute('width', titleW); svg.setAttribute('height', Math.ceil(totalH + size));
    svg.setAttribute('viewBox', `0 0 ${titleW} ${Math.ceil(totalH + size)}`);
    lines.forEach((line, i) => {
      const yBase = size * .94 + i * size * gapK + size * .18;
      ['halo','shadow','front'].forEach(kind => {
        const t = document.createElementNS('http://www.w3.org/2000/svg','text');
        t.setAttribute('x', kind === 'shadow' ? 10 : 2);
        t.setAttribute('y', yBase + (kind === 'shadow' ? 12 : 0));
        t.setAttribute('font-size', size);
        t.setAttribute('class', kind);
        t.setAttribute('stroke-width', kind === 'halo' ? Math.max(14, size * .15) : Math.max(10, size * .105));
        t.textContent = line;
        svg.appendChild(t);
      });
    });
    stage.appendChild(svg);
    applyTitleColors(svg, data.tune || {});
    window.__last.titleSize = Math.round(size); window.__last.titleLines = lines;
  } else if (data.layout === 'duo') {
    /* 版式：报头一条（水平居中）+ 上下等分两组，满版。每组 2–3 行。
       字号两组统一；装不下时改断行，绝不挤压字形。衬底默认不加。 */
    const T = Object.assign({
      headFrac: .170, marginBottom: .014, leftFrac: .018, iconH: .400, iconMaxW: .250,
      gapFrac: .022, rightFrac: .030, gapK: 1.18,
      strokeFront: .16, strokeHalo: .10,
      wrap: 'never',     // never：按用户给的行照排（默认）| auto：装不下时自动折两行 | always
      plate: 'none'      // 默认不加衬底；可选 paper|white|ink|mist|sepia 或 #rrggbb
    }, data.tune || {});
    const gapK = T.gapK * (Number(data.lineH) > 0 ? Number(data.lineH) : 1);
    const iconSize = Math.round(Math.min(ch * T.iconH, cw * T.iconMaxW));
    const iconX = Math.round(cw * T.leftFrac);
    const textLeft = Math.round(iconX + iconSize + cw * T.gapFrac);
    const textW = Math.round(cw * (1 - T.rightFrac) - textLeft);
    /* 报头在文档坐标里固定约 210px 高（顶部约 20px），标题带从它下方起，避免大标题压报头 */
    const bandTop = Math.max(Math.round(ch * T.headFrac), 236);
    const bandBot = Math.round(ch * (1 - T.marginBottom));
    const bandH = (bandBot - bandTop) / 2;
    const rowY = [Math.round(bandTop + bandH / 2), Math.round(bandBot - bandH / 2)];
    const perFontOf = (line) => Math.max(1, measure(line, 1000) / 1000);
    const blockPer = (lines) => {
      const w = lines.filter(Boolean).map(perFontOf);
      return w.length ? Math.max.apply(null, w) : 1;
    };
    const joinText = (lines) => {
      let out = '';
      lines.filter(Boolean).forEach((l, i) => {
        if (i && /[A-Za-z0-9]/.test(out.slice(-1)) !== /[A-Za-z0-9]/.test(l.charAt(0))) out += ' ';
        out += l.trim();
      });
      return out;
    };
    const splitBalanced = (text) => {
      const t = String(text).trim();
      if (t.length < 5) return [t, ''];
      let best = null;
      for (let i = 1; i < t.length; i++) {
        const p = t.slice(0, i), q = t.slice(i);
        if (!p.trim() || !q.trim()) continue;
        if (/[A-Za-z0-9.\-]/.test(p.slice(-1)) && /[A-Za-z0-9.\-]/.test(q.charAt(0))) continue;
        const w = Math.max(measure(p, 100), measure(q, 100));
        const soft = /[\s，。、！？：；,.!?:;）》】]/.test(p.slice(-1)) ? 1 : 1.28;
        const score = w * soft;
        if (!best || score < best.score) best = { score, lines: [p.trim(), q.trim()] };
      }
      return best ? best.lines : [t, ''];
    };
    const sides = [data.a, data.b].map((side, i) => {
      const lines = duoLines(side);
      return {
        icon: (side && side.icon) || (i === 0 ? primary : (iconItems[1] || primary)),
        lines,
        bal: splitBalanced(joinText(lines))
      };
    });
    /* 一行能放下就别硬拆两行：合并后仍能以较大字号排一行时，就用一行 */
    sides.forEach(sd => {
      if (sd.lines.filter(Boolean).length > 1) {
        const merged = joinText(sd.lines);
        if (merged && textW / perFontOf(merged) >= 70) sd.lines = [merged];
      }
    });
    const fitOf = (lines) => textW / blockPer(lines);
    let pick = 0;
    if (T.wrap === 'always') pick = 3;
    else if (T.wrap !== 'never') {
      let bestF = -1;
      for (let mask = 0; mask < 4; mask++) {
        const f0 = fitOf((mask & 1) ? sides[0].bal : sides[0].lines) * ((mask & 1) ? .80 : 1);
        const f1 = fitOf((mask & 2) ? sides[1].bal : sides[1].lines) * ((mask & 2) ? .80 : 1);
        const fv = Math.min(f0, f1);
        if (fv > bestF) { bestF = fv; pick = mask; }
      }
    }
    sides.forEach((sd, i) => { sd.final = (pick & (1 << i)) ? sd.bal : sd.lines; });
    const nMax = Math.max.apply(null, sides.map(sd => sd.final.length));
    /* 定字号按真源行距（T.gapK）算，真正的行距只在这里之后的排版上生效 */
    let size = Math.min(
      textW / Math.max.apply(null, sides.map(sd => blockPer(sd.final))),
      (bandH * .96) / ((nMax - 1) * T.gapK + 1.0)
    );
    size = Math.max(40, Math.floor(size));
    if (T.maxSize) size = Math.max(40, Math.min(size, T.maxSize));
    const PLATE = {
      paper: { c: '255,250,238', a: .88 }, white: { c: '255,255,255', a: .90 },
      ink: { c: '22,19,16', a: .62 }, mist: { c: '198,214,232', a: .86 },
      sepia: { c: '74,52,32', a: .58 }, none: null
    };
    const plateSpec = (() => {
      const v = T.plate;
      if (v === 'none' || v == null) return null;
      if (PLATE[v]) return { c: PLATE[v].c, a: T.plateAlpha != null ? T.plateAlpha : PLATE[v].a };
      const m = /^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(String(v).trim());
      if (!m) return null;
      return { c: parseInt(m[1],16) + ',' + parseInt(m[2],16) + ',' + parseInt(m[3],16), a: T.plateAlpha != null ? T.plateAlpha : .75 };
    })();
    sides.forEach((side, i) => {
      const img = document.createElement('img');
      img.className = 'duo-icon'; img.src = iconUrl(side.icon); img.alt = '';
      img.style.width = iconSize + 'px';
      img.style.height = iconSize + 'px';
      img.style.left = iconX + 'px';
      img.style.top = Math.round(rowY[i] - iconSize / 2) + 'px';
      stage.appendChild(img);
    });
    const madeSvg = [];
    const drawAll = (sz) => {
      madeSvg.forEach(n => n.remove());
      madeSvg.length = 0;
      const padX = Math.round(sz * .30);
      const padY = Math.round(sz * .26);
      let maxRealW = 0;
      sides.forEach((side, i) => {
        const blockH = Math.ceil((side.final.length - 1) * sz * gapK + sz * 1.0);
        let maxW = 0;
        side.final.forEach(l => { if (l) maxW = Math.max(maxW, measure(l, sz)); });
        maxW = Math.max(maxW, sz * 2);
        const plateLeft = Math.max(iconX + iconSize + 18, textLeft - padX);
        const svgW = Math.round(textLeft - plateLeft + maxW + padX);
        const svgH = Math.round(blockH + padY * 2);
        const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
        svg.setAttribute('class','duo-title');
        svg.style.left = plateLeft + 'px';
        svg.style.top = Math.round(rowY[i] - svgH / 2) + 'px';
        svg.setAttribute('width', svgW);
        svg.setAttribute('height', svgH);
        svg.setAttribute('viewBox', '0 0 ' + svgW + ' ' + svgH);
        stage.appendChild(svg);
        madeSvg.push(svg);
        if (plateSpec) {
          [[0, 0, .22, .50], [padX * .5, padY * .5, .40, .34], [padX, padY, .55, .22]].forEach(layer => {
            const gx = layer[0], gy = layer[1], k = layer[2], rk = layer[3];
            const rect = document.createElementNS('http://www.w3.org/2000/svg','rect');
            rect.setAttribute('x', String(Math.round(gx)));
            rect.setAttribute('y', String(Math.round(gy)));
            rect.setAttribute('width', String(Math.round(svgW - gx * 2)));
            rect.setAttribute('height', String(Math.round(svgH - gy * 2)));
            rect.setAttribute('rx', String(Math.round(sz * rk)));
            rect.setAttribute('fill', 'rgba(' + plateSpec.c + ',' + (plateSpec.a * k).toFixed(3) + ')');
            svg.appendChild(rect);
          });
        }
        const tx = textLeft - plateLeft;
        side.final.forEach((line, j) => {
          if (!line) return;
          const yBase = padY + sz * .80 + j * sz * gapK;
          ['halo','front'].forEach(kind => {
            const t = document.createElementNS('http://www.w3.org/2000/svg','text');
            t.setAttribute('x', tx);
            t.setAttribute('y', yBase);
            t.setAttribute('font-size', sz);
            t.setAttribute('class', kind);
            t.setAttribute('stroke-width', kind === 'halo'
              ? Math.max(10, sz * (T.strokeHalo != null ? T.strokeHalo : .10))
              : Math.max(12, sz * (T.strokeFront != null ? T.strokeFront : .16)));
            t.textContent = line;
            svg.appendChild(t);
            if (kind === 'front') { try { maxRealW = Math.max(maxRealW, t.getComputedTextLength()); } catch (e) {} }
          });
        });
      });
      return maxRealW;
    };
    let szFinal = size;
    for (let k = 0; k < 4; k++) {
      const realW = drawAll(szFinal);
      if (!realW || realW + 8 <= textW) break;
      szFinal = Math.max(40, Math.floor(szFinal * (textW - 8) / realW));
    }
    [].forEach.call(stage.querySelectorAll('.duo-title'), function (sv) { applyTitleColors(sv, T); });
    window.__last.titleSize = szFinal;
    window.__last.wrap = pick === 0 ? 'user' : ('mask' + pick);
    window.__last.duo = sides.map(sd => ({ icon: sd.icon, lines: sd.final, size: szFinal }));
  } else {
    const brand = document.createElement('div');
    brand.className = 'swiss-brand';
    const bsize = fitSize(data.brand || '', isVertical ? 900 : is43 ? 620 : is11 ? 520 : (is34 || is67) ? 900 : 980, isVertical ? 110 : is43 ? 110 : is11 ? 104 : (is34 || is67) ? 105 : 132);
    brand.style.fontSize = bsize + 'px';
    brand.textContent = data.brand || '';
    stage.appendChild(brand);

    const prod = document.createElement('div');
    prod.className = 'swiss-product';
    const psize = fitSize(data.product || '', isVertical ? 920 : is43 ? 640 : is11 ? 540 : (is34 || is67) ? 920 : 1040, isVertical ? 140 : is43 ? 140 : is11 ? 128 : (is34 || is67) ? 130 : 168);
    prod.style.fontSize = psize + 'px';
    prod.style.color = data.tone || '#2f6bff';
    prod.textContent = data.product || '';
    stage.appendChild(prod);

    const rule = document.createElement('div');
    rule.className = 'swiss-rule';
    rule.style.width = Math.min(720, measure(data.product || '', psize) * .82) + 'px';
    rule.style.background = data.tone || '#2f6bff';
    stage.appendChild(rule);

    const kick = document.createElement('div');
    kick.className = 'swiss-kicker';
    kick.textContent = data.kicker || 'AI 日报 · 新鲜事第一时间';
    stage.appendChild(kick);
    window.__last.brandSize = Math.round(bsize); window.__last.productSize = Math.round(psize);

    /* 行距位移必须等元素进了文档再量（游离节点上 getComputedStyle/rect 都是 0），
       所以这里只记一下，挂载后由 applySwissLineH() 统一处理 */
    if (lineH !== 1) stage.__pendingLineH = lineH;

    const grid = buildIconPattern(iconItems, ratio);
    stage.appendChild(grid);
  }

  return { w: 1920, h: 1080 };
}
window.renderCover = renderCover;
Promise.all([
  document.fonts.load('900 100px "MiSans Heavy"'),
  document.fonts.load('700 100px "MiSans Bold"'),
  document.fonts.load('500 100px "MiSans Medium"'),
  document.fonts.load('100px "Inkfree"')
]).then(function(){ return document.fonts.ready; }).then(function(){ window.__ready = true; })
  .catch(function(){ window.__ready = true; });
