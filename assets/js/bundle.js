/* AI 日报封面工作室 · bundle（自动生成，勿手改） · 2026-12-10T16:59:12.669Z */

/* ==== model.js ==== */
/* ==========================================================================
   文档模型 —— 封面就是一份可序列化 JSON
   ========================================================================== */
(function () {
  var CV = (window.CV = window.CV || {});
  CV.W = 1160; CV.H = 720; CV.VERSION = 1;

  var seq = 0;
  CV.uid = function (p) { return (p || 'l') + (++seq) + Math.random().toString(36).slice(2, 6); };
  CV.clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  CV.round = function (v) { return Math.round(v * 10) / 10; };
  CV.esc = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };
  /** [[强调]] → <span class="hl"> */
  CV.rich = function (s) {
    return CV.esc(s).replace(/\[\[([\s\S]*?)\]\]/g, function (_, m) {
      return '<span class="hl">' + m + '</span>';
    });
  };
  CV.plain = function (s) { return String(s == null ? '' : s).replace(/\[\[|\]\]/g, ''); };

  /* ---------- 图层工厂 ---------- */
  CV.T = function (role, text, o) {
    return CV.assign({
      id: CV.uid('t'), type: 'text', role: role, text: text || '', x: 64, y: 64, w: 600,
      font: 'heavy', size: 64, weight: 900, color: '#0e1115', lh: 1.06, ls: 0, align: 'left',
      italic: false, upper: false, stroke: 0, strokeColor: '#ffffff', shadow: '', opacity: 1,
      rot: 0, fit: false, maxH: 0, hidden: false
    }, o);
  };
  CV.I = function (role, icon, o) {
    return CV.assign({
      id: CV.uid('i'), type: 'icon', role: role, icon: icon || '', x: 700, y: 180, w: 360, h: 360,
      tint: 'none', pad: 0, opacity: 1, rot: 0, radius: 0, shadow: '', hidden: false, blend: ''
    }, o);
  };
  CV.S = function (role, shape, o) {
    return CV.assign({
      id: CV.uid('s'), type: 'shape', role: role, shape: shape || 'rect', x: 0, y: 0, w: 200, h: 8,
      color: '#000000', opacity: 1, rot: 0, radius: 0, bw: 0, bc: '#000000', hidden: false
    }, o);
  };
  CV.esc = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  };
  CV.RADAR = function (role, cfg, o) {
    return CV.assign({
      id: CV.uid('r'), type: 'radar', role: role || 'radar',
      x: 240, y: 90, w: 420, h: 420, opacity: 1, rot: 0, hidden: false,
      radar: Object.assign((window.CV && CV.radarDefault) ? CV.radarDefault() : {}, cfg || {})
    }, o);
  };
  CV.IMG = function (role, src, o) {
    return CV.assign({
      id: CV.uid('m'), type: 'image', role: role || 'bg', src: src || '',
      x: 0, y: 0, w: CV.W, h: CV.H, fit: 'cover', opacity: 1, radius: 0, rot: 0,
      blur: 0, gray: 0, dim: 0, dimColor: '#0e1115', shadow: '', hidden: false
    }, o);
  };
  CV.R = function (role, html, o) {
    return CV.assign({ id: CV.uid('r'), type: 'raw', role: role, html: html || '', x: 0, y: 0, w: 200, h: 200, opacity: 1, rot: 0, hidden: false }, o);
  };
  CV.assign = function (a, b) { if (b) for (var k in b) if (Object.prototype.hasOwnProperty.call(b, k)) a[k] = b[k]; return a; };

  /* ---------- 图标路径 ---------- */
  var ICON_VARIANTS = { 'symbol-color': 1, 'symbol-white': 1, 'appicon': 1, 'logo': 1, 'color': 1, 'white': 1 };
  /* 用户导入的图标存成 data: URL，直接当图标源用，别拿它去拼 assets/icons 路径 */
  CV.isDataIcon = function (s) { return /^data:/i.test(String(s || '')); };
  CV.iconParts = function (s) {
    if (CV.isDataIcon(s)) return { id: String(s), variant: '', data: true };
    s = String(s || '');
    var i = s.indexOf('#');
    if (i >= 0) return { id: s.slice(0, i), variant: s.slice(i + 1) };
    /* 也接受 "品牌/模型/变体" 这种路径写法：把末段当变体摘出来，避免拼成 xxx/symbol-color/symbol-color.png */
    var seg = s.split('/');
    var last = seg[seg.length - 1];
    if (seg.length > 2 && ICON_VARIANTS[last]) return { id: seg.slice(0, -1).join('/'), variant: last };
    return { id: s, variant: '' };
  };
  CV.iconSrc = function (s, dark) {
    if (CV.isDataIcon(s)) return String(s);
    var p = CV.iconParts(s), v = p.variant;
    if (!v) v = dark ? 'symbol-white' : 'symbol-color';
    return 'assets/icons/' + p.id.split('/').map(encodeURIComponent).join('/') + '/' + encodeURIComponent(v) + '.png';
  };
  CV.iconLabel = function (s) {
    if (CV.isDataIcon(s)) return '已导入图标';
    return CV.iconParts(s).id.split('/').pop() || '未选择';
  };

  /* ---------- 默认内容 ---------- */
  CV.defaultContent = function () {
    return {
      series: '白鸦 · AI 日报',
      kicker: '2026.10.28 · 第 561 期 · 22 条',
      date: '2026.10.28',
      title: 'GLM5.3\n灰度推送',
      sub: '冲刺 3.5 万亿参数，[[Codex 第 23 天重置]]',
      foot: 'AI 前沿速览 · 每日 18:00 更新 · 参考 22 条',
      icon: '智谱 AI/智谱 AI#symbol-color',
      badge: '561'
    };
  };

  CV.emptyDoc = function () {
    return {
      v: CV.VERSION, w: CV.W, h: CV.H, ratio: 'land', style: 'swiss', layout: 'hero',
      bg: '#ffffff', fx: [], dark: false, tokens: {},
      rgb: 20, layers: []
    };
  };
  CV.clone = function (o) { return JSON.parse(JSON.stringify(o)); };
})();


/* ==== ratios.js ==== */
/* ==========================================================================
   画幅：版式按 1160x720 母版设计，渲染时按画幅换算
   ========================================================================== */
(function () {
  var CV = (window.CV = window.CV || {});
  CV.MASTER = { w: 1160, h: 720 };
  CV.MASTERS = {
    wide: { w: 1160, h: 720 },
    tall: { w: 900, h: 1200 }
  };

  CV.RATIOS = [
    { id: 'square',   name: '方形 1:1',        family: '1:1',   w: 1080, h: 1080 },
    { id: '43',       name: '横版 4:3',        family: '4:3',   w: 1440, h: 1080 },
    { id: '34',       name: '竖版 3:4',        family: '3:4',   w: 1080, h: 1440 },
    { id: '169',      name: '横版 16:9',       family: '16:9',  w: 1920, h: 1080 },
    { id: '916',      name: '竖版 9:16',       family: '9:16',  w: 1080, h: 1920 },
    { id: '67',       name: '竖版 6:7',        family: '6:7',   w: 1080, h: 1260 },
    { id: '1610',     name: '横幅 16:10',      family: '16:10', w: 1920, h: 1200 },

    { id: 'bili',     name: 'B站封面',         family: '16:9',  w: 1146, h: 717 },
    { id: 'bili-space', name: 'B站空间头图',   family: '16:9',  w: 1920, h: 1080 },
    { id: 'douyin-profile', name: '抖音主页背景', family: '16:9', w: 1125, h: 633 },
    { id: 'xhs',      name: '小红书笔记',      family: '3:4',   w: 1080, h: 1440 },
    { id: 'xhs-profile', name: '小红书主页',   family: '5:4',   w: 1080, h: 864 },
    { id: 'wx-share', name: '视频号分享卡',    family: '3:4',   w: 1080, h: 1440 },
    { id: 'wx-profile', name: '视频号主页卡',  family: '6:7',   w: 1080, h: 1260 },
    { id: 'kuaishou', name: '快手封面',        family: '3:4',   w: 1080, h: 1440 },
    { id: 'douyin',   name: '抖音封面',        family: '9:16',  w: 1080, h: 1920 },
    { id: 'land',     name: '母版宽屏',        family: '16:9',  w: 1160, h: 720 }
  ];

  CV.ratioOf = function (id) {
    for (var i = 0; i < CV.RATIOS.length; i++) if (CV.RATIOS[i].id === id) return CV.RATIOS[i];
    return CV.RATIOS[CV.RATIOS.length - 1];
  };

  CV.metrics = function (doc) {
    var M = (doc && doc.master) || CV.MASTER;
    var W = (doc && doc.w) || M.w;
    var H = (doc && doc.h) || M.h;
    var k = W / M.w;
    var y0 = M.h * 0.20;
    var y1 = M.h * 0.80;
    var topH = y0 * k;
    var botH = (M.h - y1) * k;
    var ty0 = topH;
    var ty1 = Math.max(topH + 40, H - botH);
    var sy = (ty1 - ty0) / (y1 - y0);
    return {
      k: k, W: W, H: H,
      x: function (v) { return v * k; },
      y: function (v) {
        if (v <= y0) return v * k;
        if (v >= y1) return H - (M.h - v) * k;
        return ty0 + (v - y0) * sy;
      },
      iy: function (Y) {                       /* 渲染坐标 -> 文档坐标（y 是分段线性） */
        if (Y <= ty0) return Y / k;
        if (Y >= ty1) return M.h - (H - Y) / k;
        return y0 + (Y - ty0) / sy;
      },
      w: function (v) { return v * k; },
      h: function (v) { return v * k; },
      fs: function (v) { return v * k; }
    };
  };
})();


/* ==== bgpatterns.js ==== */
/* ==========================================================================
   信息底纹背景：32 种风格，用真实 AI 资讯铺满画布，纯背景无任何标签
   ========================================================================== */
(function () {
  var CV = (window.CV = window.CV || {});

  CV.BG_PATTERNS = [{"id":"bauhaus","name":"包豪斯","cols":3,"bg":"#f5efe2","color":"#1a1a1a"},{"id":"constructivism","name":"构成主义","cols":3,"bg":"#e8e2d4","color":"#1a1a1a"},{"id":"destijl","name":"荷兰风格派","cols":4,"bg":"#f7f5ef","color":"#111"},{"id":"swiss","name":"瑞士国际主义","cols":4,"bg":"#ffffff","color":"#111"},{"id":"artdeco","name":"装饰艺术 Art Deco","cols":3,"bg":"#0f0f10","color":"#d8b96a"},{"id":"artnouveau","name":"新艺术运动","cols":3,"bg":"#f3eee0","color":"#3f5c3a"},{"id":"brutalism","name":"粗野主义","cols":2,"bg":"#d8d4cc","color":"#111"},{"id":"neubrutalism","name":"新粗野主义","cols":2,"bg":"#ffe9a8","color":"#111"},{"id":"memphis","name":"孟菲斯","cols":3,"bg":"#fdf4e3","color":"#222"},{"id":"vaporwave","name":"蒸汽波","cols":3,"bg":"#12002b","color":"#ff77e9"},{"id":"y2k","name":"Y2K 千禧风","cols":3,"bg":"#cfe9ff","color":"#0b2a5b"},{"id":"cyberpunk","name":"赛博朋克","cols":3,"bg":"#07070f","color":"#00f0ff"},{"id":"glass","name":"玻璃拟态","cols":3,"bg":"#eef2ff","color":"#3a4a6b"},{"id":"neumorphism","name":"新拟态","cols":3,"bg":"#e8ecf2","color":"#9aa4b2"},{"id":"clay","name":"黏土拟态","cols":3,"bg":"#ffe8f0","color":"#b06a86"},{"id":"flat","name":"扁平化","cols":4,"bg":"#f4f7fb","color":"#7b8794"},{"id":"skeuomorphism","name":"拟物化","cols":3,"bg":"#efe6d2","color":"#6b5a3e"},{"id":"material","name":"Material Design","cols":3,"bg":"#fafafa","color":"#9e9e9e"},{"id":"aurora","name":"极光 UI","cols":3,"bg":"#06121f","color":"#9fd8ff"},{"id":"lowpoly","name":"低多边形","cols":3,"bg":"#dfeaf5","color":"#5b7a99"},{"id":"isometric","name":"等距插画","cols":3,"bg":"#eaf3fb","color":"#6b8aa8"},{"id":"acid","name":"酸性平面","cols":3,"bg":"#0c0c0c","color":"#d6ff2f"},{"id":"glitch","name":"故障艺术","cols":3,"bg":"#0a0a0a","color":"#f2f2f2"},{"id":"psychedelic","name":"迷幻","cols":2,"bg":"#1b0033","color":"#ffd6ff"},{"id":"nordic","name":"北欧极简","cols":3,"bg":"#f7f6f3","color":"#b6b2aa"},{"id":"editorial","name":"杂志编辑风","cols":3,"bg":"#ffffff","color":"#8b8b8b"},{"id":"dopamine","name":"多巴胺设计","cols":3,"bg":"#fff7d6","color":"#7a4bd1"},{"id":"mono","name":"单色设计","cols":3,"bg":"#f2f2f2","color":"#8c8c8c"},{"id":"grid","name":"网格排版主义","cols":6,"bg":"#fbfbf9","color":"#9c9c96"},{"id":"retroweb","name":"复古网页风","cols":2,"bg":"#c0c0c0","color":"#000080"},{"id":"darkacademia","name":"暗黑学院","cols":3,"bg":"#1c1712","color":"#b8a483"},{"id":"gradmesh","name":"渐变网格","cols":3,"bg":"#f6f1ff","color":"#7d6bb0"}];

  CV.BG_CSS = ".cv-bgp.bauhaus{background-color:#f5efe2;color:#1a1a1a}.cv-bgp.bauhaus .txt{column-rule:2px solid #e63946}.cv-bgp.bauhaus::before{content:\"\";position:absolute;left:0;top:0;width:34%;height:34%;background:#e63946;border-radius:0 0 100% 0;opacity:.12}.cv-bgp.bauhaus::after{content:\"\";position:absolute;right:6%;top:12%;width:260px;height:260px;background:#f2b21c;border-radius:50%;opacity:.16}.cv-bgp.constructivism{background-color:#e8e2d4;color:#1a1a1a}.cv-bgp.constructivism .txt{column-rule:3px solid #c8102e;transform:rotate(-1.2deg);padding:5% 4%}.cv-bgp.constructivism::before{content:\"\";position:absolute;inset:0;background:linear-gradient(115deg,transparent 46%,rgba(200,16,46,.18) 46.4%,rgba(200,16,46,.18) 49%,transparent 49.4%)}.cv-bgp.destijl{background-color:#f7f5ef;color:#111}.cv-bgp.destijl .txt{column-rule:none}.cv-bgp.swiss{background-color:#ffffff;color:#111}.cv-bgp.swiss .txt{column-rule:1px solid #d8d8d8;font-size:12.5px}.cv-bgp.swiss::before{content:\"\";position:absolute;left:2.4%;right:2.4%;top:2.6%;height:6px;background:#e30613}.cv-bgp.artdeco{background-color:#0f0f10;color:#d8b96a}.cv-bgp.artdeco .txt{column-rule:1px solid rgba(216,185,106,.4);font-family:\"Songti SC\",serif}.cv-bgp.artdeco{background-image:repeating-linear-gradient(45deg,rgba(216,185,106,.06) 0 2px,transparent 2px 10px)}.cv-bgp.artdeco::before{content:\"\";position:absolute;inset:18px;border:3px double #d8b96a}.cv-bgp.artnouveau{background-color:#f3eee0;color:#3f5c3a}.cv-bgp.artnouveau .txt{column-rule:1px solid rgba(63,92,58,.35);font-family:\"Songti SC\",serif}.cv-bgp.brutalism{background-color:#d8d4cc;color:#111}.cv-bgp.brutalism .txt{column-rule:6px solid #111}.cv-bgp.brutalism::before{content:\"\";position:absolute;inset:0;box-shadow:inset 0 0 0 14px #111}.cv-bgp.neubrutalism{background-color:#ffe9a8;color:#111}.cv-bgp.neubrutalism .txt{column-rule:5px solid #111;font-weight:600}.cv-bgp.neubrutalism::before{content:\"\";position:absolute;inset:26px;border:8px solid #111;box-shadow:18px 18px 0 #111}.cv-bgp.memphis{background-color:#fdf4e3;color:#222}.cv-bgp.memphis .txt{column-rule:1px solid #ff5a5f}.cv-bgp.vaporwave{background-color:#12002b;color:#ff77e9}.cv-bgp.vaporwave .txt{column-rule:1px solid rgba(255,119,233,.4);text-shadow:0 0 12px rgba(255,119,233,.6);font-family:\"Bahnschrift\"}.cv-bgp.vaporwave::before{content:\"\";position:absolute;inset:0;background:repeating-linear-gradient(0deg,transparent 0 38px,rgba(255,119,233,.14) 38px 40px),radial-gradient(120% 70% at 50% 110%,rgba(120,0,255,.55),transparent 60%)}.cv-bgp.y2k{background-color:#cfe9ff;color:#0b2a5b}.cv-bgp.y2k .txt{column-rule:1px solid #7fb6ff}.cv-bgp.y2k::before{content:\"\";position:absolute;inset:0;background:radial-gradient(circle at 20% 15%,#9fd8ff 0,transparent 45%),radial-gradient(circle at 85% 80%,#ffd6f5 0,transparent 45%)}.cv-bgp.cyberpunk{background-color:#07070f;color:#00f0ff}.cv-bgp.cyberpunk .txt{column-rule:1px solid rgba(0,240,255,.35);text-shadow:0 0 10px rgba(0,240,255,.55);font-family:\"Bahnschrift\"}.cv-bgp.cyberpunk::before{content:\"\";position:absolute;inset:0;background:repeating-linear-gradient(0deg,transparent 0 3px,rgba(0,240,255,.07) 3px 4px),repeating-linear-gradient(90deg,transparent 0 60px,rgba(255,0,120,.1) 60px 61px)}.cv-bgp.glass{background-color:#eef2ff;color:#3a4a6b}.cv-bgp.glass .txt{column-rule:1px solid rgba(255,255,255,.7)}.cv-bgp.glass::before{content:\"\";position:absolute;inset:0;background:radial-gradient(circle at 18% 22%,#b6c8ff 0,transparent 42%),radial-gradient(circle at 82% 78%,#ffc6e6 0,transparent 42%)}.cv-bgp.neumorphism{background-color:#e8ecf2;color:#9aa4b2}.cv-bgp.neumorphism .txt{column-rule:1px solid rgba(154,164,178,.4)}.cv-bgp.clay{background-color:#ffe8f0;color:#b06a86}.cv-bgp.clay .txt{column-rule:1px solid rgba(176,106,134,.3)}.cv-bgp.flat{background-color:#f4f7fb;color:#7b8794}.cv-bgp.flat .txt{column-rule:1px solid rgba(123,135,148,.25)}.cv-bgp.skeuomorphism{background-color:#efe6d2;color:#6b5a3e}.cv-bgp.skeuomorphism .txt{column-rule:1px solid rgba(107,90,62,.35);font-family:\"Songti SC\",serif}.cv-bgp.skeuomorphism{background-image:repeating-linear-gradient(0deg,rgba(107,90,62,.05) 0 1px,transparent 1px 3px)}.cv-bgp.material{background-color:#fafafa;color:#9e9e9e}.cv-bgp.material .txt{column-rule:1px solid rgba(158,158,158,.35)}.cv-bgp.aurora{background-color:#06121f;color:#9fd8ff}.cv-bgp.aurora .txt{column-rule:1px solid rgba(159,216,255,.3)}.cv-bgp.aurora::before{content:\"\";position:absolute;inset:0;background:radial-gradient(60% 50% at 20% 20%,rgba(0,255,200,.35),transparent 60%),radial-gradient(50% 45% at 80% 30%,rgba(120,0,255,.45),transparent 60%),radial-gradient(60% 50% at 60% 90%,rgba(0,140,255,.4),transparent 60%);filter:blur(2px)}.cv-bgp.lowpoly{background-color:#dfeaf5;color:#5b7a99}.cv-bgp.lowpoly .txt{column-rule:1px solid rgba(91,122,153,.3)}.cv-bgp.lowpoly::before{content:\"\";position:absolute;inset:0;background:conic-gradient(from 20deg at 30% 30%,#bcd8ef 0 60deg,#a9cbe6 60deg 120deg,#cfe3f2 120deg 180deg,#bcd8ef 180deg 240deg,#a9cbe6 240deg 300deg,#cfe3f2 300deg);opacity:.5}.cv-bgp.isometric{background-color:#eaf3fb;color:#6b8aa8}.cv-bgp.isometric .txt{column-rule:1px solid rgba(107,138,168,.3)}.cv-bgp.isometric::before{content:\"\";position:absolute;inset:0;background:repeating-linear-gradient(60deg,rgba(107,138,168,.14) 0 1px,transparent 1px 42px),repeating-linear-gradient(-60deg,rgba(107,138,168,.14) 0 1px,transparent 1px 42px)}.cv-bgp.acid{background-color:#0c0c0c;color:#d6ff2f}.cv-bgp.acid .txt{column-rule:1px solid rgba(214,255,47,.45);font-family:\"Bahnschrift\"}.cv-bgp.acid::before{content:\"\";position:absolute;right:4%;top:8%;width:520px;height:520px;border-radius:50%;background:radial-gradient(#d6ff2f 0,transparent 62%);opacity:.35;filter:blur(6px)}.cv-bgp.glitch{background-color:#0a0a0a;color:#f2f2f2}.cv-bgp.glitch .txt{column-rule:1px solid rgba(255,255,255,.2);font-family:\"Bahnschrift\"}.cv-bgp.glitch::before{content:\"\";position:absolute;left:0;top:-4px;width:100%;height:100%;background:repeating-linear-gradient(0deg,rgba(255,0,80,.16) 0 8px,transparent 8px 22px);mix-blend-mode:screen}.cv-bgp.glitch::after{content:\"\";position:absolute;left:0;top:4px;width:100%;height:100%;background:repeating-linear-gradient(0deg,rgba(0,255,220,.14) 0 6px,transparent 6px 26px);mix-blend-mode:screen}.cv-bgp.psychedelic{background-color:#1b0033;color:#ffd6ff}.cv-bgp.psychedelic .txt{column-rule:2px solid rgba(255,214,255,.5)}.cv-bgp.psychedelic::before{content:\"\";position:absolute;inset:0;background:repeating-conic-gradient(from 0deg at 50% 50%,#ff00c8 0 8deg,#7b00ff 8deg 16deg,#00e5ff 16deg 24deg);opacity:.16}.cv-bgp.nordic{background-color:#f7f6f3;color:#b6b2aa}.cv-bgp.nordic .txt{column-rule:1px solid rgba(182,178,170,.45)}.cv-bgp.editorial{background-color:#ffffff;color:#8b8b8b}.cv-bgp.editorial .txt{column-rule:1px solid rgba(139,139,139,.4);font-family:\"Songti SC\",serif}.cv-bgp.editorial::before{content:\"\";position:absolute;left:2.4%;right:2.4%;top:2.4%;height:3px;background:#111}.cv-bgp.dopamine{background-color:#fff7d6;color:#7a4bd1}.cv-bgp.dopamine .txt{column-rule:2px solid rgba(122,75,209,.35)}.cv-bgp.dopamine::before{content:\"\";position:absolute;inset:0;background:radial-gradient(circle at 12% 20%,#ff9f1c 0,transparent 30%),radial-gradient(circle at 80% 15%,#2ec4b6 0,transparent 28%),radial-gradient(circle at 70% 85%,#e71d73 0,transparent 30%),radial-gradient(circle at 25% 80%,#ffd166 0,transparent 30%);opacity:.28}.cv-bgp.mono{background-color:#f2f2f2;color:#8c8c8c}.cv-bgp.mono .txt{column-rule:1px solid rgba(140,140,140,.4);filter:grayscale(1)}.cv-bgp.grid{background-color:#fbfbf9;color:#9c9c96}.cv-bgp.grid .txt{column-rule:1px solid rgba(0,0,0,.12);font-size:11px;font-family:\"Bahnschrift\"}.cv-bgp.grid{background-image:linear-gradient(rgba(0,0,0,.06) 1px,transparent 1px),linear-gradient(90deg,rgba(0,0,0,.06) 1px,transparent 1px);background-size:48px 48px}.cv-bgp.retroweb{background-color:#c0c0c0;color:#000080}.cv-bgp.retroweb .txt{column-rule:2px solid #000080;font-family:\"Courier New\",monospace;font-size:12px}.cv-bgp.retroweb::before{content:\"\";position:absolute;inset:14px;border:2px solid #000080;box-shadow:inset 0 0 0 2px #fff}.cv-bgp.darkacademia{background-color:#1c1712;color:#b8a483}.cv-bgp.darkacademia .txt{column-rule:1px solid rgba(184,164,131,.35);font-family:\"Songti SC\",serif}.cv-bgp.darkacademia::before{content:\"\";position:absolute;inset:0;background:radial-gradient(60% 60% at 50% 40%,rgba(184,164,131,.14),transparent 70%)}.cv-bgp.gradmesh{background-color:#f6f1ff;color:#7d6bb0}.cv-bgp.gradmesh .txt{column-rule:1px solid rgba(125,107,176,.28)}.cv-bgp.gradmesh::before{content:\"\";position:absolute;inset:0;background:radial-gradient(40% 40% at 15% 15%,#b8a1ff,transparent 60%),radial-gradient(40% 40% at 85% 25%,#8ae0ff,transparent 60%),radial-gradient(45% 45% at 70% 85%,#ffb8e0,transparent 60%),radial-gradient(40% 40% at 25% 80%,#ffe6a1,transparent 60%);filter:blur(40px)}";

  CV.bgPatternById = function (id) {
    for (var i = 0; i < CV.BG_PATTERNS.length; i++) if (CV.BG_PATTERNS[i].id === id) return CV.BG_PATTERNS[i];
    return null;
  };

  /* 只注入一次样式 */
  CV.ensureBgCss = function () {
    if (document.getElementById('cv-bg-pattern-css')) return;
    var s = document.createElement('style');
    s.id = 'cv-bg-pattern-css';
    s.textContent = '.cv-bgp{position:absolute;inset:0;overflow:hidden;pointer-events:none}' +
      '.cv-bgp .txt{position:absolute;inset:0;padding:3.2% 2.4%;column-gap:1%;column-rule:1px solid currentColor;' +
      'text-align:justify;font-size:13px;line-height:1.5;opacity:.85;font-family:"MiSans","Noto Sans SC",sans-serif}' +
      '.cv-bgp .txt b{font-weight:800}' + CV.BG_CSS;
    document.head.appendChild(s);
  };

  /* 生成图层：返回元素或 null */
  CV.bgPatternEl = function (id, docW, docH) {
    var p = CV.bgPatternById(id);
    if (!p) return null;
    CV.ensureBgCss();
    var el = document.createElement('div');
    el.className = 'cv-bgp ' + p.id;
    el.style.width = docW + 'px';
    el.style.height = docH + 'px';
    var txt = document.createElement('div');
    txt.className = 'txt';
    txt.style.columnCount = p.cols;
    var rounds = Math.max(14, Math.round(112 / p.cols));
    txt.innerHTML = (CV.npHTML ? CV.npHTML(rounds) : '');
    el.appendChild(txt);
    return el;
  };
})();


/* ==== presets.js ==== */
/* ==========================================================================
   版式 × 风格预设
   风格来源：D:\Code\封面 下 10 位 UP 主 300 张封面（色彩聚类归纳）
            + 构成主义 Constructivism + 包豪斯 Bauhaus
   ========================================================================== */
(function () {
  var CV = window.CV, W = CV.W, H = CV.H, M = 64;

  function find(L, role) { for (var i = 0; i < L.length; i++) if (L[i].role === role) return L[i]; return null; }
  function ov(p, k) { return (p && p[k]) || null; }
  function merge(layer, o) { if (layer && o) for (var k in o) layer[k] = o[k]; }

  /* ============================ 版式 ============================ */
  var LAYOUTS = {
    hero: function (t, c, add) {
      add(CV.T('kicker', c.kicker, { x: M, y: 44, w: 620, size: 15, font: 'mono', ls: .16, upper: true, color: t.ink2, weight: 700 }));
      add(CV.T('series', c.series, { x: M, y: 70, w: 640, size: 28, font: 'heavy', weight: 900, color: t.ink, ls: -.01 }));
      add(CV.S('rule', 'bar', { x: M, y: 120, w: 76, h: 5, color: t.accent }));
      add(CV.T('title', c.title, { x: M, y: 146, w: 604, size: 92, font: 'heavy', weight: 900, lh: 1.02, ls: -.015, color: t.ink, fit: true, maxH: 300 }));
      add(CV.T('sub', c.sub, { x: M, y: 430, w: 540, size: 23, font: 'bold', weight: 700, lh: 1.62, color: t.ink2 }));
      add(CV.S('footline', 'line', { x: M, y: 636, w: 340, h: 1, color: t.ink, opacity: .14 }));
      add(CV.T('foot', c.foot, { x: M, y: 654, w: 620, size: 13, font: 'mono', weight: 700, ls: .04, color: t.ink2 }));
      add(CV.T('date', c.date, { x: 848, y: 44, w: 248, size: 15, font: 'mono', align: 'right', ls: .1, color: t.ink2 }));
      add(CV.I('icon', c.icon, { x: 716, y: 168, w: 380, h: 380 }));
    },
    poster: function (t, c, add) {
      add(CV.I('icon', c.icon, { x: W / 2 - 56, y: 40, w: 112, h: 112 }));
      add(CV.T('kicker', c.kicker, { x: 80, y: 172, w: 1000, align: 'center', size: 14, font: 'mono', ls: .24, upper: true, color: t.ink2 }));
      add(CV.S('rule', 'bar', { x: W / 2 - 60, y: 206, w: 120, h: 4, color: t.accent }));
      add(CV.T('title', c.title, { x: 80, y: 240, w: 1000, align: 'center', size: 116, font: 'heavy', weight: 900, lh: 1.0, ls: -.02, color: t.ink, fit: true, maxH: 300 }));
      add(CV.T('sub', c.sub, { x: 200, y: 578, w: 760, align: 'center', size: 22, font: 'bold', lh: 1.6, color: t.ink2 }));
      add(CV.T('series', c.series, { x: 80, y: 662, w: 520, size: 14, font: 'mono', ls: .18, upper: true, color: t.ink2 }));
      add(CV.T('date', c.date, { x: 900, y: 662, w: 196, size: 14, font: 'mono', align: 'right', ls: .1, color: t.ink2 }));
    },
    split: function (t, c, add) {
      add(CV.S('band', 'rect', { x: 0, y: 0, w: W, h: 96, color: t.ink }));
      add(CV.T('series', c.series, { x: M, y: 32, w: 620, size: 26, font: 'heavy', weight: 900, color: t.bandInk || t.bgSolid || '#fff' }));
      add(CV.T('date', c.date, { x: 848, y: 36, w: 248, size: 14, font: 'mono', align: 'right', ls: .1, color: t.bandInk || t.bgSolid || '#fff' }));
      add(CV.T('kicker', c.kicker, { x: M, y: 118, w: 700, size: 14, font: 'mono', ls: .16, upper: true, color: t.ink2 }));
      add(CV.T('title', c.title, { x: M, y: 150, w: 700, size: 96, font: 'heavy', weight: 900, lh: 1.02, ls: -.015, color: t.ink, fit: true, maxH: 340 }));
      add(CV.T('sub', c.sub, { x: M, y: 532, w: 660, size: 22, font: 'bold', lh: 1.6, color: t.ink2 }));
      add(CV.T('foot', c.foot, { x: M, y: 662, w: 640, size: 12, font: 'mono', ls: .04, color: t.ink2 }));
      add(CV.I('icon', c.icon, { x: 790, y: 150, w: 306, h: 306 }));
    },
    feature: function (t, c, add) {
      add(CV.I('iconBig', c.icon, { x: 588, y: -72, w: 660, h: 660, opacity: .12 }));
      add(CV.T('kicker', c.kicker, { x: M, y: 46, w: 700, size: 15, font: 'mono', ls: .16, upper: true, color: t.ink2 }));
      add(CV.S('rule', 'bar', { x: M, y: 118, w: 96, h: 5, color: t.accent }));
      add(CV.T('title', c.title, { x: M, y: 158, w: 640, size: 100, font: 'heavy', weight: 900, lh: 1.0, ls: -.02, color: t.ink, fit: true, maxH: 290 }));
      add(CV.T('sub', c.sub, { x: M, y: 500, w: 600, size: 22, font: 'bold', lh: 1.58, color: t.ink2 }));
      add(CV.T('series', c.series, { x: M, y: 656, w: 520, size: 15, font: 'mono', ls: .14, upper: true, color: t.ink2 }));
      add(CV.T('date', c.date, { x: 900, y: 656, w: 196, size: 15, font: 'mono', align: 'right', ls: .1, color: t.ink2 }));
      add(CV.I('icon', c.icon, { x: 848, y: 200, w: 240, h: 240 }));
    }
  };

  /* ============================ 原生竖版骨架（母版 900x1200） ============================ */
  var TW = 900, TH = 1200, TM = 56;

  function tallStack(t, c, add) {
    add(CV.T('kicker', c.kicker, { x: TM, y: 46, w: 528, size: 15, font: 'mono', ls: .16, upper: true, color: t.ink2 }));
    add(CV.I('icon', c.icon, { x: TW / 2 - 130, y: 104, w: 260, h: 260 }));
    add(CV.T('series', c.series, { x: TM, y: 400, w: 700, size: 26, font: 'heavy', weight: 900, color: t.ink }));
    add(CV.S('rule', 'bar', { x: TM, y: 446, w: 76, h: 6, color: t.accent }));
    add(CV.T('title', c.title, { x: TM, y: 484, w: TW - TM * 2, size: 96, font: 'heavy', weight: 900, lh: 1.03, ls: -.015, color: t.ink, fit: true, maxH: 420 }));
    add(CV.T('sub', c.sub, { x: TM, y: 940, w: TW - TM * 2, size: 22, font: 'bold', lh: 1.62, color: t.ink2 }));
    add(CV.S('footline', 'line', { x: TM, y: 1104, w: 300, h: 1, color: t.ink, opacity: .16 }));
    add(CV.T('foot', c.foot, { x: TM, y: 1122, w: 620, size: 13, font: 'mono', ls: .04, color: t.ink2 }));
    add(CV.T('date', c.date, { x: TW - TM - 220, y: 46, w: 220, size: 15, font: 'mono', align: 'right', ls: .1, color: t.ink2 }));
  }

  function tallSheet(t, c, add) {
    add(CV.S('band', 'rect', { x: 0, y: 0, w: TW, h: 124, color: t.ink }));
    add(CV.T('series', c.series, { x: TM, y: 44, w: 528, size: 24, font: 'heavy', weight: 900, color: t.bandInk || t.bgSolid || '#fff' }));
    add(CV.T('date', c.date, { x: TW - TM - 220, y: 50, w: 220, size: 14, font: 'mono', align: 'right', ls: .1, color: t.bandInk || t.bgSolid || '#fff' }));
    add(CV.T('kicker', c.kicker, { x: TM, y: 158, w: 700, size: 14, font: 'mono', ls: .16, upper: true, color: t.ink2 }));
    add(CV.T('title', c.title, { x: TM, y: 198, w: TW - TM * 2, size: 92, font: 'heavy', weight: 900, lh: 1.02, ls: -.015, color: t.ink, fit: true, maxH: 330 }));
    add(CV.S('midline', 'bar', { x: TM, y: 560, w: 120, h: 4, color: t.accent }));
    add(CV.I('icon', c.icon, { x: TW / 2 - 170, y: 604, w: 340, h: 340 }));
    add(CV.T('sub', c.sub, { x: TM, y: 990, w: TW - TM * 2, size: 21, font: 'bold', lh: 1.6, color: t.ink2 }));
    add(CV.T('foot', c.foot, { x: TM, y: 1132, w: 620, size: 12, font: 'mono', ls: .05, color: t.ink2 }));
  }

  /* 竖版专属装饰：每种风格保留自己的识别符号（母版 900x1200） */
  var TALLDECOR = {
    swiss: function (x) {
      var t = x.t;
      x.add(CV.S('t1', 'circle', { x: 210, y: 40, w: 480, h: 480, color: t.accent, opacity: .055 }));
      x.add(CV.S('t2', 'bar', { x: TW - 66, y: 300, w: 4, h: 150, color: t.accent, opacity: .9 }));
      x.add(CV.S('t3', 'bar', { x: TM, y: 1104, w: 320, h: 1, color: t.ink, opacity: .12 }));
    },
    broadsheet: function (x) {
      var t = x.t;
      x.add(CV.S('t1', 'rect', { x: 18, y: 18, w: TW - 36, h: TH - 36, color: 'transparent', bw: 3, bc: t.ink, opacity: .92 }));
      x.add(CV.S('t2', 'rect', { x: 27, y: 27, w: TW - 54, h: TH - 54, color: 'transparent', bw: 1, bc: t.ink, opacity: .5 }));
      x.add(CV.S('t3', 'bar', { x: TM, y: 466, w: 300, h: 2, color: t.ink, opacity: .45 }));
      x.add(CV.S('t4', 'bar', { x: TM, y: 34, w: 150, h: 30, color: t.accent }));
    },
    matrix: function (x) {
      var t = x.t;
      x.add(CV.S('t1', 'round', { x: TW / 2 - 168, y: 78, w: 336, h: 336, color: t.card, radius: 44, shadow: '0 26px 60px -30px rgba(22,32,46,.36)' }));
      x.add(CV.S('t2', 'circle', { x: -120, y: 900, w: 420, h: 420, color: '#ffffff', opacity: .55 }));
      for (var i = 0; i < 3; i++) x.add(CV.S('d' + i, 'circle', { x: TW / 2 - 42 + i * 34, y: 440 + (i % 2) * 12, w: 9, h: 9, color: t.accent, opacity: .45 }));
    },
    paperdoodle: function (x) {
      var t = x.t;
      x.add(CV.S('t1', 'rect', { x: 0, y: 0, w: 14, h: TH, color: t.yellow }));
      x.add(CV.S('t2', 'bar', { x: TM + 6, y: 700, w: 260, h: 13, color: t.yellow, rot: -1.2, radius: 8, opacity: .92 }));
      x.add(CV.S('t3', 'circle', { x: TW - 130, y: 1010, w: 56, h: 56, color: t.blue, opacity: .9 }));
      x.add(CV.S('t4', 'ring', { x: TW - 140, y: 120, w: 64, h: 64, color: 'transparent', bw: 6, bc: t.yellow, opacity: .9 }));
    },
    cardlight: function (x) {
      var t = x.t;
      x.add(CV.S('t1', 'round', { x: 30, y: 372, w: TW - 60, h: 640, color: t.card, radius: 30, shadow: '0 30px 70px -34px rgba(15,17,21,.28)' }));
      x.add(CV.S('t2', 'round', { x: TM, y: 402, w: 156, h: 30, color: t.pill, radius: 99 }));
    },
    beigeRed: function (x) {
      var t = x.t;
      x.add(CV.S('t1', 'star4', { x: TW - 300, y: 60, w: 250, h: 250, color: t.grad, opacity: .95 }));
      x.add(CV.S('t2', 'rect', { x: TM, y: 34, w: 124, h: 30, color: t.accent }));
      x.add(CV.S('t3', 'bar', { x: TM, y: 1148, w: 96, h: 6, color: t.ink }));
    },
    noir: function (x) {
      var t = x.t;
      x.add(CV.S('t1', 'ring', { x: TW / 2 - 200, y: 30, w: 400, h: 400, color: 'transparent', bw: 1.5, bc: 'rgba(243,245,249,.24)' }));
      x.add(CV.S('t2', 'ring', { x: TW / 2 - 150, y: 80, w: 300, h: 300, color: 'transparent', bw: 1, bc: 'rgba(243,245,249,.16)' }));
      x.add(CV.S('t3', 'circle', { x: TW / 2 + 76, y: 200, w: 44, h: 44, color: t.accent, opacity: .95, shadow: '0 0 60px 18px rgba(255,59,48,.45)' }));
      x.add(CV.S('t4', 'bar', { x: TM, y: 464, w: 300, h: 1, color: t.ink, opacity: .2 }));
    },
    data: function (x) {
      var t = x.t;
      x.add(CV.S('t1', 'rect', { x: TW / 2 - 178, y: 70, w: 356, h: 356, color: 'transparent', bw: 3, bc: t.ink, opacity: .92 }));
      x.add(CV.S('t2', 'bar', { x: TM, y: 1104, w: 150, h: 4, color: t.accent }));
      x.add(CV.T('tn', (x.c.badge || ''), { x: TW - 260, y: 1040, w: 200, size: 92, font: 'impact', color: t.accent, align: 'right' }));
    },
    pastel: function (x) {
      var t = x.t;
      x.add(CV.S('t1', 'circle', { x: -150, y: -120, w: 440, h: 440, color: '#ffffff', opacity: .62 }));
      x.add(CV.S('t2', 'round', { x: TW / 2 - 190, y: 62, w: 380, h: 380, color: t.card, radius: 32, opacity: .96, bw: 1, bc: 'rgba(42,32,40,.07)' }));
      x.add(CV.S('t3', 'circle', { x: TW - 220, y: 940, w: 340, h: 340, color: '#ffe4ee', opacity: .7 }));
    },
    constructivism: function (x) {
      var t = x.t;
      x.add(CV.S('t1', 'rect', { x: -120, y: 830, w: 1140, h: 86, color: t.accent, rot: -11 }));
      x.add(CV.S('t2', 'rect', { x: -120, y: 740, w: 1140, h: 7, color: t.ink, rot: -11, opacity: .9 }));
      x.add(CV.S('t3', 'ring', { x: TW / 2 - 128, y: 40, w: 256, h: 256, color: 'transparent', bw: 16, bc: t.ink, opacity: .9 }));
      x.add(CV.S('t4', 'rect', { x: TW - 8, y: 0, w: 8, h: TH, color: t.ink, opacity: .8 }));
      x.add(CV.S('t5', 'wedge', { x: 0, y: 980, w: 220, h: 220, color: t.ink, opacity: .06 }));
    },
    bauhaus: function (x) {
      var t = x.t;
      x.add(CV.S('t1', 'circle', { x: TW - 210, y: 54, w: 150, h: 150, color: t.red }));
      x.add(CV.S('t2', 'rect', { x: TW - 250, y: 950, w: 140, h: 140, color: t.blue, rot: 10 }));
      x.add(CV.S('t3', 'tri', { x: 90, y: 960, w: 140, h: 122, color: t.yellow }));
      x.add(CV.S('t4', 'rect', { x: 0, y: TH - 70, w: TW, h: 70, color: t.ink }));
      x.add(CV.S('t5', 'rect', { x: 0, y: TH - 70, w: 120, h: 70, color: t.red }));
      x.add(CV.S('t6', 'rect', { x: 120, y: TH - 70, w: 120, h: 70, color: t.yellow }));
      x.add(CV.S('t7', 'rect', { x: 240, y: TH - 70, w: 120, h: 70, color: t.blue }));
    },
    zine: function (x) {
      var t = x.t;
      x.add(CV.S('t1', 'rect', { x: 0, y: 806, w: TW, h: 46, color: 'linear-gradient(to bottom,rgba(74,56,30,.28),rgba(74,56,30,0))' }));
      x.add(CV.R('t2', tearFlat(), { x: 0, y: 818, w: TW, h: 64 }));
      x.add(CV.S('t3', 'blob', { x: -60, y: 120, w: 520, h: 340, color: t.accent, opacity: .05, rot: -4 }));
      if (x.layout !== 'sheet') x.add(CV.T('t4', (x.c.spray || '不相上下?'), { x: TW - 250, y: 150, w: 230, size: 34, font: 'hand', color: t.accent, rot: -7, opacity: .95 }));
    },
    sticker: function (x) {
      var t = x.t;
      x.add(CV.S('t1', 'circle', { x: TW - 90, y: 80, w: 22, h: 22, color: t.blue, opacity: .8 }));
      x.add(CV.S('t2', 'circle', { x: 40, y: 1050, w: 34, h: 34, color: t.accent, opacity: .9 }));
      x.add(CV.S('t3', 'bar', { x: TM, y: 1114, w: 120, h: 6, color: t.accent }));
    },
    candy: function (x) {
      var t = x.t;
      x.add(CV.S('t1', 'rect', { x: 0, y: 0, w: 14, h: TH, color: t.accent, opacity: .9 }));
      x.add(CV.S('t2', 'bar', { x: TM + 10, y: 700, w: 280, h: 14, color: t.yellow, rot: -1.2, radius: 8, opacity: .85 }));
      x.add(CV.S('t3', 'blob', { x: TW - 300, y: 780, w: 280, h: 230, color: t.accent, opacity: .06, rot: 8 }));
    },
    newspaper: function (x) {
      var t = x.t;
      x.add(CV.S('t2', 'bar', { x: TM, y: 388, w: TW - TM * 2, h: 3, color: t.ink }));
      x.add(CV.S('t3', 'bar', { x: TM, y: 394, w: TW - TM * 2, h: 1, color: t.ink, opacity: .65 }));
      x.add(CV.S('t4', 'bar', { x: TM, y: 1094, w: TW - TM * 2, h: 1, color: t.ink, opacity: .45 }));
    },
    editorial: function (x) {
      var t = x.t;
      x.add(CV.S('t1', 'rect', { x: TW / 2 - 190, y: 64, w: 380, h: 380, color: 'transparent', bw: 2, bc: t.ink }));
      x.add(CV.S('t2', 'bar', { x: TM, y: 40, w: TW - TM * 2, h: 2, color: t.ink }));
      x.add(CV.S('t3', 'bar', { x: TM, y: 1160, w: TW - TM * 2, h: 2, color: t.ink }));
      x.add(CV.T('t4', 'No.561 / SPEC SHEET', { x: TM, y: 1046, w: 400, size: 10.5, font: 'mono', ls: .3, color: t.ink2 }));
      x.add(CV.S('t5', 'bar', { x: TM, y: 1028, w: 92, h: 4, color: t.accent }));
    },
    glitch: function (x) {
      var t = x.t;
      x.add(CV.S('t1', 'rect', { x: TW / 2 - 160, y: 60, w: 320, h: 320, color: 'transparent', bw: 1.5, bc: 'rgba(238,242,248,.3)' }));
      x.add(CV.S('t2', 'rect', { x: TW / 2 - 160, y: 60, w: 26, h: 26, color: t.accent }));
      x.add(CV.S('t3', 'rect', { x: TW / 2 + 134, y: 354, w: 26, h: 26, color: t.cyan }));
      for (var i = 0; i < 3; i++) x.add(CV.S('h' + i, 'rect', { x: TW - 40 - i * 6, y: 440 + i * 12, w: 10, h: 80, color: t.cyan, rot: -18, opacity: .55 - i * .13 }));
    },
    golden: function (x) {
      var t = x.t;
      x.add(CV.S('t1', 'rect', { x: TW / 2 - 150, y: 70, w: 170, h: 170, color: t.gold, opacity: .95 }));
      x.add(CV.S('t2', 'rect', { x: TW / 2 - 116, y: 104, w: 170, h: 170, color: '#9fc0e8', opacity: .9 }));
      x.add(CV.S('t3', 'rect', { x: TM, y: 34, w: 142, h: 30, color: t.accent }));
      x.add(CV.S('t4', 'bar', { x: 48, y: 92, w: TW - 96, h: 2, color: t.ink, opacity: .5 }));
      x.add(CV.S('t5', 'bar', { x: 48, y: 1150, w: TW - 96, h: 2, color: t.ink, opacity: .5 }));
    },
    ribbon: function (x) {
      var t = x.t;
      x.add(CV.S('t1', 'round', { x: TW / 2 - 190, y: 96, w: 380, h: 108, color: 'linear-gradient(135deg,#3b82f6 0%,#a855f7 100%)', radius: 30, rot: -18, opacity: .96 }));
      x.add(CV.S('t2', 'round', { x: TW / 2 - 190, y: 226, w: 380, h: 108, color: 'linear-gradient(135deg,#a855f7 0%,#ec4899 100%)', radius: 30, rot: 18, opacity: .96 }));
      x.add(CV.S('t3', 'star4', { x: TW - 220, y: 900, w: 170, h: 170, color: 'linear-gradient(135deg,#22d3ee 0%,#3b82f6 100%)', opacity: .92 }));
      x.add(CV.S('t4', 'round', { x: TM, y: 36, w: 148, h: 28, color: '#2f7d4f', radius: 99 }));
    },
    serifgrid: function (x) {
      var t = x.t;
      x.add(CV.S('t1', 'circle', { x: -160, y: -140, w: 460, h: 460, color: '#ffffff', opacity: .5 }));
      x.add(CV.S('mc0', 'circle', { x: TW / 2 - 172, y: 88, w: 344, h: 344, color: '#ffffff', opacity: .9, bw: 1, bc: 'rgba(27,34,48,.07)' }));
      x.add(CV.S('mc1', 'circle', { x: TW - 150, y: 1000, w: 110, h: 110, color: '#ffffff', opacity: .8 }));
      x.add(CV.S('mc2', 'circle', { x: 60, y: 1020, w: 76, h: 76, color: '#ffffff', opacity: .7 }));
    },
    flat: function (x) {
      var t = x.t;
      x.add(CV.S('t1', 'bar', { x: TM, y: 1114, w: 120, h: 7, color: t.accent }));
      x.add(CV.S('t2', 'circle', { x: TW - 120, y: 960, w: 48, h: 48, color: t.accent, opacity: .16 }));
    }
  };

  /* 竖版通用装饰：只用 token，不假设横向位置 */
  function tallDecor(p, x) {
    var t = x.t;
    x.add(CV.S('td1', 'circle', { x: -140, y: -120, w: 420, h: 420, color: t.accent, opacity: .05 }));
    x.add(CV.S('td2', 'bar', { x: TM, y: 1180, w: 44, h: 4, color: t.ink, opacity: .28 }));
    if (TALLDECOR[p.id]) TALLDECOR[p.id](x);
  }

  LAYOUTS.stack = tallStack;
  LAYOUTS.sheet = tallSheet;

  CV.LAYOUTS = [
    { id: 'hero', master: 'wide', name: '主视觉', tall: false },
    { id: 'poster', master: 'wide', name: '通栏大标', tall: false },
    { id: 'split', master: 'wide', name: '分栏头条', tall: false },
    { id: 'feature', master: 'wide', name: '图标巨化', tall: false },
    { id: 'stack', master: 'tall', name: '竖版堆叠', tall: true },
    { id: 'sheet', master: 'tall', name: '竖版色带', tall: true }
  ];
  /* 横竖版式的等价替换表：横版 <-> 竖版 */
  CV.ALT = { hero: 'stack', poster: 'sheet', split: 'sheet', feature: 'stack', stack: 'hero', sheet: 'poster' };

  /* ============================ 风格 ============================ */
  CV.STYLES = [
    /* 1 —— 白鸦：瑞士极简 ------------------------------ */
    {
      id: 'swiss', name: '瑞士极简', sub: '白鸦 · 留白与字号对比',
      t: { ink: '#0e1726', ink2: '#7d8fa9', accent: '#2f6bff', bgSolid: '#f4f8ff', card: '#ffffff' },
      bg: 'linear-gradient(168deg,#ffffff 0%,#f2f7ff 52%,#eaf1fe 100%)', fx: ['vignette'], dark: false,
      title: { font: 'heavy', size: 92 },
      decor: function (x) {
        var t = x.t, L = x.L;
        if (x.layout === 'poster') return;
        /* 淡色圆 + 严格居中的图标（同一圆心） */
        var D = 452, cx = 906, cy = 358;
        x.add(CV.S('d2', 'circle', { x: cx - D / 2, y: cy - D / 2, w: D, h: D, color: t.accent, opacity: .06 }));
        var ic = find(L, 'icon');
        if (ic) {
          var IS = 300;
          merge(ic, { x: cx - IS / 2, y: cy - IS / 2, w: IS, h: IS });
        }
        /* 底部只留一条线（原来 d3 与 footline 同 y 重复） */
      }
    },
    /* 2 —— 灵感港：报刊头版 ---------------------------- */
    {
      id: 'broadsheet', name: '报刊头版', sub: '灵感港 · 纸张与衬线标题',
      t: { ink: '#241f1b', ink2: '#7a6a56', accent: '#c0392b', gold: '#bd9145', bgSolid: '#e9dfcd', card: '#f2e9d8' },
      bg: 'radial-gradient(130% 105% at 12% 0%,#fbf5e7 0%,#f2e9d6 46%,#e6dbc4 100%)',
      fx: ['paper', 'wrinkle', 'grain', 'vignette'], dark: false,
      title: { font: 'heavy', size: 86, lh: 1.06 },
      kicker: { font: 'mono', color: '#7a6a56' },
      decor: function (x) {
        var t = x.t, L = x.L;
        if (x.layout === 'split') return;
        x.add(CV.S('f1', 'rect', { x: 20, y: 20, w: W - 40, h: H - 40, color: 'transparent', bw: 3, bc: t.ink, opacity: .92 }));
        x.add(CV.S('f2', 'rect', { x: 29, y: 29, w: W - 58, h: H - 58, color: 'transparent', bw: 1, bc: t.ink, opacity: .5 }));
        if (x.layout === 'poster') {
          x.add(CV.S('r0', 'bar', { x: W / 2 - 30, y: 236, w: 60, h: 5, color: t.accent }));
          return;
        }
        x.add(CV.S('tag', 'rect', { x: M - 2, y: 34, w: 158, h: 34, color: t.accent }));
        var d = find(L, 'date');
        if (d) merge(d, { x: M - 2, y: 43, w: 158, align: 'center', size: 14, color: '#fdf6e8', ls: .04 });
        var k = find(L, 'kicker');
        if (k) merge(k, { x: M, y: 86, w: 700, ls: .2, color: t.accent });
        var s = find(L, 'series');
        if (s) merge(s, { y: 108, size: 15, ls: .3, upper: false, color: t.ink2, font: 'mono' });
        var r = find(L, 'rule');
        if (r) merge(r, { y: 138, w: 62, h: 6, color: t.accent });
        var ti = find(L, 'title');
        if (ti) merge(ti, { y: 158, w: 612, size: 88 });
        x.add(CV.S('g1', 'line', { x: M, y: 146, w: 640, h: 2, color: t.ink, opacity: .55 }));
      }
    },
    /* 3 —— 橘鸦：渐变圆格 ------------------------------ */
    {
      id: 'matrix', name: '渐变圆格', sub: '橘鸦 · 卡片与图标矩阵', qaOverlap: true,
      t: { ink: '#16202e', ink2: '#8b97ab', accent: '#3b6cf0', bgSolid: '#f4f6fd', card: '#ffffff' },
      bg: 'linear-gradient(148deg,#eef3ff 0%,#f4f1fd 48%,#f9f2f7 100%)', fx: [], dark: false,
      title: { font: 'heavy', size: 88 },
      series: { font: 'mono', size: 22, ls: .06, color: '#5f7fd0' },
      decor: function (x) {
        var t = x.t, L = x.L;
        x.add(CV.S('halo', 'circle', { x: 820, y: -170, w: 560, h: 560, color: '#ffffff', opacity: .55 }));
        var po = x.layout === 'poster';
        if (!po) {
          x.add(CV.S('card', 'round', { x: 716, y: 128, w: 380, h: 300, color: t.card, radius: 40, opacity: 1, shadow: '0 26px 60px -30px rgba(22,32,46,.36)' }));
          var ic = find(L, 'icon');
          if (ic) merge(ic, { x: 806, y: 158, w: 200, h: 200 });
          var MAT = ['OpenAI/OpenAI#symbol-color', 'Anthropic/Claude#symbol-color', 'Google/Gemini#symbol-color',
            'xAI/Grok#symbol-color', 'DeepSeek/DeepSeek#symbol-color', '月之暗面/Kimi#symbol-color',
            '智谱 AI/智谱 AI#symbol-color', 'MiniMax/MiniMax#symbol-color'];
          for (var mi = 0; mi < 8; mi++) {
            var mx = 726 + (mi % 4) * 88, my = 468 + Math.floor(mi / 4) * 88;
            x.add(CV.S('mc' + mi, 'circle', { x: mx, y: my, w: 72, h: 72, color: '#ffffff', opacity: .92, bw: 1, bc: 'rgba(22,32,46,.08)' }));
            x.add(CV.I('mi' + mi, MAT[mi], { x: mx + 14, y: my + 14, w: 44, h: 44, opacity: .88 }));
          }
        }
        x.add(x.layout !== 'poster' && x.add(CV.S('line1', 'line', { x: M, y: 120, w: 620, h: 1, color: t.ink, opacity: .12 })));
      }
    },
    /* 4 —— JJZY：纸质涂鸦 ------------------------------ */
    {
      id: 'paperdoodle', name: '纸质涂鸦', sub: '渐近自由 · 高饱和手作感',
      t: { ink: '#2a1a20', ink2: '#7a5a4e', accent: '#d0383f', yellow: '#f4bd2a', blue: '#2f5fd0', bgSolid: '#e7dac8' },
      bg: 'radial-gradient(120% 100% at 20% 0%,#f1e6d4 0%,#e7dac8 52%,#dfd0b8 100%)',
      fx: ['paper', 'wrinkle', 'grain'], dark: false,
      title: { font: 'heavy', size: 90, color: '#c8302f', lh: 1.04 },
      sub: { color: '#4a2f34' },
      decor: function (x) {
        var t = x.t, L = x.L;
        x.add(CV.S('edge', 'rect', { x: 0, y: 0, w: 16, h: H, color: t.yellow }));
        x.add(CV.S('ul', 'bar', { x: 70, y: 372, w: 292, h: 13, color: t.yellow, rot: -1.1, radius: 8, opacity: .92 }));
        x.add(CV.S('c1', 'circle', { x: 1026, y: 560, w: 60, h: 60, color: t.blue, opacity: .92 }));
        x.add(CV.S('c2', 'circle', { x: 942, y: 618, w: 24, h: 24, color: t.accent }));
        x.add(CV.S('c3', 'ring', { x: 700, y: 44, w: 66, h: 66, color: 'transparent', bw: 6, bc: t.yellow, opacity: .9 }));
      }
    },
    /* 5 —— 白洛奇：白卡蓝字 ---------------------------- */
    {
      id: 'cardlight', name: '白卡蓝字', sub: '白洛奇 · 圆角卡片与标签',
      t: { ink: '#0f1115', ink2: '#7f8b99', accent: '#2f6bff', bgSolid: '#eef3f7', card: '#ffffff', pill: '#e6efff' },
      bg: 'linear-gradient(160deg,#f4f8fb 0%,#eef3f7 60%,#e9eff5 100%)', fx: [], dark: false,
      title: { font: 'heavy', size: 84, color: '#12306b' },
      decor: function (x) {
        var t = x.t, L = x.L;
        x.add(CV.S('card', 'round', { x: 40, y: 118, w: 700, h: 470, color: t.card, radius: 30, shadow: '0 30px 70px -34px rgba(15,17,21,.28)' }));
        x.add(CV.S('pill', 'round', { x: M + 8, y: 140, w: 156, h: 30, color: t.pill, radius: 99 }));
        var s = find(L, 'series');
        if (s) merge(s, { y: 148, size: 15, ls: .12, upper: true, color: t.accent, font: 'mono' });
        var k = find(L, 'kicker');
        if (k) merge(k, { y: 96, size: 13, color: '#9aa7b5' });
        var ti = find(L, 'title');
        if (ti) merge(ti, { x: 72, y: 206, w: 636, size: 80 });
        var r = find(L, 'rule');
        if (r) merge(r, { x: 72, y: 190, w: 60, h: 4 });
        var sb = find(L, 'sub');
        if (sb) merge(sb, { x: 72, y: 486, w: 620, size: 21 });
        var ic = find(L, 'icon');
        if (ic) merge(ic, { x: 800, y: 210, w: 300, h: 300 });
      }
    },
    /* 6 —— 绿鸭 / 黑鸦：米底红字 ------------------------ */
    {
      id: 'beigeRed', name: '米底红字', sub: '绿鸭 · 黑鸦 · 超粗压缩',
      t: { ink: '#14110e', ink2: '#8a7a68', accent: '#b81f2b', grad: 'linear-gradient(135deg,#2f6bd6 0%,#7c3aed 52%,#c026d3 100%)' },
      bg: 'radial-gradient(130% 110% at 78% 6%,#ffffff 0%,#fbf7ee 46%,#f4eddc 100%)',
      fx: ['paper', 'grain'], dark: false,
      title: { font: 'black', size: 128, lh: .95, ls: -.03, color: '#b81f2b', stroke: 13, strokeColor: '#ffffff' },
      decor: function (x) {
        var t = x.t, L = x.L;
        x.add(CV.S('star', 'star4', { x: 598, y: 128, w: 430, h: 430, color: t.grad, dieCut: 15 }));
        x.add(CV.S('tag', 'round', { x: 52, y: 42, w: 200, h: 44, color: '#2f7d4f', radius: 99 }));
        var s = find(L, 'series');
        if (s) merge(s, { x: 62, y: 54, w: 180, size: 19, color: '#f4fbf6', align: 'center', ls: .02 });
        var k = find(L, 'kicker');
        if (k) merge(k, { opacity: 0 });
        var d = find(L, 'date');
        if (d) merge(d, { x: 880, y: 48, w: 224, size: 26, color: t.ink, align: 'right' });
        var ti = find(L, 'title');
        if (ti) merge(ti, { x: 44, y: 168, w: 560, size: 128, maxH: 400 });
        var ic = find(L, 'icon');
        if (ic) merge(ic, { x: 60, y: 520, w: 148, h: 148, opacity: .95 });
        var sb = find(L, 'sub');
        if (sb) merge(sb, { x: 236, y: 548, w: 380, size: 20, color: '#5a4a3c' });
        var f = find(L, 'foot');
        if (f) merge(f, { x: 56, y: 690, w: 600, size: 11, color: '#8a7a68' });
        var fl = find(L, 'footline');
        if (fl) merge(fl, { opacity: 0 });
        var r = find(L, 'rule');
        if (r) merge(r, { x: 52, y: 130, w: 88, h: 6 });
      }
    },
    /* 7 —— 荡殇：暗色杂志 ------------------------------ */
    {
      id: 'noir', name: '暗色杂志', sub: '荡殇 · 发光与斜体', qaOverlap: true,
      t: { ink: '#f3f5f9', ink2: '#8b97ab', accent: '#ff3b30', violet: '#6d5cff', bandInk: '#f3f5f9' },
      bg: 'radial-gradient(130% 105% at 74% 12%,#1b2233 0%,#11151f 44%,#080a0e 100%)',
      fx: ['glow', 'grain', 'scan'], dark: true,
      title: { font: 'heavy', size: 88, color: '#f7f9fc', shadow: 'glow' },
      series: { color: '#f3f5f9' },
      decor: function (x) {
        var t = x.t, L = x.L;
        x.add(CV.S('r1', 'ring', { x: 770, y: 96, w: 356, h: 356, color: 'transparent', bw: 1.5, bc: 'rgba(243,245,249,.24)' }));
        x.add(CV.S('r2', 'ring', { x: 846, y: 172, w: 204, h: 204, color: 'transparent', bw: 1, bc: 'rgba(243,245,249,.16)' }));
        x.add(CV.S('orb', 'circle', { x: 916, y: 242, w: 64, h: 64, color: t.accent, opacity: .95, shadow: '0 0 60px 20px rgba(255,59,48,.5)' }));
        var ic = find(L, 'icon');
        if (ic) merge(ic, { x: 866, y: 192, w: 164, h: 164, opacity: .9 });
        var ti = find(L, 'title');
        if (ti) merge(ti, { size: 86, ls: -.01 });
        x.add(CV.S('top', 'line', { x: M, y: 112, w: 420, h: 1, color: t.ink, opacity: .18 }));
      }
    },
    /* 8 —— 小明：高对比数据 ---------------------------- */
    {
      id: 'data', name: '高对比数据', sub: '小小小名 · 图表与硬边', qaOverlap: true,
      t: { ink: '#0a0a0a', ink2: '#7a7a7a', accent: '#e2231a', bgSolid: '#fbfbfa' },
      bg: 'linear-gradient(180deg,#ffffff 0%,#fbfbfa 60%,#f2f2f0 100%)', fx: ['grain'], dark: false,
      title: { font: 'heavy', size: 96, color: '#0a0a0a', lh: .98, ls: -.02 },
      decor: function (x) {
        var t = x.t, L = x.L;
        var po = x.layout === 'poster';
        if (po) {
          x.add(CV.S('hard', 'rect', { x: 366, y: 96, w: 428, h: 428, color: 'transparent', bw: 2, bc: t.ink, opacity: .16 }));
          x.add(CV.R('radar', radar([.82, .95, .62, .74, .9, .56]), { x: 396, y: 126, w: 368, h: 368, opacity: .28 }));
        } else {
          x.add(CV.S('fill', 'rect', { x: 712, y: 128, w: 392, h: 392, color: '#ffffff' }));
          x.add(CV.S('hard', 'rect', { x: 712, y: 128, w: 392, h: 392, color: 'transparent', bw: 3, bc: t.ink, opacity: .92 }));
          x.add(CV.R('radar', radar([.82, .95, .62, .74, .9, .56]), { x: 730, y: 146, w: 356, h: 356, opacity: .2 }));
        }
        var ic0 = find(L, 'icon');
        if (ic0) merge(ic0, po ? { x: W / 2 - 54, y: 18, w: 108, h: 108 } : { x: 796, y: 212, w: 224, h: 224 });
        x.add(CV.S('b1', 'rect', { x: M, y: 612, w: 150, h: 4, color: t.accent }));
        x.add(CV.T('bignum', (x.c.badge || '22') + '', { x: 900, y: 604, w: 200, size: 92, font: 'impact', color: t.accent, align: 'right', rot: 0 }));
      }
    },
    /* 9 —— 小心鸦：柔和渐变 ---------------------------- */
    {
      id: 'pastel', name: '柔和渐变', sub: '小心鸦 · 柔光与细描边',
      t: { ink: '#2a2028', ink2: '#9b8a94', accent: '#c9607a', bgSolid: '#fbf2f5', card: '#ffffff' },
      bg: 'linear-gradient(158deg,#fdf1f4 0%,#f6f2fb 52%,#eef1fb 100%)', fx: [], dark: false,
      title: { font: 'heavy', size: 84, color: '#3a2730' },
      decor: function (x) {
        var t = x.t, L = x.L;
        x.add(CV.S('b1', 'circle', { x: -170, y: -140, w: 520, h: 520, color: '#ffffff', opacity: .62 }));
        x.add(CV.S('b2', 'circle', { x: 860, y: 430, w: 420, h: 420, color: '#ffe4ee', opacity: .7 }));
        /* 竖画幅是把横母版挤进窄高画布：卡片+图标塞不下，直接收掉，只留渐变与文字 */
        var vertP = !!x.vertical;
        x.add(CV.S('card', 'round', { x: 678, y: 148, w: 424, h: 424, color: t.card, radius: 32, opacity: vertP ? 0 : .96, bw: 1, bc: 'rgba(42,32,40,.07)' }));
        var ic = find(L, 'icon') || (x.under || []).filter(function (l) { return l && l.type === 'icon'; })[0];
        /* 竖版直接隐藏（共享版式的图标会被「对齐到最近的圆」再搬回左上角压住标题） */
        if (ic) merge(ic, vertP ? { hidden: true, opacity: 0 } : { x: 730, y: 200, w: 320, h: 320, opacity: 1, hidden: false });
        var ti = find(L, 'title');
        if (ti) merge(ti, { w: 580, size: 82 });
        var sb = find(L, 'sub');
        if (sb) merge(sb, { w: x.layout === 'poster' ? 780 : 520 });
      }
    },
    /* 10 —— 构成主义 ----------------------------------- */
    {
      id: 'constructivism', name: '构成主义', sub: '斜切 · 红黑 · 钢铁几何',
      t: { ink: '#16130f', ink2: '#6b6357', accent: '#d61f16', steel: '#4d4841', bgSolid: '#e2d9c6' },
      bg: 'radial-gradient(125% 110% at 18% 4%,#efe7d6 0%,#e2d9c6 46%,#d3c7ad 100%)',
      fx: ['paper', 'wrinkle', 'grain', 'vignette'], dark: false,
      title: { font: 'black', size: 88, lh: .94, ls: -.025, color: '#16130f' },
      decor: function (x) {
        var t = x.t, L = x.L;
        var po = x.layout === 'poster';
        x.add(CV.S('b1', 'rect', { x: po ? 880 : 766, y: po ? 486 : 436, w: po ? 560 : 690, h: 88, color: t.accent, rot: -13 }));
        x.add(CV.S('b2', 'rect', { x: po ? 880 : 766, y: po ? 388 : 340, w: po ? 560 : 690, h: 6, color: t.ink, rot: -13, opacity: .85 }));
        x.add(CV.S('b3', 'rect', { x: po ? 880 : 766, y: po ? 590 : 542, w: po ? 560 : 690, h: 3, color: t.ink, rot: -13, opacity: .5 }));
        x.add(CV.S('ring', 'ring', { x: po ? 848 : 760, y: po ? 132 : 96, w: 236, h: 236, color: 'transparent', bw: 16, bc: t.ink, opacity: .92 }));
        x.add(CV.S('wedge', 'wedge', { x: 0, y: 0, w: 230, h: 230, color: t.ink, opacity: .07 }));
        /* 竖线从日期下方开始，别把右上角日期劈开 */
        x.add(CV.S('bar', 'rect', { x: 1044, y: 320, w: 7, h: H - 320, color: t.ink, opacity: .8 }));
        x.add(CV.T('num', (x.c.badge || ''), { x: 700, y: po ? 596 : 570, w: 320, size: 104, font: 'impact', color: t.ink, align: 'center', rot: -6, opacity: .92 }));
        var ic = find(L, 'icon');
        if (ic) merge(ic, po ? { x: W / 2 - 80, y: 380, w: 160, h: 160 } : { x: 846, y: 96, w: 172, h: 172, opacity: 1 });
        var ti = find(L, 'title');
        if (ti) merge(ti, { y: 168, w: 620, size: 84 });
        /* 日期别被右侧竖线切到 */
        var dt = find(L, 'date');
        if (dt) merge(dt, { x: 884, w: 220 });
        var kb = find(L, 'kicker');
        if (kb) merge(kb, { w: 760 });
      }
    },
    /* 11 —— 包豪斯 ------------------------------------- */
    {
      id: 'bauhaus', name: '包豪斯', sub: '三原色 · 基本形 · 网格',
      t: { ink: '#14110e', ink2: '#6f675c', accent: '#dd3b1f', red: '#dd3b1f', yellow: '#f0b429', blue: '#1e4fd8', bgSolid: '#f1ece1' },
      bg: 'linear-gradient(180deg,#f6f2e9 0%,#f1ece1 48%,#e9e3d5 100%)', fx: ['grain'], dark: false,
      title: { font: 'black', size: 84, lh: .98, ls: -.02, color: '#14110e' },
      decor: function (x) {
        var t = x.t, L = x.L;
        var po = x.layout === 'poster';
        x.add(CV.S('c', 'circle', { x: po ? 52 : 1022, y: po ? 92 : (x.layout === 'split' ? 126 : 44), w: po ? 148 : 118, h: po ? 148 : 118, color: t.red }));
        x.add(CV.S('sq', 'rect', { x: po ? 1024 : 1004, y: po ? 108 : 494, w: po ? 116 : 128, h: po ? 116 : 128, color: t.blue, rot: 10 }));
        x.add(CV.S('tr', 'tri', { x: po ? 1040 : 664, y: po ? 470 : 466, w: 128, h: 112, color: t.yellow }));
        x.add(CV.S('bar1', 'rect', { x: 0, y: 640, w: W, h: 80, color: t.ink }));
        x.add(CV.S('bar2', 'rect', { x: 0, y: 640, w: 132, h: 80, color: t.red }));
        x.add(CV.S('bar3', 'rect', { x: 132, y: 640, w: 132, h: 80, color: t.yellow }));
        x.add(CV.S('bar4', 'rect', { x: 264, y: 640, w: 132, h: 80, color: t.blue }));
        var ic = find(L, 'icon');
        if (ic) merge(ic, po ? { x: W / 2 - 54, y: 46, w: 108, h: 108 } : { x: 744, y: 178, w: 280, h: 280, opacity: 1 });
        var ti = find(L, 'title');
        if (ti) merge(ti, po ? { y: 246, w: 860, x: 150, size: 104 } : { y: 158, w: 604 });
        var f = find(L, 'foot');
        if (f) merge(f, { y: 662, x: 424, w: 520, color: '#f6f2e9' });
        if (po || x.layout === 'feature') {
          var sq = find(L, 'series');
          if (sq) merge(sq, { x: 424, w: 452, align: 'left', color: '#f6f2e9' });
          var dq = find(L, 'date');
          if (dq) merge(dq, { color: '#f6f2e9' });
          /* 竖版会把黑色底带拉高，落在带里的页脚要改成米白，否则黑底黑字看不见 */
          var fq = find(L, 'foot');
          if (fq && (fq.y || 0) >= 600) merge(fq, { color: '#f6f2e9' });
          var kq = find(L, 'kicker');
          if (kq && (kq.y || 0) >= 600) merge(kq, { color: '#f6f2e9' });
        }
        var fl = find(L, 'footline');
        if (fl) merge(fl, { opacity: 0 });
      }
    },

    /* 12 —— 荡殇永魔：撕纸拼贴 ----------------------------- */
    {
      id: 'zine', name: '撕纸拼贴', sub: '荡殇永魔 · 剪纸屑与粗黑对照', qaOverlap: true,
      t: { ink: '#141210', ink2: '#6d6459', accent: '#c8102e', blue: '#1c5fd0', bgSolid: '#f7f6f2' },
      bg: 'linear-gradient(168deg,#faf9f5 0%,#f4f2ec 55%,#e9e6dd 100%)',
      fx: ['paper', 'grain'], dark: false,
      title: { font: 'black', size: 122, lh: .92, ls: -.035, color: '#141210' },
      decor: function (x) {
        var t = x.t, L = x.L, lay = x.layout;
        x.add(CV.S('wall', 'rect', { x: 0, y: 0, w: W, h: H, color: '#f3f1ea', opacity: 1 }));
        var cw = lay === 'poster' ? 1080 : 742;
        x.add(CV.S('clip', 'rect', {
          x: 20, y: 16, w: cw, h: H - 32, color: '#fdfcf8', rot: -1.1,
          shadow: '0 26px 60px -26px rgba(40,32,18,.45)'
        }));
        x.add(CV.S('shade', 'rect', { x: cw - 44, y: 0, w: 56, h: H, color: 'linear-gradient(to right,rgba(80,64,38,0),rgba(80,64,38,.16))' }));
        x.add(CV.R('tear', tearRaw(54), { x: cw - 6, y: 0, w: 54, h: H }));
        if (cw + 380 < W) {
          /* 手绘多维度评分：数据在图层里，维度/数值都能改（面板里编辑） */
          x.add(CV.RADAR('chart', {
            hand: true, seed: 11, rings: 3, max: 100,
            axes: [
              { label: '前端', value: 60.33 }, { label: '后端', value: 55.34 }, { label: '算法', value: 79.79 },
              { label: '数据', value: 69.81 }, { label: '研究', value: 85.07 }, { label: '生态', value: 72.4 }
            ],
            color: t.accent, fill: 'none', fillAlpha: 0, grid: 'rgba(20,18,16,.22)',
            labelColor: '#141210', valueColor: t.accent,
            labelSize: 56, valueSize: 50, valueItalic: true, font: 'heavy', labelGap: 84
          }, { x: cw + 44, y: 178, w: 286, h: 286, opacity: .96 }));
        }
        var ti = find(L, 'title');
        if (ti) merge(ti, lay === 'poster' ? { size: 118 } : { x: 46, y: 118, w: cw - 96, size: 118, maxH: 420 });
        var ic = find(L, 'icon');
        if (ic) merge(ic, lay === 'poster' ? { x: W / 2 - 54, y: 24, w: 108, h: 108 } : { x: cw + 40, y: 562, w: 150, h: 150, opacity: .9 });
        var sb = find(L, 'sub');
        if (sb) merge(sb, { x: 46, y: 566, w: cw - 130, size: 22, color: '#3a332b' });
        var k = find(L, 'kicker');
        if (k) merge(k, { x: 46, y: 52, w: cw - 200, size: 14, color: t.ink2 });
        var s = find(L, 'series');
        if (s) merge(s, { x: 46, y: 76, w: 520, size: 24, color: t.ink });
        var f = find(L, 'foot');
        if (f) merge(f, { x: 46, y: 652, w: 620, size: 12, color: t.ink2 });
        var r = find(L, 'rule');
        if (r) merge(r, { x: 46, y: 110, w: 74, h: 6, color: t.accent });
        var d0 = find(L, 'date'); if (d0) d0.opacity = 0;    /* 撕纸版不用日期层 */
      }
    },
    /* 13 —— 黑鸦：贴纸描边 --------------------------------- */
    {
      id: 'sticker', name: '贴纸描边', sub: '黑鸦 · 巨号白描边红字',
      t: { ink: '#17130f', ink2: '#8a7a5f', accent: '#cf1f26', blue: '#2f6bd6', bgSolid: '#fdf8e9' },
      bg: 'linear-gradient(180deg,#fffdf4 0%,#fbf3dd 56%,#f6ebd0 100%)',
      fx: ['paper', 'grain'], dark: false,
      title: { font: 'black', size: 132, lh: .94, ls: -.03, color: '#cf1f26', stroke: 15, strokeColor: '#ffffff', stroke2: 3, stroke2Color: '#241d15' },
      decor: function (x) {
        var t = x.t, L = x.L;
        x.add(CV.S('rule', 'bar', { x: 56, y: 104, w: W - 112, h: 1, color: t.ink, opacity: .18 }));
        var ic = find(L, 'icon');
        if (ic) merge(ic, { x: 596, y: 150, w: 470, h: 470, dieCut: 16 });
        var ti = find(L, 'title');
        if (ti) merge(ti, { x: 44, y: 176, w: 560, size: 132, maxH: 400 });
        var s = find(L, 'series');
        if (s) merge(s, { x: 56, y: 46, w: 420, size: 27, color: t.ink });
        var d = find(L, 'date');
        if (d) merge(d, { x: 900, y: 40, w: 204, size: 27, align: 'right', color: t.ink, ls: .02 });
        var k = find(L, 'kicker');
        if (k) merge(k, { opacity: 0 });
        var sb = find(L, 'sub');
        if (sb) merge(sb, { x: 56, y: 610, w: 600, size: 19, color: '#8a7a5f' });
        var f = find(L, 'foot');
        if (f) merge(f, { x: 56, y: 668, w: 600, size: 11, color: '#a2937a' });
        var fl = find(L, 'footline');
        if (fl) merge(fl, { opacity: 0 });
      }
    },
    /* 14 —— 渐近自由：糖果立体字 --------------------------- */
    {
      id: 'candy', name: '糖果立体字', sub: '渐近自由 · 渐变描边厚投影',
      t: { ink: '#20170f', ink2: '#7c6a52', accent: '#c0392b', yellow: '#f6c945', bgSolid: '#e9dcc6' },
      bg: 'radial-gradient(125% 105% at 24% 2%,#f3e8d3 0%,#e9dcc6 50%,#dccdb2 100%)',
      fx: ['paper', 'wrinkle', 'grain'], dark: false,
      title: {
        font: 'heavy', size: 104, lh: 1.0, ls: -.02, color: '#f8d24a',
        stroke: 9, strokeColor: '#1b1410', shadow: 'candy'
      },
      decor: function (x) {
        var t = x.t, L = x.L;
        var ti = find(L, 'title');
        if (ti) merge(ti, { x: 62, w: 700 });
        var ic = find(L, 'icon');
        if (ic) merge(ic, { x: 768, y: 196, w: 316, h: 316 });
        x.add(CV.S('edge', 'rect', { x: 0, y: 0, w: 14, h: H, color: t.accent, opacity: .9 }));
        x.add(CV.S('ul', 'bar', { x: 74, y: 434, w: 288, h: 12, color: t.yellow, rot: -1.2, radius: 8, opacity: .85 }));
      }
    },

    /* 15 —— 报纸·经典 */

    /* 15 —— 报纸·华尔街 */

    /* 15 —— 报纸·泰晤士 */

    /* 15 —— 报纸·现代 */

    /* 15 —— 报纸·复古 */

    /* 16 —— 技术编辑部 ------------------------------------ */
    {
      id: 'editorial', name: '技术编辑部', sub: '小小小名 · 规格表与细密标注',
      t: { ink: '#0b0b0c', ink2: '#77787c', accent: '#e2231a', bgSolid: '#fbfbfa' },
      bg: 'linear-gradient(180deg,#ffffff 0%,#fbfbfa 62%,#f1f1ef 100%)',
      fx: ['grain'], dark: false,
      title: { font: 'black', size: 92, lh: .98, ls: -.03, color: '#0b0b0c' },
      decor: function (x) {
        var t = x.t, L = x.L;
        if (x.layout === 'split') return;
        x.add(CV.S('top', 'bar', { x: 56, y: 40, w: 1048, h: 2, color: t.ink }));
        x.add(CV.S('bot', 'bar', { x: 56, y: 664, w: 1048, h: 2, color: t.ink }));
        x.add(CV.S('box', 'rect', { x: 700, y: 96, w: 404, h: 404, color: 'transparent', bw: 2, bc: t.ink }));
        x.add(CV.T('nolabel', 'No.561 / SPEC SHEET', {
          x: 56, y: 50, w: 420, size: 10.5, font: 'mono', ls: .34, color: t.ink2
        }));
        x.add(CV.T('seq', '01 — 06', {
          x: 960, y: 50, w: 144, size: 10.5, font: 'mono', ls: .3, color: t.ink2, align: 'right'
        }));
        var rows = [
          ['MODEL', 'AI 日报'],
          ['PERIOD', x.c.date || '2026.10.28'],
          ['ENTRIES', '22 条'],
          ['LATENCY', '5 min 54 s']
        ];
        rows.forEach(function (r, i) {
          x.add(CV.T('sk' + i, r[0], { x: 700, y: 512 + i * 34, w: 110, size: 10, font: 'mono', ls: .22, color: t.ink2 }));
          x.add(CV.T('sv' + i, r[1], { x: 812, y: 508 + i * 34, w: 292, size: 15, font: 'bold', weight: 700, ls: .02, color: t.ink }));
          if (i) x.add(CV.S('sl' + i, 'bar', { x: 700, y: 508 + i * 34, w: 404, h: 1, color: t.ink, opacity: .12 }));
        });
        x.add(CV.T('mark', 'AI · DAILY · BRIEF', {
          x: 56, y: 606, w: 480, size: 10.5, font: 'mono', ls: .32, color: t.ink2
        }));
        x.add(CV.S('acc', 'bar', { x: 56, y: 588, w: 92, h: 4, color: t.accent }));
        var ic = find(L, 'icon');
        if (ic) merge(ic, { x: 752, y: 112, w: 296, h: 296 });
        var ti = find(L, 'title');
        if (ti) merge(ti, { x: 56, y: 172, w: 616, size: 88 });
        var k = find(L, 'kicker');
        if (k) merge(k, { x: 56, y: 110, w: 480, size: 11, ls: .2, color: t.ink2 });
        var s = find(L, 'series');
        if (s) merge(s, { x: 56, y: 74, w: 520, size: 17, ls: .04, color: t.ink });
        var d = find(L, 'date');
        if (d) merge(d, { opacity: 0 });
        var r = find(L, 'rule');
        if (r) merge(r, { x: 56, y: 148, w: 64, h: 5 });
        var sb = find(L, 'sub');
        if (sb) merge(sb, { x: 56, y: 512, w: 600, size: 17, lh: 1.62, color: '#3d3e42' });
        var f = find(L, 'foot');
        if (f) merge(f, { x: 56, y: 634, w: 600, size: 10.5, ls: .16, color: t.ink2 });
      }
    },

    /* 17 —— 故障拼贴 ---------------------------------------- */
    {
      id: 'glitch', name: '故障拼贴', sub: '小小小名 · 深色扫描与错位重影', qaOverlap: true,
      t: { ink: '#eef2f8', ink2: '#7f8ba0', accent: '#ff2d55', cyan: '#22d3ee', bgSolid: '#0a0c11' },
      bg: 'radial-gradient(120% 100% at 70% 6%,#161b26 0%,#0d1017 52%,#06070b 100%)',
      fx: ['grain', 'scan'], dark: true,
      title: { font: 'black', size: 94, lh: .98, ls: -.03, color: '#eef2f8' },
      decor: function (x) {
        var t = x.t, L = x.L;
        var ti = find(L, 'title');
        if (ti) {
          x.add(CV.T('g1', ti.text, {
            x: ti.x - 6, y: ti.y - 2, w: ti.w, size: ti.size, font: ti.font, weight: ti.weight,
            lh: ti.lh, ls: ti.ls, align: ti.align, color: 'rgba(34,211,238,.55)', opacity: .3,
            fit: ti.fit, maxH: ti.maxH
          }));
          x.add(CV.T('g2', ti.text, {
            x: ti.x + 6, y: ti.y + 2, w: ti.w, size: ti.size, font: ti.font, weight: ti.weight,
            lh: ti.lh, ls: ti.ls, align: ti.align, color: 'rgba(255,45,85,.55)', opacity: .3,
            fit: ti.fit, maxH: ti.maxH
          }));
          if (x.layout !== 'poster') merge(ti, { x: 64, y: 158, w: 640, size: 90 });
        }
        for (var i = 0; i < 3; i++) {
          x.add(CV.S('h' + i, 'rect', { x: 1046 - i * 7, y: 118 + i * 12, w: 12, h: 92, color: t.cyan, rot: -18, opacity: .55 - i * .13 }));
        }
        x.add(CV.S('frame', 'rect', { x: 700, y: 108, w: 404, h: 404, color: 'transparent', bw: 1.5, bc: 'rgba(238,242,248,.3)' }));
        x.add(CV.S('cor1', 'rect', { x: 700, y: 108, w: 26, h: 26, color: t.accent }));
        x.add(CV.S('cor2', 'rect', { x: 1078, y: 486, w: 26, h: 26, color: t.cyan }));
        var ic = find(L, 'icon');
        if (ic) merge(ic, x.layout === 'poster' ? { x: W / 2 - 54, y: 26, w: 108, h: 108 } : { x: 752, y: 160, w: 300, h: 300 });
      }
    },
    /* 18 —— 金色斜体 ---------------------------------------- */
    {
      id: 'golden', name: '金色斜体', sub: '灵感港 · 描金大标与叠影方块', qaOverlap: true,
      t: { ink: '#241f1b', ink2: '#7a6a56', accent: '#c0392b', gold: '#c8a24a', bgSolid: '#efe6d3' },
      bg: 'radial-gradient(125% 105% at 24% 0%,#f7f0df 0%,#ece2cd 50%,#ded1b6 100%)',
      fx: ['paper', 'wrinkle', 'grain'], dark: false,
      title: { font: 'impact', size: 100, lh: .98, ls: -.005, color: '#c8a24a', italic: true, stroke: 3, strokeColor: '#2b2721' },
      decor: function (x) {
        var t = x.t, L = x.L;
        x.add(CV.S('tag', 'rect', { x: 48, y: 34, w: 142, h: 32, color: t.accent }));
        x.add(CV.S('r1', 'bar', { x: 48, y: 92, w: W - 96, h: 2, color: t.ink, opacity: .5 }));
        x.add(CV.S('r2', 'bar', { x: 48, y: 664, w: W - 96, h: 2, color: t.ink, opacity: .5 }));
        x.add(CV.S('c1', 'rect', { x: 806, y: 150, w: 180, h: 180, color: t.gold, opacity: .95 }));
        x.add(CV.S('c2', 'rect', { x: 846, y: 190, w: 180, h: 180, color: '#9fc0e8', opacity: .9 }));
        x.add(CV.S('c3', 'rect', { x: 826, y: 170, w: 180, h: 180, color: 'transparent', bw: 2, bc: t.ink, opacity: .45 }));
        var ic = find(L, 'icon');
        if (ic) merge(ic, { x: 866, y: 210, w: 140, h: 140 });
        var ti = find(L, 'title');
        if (ti) merge(ti, { x: 52, y: 196, w: 720, size: 96 });
        var k = find(L, 'kicker');
        if (k) merge(k, { x: 50, y: 41, w: 138, size: 10.5, color: '#fff', ls: .02, upper: false, align: 'center' });
        var s = find(L, 'series');
        if (s) merge(s, { x: 208, y: 74, w: 500, size: 15, font: 'mono', ls: .18, upper: true, color: t.ink2 });
        var d = find(L, 'date');
        if (d) merge(d, { x: 848, y: 42, w: 248, size: 13, color: t.ink2 });
        var r = find(L, 'rule');
        if (r) merge(r, { x: 52, y: 152, w: 88, h: 6, color: t.accent });
        var sb = find(L, 'sub');
        if (sb) merge(sb, { x: 52, y: 470, w: 560, size: 21, color: '#4a4238' });
        var f = find(L, 'foot');
        if (f) merge(f, { x: 48, y: 678, w: 620, size: 11, ls: .1, color: t.ink2 });
      }
    },
    /* 19 —— 渐变丝带 ---------------------------------------- */
    {
      id: 'ribbon', name: '渐变丝带', sub: '绿鸭 · 2.5D 丝带与四角星',
      t: { ink: '#16130f', ink2: '#8a7a68', accent: '#b81f2b', bgSolid: '#f5f1e6' },
      bg: 'linear-gradient(160deg,#fbf7ee 0%,#f5f1e6 55%,#ebe4d4 100%)',
      fx: ['paper', 'grain'], dark: false,
      title: { font: 'heavy', size: 104, lh: .96, ls: -.025, color: '#b81f2b' },
      decor: function (x) {
        var t = x.t, L = x.L;
        x.add(CV.S('rb1', 'round', { x: 742, y: 96, w: 400, h: 118, color: 'linear-gradient(135deg,#3b82f6 0%,#a855f7 100%)', radius: 32, rot: -22, opacity: .96 }));
        x.add(CV.S('rb2', 'round', { x: 742, y: 238, w: 400, h: 118, color: 'linear-gradient(135deg,#a855f7 0%,#ec4899 100%)', radius: 32, rot: 22, opacity: .96 }));
        x.add(CV.S('star', 'star4', { x: 902, y: 386, w: 190, h: 190, color: 'linear-gradient(135deg,#22d3ee 0%,#3b82f6 100%)', opacity: .92 }));
        x.add(CV.S('tag', 'round', { x: 48, y: 36, w: 148, h: 30, color: '#2f7d4f', radius: 99 }));
        x.add(CV.S('r1', 'bar', { x: 48, y: 622, w: 96, h: 6, color: t.ink }));
        var ti = find(L, 'title');
        if (ti) merge(ti, { x: 56, y: 152, w: 640, size: 104 });
        var k = find(L, 'kicker');
        if (k && x.layout !== 'split') merge(k, { x: 62, y: 42, w: 200, size: 12, color: '#f4fbf6', ls: .04, upper: false });
        var ic = find(L, 'icon');
        if (ic) merge(ic, { x: 612, y: 330, w: 190, h: 190 });
        var sb = find(L, 'sub');
        if (sb) merge(sb, { x: 56, y: 470, w: 560, size: 21 });
        var f = find(L, 'foot');
        if (f) merge(f, { x: 56, y: 646, w: 600, size: 11, ls: .1 });
      }
    },
    /* 20 —— 衬线矩阵 ---------------------------------------- */
    {
      id: 'serifgrid', name: '衬线矩阵', sub: '橘鸦 · 衬线西文与 3x3 圆格', qaOverlap: true,
      t: { ink: '#1b2230', ink2: '#7f8ea6', accent: '#3b6cf0', bgSolid: '#f6f8fd', card: '#ffffff' },
      bg: 'linear-gradient(150deg,#eef3ff 0%,#f6f2fc 48%,#fbf3f6 100%)',
      fx: [], dark: false,
      title: { font: 'serif', size: 84, lh: 1.0, ls: -.01, color: '#1b2230' },
      decor: function (x) {
        var t = x.t, L = x.L;
        x.add(CV.S('halo', 'circle', { x: 860, y: -180, w: 540, h: 540, color: '#ffffff', opacity: .5 }));
        var MAT = ['OpenAI/OpenAI#symbol-color', 'Anthropic/Claude#symbol-color', 'Google/Gemini#symbol-color',
          'xAI/Grok#symbol-color', 'DeepSeek/DeepSeek#symbol-color', '月之暗面/Kimi#symbol-color',
          '智谱 AI/智谱 AI#symbol-color', 'MiniMax/MiniMax#symbol-color', '字节跳动/豆包#symbol-color'];
        for (var i = 0; i < 9; i++) {
          var cx = 728 + (i % 3) * 118, cy = 148 + Math.floor(i / 3) * 118;
          x.add(CV.S('mc' + i, 'circle', { x: cx, y: cy, w: 100, h: 100, color: '#ffffff', opacity: .96, bw: 1, bc: 'rgba(27,34,48,.07)' }));
          if (i === 4) continue;
          x.add(CV.I('mi' + i, MAT[i], { x: cx + 24, y: cy + 24, w: 52, h: 52, opacity: .92 }));
        }
        var ti = find(L, 'title');
        if (ti) merge(ti, { x: 64, y: 186, w: 600, size: 80 });
        var sb = find(L, 'sub');
        if (sb) merge(sb, { x: 64, y: 430, w: 520, size: 21 });
        var s = find(L, 'series');
        if (s) merge(s, { x: 64, y: 96, w: 520, size: 20, font: 'mono', ls: .12, upper: true, color: t.accent });
        var ic = find(L, 'icon');
        if (ic) merge(ic, { x: 850, y: 270, w: 56, h: 56, opacity: 1 });
        var f = find(L, 'foot');
        if (f) merge(f, { x: 64, y: 662, w: 600, size: 12, ls: .06 });
      }
    },
    /* 21 —— 极简巨字 ---------------------------------------- */
    {
      id: 'flat', name: '极简巨字', sub: '黑鸦 · 纯色底与两行巨字',
      t: { ink: '#16130f', ink2: '#7d7362', accent: '#d8232a', bgSolid: '#f7edd8' },
      bg: 'linear-gradient(180deg,#fcf5e3 0%,#f6eacf 58%,#efe0c0 100%)',
      fx: ['paper', 'grain'], dark: false,
      title: { font: 'black', size: 138, lh: .92, ls: -.035, color: '#16130f' },
      decor: function (x) {
        var t = x.t, L = x.L;
        x.add(CV.S('r1', 'bar', { x: 56, y: 618, w: 112, h: 7, color: t.accent }));
        var ti = find(L, 'title');
        if (ti) merge(ti, x.layout === 'poster' ? { size: 128 } : { x: 52, y: 150, w: 700, size: 136, maxH: 380 });
        var ic = find(L, 'icon');
        if (ic) merge(ic, x.layout === 'poster' ? { x: W / 2 - 54, y: 26, w: 108, h: 108 } : { x: 792, y: 196, w: 300, h: 300 });
        var sb = find(L, 'sub');
        if (sb) merge(sb, { x: 56, y: 486, w: 560, size: 21 });
        var s = find(L, 'series');
        if (s) merge(s, { x: 56, y: 74, w: 520, size: 19, font: 'mono', ls: .1, upper: true, color: t.ink2 });
        var f = find(L, 'foot');
        if (f) merge(f, { x: 56, y: 642, w: 600, size: 11, ls: .1 });
      }
    },

    /* 22 —— 小心鸦：按 1600×900 原图实测比例复刻 ---------------- */
    {
      id: 'xiaoxinya', name: '小心鸦', sub: '小心鸦Xxya · 浅渐变白卡', noPaper: true,
      t: { ink: '#141517', ink2: '#8e9096', card: '#ffffff', brand: '#da7858' },
      bg: 'linear-gradient(115deg,#f2d0c6 0%,#fbf1ef 46%,#fbf1ef 62%,#f4dbd4 100%)',
      fx: [], dark: false,
      title: { font: 'heavy', size: 87, weight: 900, lh: 1.04, ls: -.01, color: '#da7858', fit: false, maxH: 0 },
      decor: function (x) {
        var t = x.t, L = x.L, lay = x.layout;
        var Wd = x.W, Ht = x.H;
        var brand = x.brand || t.brand;
        x.bgOverride = 'linear-gradient(118deg,' + CV.tint(brand, 0.52) + ' 0%,' + CV.tint(brand, 0.86) + ' 34%,' +
          CV.tint(brand, 0.93) + ' 58%,' + CV.tint(brand, 0.94) + ' 74%,' + CV.tint(brand, 0.78) + ' 100%)';

        /* 白卡（实测：x 5.5%W, y 26.7%H, 29.4%W × 52.4%H, 圆角 3.75%W） */
        x.add(CV.S('card', 'round', {
          x: Math.round(Wd * 0.055), y: Math.round(Ht * 0.2667),
          w: Math.round(Wd * 0.2938), h: Math.round(Ht * 0.5244),
          color: t.card, radius: Math.round(Wd * 0.0375),
          shadow: '0 22px 44px -26px rgba(120,60,40,.35)'
        }));

        if (lay === 'poster') {   /* posterHideSub */
          var icp = find(L, 'icon');
          if (icp) merge(icp, { x: Math.round(Wd / 2 - Wd * 0.0844), y: Math.round(Ht * 0.30), w: Math.round(Wd * 0.169), h: Math.round(Wd * 0.169) });
          var sb0 = find(L, 'sub'); if (sb0) sb0.opacity = 0;
          var tp = find(L, 'title');
          if (tp) merge(tp, { x: Math.round(Wd * 0.08), y: Math.round(Ht * 0.60), w: Math.round(Wd * 0.84), align: 'center', size: Math.round(Wd * 0.062), color: brand });
          ['date', 'series', 'rule', 'foot', 'footline'].forEach(function (r) { var l = find(L, r); if (l) l.opacity = 0; });
          var kp = find(L, 'kicker');
          if (kp) merge(kp, { x: Math.round(Wd * 0.08), y: Math.round(Ht * 0.55), w: Math.round(Wd * 0.84), align: 'center', size: Math.round(Wd * 0.0188), color: t.ink2 });
          return;
        }

        /* 左上白圈（实测：中心 8.4%W, 14.1%H，直径 4.9%W） */
        /* 左上白圈里放一个同品牌小图标 */
        var d0 = Math.round(Wd * 0.0488);
        x.add(CV.S('dot0', 'circle', {
          x: Math.round(Wd * 0.0844 - d0 / 2), y: Math.round(Ht * 0.1411 - d0 / 2), w: d0, h: d0,
          color: '#ffffff', bw: 2, bc: 'rgba(255,255,255,.9)',
          shadow: '0 6px 16px -6px rgba(150,80,55,.35)'
        }));

        x.add(CV.I('minilogo', x.c.icon, {
          x: Math.round(Wd * 0.0844 - d0 * 0.30), y: Math.round(Ht * 0.1411 - d0 * 0.30),
          w: Math.round(d0 * 0.60), h: Math.round(d0 * 0.60)
        }));

        /* 右上 pill（实测：x 82.6%W, y 5.6%H, 12.5%W × 5.6%H；实心品牌色 + 白字） */
        var pw = Math.round(Wd * 0.125), ph = Math.round(Ht * 0.0556);
        x.add(CV.S('pill', 'round', { x: Math.round(Wd * 0.826), y: Math.round(Ht * 0.0556), w: pw, h: ph, color: brand, radius: 999 }));
        x.add(CV.T('pilltext', 'AI 快讯', {
          x: Math.round(Wd * 0.826), y: Math.round(Ht * 0.0556 + ph * 0.24), w: pw,
          size: Math.round(Wd * 0.0138), font: 'noto', weight: 700, color: '#ffffff', align: 'center', ls: .01
        }));

        /* focus 行（实测：x 40%W, y 29.8%H, 30px@1600） */
        var k = find(L, 'kicker');
        if (k) merge(k, {
          x: Math.round(Wd * 0.40), y: Math.round(Ht * 0.298), w: Math.round(Wd * 0.55),
          size: Math.round(Wd * 0.0188), font: 'noto', weight: 700, ls: .06,
          color: CV.tint(brand, 0.18), upper: false
        });

        /* 标题（实测：x 40%W, y 36.7%H, 字号 7.5%W, lh 1.04） */
        var ti = find(L, 'title');
        if (ti) merge(ti, {
          x: Math.round(Wd * 0.40), y: Math.round(Ht * 0.367), w: Math.round(Wd * 0.56),
          size: Math.round(Wd * 0.075), font: 'noto', weight: 700, lh: 1.04, ls: 0,
          color: brand, fit: false, maxH: 0, stroke: 2.2 * (Wd / 1160), strokeColor: 'rgba(255,255,255,.34)'
        });

        /* 日期（实测：右边缘 95.1%W, 顶部 15%H, 90px@1600） */
        var d = find(L, 'date');
        if (d) merge(d, {
          x: Math.round(Wd * 0.60), y: Math.round(Ht * 0.148), w: Math.round(Wd * 0.351),
          size: Math.round(Wd * 0.0563), font: 'bold', weight: 700, ls: -.02, color: t.ink, align: 'right'
        });

        /* 副信息（实测：x 40%W, y 68.3%H, 46px@1600） */
        var sb = find(L, 'sub');
        if (sb) merge(sb, {
          x: Math.round(Wd * 0.40), y: Math.round(Ht * 0.683), w: Math.round(Wd * 0.56),
          size: Math.round(Wd * 0.0288), font: 'bold', weight: 700, lh: 1.35, color: t.ink
        });

        /* 图标进卡（实测 16.9%W 居中） */
        var ic = find(L, 'icon');
        if (ic) merge(ic, {
          x: Math.round(Wd * 0.055 + Wd * 0.2938 / 2 - Wd * 0.0844),
          y: Math.round(Ht * 0.2667 + Ht * 0.5244 / 2 - Wd * 0.0844),
          w: Math.round(Wd * 0.169), h: Math.round(Wd * 0.169)
        });

        ['series', 'rule', 'foot', 'footline'].forEach(function (r) { var l = find(L, r); if (l) l.opacity = 0; });
      }
    },

    /* 23 —— 渐近自由：米色纸 + 巨型贴纸图标 + 黄红两行粗描边标题 ------ */
    {
      id: 'jianjinziyou', name: '渐近自由', sub: '渐近自由JJZY · 贴纸大字', qaBleed: true,
      t: { ink: '#14100a', ink2: '#5a5140', paper: '#e9ddc4', yellow: '#f5c33b', red: '#f0555b' },
      bg: '#eae0c8',
      paperCfg: { on: false, opacity: 20, noise: 42, scale: 320 },
      fx: ['grain'],
      dark: false,
      title: { font: 'heavy', size: 157, weight: 900, lh: 1.02, ls: 0, color: '#f5c33b', fit: false, maxH: 0,
               stroke: 14, strokeColor: '#14100a', stroke2: 5, stroke2Color: '#ffffff' },
      decor: function (x) {
        var t = x.t, L = x.L, lay = x.layout;
        var Wd = x.W, Ht = x.H;
        var k = Wd / 1600;

        var head = Math.round(Wd * 0.0325);
        var stk = Math.max(2, Math.round(14 * k));      /* 黑描边 */
        var stk2 = Math.max(1, Math.round(5 * k));      /* 白外圈 */

        /* 页眉：左标题 + 右日期 + 细分隔线 */
        var se = find(L, 'series');
        if (se) merge(se, {
          x: Math.round(Wd * 0.094), y: Math.round(Ht * 0.010), w: Math.round(Wd * 0.42),
          size: head, font: 'heavy', weight: 900, ls: .10, color: t.ink, upper: false, opacity: 1
        });
        var da = find(L, 'date');
        if (da) merge(da, {
          x: Math.round(Wd * 0.68), y: Math.round(Ht * 0.012), w: Math.round(Wd * 0.245),
          size: head, font: 'heavy', weight: 900, ls: .06, color: t.ink, align: 'right'
        });
        var ru = find(L, 'rule');
        if (ru) merge(ru, {
          x: Math.round(Wd * 0.0625), y: Math.round(Ht * 0.078), w: Math.round(Wd * 0.875),
          h: Math.max(1, Math.round(1.6 * k)), color: 'rgba(20,16,10,.20)', radius: 0, opacity: 1
        });
        var ki = find(L, 'kicker');
        if (ki) merge(ki, { opacity: 0 });

        /* 巨型贴纸图标（白发光边） */
        var size = Math.round(Wd * 0.47);
        var ic = find(L, 'icon');
        if (ic) merge(ic, {
          x: Math.round(-Wd * 0.02), y: Math.round(Ht * 0.085), w: size, h: size,
          filter: 'drop-shadow(0 0 ' + Math.round(10 * k) + 'px #fff) drop-shadow(0 0 ' + Math.round(18 * k) + 'px rgba(255,255,255,.85))'
        });

        /* 标题按行拆层，黄/红交替 */
        var lines = String(x.c.title || '').split('\n').filter(function (s) { return s.trim(); });
        var cols = [t.yellow, t.red, t.yellow, t.red];
        var tsize = Math.round(Wd * 0.135);
        var ty = [0.117, 0.578, 0.800, 1.02];
        var tx = [0.306, 0.312, 0.312, 0.312];

        var ti = find(L, 'title');
        if (ti) {
          if (lines.length) merge(ti, {
            x: Math.round(Wd * tx[0]), y: Math.round(Ht * ty[0]), w: Math.round(Wd * (1 - tx[0] - 0.006)),
            text: lines[0], size: tsize, color: cols[0], font: 'heavy', weight: 900, lh: 1.02, ls: 0,
            stroke: stk, strokeColor: t.ink, stroke2: stk2, stroke2Color: '#ffffff',
            fit: false, maxH: 0, align: 'left'
          });
          else merge(ti, { opacity: 0 });
        }
        for (var i = 1; i < lines.length && i < 4; i++) {
          x.add(CV.T('title' + (i + 1), lines[i], {
            x: Math.round(Wd * tx[i]), y: Math.round(Ht * ty[i]), w: Math.round(Wd * (1 - tx[i] - 0.006)),
            size: tsize, color: cols[i], font: 'heavy', weight: 900, lh: 1.02, ls: 0,
            stroke: stk, strokeColor: t.ink, stroke2: stk2, stroke2Color: '#ffffff'
          }));
        }

        /* 副信息放底部（若内容里有） */
        var sb = find(L, 'sub');
        if (sb) merge(sb, { opacity: 0 });
        var ft = find(L, 'foot');
        if (ft) merge(ft, { opacity: 0 });
        var fl = find(L, 'footline');
        if (fl) merge(fl, { opacity: 0 });
      }
    }
,

    /* 24 —— 橘鸦：极浅底 + 两行粗标题 + 图标圆阵 ---------------- */
    {
      id: 'juya', name: '橘鸦', sub: '橘鸦Juya · 图标圆阵',
      t: { ink: '#101114', ink2: '#6b7280', brand: '#4285f4' },
      bg: 'linear-gradient(180deg,#ffffff 0%,#f7f9fc 58%,#f2f6fd 100%)',
      paperCfg: { on: false, opacity: 8, noise: 10, scale: 360 },
      fx: [],
      dark: false,
      title: { font: 'heavy', size: 101, weight: 800, lh: 1.04, ls: -.015, color: '#101114', fit: false, maxH: 0 },
      decor: function (x) {
        var t = x.t, L = x.L, lay = x.layout, c = x.c;
        var Wd = x.W, Ht = x.H;
        var brand = x.brand || t.brand;

        /* 背景：极浅品牌色调，右边略深 */
        x.bgOverride = 'linear-gradient(180deg,#ffffff 0%,' + CV.tint(brand, 0.955) + ' 55%,' + CV.tint(brand, 0.91) + ' 100%)';

        /* 左上：日期 · 条数（品牌色，等宽） */
        var head = Math.round(Wd * 0.0475);
        var se = find(L, 'series');
        var headTxt = (c.date || '') + (c.badge ? '   ·   ' + c.badge : '');
        if (se) merge(se, {
          x: Math.round(Wd * 0.0688), y: Math.round(Ht * 0.068), w: Math.round(Wd * 0.45),
          text: headTxt, size: head, font: 'mono', weight: 400, ls: .06, color: brand, opacity: 1
        });

        if (lay === 'poster') {
          var tp0 = find(L, 'title');
          if (tp0) merge(tp0, { x: Math.round(Wd * 0.08), y: Math.round(Ht * 0.09), w: Math.round(Wd * 0.84), align: 'center', size: Math.round(Wd * 0.070), color: t.ink, fit: true, maxH: Math.round(Wd * 0.070 * 1.2) });
          var sp0 = find(L, 'sub');
          if (sp0) merge(sp0, { x: Math.round(Wd * 0.10), y: Math.round(Ht * 0.24), w: Math.round(Wd * 0.80), align: 'center', size: Math.round(Wd * 0.045) });
          var icp = find(L, 'icon'); if (icp) icp.opacity = 0;
          ['kicker', 'date', 'rule', 'foot', 'footline', 'series'].forEach(function (r) { var l = find(L, r); if (l) l.opacity = 0; });
          return;
        }

        /* 行1：品牌名（黑） */
        var lines = String(c.title || '').split('\n');
        var l1 = (lines[0] || '').trim();
        var l2 = (lines.slice(1).join(' ').trim() || String(c.sub || '').replace(/\[\[|\]\]/g, '')).trim();
        var ti = find(L, 'title');
        if (ti) merge(ti, {
          x: Math.round(Wd * 0.0688), y: Math.round(Ht * 0.345), w: Math.round(Wd * 0.515),
          text: l1,
          size: Math.round(Wd * 0.0578), font: pickFont(c.title), weight: 700, lh: 1.04, ls: -.028,
          color: t.ink, align: 'left', fit: false, maxH: 0
        });

        /* 行2：产品名（品牌色）+ 荧光笔底线 */
        var sb = find(L, 'sub');
        var line2 = l2;
        if (sb) merge(sb, {
          x: Math.round(Wd * 0.0688), y: Math.round(Ht * 0.527), w: Math.round(Wd * 0.30),
          text: line2, size: Math.round(Wd * 0.0715), font: pickFont(line2), weight: 700, lh: 1.10,
          ls: -.02, color: brand, opacity: 1, maxH: 0
        });
        x.add(CV.S('hili', 'bar', {
          x: Math.round(Wd * 0.0688), y: Math.round(Ht * 0.645), w: Math.round(Wd * 0.269),
          h: Math.round(Ht * 0.024), color: brand, opacity: .22, radius: 2
        }));

        /* 右侧图标圆阵：9 / 6 / 4 / 3 */
        var pool = (CV.JUYA_POOL || []).slice();
        var main = c.icon || 'OpenAI/ChatGPT#symbol-color';
        var extra = String(c.icons || '').split(/[,\n]/).map(function (s) { return s.trim(); }).filter(Boolean);
        var want = 1 + extra.length;
        var n = extra.length ? (want <= 3 ? 3 : (want === 4 ? 4 : (want <= 6 ? 6 : 9))) : 9;
        var ids = [main].concat(extra);
        for (var i = 0; i < pool.length && ids.length < n; i++) if (pool[i] !== main) ids.push(pool[i]);
        var grid = n === 9 ? [3, 3] : (n === 6 ? [3, 2] : (n === 4 ? [2, 2] : [3, 1]));
        var d = Math.round(Wd * 0.125);
        var gap = Math.round(Wd * 0.0106);
        var gx = Math.round(Wd - Wd * 0.045 - (grid[0] * d + (grid[0] - 1) * gap));
        var totalH = grid[1] * d + (grid[1] - 1) * gap;
        var gy = Math.round(Ht * 0.524 - totalH / 2);
        for (var k = 0; k < n; k++) {
          var col = k % grid[0], row = Math.floor(k / grid[0]);
          var cx = gx + col * (d + gap), cy = gy + row * (d + gap);
          x.add(CV.S('ring' + k, 'circle', {
            x: cx, y: cy, w: d, h: d, color: '#ffffff', radius: 999,
            bw: Math.max(2, Math.round(Wd * 0.0025)), bc: k === 0 ? brand : '#101114'
          }));
          x.add(CV.I('ringicon' + k, ids[k] || main, {
            x: cx + Math.round(d * 0.22), y: cy + Math.round(d * 0.22),
            w: Math.round(d * 0.56), h: Math.round(d * 0.56)
          }));
        }

        /* 原来的主图标挪进第一个圆（避免它单独出现在别处） */
        var ic = find(L, 'icon');
        if (ic) ic.opacity = 0;    /* 圆阵第 1 个圆已经画了主图标 */
        ['kicker', 'date', 'rule', 'foot', 'footline'].forEach(function (r) { var l = find(L, r); if (l) l.opacity = 0; });
      }
    },

    /* 25 —— 橘鸦·中文：中文副标黑字 + 细下划线 ------------------ */
    {
      id: 'juya_cn', name: '橘鸦·中文', sub: '橘鸦Juya · 中文副标黑字',
      t: { ink: '#101114', ink2: '#6b7280', brand: '#4285f4' },
      bg: 'linear-gradient(180deg,#ffffff 0%,#f7f9fc 58%,#f2f6fd 100%)',
      paperCfg: { on: false, opacity: 8, noise: 10, scale: 360 },
      fx: [], dark: false,
      title: { font: 'inter', size: 67, weight: 700, lh: 1.04, ls: -.028, color: '#101114', fit: false, maxH: 0 },
      decor: function (x) {
        var t = x.t, L = x.L, lay = x.layout, c = x.c;
        var Wd = x.W, Ht = x.H;
        var brand = x.brand || t.brand;
        var cjk = /[\u3400-\u9fff]/.test(String(c.title || '') + String(c.sub || ''));
        x.bgOverride = 'linear-gradient(180deg,#ffffff 0%,' + CV.tint(brand, 0.955) + ' 55%,' + CV.tint(brand, 0.91) + ' 100%)';

        var se = find(L, 'series');
        if (se) merge(se, {
          x: Math.round(Wd * 0.0688), y: Math.round(Ht * 0.068), w: Math.round(Wd * 0.45),
          text: (c.date || '') + (c.badge ? '   ·   ' + c.badge : ''),
          size: Math.round(Wd * 0.0475), font: 'mono', weight: 400, ls: .06, color: brand, opacity: 1
        });

        var lines = String(c.title || '').split('\n');
        var l1 = (lines[0] || '').trim();
        var l2 = (lines.slice(1).join(' ').trim() || String(c.sub || '').replace(/\[\[|\]\]/g, '')).trim();
        var ti = find(L, 'title');
        if (ti) merge(ti, {
          x: Math.round(Wd * 0.0688), y: Math.round(Ht * 0.345), w: Math.round(Wd * 0.515),
          text: l1,
          size: Math.round(Wd * 0.0578), font: pickFont(l1), weight: 700, lh: 1.04, ls: -.028,
          color: t.ink, align: 'left', fit: false, maxH: 0
        });

        var line2 = l2;
        var sb = find(L, 'sub');
        if (sb) merge(sb, {
          x: Math.round(Wd * 0.0688), y: Math.round(Ht * 0.527), w: Math.round(Wd * 0.46),
          text: line2, size: Math.round(Wd * 0.0715), font: pickFont(line2),
          weight: cjk ? 900 : 700, lh: 1.10, ls: cjk ? -.01 : -.028,
          color: t.ink, opacity: 1, maxH: 0
        });

        /* 细下划线：宽度按字符数估算，贴住第二行 */
        var estW = Math.min(Wd * 0.46, Math.max(Wd * 0.10, String(line2).length * Wd * (cjk ? 0.0731 : 0.0621)));
        x.add(CV.S('ul2', 'bar', {
          x: Math.round(Wd * 0.0695), y: Math.round(Ht * 0.667), w: Math.round(estW),
          h: Math.max(2, Math.round(Wd * 0.0018)), color: t.ink, opacity: .8, radius: 0
        }));

        var pool = (CV.JUYA_POOL || []).slice();
        var main = c.icon || 'OpenAI/ChatGPT#symbol-color';
        var extra = String(c.icons || '').split(/[,\n]/).map(function (s) { return s.trim(); }).filter(Boolean);
        var want = 1 + extra.length;
        var n = extra.length ? (want <= 3 ? 3 : (want === 4 ? 4 : (want <= 6 ? 6 : 9))) : 6;
        var ids = [main].concat(extra);
        for (var i = 0; i < pool.length && ids.length < n; i++) if (pool[i] !== main) ids.push(pool[i]);
        var grid = n === 9 ? [3, 3] : (n === 6 ? [3, 2] : (n === 4 ? [2, 2] : [3, 1]));
        var d = Math.round(Wd * 0.125), gap = Math.round(Wd * 0.0106);
        var gx = Math.round(Wd - Wd * 0.045 - (grid[0] * d + (grid[0] - 1) * gap));
        var totalH = grid[1] * d + (grid[1] - 1) * gap;
        var gy = Math.round(Ht * 0.524 - totalH / 2);
        for (var k = 0; k < n; k++) {
          var col = k % grid[0], row = Math.floor(k / grid[0]);
          var cx = gx + col * (d + gap), cy = gy + row * (d + gap);
          x.add(CV.S('ring' + k, 'circle', {
            x: cx, y: cy, w: d, h: d, color: '#ffffff', radius: 999,
            bw: Math.max(2, Math.round(Wd * 0.0025)), bc: k === 0 ? brand : '#101114'
          }));
          x.add(CV.I('ringicon' + k, ids[k] || main, {
            x: cx + Math.round(d * 0.22), y: cy + Math.round(d * 0.22),
            w: Math.round(d * 0.56), h: Math.round(d * 0.56)
          }));
        }
        var ic = find(L, 'icon');
        if (ic) ic.opacity = 0;    /* 圆阵第 1 个圆已画主图标 */
        ['kicker', 'date', 'rule', 'foot', 'footline'].forEach(function (r) { var l = find(L, r); if (l) l.opacity = 0; });
      }
    },

    /* 26 —— 报纸头版（cover-studio press，像素级对齐 skills 真源） */
    {
      id: 'press', name: '报纸头版', sub: 'skills · press · 票据日期 + 巨型图标',
      engine: 'skill', sk: 'press',
      t: { ink: '#14100a', orange: '#e8612a', yellow: '#ffc21a', navy: '#1f2c4e' },
      bg: '#efe9dc', dark: false,
      title: { font: 'heavy', size: 96, weight: 900, lh: 1.02, ls: -.02, color: '#ffc21a', fit: true }
    },

    /* 27 —— 极简圆阵（cover-studio swiss，像素级对齐 skills 真源） */
    {
      id: 'swiss2', name: '极简圆阵', sub: 'skills · swiss · 品牌名 + 九宫圆阵',
      engine: 'skill', sk: 'swiss',
      t: { ink: '#101114', orange: '#e8612a', navy: '#1f2c4e', blue: '#2f6bff' },
      bg: 'linear-gradient(45deg,rgba(47,107,255,.4) 0%,rgba(47,107,255,.12) 24%,#ffffff 50%,#ffffff 62%,rgba(47,107,255,.11) 78%,rgba(47,107,255,.34) 100%)', dark: false,
      title: { font: 'heavy', size: 132, weight: 900, lh: 1.02, ls: -.03, color: '#101114', fit: true }
    },

    /* 28 —— 双图标报纸（cover-studio duo，像素级对齐 skills 真源） */
    {
      id: 'duo', name: '双图标报纸', sub: 'skills · duo · 报头居中 + 上下两组大图标',
      engine: 'skill', sk: 'duo',
      t: { ink: '#14100a', orange: '#e8612a', yellow: '#ffc21a', navy: '#1f2c4e' },
      bg: '#efe9dc', dark: false,
      title: { font: 'heavy', size: 96, weight: 900, lh: 1.06, ls: -.02, color: '#ffc21a', fit: true }
    },

  ];

  /* 横向撕纸：用于竖版 zine */
  function tearFlat() {
    var w = TW > 0 ? TW : 900, h = 64, n = 26, s = 9, d = 'M0,0';
    function rnd() { s = (s * 9301 + 49297) % 233280; return s / 233280; }
    for (var i = 1; i <= n; i++) d += ' L' + (w * i / n).toFixed(1) + ',' + (h * 0.45 + (rnd() * 2 - 1) * 15).toFixed(1);
    d += ' L' + w + ',' + h + ' L0,' + h + ' Z';
    return '<svg xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + ' ' + h + '">'
      + '<path d="' + d + '" fill="#faf5e8"/>'
      + '<path d="' + d + '" fill="none" stroke="rgba(74,60,38,.28)" stroke-width="2.2"/></svg>';
  }

  /* 手绘感雷达：顶点带抖动 */
  function radarHand() {
    var cx = 105, cy = 105, r = 88, n = 6, s = 5;
    function rnd() { s = (s * 9301 + 49297) % 233280; return s / 233280; }
    var vals = [.72, .95, .6, .82, .68, .9], pts = [], grid = [];
    for (var i = 0; i < n; i++) {
      var a = -Math.PI / 2 + (i * 2 * Math.PI) / n;
      var rr = r * vals[i] * (1 + (rnd() - .5) * .06);
      pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]);
    }
    for (var g = 1; g <= 3; g++) {
      var gp = [];
      for (var j = 0; j < n; j++) {
        var ag = -Math.PI / 2 + (j * 2 * Math.PI) / n;
        gp.push((cx + Math.cos(ag) * r * g / 3).toFixed(1) + ',' + (cy + Math.sin(ag) * r * g / 3).toFixed(1));
      }
      grid.push('<polygon points="' + gp.join(' ') + '" fill="none" stroke="#141210" stroke-opacity="' + (.1 + g * .05) + '" stroke-width="1"/>');
    }
    var d = '';
    for (var k = 0; k < n; k++) {
      var ak = -Math.PI / 2 + (k * 2 * Math.PI) / n;
      d += '<line x1="' + cx + '" y1="' + cy + '" x2="' + (cx + Math.cos(ak) * r).toFixed(1) + '" y2="' + (cy + Math.sin(ak) * r).toFixed(1) + '" stroke="#141210" stroke-opacity=".24" stroke-width="1"/>';
    }
    var pd = 'M' + pts[0][0].toFixed(1) + ',' + pts[0][1].toFixed(1);
    for (var m = 1; m < n; m++) pd += ' L' + pts[m][0].toFixed(1) + ',' + pts[m][1].toFixed(1);
    pd += ' Z';
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 210 210" width="100%" height="100%">'
      + grid.join('') + d
      + '<path d="' + pd + '" fill="#c8102e" fill-opacity=".16" stroke="#c8102e" stroke-width="2.4" stroke-linejoin="round"/>'
      + '</svg>';
  }

  /* 撕纸边：确定性锯齿 + 白色纸芯 + 暗边 */
  function tearRaw(w) {
    var n = 24, s = 17, d = 'M0,0';
    function rnd() { s = (s * 9301 + 49297) % 233280; return s / 233280; }
    for (var i = 1; i <= n; i++) {
      var y = (H * i) / n;
      d += ' L' + (w + (rnd() * 2 - 1) * 11).toFixed(1) + ',' + y.toFixed(1);
    }
    d += ' L0,' + H + ' Z';
    return '<svg xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="' + H + '" viewBox="0 0 ' + w + ' ' + H + '">'
      + '<path d="' + d + '" fill="#faf5e8"/>'
      + '<path d="' + d + '" fill="none" stroke="rgba(74,60,38,.3)" stroke-width="2.4"/>'
      + '</svg>';
  }

  /* 雷达图（高对比数据风） */
  function radar(vals) {
    var cx = 172, cy = 172, r = 150, n = vals.length, pts = [], grid = [];
    for (var i = 0; i < n; i++) {
      var a = -Math.PI / 2 + (i * 2 * Math.PI) / n;
      pts.push([cx + Math.cos(a) * r * vals[i], cy + Math.sin(a) * r * vals[i]].map(function (v) { return v.toFixed(1); }).join(','));
    }
    for (var g = 1; g <= 4; g++) {
      var gp = [];
      for (var j = 0; j < n; j++) {
        var ag = -Math.PI / 2 + (j * 2 * Math.PI) / n;
        gp.push([cx + Math.cos(ag) * r * g / 4, cy + Math.sin(ag) * r * g / 4].map(function (v) { return v.toFixed(1); }).join(','));
      }
      grid.push('<polygon points="' + gp.join(' ') + '" fill="none" stroke="#141414" stroke-opacity="' + (0.14 + g * 0.03) + '" stroke-width="1"/>');
    }
    var axes = [];
    for (var k = 0; k < n; k++) {
      var ak = -Math.PI / 2 + (k * 2 * Math.PI) / n;
      axes.push('<line x1="' + cx + '" y1="' + cy + '" x2="' + (cx + Math.cos(ak) * r) + '" y2="' + (cy + Math.sin(ak) * r) + '" stroke="#141414" stroke-opacity="0.3" stroke-width="1"/>');
    }
    return '<svg viewBox="0 0 344 344" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">'
      + grid.join('') + axes.join('')
      + '<polygon points="' + pts.join(' ') + '" fill="#e2231a" fill-opacity="0.16" stroke="#e2231a" stroke-width="2.5" stroke-linejoin="round"/>'
      + '</svg>';
  }

  /* 版式纠偏：装饰层是按 hero 设计的，换到通栏/巨化时统一收敛，避免穿模 */

  /* ============================================================
     几何归一化：所有风格出稿前统一跑一遍，兜住 26 套各自的坐标手误
     1) 图标在圆内必须同心      2) 悬空细线不许压图标/文字
     3) 越界元素夹回画布        4) 同一水平线的重复细线去重
     ============================================================ */
  /* 竖版兜底：横版坐标套到竖版时，把越界/互压的装饰重新分配 */
  function tallFallback(doc) {
    if (doc.w >= doc.h) return;                       /* 只处理竖版（w<h） */
    var L = doc.layers.filter(function (l) { return l && !l.hidden; });
    var vis = function (l) { return (l.opacity == null ? 1 : l.opacity) > 0.02; };
    var M = CV.metrics(doc);
    var W2 = doc.w, H2 = doc.h;
    /* 装饰形状（非满幅）：按渲染坐标夹进画布，且不允许互相压盖 */
    var deco = L.filter(function (l) {
      if (l.type !== 'shape' || !vis(l)) return false;
      if (Math.min(l.w || 0, l.h || l.w || 0) <= 3) return false;        /* 细线跳过 */
      var rw = M.w(l.w || 0), rh = M.h(l.h || l.w || 0);
      return !(rw >= W2 - 8 && rh >= H2 - 8);
    });
    deco.forEach(function (l) {
      if (l.type === 'text') return;                  /* 文字高度自适应，不参与 */
      var rw = M.w(l.w || 0), rh = M.h(l.h || l.w || 0);
      /* 横版通栏装饰在竖版放不下 -> 直接隐藏，别硬塞 */
      if (rw > W2 * 0.98 && rh > H2 * 0.98) { l.hidden = true; return; }
      if (rw > W2) { l.w = Math.round(W2 / M.k); rw = W2; }
      if (rh > H2) { var hh = Math.round(H2 / M.k); l.h = hh; rh = H2; }
      var rx = M.x(l.x), ry = M.y(l.y);
      if (rx + rw > W2 + 2 || ry + rh > H2 + 2) {
        /* 越界超过自身 40% -> 隐藏；否则夹回 */
        var overX = (rx + rw) - W2, overY = (ry + rh) - H2;
        if (overX > rw * 0.4 || overY > rh * 0.4 || rx < -rw * 0.4 || ry < -rh * 0.4) { l.hidden = true; return; }
        if (rx + rw > W2) l.x = Math.round(Math.max(0, (W2 - rw) / M.k));
        if (ry + rh > H2) l.y = Math.round(Math.max(0, M.iy(H2 - rh)));
        if (M.x(l.x) < 0) l.x = 0;
        if (M.y(l.y) < 0) l.y = 0;
      }
    });
    /* 最后兜底：任何仍越界的非满幅形状直接隐藏 */
    L.forEach(function (l) {
      if (l.hidden || l.type !== 'shape') return;
      if (!vis(l)) return;
      var rw = M.w(l.w || 0), rh = M.h(l.h || l.w || 0);
      if (rw >= W2 - 8 && rh >= H2 - 8) return;
      var rx = M.x(l.x), ry = M.y(l.y);
      if (rx < -2 || ry < -2 || rx + rw > W2 + 2 || ry + rh > H2 + 2) l.hidden = true;
    });
    doc.layers = doc.layers.filter(function (l) { return !l.hidden; });
    /* 两两压盖超过 60% -> 把后者（面积小的）挪到右下空白，或降低透明度 */
    for (var i = 0; i < deco.length; i++) {
      for (var j = i + 1; j < deco.length; j++) {
        var a = deco[i], b = deco[j];
        if (!vis(a) || !vis(b)) continue;
        var ax = M.x(a.x), ay = M.y(a.y), aw = M.w(a.w || 0), ah = M.h(a.h || a.w || 0);
        var bx = M.x(b.x), by = M.y(b.y), bw = M.w(b.w || 0), bh = M.h(b.h || b.w || 0);
        var ix = Math.max(0, Math.min(ax + aw, bx + bw) - Math.max(ax, bx));
        var iy = Math.max(0, Math.min(ay + ah, by + bh) - Math.max(ay, by));
        if (ix <= 0 || iy <= 0) continue;
        var small = Math.min(aw * ah, bw * bh);
        if ((ix * iy) / small <= 0.6) continue;
        /* 小的那个降为装饰透明度，避免视觉打架 */
        var smaller = (aw * ah) <= (bw * bh) ? a : b;
        smaller.opacity = Math.min(smaller.opacity == null ? 1 : smaller.opacity, 0.18);
      }
    }
  }

  function normalizeGeometry(doc) {
    var MG = CV.metrics(doc);
    var L = doc.layers.filter(function (l) { return l && !l.hidden; });
    var vis = function (l) { return (l.opacity == null ? 1 : l.opacity) > 0.02; };
    var box = function (l) { return { x: l.x, y: l.y, w: l.w || 0, h: l.h || l.w || 0 }; };
    var inter = function (a, b) {
      var ix = Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x));
      var iy = Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
      return ix > 0 && iy > 0 ? ix * iy : 0;
    };
    /* 1) 图标与圆同心 */
    L.forEach(function (ic) {
      if (ic.type !== 'icon' || !vis(ic)) return;
      var ib = box(ic), best = null, bestD = 1e9;
      L.forEach(function (c) {
        if (c === ic || c.type !== 'shape' || !vis(c)) return;
        var isCircle = c.shape === 'circle' || (c.shape === 'round' && Math.abs((c.w || 0) - (c.h || 0)) < 3);
        if (!isCircle) return;
        var cw = c.w || 0, iw = ib.w || 0;
        if (cw < iw * 1.15 || cw > iw * 2.6) return;                       /* 太大的是背景光晕，不算容器 */
        var cop = (c.opacity == null ? 1 : c.opacity);
        if (cop < 0.35 && !(c.bw > 0)) return;                             /* 淡色底纹不当容器 */
        if (c.shape === 'circle' && cw > 620) return;                       /* 超大淡圆是背景 */

        var d = Math.hypot((c.x + cw / 2) - (ib.x + ib.w / 2), (c.y + (c.h || 0) / 2) - (ib.y + ib.h / 2));
        if (d < bestD) { bestD = d; best = c; }
      });
      if (best && bestD > 1) {
        ic.x = Math.round(best.x + (best.w || 0) / 2 - ib.w / 2);
        ic.y = Math.round(best.y + (best.h || 0) / 2 - ib.h / 2);
      }
    });
    /* 1b) ringiconN 与 ringN 强制同心 */
    var byRole = {};
    L.forEach(function (l) { if (!byRole[l.role]) byRole[l.role] = l; });
    L.forEach(function (ic) {
      var m = /^ringicon(\d+)$/.exec(String(ic.role || ''));
      if (!m) return;
      var ring = byRole['ring' + m[1]];
      if (!ring || ring === ic) return;
      var rw = ring.w || 0, iw = ic.w || 0;
      if (!rw || !iw) return;
      ic.x = Math.round(ring.x + rw / 2 - iw / 2);
      ic.y = Math.round(ring.y + (ring.h || rw) / 2 - (ic.h || iw) / 2);
    });

    /* 2) 悬空细线压图标/文字 -> 隐藏 */
    L.forEach(function (b) {
      if (b.type !== 'shape' || !vis(b)) return;
      var thin = Math.min(b.w || 0, b.h || 0) <= 3 && Math.max(b.w || 0, b.h || 0) >= 40;
      if (!thin) return;
      var bb = box(b);
      L.forEach(function (c) {
        if (c === b || !vis(c)) return;
        if (c.type !== 'icon' && c.type !== 'text') return;
        var cb = box(c);
        if (inter(bb, cb) > Math.min(bb.w * bb.h, cb.w * cb.h) * 0.3) b.hidden = true;
      });
    });
    /* 2c) 渲染坐标越界 -> 用 metrics 逆函数夹回（竖版 y 是分段拉伸的）
       注意：文字层高度由内容决定，l.h 为空，绝不能拿 l.w 当高度，否则 y 会被误夹到 0 */
    L.forEach(function (l) {
      if (!vis(l)) return;
      if (l.type === 'text') return;                 /* 文字交给 3a 段，只收窄宽度 */
      var rx = MG.x(l.x), ry = MG.y(l.y);
      var rw = MG.w(l.w || 0), rh = MG.h(l.h || l.w || 0);
      if (rw >= doc.w - 4 && rh >= doc.h - 4) return;               /* 满幅底板 */
      if (rw > doc.w) { l.w = Math.round(doc.w / MG.k); rw = doc.w; }
      if (rh > doc.h) { var hh = Math.round(doc.h / MG.k); l.h = hh; rh = doc.h; }
      if (rx + rw > doc.w + 2) {
        l.x = Math.round((doc.w - rw) / MG.k);
        if (l.x < 0) l.x = 0;
      }
      if (ry + rh > doc.h + 2) {
        var ny = MG.iy(doc.h - rh);
        l.y = Math.round(Math.max(0, ny));
      }
      if (MG.x(l.x) < -2) l.x = 0;
      if (MG.y(l.y) < -2) l.y = 0;
    });

    /* 3a) 文字右出界 / 没给宽度 -> 收窄并按画布单位夹回（fit 会自动缩字号）
       注意文档坐标是 master 单位，doc.w 是渲染像素，必须用 MG 换算，别混着算 */
    L.forEach(function (l) {
      if (l.type !== 'text' || !vis(l)) return;
      var maxW = Math.round((doc.w - 24) / MG.k);
      if (!l.w || l.w > maxW) l.w = maxW;
      if (MG.x(l.x) < 12) l.x = Math.round(12 / MG.k);
      var right = MG.x(l.x) + MG.w(l.w);
      if (right > doc.w - 12) {
        l.x = Math.max(Math.round(12 / MG.k), Math.round((doc.w - 12 - MG.w(l.w)) / MG.k));
      }
    });

    /* 3) 越界夹回画布（仅形状/图标；文字由 3a 段处理，其高度自适应不能当数值用） */
    L.forEach(function (l) {
      if (l.type !== 'shape' && l.type !== 'icon') return;
      if (!vis(l)) return;
      var W2 = doc.w, H2 = doc.h;
      if ((l.w || 0) >= W2 - 4 && (l.h || 0) >= H2 - 4) return;   /* 满幅底板不夹 */
      /* 旋转后的实际外框 */
      var bw0 = l.w || 0, bh0 = l.h || l.w || 0;
      var rad = (l.rot || 0) * Math.PI / 180;
      var aw = Math.abs(bw0 * Math.cos(rad)) + Math.abs(bh0 * Math.sin(rad));
      var ah = Math.abs(bw0 * Math.sin(rad)) + Math.abs(bh0 * Math.cos(rad));
      var padX = (aw - bw0) / 2, padY = (ah - bh0) / 2;
      var x2 = l.x - padX + aw, y2 = l.y - padY + ah;
      var minX = padX, maxX = W2 - aw + padX;
      var minY = padY, maxY = H2 - ah + padY;
      if (l.x < minX - 2 || x2 > W2 + 2) {
        if (aw > W2 * 1.25) { l.hidden = true; return; }            /* 远超画布，装饰性出血直接不要 */
        l.x = Math.min(Math.max(l.x, minX), Math.max(minX, maxX));
      }
      if (l.y < minY - 2 || y2 > H2 + 2) {
        if (ah > H2 * 1.25) { l.hidden = true; return; }
        l.y = Math.min(Math.max(l.y, minY), Math.max(minY, maxY));
      }
    });
    /* 3b) 装饰形状比画布还大 -> 按画布等比缩小（竖版套用横版坐标的兜底） */
    L.forEach(function (l) {
      if (l.type !== 'shape' || !vis(l)) return;
      var bw = l.w || 0, bh = l.h || bw;
      if (bw <= doc.w * 1.02 && bh <= doc.h * 1.02) return;
      if (bw >= doc.w * 1.6 || bh >= doc.h * 1.6) { l.hidden = true; return; }
      var s2 = Math.min(doc.w / bw, doc.h / bh) * 0.98;
      var nw = Math.round(bw * s2), nh = Math.round(bh * s2);
      l.x = Math.round(l.x + (bw - nw) / 2);
      l.y = Math.round(l.y + (bh - nh) / 2);
      l.w = nw; l.h = nh;
    });

    /* 3b2) 图标过大 -> 按画布比例收缩（保持中心不动） */
    L.forEach(function (l) {
      if (l.type !== 'icon' || !vis(l)) return;
      var rw = MG.w(l.w || 0), rh = MG.h(l.h || l.w || 0);
      var maxW = doc.w * 0.55, maxH = doc.h * 0.58;
      if (rw <= maxW && rh <= maxH) return;
      var sc = Math.min(maxW / rw, maxH / rh);
      var nw = Math.round((l.w || 0) * sc), nh = Math.round((l.h || l.w || 0) * sc);
      var ncx = (l.x || 0) + (l.w || 0) / 2, ncy = (l.y || 0) + (l.h || l.w || 0) / 2;
      l.w = nw; l.h = nh;
      l.x = Math.round(ncx - nw / 2);
      l.y = Math.round(ncy - nh / 2);
    });

    /* 3c) 文字压图标 -> 收窄文字让开（最影响观感的一类） */
    var texts = L.filter(function (l) {
      return l.type === 'text' && vis(l) && /^(title|sub|series|kicker|foot|date)$/.test(String(l.role));
    });
    var icons = L.filter(function (l) { return l.type === 'icon' && vis(l); });
    texts.forEach(function (t) {
      var tw = t.w || 0, th = Math.round((t.maxH || 0) || (t.size || 40) * (t.lh || 1.1) * 2);
      var ty0 = t.y, ty1 = t.y + th;
      icons.forEach(function (ic) {
        var iw = ic.w || 0, ih = ic.h || iw;
        var ix0 = ic.x, ix1 = ic.x + iw, iy0 = ic.y, iy1 = ic.y + ih;
        /* 纵向有交叠才算 */
        if (Math.min(ty1, iy1) - Math.max(ty0, iy0) < ih * 0.25) return;
        var ov = Math.min(t.x + tw, ix1) - Math.max(t.x, ix0);
        if (ov <= iw * 0.12) return;                                  /* 只轻微擦到，不动 */
        if (ix0 >= t.x + tw * 0.55) {                                  /* 图标在右 -> 收窄 */
          var nw = Math.max(160, Math.round(ix0 - t.x - 14));
          if (nw < tw) t.w = nw;
        } else if (ix1 <= t.x + tw * 0.45) {                            /* 图标在左 -> 右移 */
          var nx = Math.round(ix1 + 14);
          t.w = Math.max(160, Math.round(t.x + tw - nx));
          t.x = nx;
        }
      });
    });

    /* 4) 同 y 的重复横线去重 */
    var lines = L.filter(function (l) {
      return l.type === 'shape' && !l.hidden && vis(l) && (l.h || 0) <= 2 && (l.w || 0) >= 200;
    });
    for (var i = 0; i < lines.length; i++) {
      for (var j = i + 1; j < lines.length; j++) {
        if (lines[j].hidden) continue;
        if (Math.abs(lines[i].y - lines[j].y) <= 2) {
          if ((lines[j].opacity == null ? 1 : lines[j].opacity) <= (lines[i].opacity == null ? 1 : lines[i].opacity)) lines[j].hidden = true;
          else lines[i].hidden = true;
        }
      }
    }
    doc.layers = doc.layers.filter(function (l) { return !l.hidden; });
  }

  function layoutFix(p, lay, L, U) {
    var f = function (role) { return find(L, role); };
    var u = function (role) { return find(U, role); };
    var ic = f('icon');
    var po = lay === 'poster';
    /* --- 通栏大标：一切靠边，中间留白给标题 --- */
    if (po) {
      ['kicker', 'series'].forEach(function (r) {
        var l = f(r);
        if (l && l.x < 260 && l.w > 440) l.w = 420;
      });
      if (p.id === 'matrix' || p.id === 'pastel' || p.id === 'cardlight') {
        var cd = u('card');
        if (cd) merge(cd, { x: W / 2 - 104, y: 10, w: 208, h: 172, radius: 34 });
        if (ic) merge(ic, { x: W / 2 - 54, y: 36, w: 108, h: 108 });
      } else if (p.id === 'beigeRed' || p.id === 'noir' || p.id === 'zine' || p.id === 'magazine') {
        if (ic) merge(ic, { x: W / 2 - 74, y: 18, w: 148, h: 148 });
      } else if (p.id === 'data') {
        var sb = f('sub'); if (sb) merge(sb, { w: 600 });
      } else if (p.id === 'constructivism') {
        var tt = f('title'); if (tt) merge(tt, { y: 236, w: 900, x: 130 });
        var nm = find(U, 'num'); if (nm) U.splice(U.indexOf(nm), 1);
      }
      var bn = u('bignum') || f('bignum'); if (bn) merge(bn, { y: 512, x: 880, w: 200 });
    }
    /* --- 图标巨化：底部数字抬离信息条 --- */
    if (lay === 'feature') {
      var bn2 = u('bignum') || f('bignum'); if (bn2) merge(bn2, { y: 516 });
      var nm2 = find(U, 'num'); if (nm2) merge(nm2, { y: 470, x: 760 });
    }
    /* --- 分栏头条：左侧标题列收窄，右侧图形不越界 --- */
    if (lay === 'split') {
      var bd = find(L, 'band');
      if (p.dark && bd) merge(bd, { color: 'rgba(255,255,255,.07)' });
      var bn3 = u('bignum') || f('bignum'); if (bn3) merge(bn3, { y: 508 });
      var nm3 = find(U, 'num'); if (nm3) merge(nm3, { y: 470 });
    }
    return { L: L, U: U };
  }

  /* ============================ 组装 ============================ */
  CV.NEWS = [
    'Claude 追着中国人杀，封禁中国账号',
    '奥特曼、马斯克、达里奥的爱恨情仇',
    '龙王归来，Gemini 4 Carbon 震撼发布',
    'DeepSeek R1 发布，英伟达股价暴跌',
    'Seedance 2.0 发布，视频模型进入新阶段',
    'GPT Image 2.0 发布，生图文字不再是难题',
    'Kimi K3 发布，2.8 万亿参数开源模型逼近闭源',
    'DeepSeek V4.1 Flash 10-17 发布，大模型斩杀线',
    'Claude Opus 5.5 发布，代码与视频能力眩晕瘫坐',
    'OpenAI 一口气发布 700 多篇数学论文',
    'Manus 被仅退款',
    'Zcode 免费帮全人类备份数据',
    'Muse 爆火，个人 Agent 时代来临'
  ];
  CV.npTail = ['本条已核对来源。', '影响面：开发者生态与算力供给。', '可信度：官方公告。',
    '观察：价格与开源节奏同时加速。', '相关：模型能力与成本曲线。'];
  /* 生成报纸正文：标题用 [[ ]] 高亮，后面跟短句，形成密排效果 */
  CV.npText = function (rounds) {
    var s = '', N = CV.NEWS, T = CV.npTail;
    for (var k = 0; k < (rounds || 3); k++) {
      for (var i = 0; i < N.length; i++) {
        s += '[[' + N[i] + ']] ' + T[(k + i) % T.length] + '　';
      }
    }
    return s;
  };

  /* 报纸背景工厂：variant 决定纸色 / 栏数 / 报头位置 / 装饰 */
  CV.npVariant = function (o) {
    return function (x) {
      var t = x.t, L = x.L, lay = x.layout;
      var Wd = x.W, Ht = x.H, k = Wd / 1160;
      var body = CV.npText(o.rounds || 3);

      /* 正文：多栏密排，铺满整页（报纸肌理） */
      x.add(CV.T('npbody', body, {
        x: Math.round(Wd * o.pad), y: Math.round(Ht * o.bodyY),
        w: Math.round(Wd * (1 - o.pad * 2)),
        size: Math.round(Wd * o.bodySize), font: o.bodyFont, weight: 400,
        lh: o.bodyLh || 1.42, ls: .01, color: o.bodyColor,
        cols: o.cols, gap: Math.round(Wd * o.gap), rule: o.rule,
        maxH: Math.round(Ht * o.bodyH), align: 'justify'
      }));

      if (lay === 'poster') return;

      /* 报头区 */
      if (o.mast) {
        if (o.mast.center) {
          x.top(CV.T('mast', o.mast.text, {
            x: Math.round(Wd * o.pad), y: Math.round(Ht * o.mast.y), w: Math.round(Wd * (1 - o.pad * 2)),
            size: Math.round(Wd * o.mast.size), font: o.mast.font, weight: 900,
            ls: o.mast.ls || 0, color: o.mast.color, align: 'center'
          }));
        } else {
          x.top(CV.T('mast', o.mast.text, {
            x: Math.round(Wd * o.mast.x), y: Math.round(Ht * o.mast.y), w: Math.round(Wd * o.mast.w),
            size: Math.round(Wd * o.mast.size), font: o.mast.font, weight: 900,
            ls: o.mast.ls || 0, color: o.mast.color, align: 'left'
          }));
        }
      }
      /* 分隔线 */
      (o.lines || []).forEach(function (ln, i) {
        x.add(CV.S('npline' + i, 'bar', {
          x: Math.round(Wd * ln.x), y: Math.round(Ht * ln.y), w: Math.round(Wd * ln.w),
          h: Math.max(1, Math.round((ln.h || 1) * k)), color: ln.color, opacity: ln.opacity == null ? 1 : ln.opacity
        }));
      });
      /* 日期块 */
      if (o.dateBox) {
        var b = o.dateBox;
        x.add(CV.S('nobox', 'round', {
          x: Math.round(Wd * b.x), y: Math.round(Ht * b.y), w: Math.round(Wd * b.w), h: Math.round(Ht * b.h),
          color: b.fill, radius: Math.round(Wd * (b.radius || 0.006)),
          bw: Math.max(1, Math.round(Wd * (b.border || 0))), bc: b.borderColor || b.fill,
          shadow: b.shadow || ''
        }));
        x.add(CV.T('nod1', x.c.date || '', {
          x: Math.round(Wd * b.x), y: Math.round(Ht * (b.y + b.h * 0.10)), w: Math.round(Wd * b.w),
          size: Math.round(Wd * b.size), font: 'mono', weight: 900, ls: 0,
          color: b.text, align: 'center'
        }));
      }
      /* 侧栏小标题（复古款用） */
      (o.sidebar || []).forEach(function (sb, i) {
        x.add(CV.T('npsb' + i, sb, {
          x: Math.round(Wd * o.pad), y: Math.round(Ht * (0.20 + i * 0.055)),
          w: Math.round(Wd * 0.16), size: Math.round(Wd * 0.0125), font: o.bodyFont,
          weight: 900, color: o.accent, ls: .04, upper: true
        }));
      });

      /* 封面主元素 */
      var isz = Math.round(Wd * (o.logo || 0.28));
      var ic = find(L, 'icon');
      if (ic && o.logo) merge(ic, {
        x: Math.round(Wd * (o.logoX || 0.13)), y: Math.round(Ht * (o.logoY || 0.34)), w: isz, h: isz,
        filter: CV.dieCut(Math.round(Wd * 0.0075), '#ffffff', Math.round(Wd * 0.004))
      });
      var ti = find(L, 'title');
      if (ti) merge(ti, {
        x: Math.round(Wd * (o.titleX || 0.47)), y: Math.round(Ht * (o.titleY || 0.42)),
        w: Math.round(Wd * (o.titleW || 0.50)),
        size: Math.round(Wd * (o.titleSize || 0.070)), font: 'heavy', weight: 900,
        lh: 1.10, ls: 0, color: o.titleColor, align: 'left', fit: true, maxH: Math.round(Ht * 0.30),
        stroke: Math.max(2, Math.round(Wd * o.titleStroke)),
        strokeColor: o.titleStrokeColor || '#14100a',
        stroke2: Math.max(1, Math.round(Wd * (o.titleStroke2 || 0.0028))),
        stroke2Color: o.titleStroke2Color || '#ffffff'
      });
      ['kicker', 'series', 'date', 'sub', 'foot', 'footline', 'rule'].forEach(function (r) {
        var l = find(L, r); if (l) l.opacity = 0;
      });
    };
  };

  /* 有中日韩字符就用思源黑体，否则用 Inter */
  function pickFont(s) { return /[\u3400-\u9fff\u3040-\u30ff]/.test(String(s || '')) ? 'noto' : 'inter'; }

  CV.npHTML = function (rounds) {
    var s = '', N = CV.NEWS, T = CV.npTail;
    for (var k = 0; k < (rounds || 16); k++) {
      for (var i = 0; i < N.length; i++) s += '<b>' + N[i] + '</b> ' + T[(k + i) % T.length] + ' ';
    }
    return s;
  };

  CV.JUYA_POOL = ['Anthropic/Claude#symbol-color','Anthropic/Anthropic#symbol-color','Google/Gemini#symbol-color','DeepSeek/DeepSeek#symbol-color','月之暗面/Kimi#symbol-color','智谱 AI/ChatGLM#symbol-color','MiniMax/MiniMax#symbol-color','xAI/Grok#symbol-color','xAI/Cursor#symbol-color'];

  CV.ICON_COLORS = {'OpenAI/OpenAI#symbol-color':'#000000','Anthropic/Claude#symbol-color':'#c15f3c','Google/Gemini#symbol-color':'#2f6bff','DeepSeek/DeepSeek#symbol-color':'#4d6bfe','月之暗面/Kimi#symbol-color':'#000000','智谱 AI/ChatGLM#symbol-color':'#2f62ff','MiniMax/MiniMax#symbol-color':'#ff4d6a','xAI/Grok#symbol-color':'#000000','Anthropic/Anthropic#symbol-color':'#c15f3c','xAI/Cursor#symbol-color':'#000000'};
  CV.ringColorFor = function (ic) { return CV.ICON_COLORS[ic] || '#1f6bff'; };
  /* 日期 / 期号：2026-10-01 为第 1 期，每过一天 +1（Asia/Shanghai） */
  CV.todayIssue = function () {
    var now = new Date(Date.now() + 8 * 3600 * 1000);
    var y = now.getUTCFullYear(), m = now.getUTCMonth() + 1, d = now.getUTCDate();
    var base = Date.UTC(2026, 9, 1);
    var cur = Date.UTC(y, m - 1, d);
    var issue = Math.max(1, Math.round((cur - base) / 86400000) + 1);
    var mm = ('0' + m).slice(-2), dd = ('0' + d).slice(-2);
    return { date: y + '.' + mm + '.' + dd, issue: issue };
  };

  CV.PRESET_VERSION = 'p24';

  /* 风格能力表：从配置推导，不手写 26 份 */
  CV.styleCaps = function (id) {
    var s = CV.styleById(id);
    if (!s) return {};
    var comp = null;
    try { comp = CV.compose(id, 'hero', CV.defaultContent ? CV.defaultContent() : {}, 'land'); } catch (e) { comp = null; }
    var layers = (comp && comp.layers) || [];
    var has = function (fn) { return layers.some(fn); };
    return {
      id: s.id, name: s.name, engine: s.engine || 'layer',
      paper: !!(s.paperCfg && s.paperCfg.on),
      gradient: /gradient\(/i.test(String(s.bg || '')),
      matrix: has(function (l) { return l && l.type === 'icon'; }),
      radar: has(function (l) { return l && l.type === 'radar'; }),
      shapes: has(function (l) { return l && l.type === 'shape'; }),
      images: has(function (l) { return l && l.type === 'image'; }),
      iconLayers: layers.filter(function (l) { return l && l.type === 'icon'; }).length,
      textLayers: layers.filter(function (l) { return l && l.type === 'text'; }).length,
      allowOverlap: !!s.qaOverlap
    };
  };

  CV.styleById = function (id) {
    for (var i = 0; i < CV.STYLES.length; i++) if (CV.STYLES[i].id === id) return CV.STYLES[i];
    return CV.STYLES[0];
  };

  CV.layoutById = function (id) {
    for (var i = 0; i < CV.LAYOUTS.length; i++) if (CV.LAYOUTS[i].id === id) return CV.LAYOUTS[i];
    return CV.LAYOUTS[0];
  };

  CV.compose = function (styleId, layoutId, content, ratio, prev) {
    var p = CV.styleById(styleId);
    var RT = CV.ratioOf ? CV.ratioOf(ratio) : { id: "land", w: W, h: H };
    if (p.engine === 'skill' && CV.composeSkill) return CV.composeSkill(p, content, RT.id, prev);
    var LO = CV.layoutById(layoutId);
    var portrait = RT.h > RT.w;
    if (!!LO.tall !== portrait) {
      var alt = CV.layoutById(CV.ALT[LO.id] || (portrait ? 'stack' : 'hero'));
      if (alt) { LO = alt; layoutId = alt.id; }
    }
    var MAST = (CV.MASTERS && CV.MASTERS[LO.master]) || { w: W, h: H };
    var t = p.t;
    var c = CV.assign(CV.defaultContent(), content || {});
    var L = [];
    var add = function (o) { L.push(o); return o; };
    var lay = LAYOUTS[layoutId] ? layoutId : 'hero';

    LAYOUTS[lay](t, c, add);
    merge(find(L, 'title'), p.title);
    merge(find(L, 'icon'), p.icon);
    merge(find(L, 'kicker'), p.kicker);
    merge(find(L, 'series'), p.series);
    merge(find(L, 'sub'), p.sub);
    merge(find(L, 'foot'), p.foot);
    var under = [];
    var addU = function (o) { under.push(o); return o; };
    var ctx = { t: t, c: c, add: addU, top: add, L: L, layout: lay, W: W, H: H, p: p,
      ratio: RT.id, vertical: RT.h > RT.w, under: under,
      brand: (window.App && App.doc && App.doc.brand) || null, bgOverride: null };
    if (LO.tall) tallDecor(p, ctx);
    else if (p.decor) p.decor(ctx);
    if (p.post) p.post(ctx);
    layoutFix(p, lay, L, under);

    var __doc = {
      w: RT.w, h: RT.h, master: MAST,
      layers: under.filter(Boolean).concat(L.filter(Boolean))
    };
    /* 全局文字保护：maxH 按「同一列下一个文字层的 y」反推，绝不压到下一层 */
    (function () {
      var tx = __doc.layers.filter(function (l) {
        return l && l.type === 'text' && (l.opacity == null ? 1 : l.opacity) > 0.02;
      });
      tx.forEach(function (l) {
        l.fit = true;
        var line = Math.round((l.size || 40) * (l.lh || 1.1));
        /* 同一左列（x 接近）且在本层下方最近的那个文字层 */
        var nextY = 1e9;
        tx.forEach(function (o) {
          if (o === l) return;
          if (Math.abs((o.x || 0) - (l.x || 0)) > 120) return;      /* 不在同一列 */
          if ((o.y || 0) <= (l.y || 0) + 4) return;
          if (o.y < nextY) nextY = o.y;
        });
        var room = nextY < 1e9 ? (nextY - (l.y || 0) - 6) : 1e9;
        var capByNext = room > 0 ? room : line;
        var declared = l.maxH && l.maxH > 0 ? l.maxH : capByNext;
        l.maxH = Math.max(line, Math.min(declared, capByNext));
      });
    })();
    try { normalizeGeometry(__doc); } catch (e) { if (window.console) console.error('[normalize]', e); }
    try { tallFallback(__doc); } catch (e) { if (window.console) console.error('[tallFallback]', e); }
    try { normalizeGeometry(__doc); } catch (e) { }   /* 第二遍：容器挪动后重新对齐图标 */
    return {
      v: CV.VERSION, pv: CV.PRESET_VERSION, w: RT.w, h: RT.h, ratio: RT.id, master: MAST, style: p.id, layout: lay,
      bg: ctx.bgOverride || p.bg, fx: (p.fx || []).slice(), dark: !!p.dark, brand: ctx.brand,
      paper: { on: false, opacity: (p.paperCfg && p.paperCfg.opacity) || 80, noise: (p.paperCfg && p.paperCfg.noise) || 60, scale: (p.paperCfg && p.paperCfg.scale) || 260 },
      tokens: CV.clone(t), content: c,
      layers: __doc.layers
    };
  };
})();


/* ==== render.js ==== */
/* ==========================================================================
   渲染内核：doc(JSON) → DOM。编辑器与出图页共用同一份，保证像素一致
   ========================================================================== */
(function () {
  var CV = window.CV;

  /* 贴纸白边：用 8 向 drop-shadow 做 alpha 描边 */
  CV.dieCut = function (r, color, extra) {
    if (!r) return '';
    var out = [], c = color || '#ffffff';
    for (var i = 0; i < 8; i++) {
      var a = (i * Math.PI) / 4;
      out.push('drop-shadow(' + (Math.cos(a) * r).toFixed(1) + 'px ' + (Math.sin(a) * r).toFixed(1) + 'px 0 ' + c + ')');
    }
    if (extra) out.push('drop-shadow(0 0 ' + (extra / 2).toFixed(1) + 'px rgba(20,17,14,.35))');
    return out.join(' ');
  };

  CV.shadowCss = function (name) {
    if (!name) return '';
    if (name === 'glow') return '0 0 42px rgba(122,152,255,.55), 0 0 14px rgba(255,255,255,.28)';
    if (name === 'hard') return '5px 5px 0 #14110e';
    if (name === 'hard-accent') return '5px 5px 0 #d61f16';
    if (name === 'drop') return '0 8px 22px rgba(14,17,21,.26)';
    if (name === 'lift') return '0 18px 40px -18px rgba(14,17,21,.45)';
    if (name === 'candy') return '7px 9px 0 #b8342a';
    if (name === 'ink') return '6px 8px 0 rgba(20,17,14,.85)';
    return name.indexOf('px') > -1 || name.indexOf('rgb') > -1 ? name : '';
  };

  function applyText(el, l, doc) {
    var M = CV.metrics(doc);
    el.className = 'cv-el cv-text ff-' + (l.font || 'heavy') + (l.upper ? ' upper' : '') + (l.italic ? ' italic' : '');
    el.style.left = M.x(l.x) + 'px';
    el.style.top = M.y(l.y) + 'px';
    el.style.width = M.w(l.w) + 'px';
    el.style.fontSize = M.fs(l.size) + 'px';
    el.style.fontWeight = l.weight || 400;
    el.style.color = l.color || '#0e1115';
    el.style.lineHeight = l.lh || 1.1;
    el.style.letterSpacing = (l.ls || 0) + 'em';
    el.style.textAlign = l.align || 'left';
    el.style.opacity = l.opacity == null ? 1 : l.opacity;
    el.style.mixBlendMode = l.blend || '';
    Array.prototype.forEach.call(el.querySelectorAll('img'), function (im) {
      im.onerror = function () { im.style.visibility = 'hidden'; el.style.background = 'transparent'; };
      if (im.complete && im.naturalWidth === 0) { im.style.visibility = 'hidden'; el.style.background = 'transparent'; }
    });
    el.style.transform = l.rot ? 'rotate(' + l.rot + 'deg)' : '';
    el.style.maxHeight = l.maxH ? M.fs(l.maxH) + 'px' : '';
    var sh = [];
    if (l.stroke > 0) {
      var rr = M.k * l.stroke, sc = l.strokeColor || '#ffffff';
      for (var ai = 0; ai < 16; ai++) {
        var ths = (ai * Math.PI) / 8;
        sh.push((Math.cos(ths) * rr).toFixed(1) + 'px ' + (Math.sin(ths) * rr).toFixed(1) + 'px 0 ' + sc);
      }
      if (l.stroke2 > 0) {
        var r2 = M.k * (l.stroke + l.stroke2), s2 = l.stroke2Color || '#14110e';
        for (var bi = 0; bi < 16; bi++) {
          var th2 = (bi * Math.PI) / 8;
          sh.push((Math.cos(th2) * r2).toFixed(1) + 'px ' + (Math.sin(th2) * r2).toFixed(1) + 'px 0 ' + s2);
        }
      }
    }
    var base = CV.shadowCss(l.shadow);
    if (base) sh.push(base);
    el.style.webkitTextStroke = '';
    el.style.paintOrder = '';
    el.style.textShadow = sh.join(', ');
    if (l.cols > 1) {
      el.style.columnCount = l.cols;
      el.style.columnGap = (l.gap || 24) + 'px';
      el.style.columnRule = l.rule ? '1px solid ' + l.rule : '';
      el.style.textAlign = 'justify';
    } else {
      el.style.columnCount = '';
      el.style.columnGap = '';
      el.style.columnRule = '';
    }
    if (l.grad) {
      el.style.backgroundImage = l.grad;
      el.style.webkitBackgroundClip = 'text';
      el.style.backgroundClip = 'text';
      el.style.webkitTextFillColor = 'transparent';
    } else {
      el.style.backgroundImage = '';
      el.style.webkitBackgroundClip = '';
      el.style.backgroundClip = '';
      el.style.webkitTextFillColor = '';
    }
  }

  function applyIcon(el, l, doc) {   /* icon_missing_guard */
    var M = CV.metrics(doc);
    el.className = 'cv-el cv-icon';
    el.style.backgroundColor = 'transparent';
    el.style.left = M.x(l.x) + 'px';
    el.style.top = M.y(l.y) + 'px';
    el.style.width = M.w(l.w) + 'px';
    el.style.height = M.h(l.h || l.w) + 'px';
    el.style.opacity = l.opacity == null ? 1 : l.opacity;
    el.style.mixBlendMode = l.blend || '';
    el.style.transform = l.rot ? 'rotate(' + l.rot + 'deg)' : '';
    el.style.borderRadius = l.radius ? M.k * l.radius + 'px' : '';
    var tint = l.tint === 'mono' ? 'brightness(0)' : l.tint === 'invert' ? 'brightness(0) invert(1)' : '';
    var cut = l.dieCut ? CV.dieCut(M.k * l.dieCut, l.dieCutColor || '#ffffff') : '';
    el.style.filter = [tint, cut].filter(Boolean).join(' ');
    var src = CV.iconSrc(l.icon, doc && doc.dark);
    if (el.getAttribute('src') !== src) {
      el.dataset.try = '0';
      el.setAttribute('src', src);
    }
    if (!el._fb) {
      el._fb = true;
      el.addEventListener('error', function () {
        var p = CV.iconParts(l.icon);
        var chain = ['symbol-color', 'symbol-black', 'appicon', 'tile-light', 'tile-dark'];
        var i = parseInt(el.dataset.try || '0', 10) + 1;
        el.dataset.try = String(i);
        if (i < chain.length) {
          el.setAttribute('src', 'assets/icons/' + p.id.split('/').map(encodeURIComponent).join('/') + '/' + chain[i] + '.png');
        } else {
          el.style.visibility = 'hidden';
        }
      });
    }
    el.style.padding = (l.pad || 0) + 'px';
  }

  function applyShape(el, l, doc) {
    var M = CV.metrics(doc);
    el.className = 'cv-el cv-shape sh-' + (l.shape || 'rect');
    /* 只有真正等于画布尺寸的形状才拉满，避免 1120 宽的纸边被撑到 1160 */
    var MW = M.W, MH = M.H;
    var fullW = Math.abs(l.w - MW) <= 2, fullH = Math.abs((l.h || 0) - MH) <= 2;
    el.style.left = M.x(l.x) + 'px';
    el.style.top = fullH ? '0px' : M.y(l.y) + 'px';
    el.style.width = (fullW ? M.W : M.w(l.w)) + 'px';
    el.style.height = (fullH ? M.H : M.h(l.h)) + 'px';
    el.style.opacity = l.opacity == null ? 1 : l.opacity;
    el.style.transform = l.rot ? 'rotate(' + l.rot + 'deg)' : '';
    el.style.background = l.color;
    el.style.borderRadius = l.radius ? M.k * l.radius + 'px' : '';
    el.style.boxShadow = CV.shadowCss(l.shadow);
    el.style.filter = l.dieCut ? CV.dieCut(M.k * l.dieCut, l.dieCutColor || '#ffffff') : '';
    if (l.bw > 0) { el.style.border = (M.k * l.bw).toFixed(1) + 'px solid ' + (l.bc || '#000'); }
    if (l.shape === 'line') { el.style.height = (l.h || 1) + 'px'; el.style.background = l.color; }
  }

  function applyImage(el, l, doc) {
    var M = CV.metrics(doc);
    el.className = 'cv-el cv-image';
    var full = l.w >= 1000 && (l.h || 0) >= 700;
    el.style.left = (full ? 0 : M.x(l.x)) + 'px';
    el.style.top = (full ? 0 : M.y(l.y)) + 'px';
    el.style.width = (full ? M.W : M.w(l.w)) + 'px';
    el.style.height = (full ? M.H : M.h(l.h)) + 'px';
    el.style.opacity = l.opacity == null ? 1 : l.opacity;
    el.style.transform = l.rot ? 'rotate(' + l.rot + 'deg)' : '';
    el.style.borderRadius = l.radius ? M.k * l.radius + 'px' : '';
    el.style.boxShadow = CV.shadowCss(l.shadow);
    var img = el.querySelector('img');
    var ov = el.querySelector('.ov');
    if (!img) {
      img = document.createElement('img');
      el.appendChild(img);
      ov = document.createElement('div');
      ov.className = 'ov';
      el.appendChild(ov);
    }
    if (img.getAttribute('src') !== l.src) img.setAttribute('src', l.src || '');
    img.style.objectFit = l.fit === 'contain' ? 'contain' : 'cover';
    var f = [];
    if (l.blur) f.push('blur(' + (M.k * l.blur).toFixed(1) + 'px)');
    if (l.gray) f.push('grayscale(' + l.gray + ')');
    el.style.filter = f.join(' ');
    ov = el.querySelector('.ov');
    ov.style.background = l.dimColor || '#0e1115';
    ov.style.opacity = l.dim || 0;
  }

  /* ============ 雷达图：数据驱动，完全可编辑 ============ */
  CV.radarDefault = function () {
    return {
      axes: [{ label: '前端', value: 60.33 }, { label: '后端', value: 55.34 }, { label: '算法', value: 79.79 },
             { label: '研究', value: 85.07 }, { label: '数据', value: 69.81 }],
      max: 100, rings: 4,
      color: '#c8001f', fill: '#c8001f', fillAlpha: 0.18,
      grid: '#cfcfcf', labelColor: '#16110e', valueColor: '#c8001f',
      labelSize: 34, valueSize: 30, valueItalic: true, font: 'heavy'
    };
  };

  CV.radarSvg = function (cfg) {
    var c = Object.assign(CV.radarDefault(), cfg || {});
    var n = Math.max(3, c.axes.length);
    var S = 1000, cx = S / 2, cy = S / 2 + 20, R = 300;
    var max = c.max > 0 ? c.max : 100;
    /* hand：手绘质感（顶点轻微抖动、墨线细网格、不填充），抖动按 seed 固定，重排不会跳 */
    var hand = !!c.hand;
    var _s = c.seed == null ? 7 : c.seed;
    function jr() { _s = (_s * 9301 + 49297) % 233280; return _s / 233280; }
    function jit(k) { return hand ? k * (1 + (jr() - 0.5) * 0.06) : k; }
    var gridCol = hand ? 'rgba(20,18,16,.22)' : c.grid;
    var gridW = hand ? 1 : 1.6;
    function pt(i, k) {
      var a = -Math.PI / 2 + (i * 2 * Math.PI) / n;
      return [cx + Math.cos(a) * R * k, cy + Math.sin(a) * R * k];
    }
    function poly(k) {
      var o = [];
      for (var i = 0; i < n; i++) { var p = pt(i, k); o.push(p[0].toFixed(1) + ',' + p[1].toFixed(1)); }
      return o.join(' ');
    }
    function jitterPts(list) {
      return list.map(function (pair) {
        var xy = String(pair).split(',');
        var jx = (Number(xy[0]) - cx) * (1 + (jr() - 0.5) * 0.05) + cx;
        var jy = (Number(xy[1]) - cy) * (1 + (jr() - 0.5) * 0.05) + cy;
        return jx.toFixed(1) + ',' + jy.toFixed(1);
      }).join(' ');
    }
    var s = '<svg viewBox="0 0 ' + S + ' ' + S + '" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" xmlns="http://www.w3.org/2000/svg">';
    /* 网格环 */
    for (var r = c.rings; r >= 1; r--) {
      var gk = hand ? (r / c.rings) : (r / c.rings);
      var gp = [];
      for (var gi = 0; gi < n; gi++) { var gq = pt(gi, gk); gp.push(gq[0].toFixed(1) + ',' + gq[1].toFixed(1)); }
      s += '<polygon points="' + (hand ? jitterPts(gp) : gp.join(' ')) + '" fill="none" stroke="' + gridCol + '" stroke-width="' + gridW + '"/>';
    }
    /* 轴线 */
    for (var i = 0; i < n; i++) {
      var p = pt(i, 1);
      s += '<line x1="' + cx + '" y1="' + cy + '" x2="' + p[0].toFixed(1) + '" y2="' + p[1].toFixed(1) + '" stroke="' + gridCol + '" stroke-width="' + gridW + '"/>';
    }
    /* 数据多边形 */
    var dp = [];
    for (var i2 = 0; i2 < n; i2++) {
      var v = Math.max(0, Math.min(max, Number(c.axes[i2].value) || 0));
      var q = pt(i2, hand ? jit(v / max) : (v / max));
      dp.push(q[0].toFixed(1) + ',' + q[1].toFixed(1));
    }
    if (hand) {
      s += '<polygon points="' + dp.join(' ') + '" fill="' + (c.fill || 'none') + '" fill-opacity="' + (c.fillAlpha || 0) +
        '" stroke="' + c.color + '" stroke-width="5.5" stroke-linejoin="round" stroke-linecap="round"/>';
    } else {
      s += '<polygon points="' + dp.join(' ') + '" fill="' + c.fill + '" fill-opacity="' + c.fillAlpha + '" stroke="' + c.color + '" stroke-width="6" stroke-linejoin="round"/>';
    }
    /* 标签与数值 */
    for (var i3 = 0; i3 < n && c.showAxisLabels !== false; i3++) {
      var a3 = -Math.PI / 2 + (i3 * 2 * Math.PI) / n;
      var LG = (c.labelGap == null ? 120 : c.labelGap);
      var lx = cx + Math.cos(a3) * (R + LG), ly = cy + Math.sin(a3) * (R + LG - 10);
      var anchor = Math.abs(Math.cos(a3)) < 0.25 ? 'middle' : (Math.cos(a3) > 0 ? 'start' : 'end');
      var dy = Math.sin(a3) < -0.5 ? -60 : (Math.sin(a3) > 0.5 ? 70 : 0);
      s += '<text x="' + lx.toFixed(1) + '" y="' + (ly + dy).toFixed(1) + '" text-anchor="' + anchor + '" ' +
        'style="font-family:var(--cv-font,' + "MiSans" + ');font-weight:' + (c.font === 'heavy' ? 900 : 700) + ';font-size:' + c.labelSize + 'px;fill:' + c.labelColor + '">' + CV.esc(c.axes[i3].label) + '</text>';
      s += '<text x="' + lx.toFixed(1) + '" y="' + (ly + dy + c.labelSize + 10).toFixed(1) + '" text-anchor="' + anchor + '" ' +
        'style="font-family:var(--cv-font,' + "MiSans" + ');font-weight:800;font-style:' + (c.valueItalic ? 'italic' : 'normal') + ';font-size:' + c.valueSize + 'px;fill:' + c.valueColor + '">' + Number(c.axes[i3].value).toFixed(2) + '</text>';
    }
    s += '</svg>';
    return s;
  };

  function applyRadar(el, l, doc) {
    var M = CV.metrics(doc);
    el.className = 'cv-el cv-radar';
    el.style.left = M.x(l.x) + 'px'; el.style.top = M.y(l.y) + 'px';
    el.style.width = M.w(l.w) + 'px'; el.style.height = M.h(l.h || l.w) + 'px';
    el.style.opacity = l.opacity == null ? 1 : l.opacity;
    el.style.transform = l.rot ? 'rotate(' + l.rot + 'deg)' : '';
    el.style.pointerEvents = 'none';
    var html = CV.radarSvg(l.radar || {});
    if (el.__rb !== html) { el.innerHTML = html; el.__rb = html; }
  }

  function applyRaw(el, l, doc) {
    var M = CV.metrics(doc);
    el.className = 'cv-el cv-raw';
    el.style.left = M.x(l.x) + 'px'; el.style.top = M.y(l.y) + 'px';
    el.style.width = M.w(l.w) + 'px'; el.style.height = M.h(l.h) + 'px';
    el.style.opacity = l.opacity == null ? 1 : l.opacity;
    el.style.transform = l.rot ? 'rotate(' + l.rot + 'deg)' : '';
    el.style.pointerEvents = 'none';
  }

  CV.applyLayer = function (el, l, doc) {
    doc = doc || CV.__doc || {};
    if (l.type === 'image') applyImage(el, l, doc);
    else if (l.type === 'text') applyText(el, l, doc);
    else if (l.type === 'icon') applyIcon(el, l, doc);
    else if (l.type === 'shape') applyShape(el, l, doc);
    else if (l.type === 'radar') applyRadar(el, l, doc);
    else applyRaw(el, l, doc);
    el.style.display = l.hidden ? 'none' : '';
    el.style.filter = l.filter || '';
  };

  CV.makeEl = function (l, doc, edit) {
    var el;
    if (l.type === 'radar') {
      el = document.createElement('div');
    } else if (l.type === 'image') {
      el = document.createElement('div');
      var im = document.createElement('img');
      im.draggable = false;
      im.alt = '';
      el.appendChild(im);
      var ov = document.createElement('div');
      ov.className = 'ov';
      el.appendChild(ov);
    } else if (l.type === 'text') {
      el = document.createElement('div');
      el.innerHTML = CV.rich(l.text);
      if (edit) { el.spellcheck = false; el.setAttribute('data-editable', 'text'); }
    } else if (l.type === 'icon') {
      el = document.createElement('img');
      el.draggable = false;
      el.alt = '';
    } else if (l.type === 'shape') {
      el = document.createElement('div');
    } else {
      el = document.createElement('div');
      el.innerHTML = l.html || '';
    }
    el.dataset.id = l.id;
    CV.applyLayer(el, l, doc);
    /* applyLayer 会重设 className，所以这两个类必须加在它之后 */
    if ((l.opacity == null ? 1 : l.opacity) < 0.5) el.classList.add('cv-ghost');
    if (l.locked) el.classList.add('cv-locked');
    return el;
  };

  /** 自适应字号：按宽度 / 限高两轮收敛 */
  function lineWidth(el) {
    var ws = el.style.whiteSpace;
    el.style.whiteSpace = 'pre';
    var w = el.scrollWidth;
    el.style.whiteSpace = ws;
    return w;
  }
  function fitLayer(el, l, doc) {
    if (!l.fit) return;
    var M = CV.metrics(doc || CV.__doc || {});
    var maxW = M.w(l.w), maxH = l.maxH ? M.fs(l.maxH) : 0, base = M.fs(l.size);
    el.style.fontSize = base + 'px';
    var k = 1, sw = lineWidth(el);
    if (sw > maxW + 0.5) k = Math.min(k, maxW / sw);
    if (maxH && el.scrollHeight > maxH + 0.5) k = Math.min(k, maxH / el.scrollHeight);
    if (k >= 1) return;
    var s1 = Math.max(13, Math.floor(base * k * 0.985));
    el.style.fontSize = s1 + 'px';
    var k2 = 1;
    sw = lineWidth(el);
    if (sw > maxW + 0.5) k2 = Math.min(k2, maxW / sw);
    if (maxH && el.scrollHeight > maxH + 0.5) k2 = Math.min(k2, maxH / el.scrollHeight);
    if (k2 < 1) el.style.fontSize = Math.max(13, Math.floor(s1 * k2 * 0.985)) + 'px';
  }

  var FX_BACK = { glow: 1 };
  var FX_ORDER = ['glow', 'grain', 'paper', 'wrinkle', 'vignette', 'scan', 'dotgrid'];

  CV.render = function (doc, host, opts) {
    opts = opts || {};
    if (doc && doc.engine === 'skill' && CV.renderSkill) return CV.renderSkill(doc, host, opts);
    CV.__doc = doc;
    host.innerHTML = '';
    var root = document.createElement('div');
    root.className = 'cv' + (opts.edit ? ' cv-edit' : '');
    root.style.width = doc.w + 'px';
    root.style.height = doc.h + 'px';
    root.style.background = doc.bg || '#fff';
    if (doc.bgPattern && CV.bgPatternEl) {
      var bpEl = CV.bgPatternEl(doc.bgPattern, doc.w, doc.h);
      if (bpEl) root.appendChild(bpEl);
    }
    if (doc.tokens && doc.tokens.ink) root.style.color = doc.tokens.ink;
    if (doc.tokens && doc.tokens.accent) root.style.setProperty('--hl', doc.tokens.accent);

    var bg = document.createElement('div');
    bg.className = 'cv-bg';
    root.appendChild(bg);

    /* 自定义背景图：在底色之上、图层之下 */
    if (doc.bgImage && doc.bgImage.src) {
      var B = doc.bgImage;
      var bi = document.createElement('div');
      bi.className = 'cv-bgimg';
      bi.style.left = (B.x == null ? 0 : B.x) + '%';
      bi.style.top = (B.y == null ? 0 : B.y) + '%';
      bi.style.width = (B.w == null ? 100 : B.w) + '%';
      bi.style.height = (B.h == null ? 100 : B.h) + '%';
      bi.style.backgroundImage = 'url("' + B.src + '")';
      bi.style.backgroundSize = B.fit === 'contain' ? 'contain' : 'cover';
      if (B.blur) bi.style.filter = 'blur(' + B.blur + 'px)';
      if (B.opacity != null && B.opacity < 100) bi.style.opacity = (B.opacity / 100);
      /* 渐变遮罩：让图片淡入背景 */
      var dir = B.fade && B.fade.dir, stg = B.fade && B.fade.strength != null ? B.fade.strength : 45;
      if (dir && dir !== 'none') {
        var m;
        if (dir === 'radial') m = 'radial-gradient(ellipse at center, #000 ' + Math.max(0, 100 - stg) + '%, transparent 100%)';
        else {
          var ang = { left: 'to left', right: 'to right', top: 'to top', bottom: 'to bottom' }[dir] || 'to bottom';
          m = 'linear-gradient(' + ang + ', #000 ' + Math.max(0, 100 - stg) + '%, transparent 100%)';
        }
        bi.style.webkitMaskImage = m;
        bi.style.maskImage = m;
      }
      root.appendChild(bi);
      if (B.dim) {
        var dm = document.createElement('div');
        dm.className = 'cv-bgdim';
        dm.style.left = bi.style.left; dm.style.top = bi.style.top;
        dm.style.width = bi.style.width; dm.style.height = bi.style.height;
        dm.style.background = 'rgba(0,0,0,' + Math.min(0.85, B.dim / 100) + ')';
        root.appendChild(dm);
      }
    }

    var fx = (doc.fx || []).slice().sort(function (a, b) { return FX_ORDER.indexOf(a) - FX_ORDER.indexOf(b); });
    fx.forEach(function (n) {
      if (!FX_BACK[n]) return;
      var d = document.createElement('div');
      d.className = 'cv-fx ' + n;
      root.appendChild(d);
    });

    var map = {};
    (doc.layers || []).forEach(function (l) {
      if (!l) return;
      var el = CV.makeEl(l, doc, opts.edit);
      map[l.id] = el;
      root.appendChild(el);
    });

    var paperOn = !!(doc.paper && doc.paper.on === true);   /* 默认关，需要时手动开 */
    var po = doc.paper && doc.paper.opacity != null ? doc.paper.opacity : 80;
    var pn = doc.paper && doc.paper.noise != null ? doc.paper.noise : 60;
    var ps = doc.paper && doc.paper.scale != null ? doc.paper.scale : 260;
    /* 纸纹开关打开时，无论风格有没有声明，都注入纸纤维 / 颗粒 / 褶皱 */
    /* 纸纹开关是权威：关闭时连风格自带的 paper/grain/wrinkle 一起关掉 */
    var list = fx.filter(function (n) {
      if (!paperOn && (n === 'paper' || n === 'grain' || n === 'wrinkle')) return false;
      return true;
    });
    if (paperOn) {
      ['paper', 'grain', 'wrinkle'].forEach(function (n) { if (list.indexOf(n) < 0) list.push(n); });
    }
    list.sort(function (a, b) { return FX_ORDER.indexOf(a) - FX_ORDER.indexOf(b); });
    list.forEach(function (n) {
      if (FX_BACK[n]) return;
      /* 风格自带的纸纹始终保留，开关只决定是否「额外叠加」 */
      var d = document.createElement('div');
      d.className = 'cv-fx ' + n;
      if (n === 'dotgrid') d.style.color = (doc.tokens && doc.tokens.ink) || '#000';
      if (n === 'paper') { d.style.opacity = (po / 100 * 0.55).toFixed(3); d.style.backgroundSize = ps + 'px ' + ps + 'px'; }
      if (n === 'wrinkle') { d.style.opacity = (po / 100 * 0.34).toFixed(3); d.style.backgroundSize = (ps * 1.9) + 'px ' + (ps * 1.9) + 'px'; }
      if (n === 'grain') { d.style.opacity = (pn / 100 * 0.5).toFixed(3); d.style.backgroundSize = Math.max(32, Math.round(ps * 0.5)) + 'px ' + Math.max(32, Math.round(ps * 0.5)) + 'px'; }
      root.appendChild(d);
    });

    host.appendChild(root);

    (doc.layers || []).forEach(function (l) {
      if (l && l.type === 'text' && l.fit) fitLayer(map[l.id], l, doc);
    });

    if (opts.edit) {
      var drop = document.createElement('div');
      drop.className = 'cv-drop';
      root.appendChild(drop);
      root._drop = drop;
    }
    try { CV.keepTextInside(doc, root); } catch (e) { }
    return { root: root, map: map };
  };

  /** 所有图片解码完成（出图前等待） */
  /* 出界守卫：文字宽度由内容决定，某些风格会右溢出；这里整体挪回画布内（只动文字层） */
  CV.keepTextInside = function (doc, root) {
    if (!doc || !root) return;
    var pad = 16;
    var texts = root.querySelectorAll('.cv-text');
    for (var i = 0; i < texts.length; i++) {
      var el = texts[i];
      var w = el.offsetWidth, h = el.offsetHeight;
      if (!w || !h) continue;
      if (w >= doc.w - 4 && h >= doc.h - 4) continue;
      var left = el.offsetLeft, top = el.offsetTop;
      if (left < 0) { el.style.left = '0px'; left = 0; }
      if (left + w > doc.w - pad) el.style.left = Math.max(0, doc.w - pad - w) + 'px';
      if (top < 0) { el.style.top = '0px'; top = 0; }
      if (top + h > doc.h - pad) el.style.top = Math.max(0, doc.h - pad - h) + 'px';
    }
  };

  CV.ready = function (host) {
    var imgs = [].slice.call(host.querySelectorAll('img'));
    return Promise.all(imgs.map(function (im) {
      return im.decode ? im.decode().catch(function () { }) : Promise.resolve();
    })).then(function () { return document.fonts ? document.fonts.ready : null; });
  };
})();

/* ================= 品牌色：从图标像素里取 ================= */
(function () {
  var CV = window.CV;
  function h2(n) { var s = Math.round(Math.max(0, Math.min(255, n))).toString(16); return s.length < 2 ? '0' + s : s; }
  CV.rgbHex = function (r, g, b) { return '#' + h2(r) + h2(g) + h2(b); };
  CV.hexRgb = function (hex) {
    var s = String(hex).replace('#', '');
    if (s.length === 3) s = s[0] + s[0] + s[1] + s[1] + s[2] + s[2];
    return [parseInt(s.slice(0, 2), 16), parseInt(s.slice(2, 4), 16), parseInt(s.slice(4, 6), 16)];
  };
  /* 与白色混合：t=0 原色，t=1 纯白 */
  CV.tint = function (hex, t) {
    var c = CV.hexRgb(hex);
    return CV.rgbHex(c[0] + (255 - c[0]) * t, c[1] + (255 - c[1]) * t, c[2] + (255 - c[2]) * t);
  };
  /* 提到固定饱和/明度，做品牌强调色 */
  CV.vivid = function (hex, sat, val) {
    var c = CV.hexRgb(hex), r = c[0] / 255, g = c[1] / 255, b = c[2] / 255;
    var mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn;
    var h = 0;
    if (d) {
      if (mx === r) h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
      else if (mx === g) h = ((b - r) / d + 2) / 6;
      else h = ((r - g) / d + 4) / 6;
    }
    var s = sat == null ? 0.78 : sat, v = val == null ? 0.92 : val;
    var i = Math.floor(h * 6), f = h * 6 - i, p = v * (1 - s), q = v * (1 - f * s), tt = v * (1 - (1 - f) * s);
    var out;
    switch (i % 6) {
      case 0: out = [v, tt, p]; break;
      case 1: out = [q, v, p]; break;
      case 2: out = [p, v, tt]; break;
      case 3: out = [p, q, v]; break;
      case 4: out = [tt, p, v]; break;
      default: out = [v, p, q];
    }
    return CV.rgbHex(out[0] * 255, out[1] * 255, out[2] * 255);
  };
  CV.brandColorOf = function (img) {
    try {
      if (!img || !img.complete || !img.naturalWidth) return null;
      var S = 40, c = document.createElement('canvas');
      c.width = c.height = S;
      var g = c.getContext('2d');
      g.drawImage(img, 0, 0, S, S);
      var d = g.getImageData(0, 0, S, S).data;
      var buckets = {}, k;
      for (var i = 0; i < d.length; i += 4) {
        if (d[i + 3] < 200) continue;
        var r = d[i], gg = d[i + 1], b = d[i + 2];
        var mx = Math.max(r, gg, b), mn = Math.min(r, gg, b);
        if (mx > 245 && mn > 232) continue;
        if (mx < 30) continue;
        if (mx - mn < 26) continue;
        k = (r >> 4) + '_' + (gg >> 4) + '_' + (b >> 4);
        if (!buckets[k]) buckets[k] = { n: 0, r: 0, g: 0, b: 0 };
        var o = buckets[k]; o.n++; o.r += r; o.g += gg; o.b += b;
      }
      var best = null;
      for (k in buckets) {
        var q = buckets[k];
        q.r /= q.n; q.g /= q.n; q.b /= q.n;
        var sat = Math.max(q.r, q.g, q.b) - Math.min(q.r, q.g, q.b);
        var score = q.n * (1 + sat / 70);
        if (!best || score > best.score) best = { score: score, r: q.r, g: q.g, b: q.b };
      }
      if (!best) return null;
      return CV.vivid(CV.rgbHex(best.r, best.g, best.b));
    } catch (e) { return null; }
  };
})();


/* ==== skill.spec.js ==== */
/* 生成文件，勿手改：node tools/sync-skill.mjs 从 cover-studio skills 重新生成 */
window.CV = window.CV || {};
CV.SK = {
 "ICON_COLORS": {
  "OpenAI/OpenAI/symbol-color": "#000000",
  "OpenAI/OpenAI/symbol-black": "#000000",
  "OpenAI/ChatGPT/appicon": "#000000",
  "Anthropic/Claude/symbol-color": "#c15f3c",
  "Anthropic/Anthropic/symbol-color": "#c15f3c",
  "Google/Gemini/symbol-color": "#2f6bff",
  "Google/Google DeepMind/symbol-color": "#2f6bff",
  "DeepSeek/DeepSeek/symbol-color": "#4d6bfe",
  "月之暗面/Kimi/symbol-color": "#000000",
  "月之暗面/Kimi/appicon": "#000000",
  "阿里通义/Qwen/symbol-color": "#245bff",
  "阿里通义/Qwen/appicon": "#6b4dff",
  "MiniMax/MiniMax/symbol-color": "#ff4d6a",
  "智谱 AI/智谱 AI/symbol-color": "#2f62ff",
  "智谱 AI/ChatGLM/symbol-color": "#2f62ff",
  "xAI/Grok/symbol-color": "#000000",
  "Meta/Meta AI/symbol-color": "#0081fb",
  "Mistral AI/Mistral AI/symbol-color": "#ff7000",
  "Perplexity/Perplexity/symbol-color": "#20b8cd",
  "字节跳动/Seedance/symbol-color": "#1e6fff",
  "阿里通义/Qoder/appicon": "#10b981",
  "阿里通义/Qoder/symbol-color": "#10b981"
 },
 "ICON_PATTERNS": {
  "1": [
   [
    0,
    0
   ]
  ],
  "2": [
   [
    0,
    0
   ],
   [
    1,
    0
   ]
  ],
  "3": [
   [
    -0.537,
    -0.31
   ],
   [
    0.537,
    -0.31
   ],
   [
    0,
    0.62
   ]
  ],
  "4": [
   [
    0,
    0
   ],
   [
    1,
    0
   ],
   [
    0,
    1
   ],
   [
    1,
    1
   ]
  ],
  "5": [
   [
    0,
    0
   ],
   [
    1,
    0
   ],
   [
    0.5,
    1
   ],
   [
    0,
    2
   ],
   [
    1,
    2
   ]
  ],
  "6": [
   [
    0,
    0
   ],
   [
    1,
    0
   ],
   [
    0,
    1
   ],
   [
    1,
    1
   ],
   [
    0,
    2
   ],
   [
    1,
    2
   ]
  ],
  "7": [
   [
    0,
    0
   ],
   [
    1,
    0
   ],
   [
    2,
    0
   ],
   [
    1,
    1
   ],
   [
    0,
    2
   ],
   [
    1,
    2
   ],
   [
    2,
    2
   ]
  ],
  "8": [
   [
    0,
    0
   ],
   [
    1,
    0
   ],
   [
    2,
    0
   ],
   [
    0.5,
    1
   ],
   [
    1.5,
    1
   ],
   [
    0,
    2
   ],
   [
    1,
    2
   ],
   [
    2,
    2
   ]
  ],
  "9": [
   [
    0,
    0
   ],
   [
    1,
    0
   ],
   [
    2,
    0
   ],
   [
    0,
    1
   ],
   [
    1,
    1
   ],
   [
    2,
    1
   ],
   [
    0,
    2
   ],
   [
    1,
    2
   ],
   [
    2,
    2
   ]
  ]
 },
 "ICON_SIZES": {
  "1": 250,
  "2": 260,
  "3": 270,
  "4": 270,
  "5": 220,
  "6": 205,
  "7": 185,
  "8": 175,
  "9": 190
 },
 "RATIO_SIZES": {
  "11": [
   1080,
   1080
  ],
  "34": [
   1080,
   1440
  ],
  "43": [
   1440,
   1080
  ],
  "67": [
   1080,
   1260
  ],
  "169": [
   1920,
   1080
  ],
  "916": [
   1080,
   1920
  ],
  "1610": [
   1920,
   1200
  ]
 }
};


/* ==== skill.js ==== */
/* ==========================================================================
   skills 引擎：把 cover-studio（skills 真源）的 press / swiss 两套版式接进
   站点编辑器。渲染完全交给 skill.render.js（真源代码），本文件只做：
   数据映射 / 缩放到画布 / 命中与选择 / 拖拽 / 改字。
   ========================================================================== */
(function () {
  var CV = (window.CV = window.CV || {});

  /* 真源渲染器要一个 #stage，这里给它常驻的一个，渲染时塞进画布 */
  var STAGE = document.createElement('div');
  STAGE.className = 'cv-skill';
  CV.__skStage = STAGE;
  window.__SKSTAGE = STAGE;

  var DEFAULT_BG = { press: '17-skeuomorphism', swiss: '16-flat' };

  /* 真源用 SVG getBBox 量字宽来定字号，字体没就绪量出来就是错的 → 先等字体 */
  var FONT_SPECS = ['900 100px "MiSans Heavy"', '700 100px "MiSans Bold"', '500 100px "MiSans Medium"', '100px "Inkfree"'];
  var fontsDone = false, fontsWait = null;
  function ensureFonts(cb) {
    if (fontsDone) { if (cb) cb(); return; }
    if (!fontsWait) {
      var loads = (document.fonts && document.fonts.load)
        ? FONT_SPECS.map(function (f) { return document.fonts.load(f).catch(function () { }); })
        : [Promise.resolve()];
      fontsWait = Promise.all(loads)
        .then(function () { return document.fonts ? document.fonts.ready : null; })
        .then(function () { fontsDone = true; })
        .catch(function () { fontsDone = true; });
    }
    if (cb) fontsWait.then(function () { cb(); });
  }
  CV.skFontsReady = function () { return fontsDone; };
  CV.skEnsureFonts = ensureFonts;
  ensureFonts();
  /* 字体晚到：重排一次（编辑器重绘整屏，出图页直接重画那块 host） */
  if (document.fonts && document.fonts.addEventListener) {
    document.fonts.addEventListener('loadingdone', function () {
      var App = window.App;
      if (App && App.doc && App.doc.engine === 'skill' && App.apply) { App.apply(); return; }
      if (lastHost && lastHost.isConnected && CV.__doc && CV.__doc.engine === 'skill') {
        CV.renderSkill(CV.__doc, lastHost, lastOpts || {});
      }
    });
  }
  var KEY_OF = [
    ['datebox', 'date'], ['masthead', 'masthead'], ['hero-icon', 'hero'],
    ['press-title', 'title'], ['icon-pattern', 'icons'],
    ['swiss-brand', 'brand'], ['swiss-product', 'product'],
    ['swiss-rule', 'rule'], ['swiss-kicker', 'kicker']
  ];
  var FIELD_OF = {
    date: 'date', masthead: 'header', title: 'title', brand: 'brand',
    product: 'product', kicker: 'kicker'
  };

  /* ---------- 图标路径：站点 '公司/名称#变体' ⇄ skills '公司/名称/变体' ---------- */
  CV.toSkillIcon = function (s) {
    if (!s) return '';
    if (/^data:/i.test(String(s))) return String(s);   /* 导入的图标：原样透传 */
    var i = String(s).indexOf('#');
    return i > -1 ? s.slice(0, i) + '/' + s.slice(i + 1) : String(s);
  };
  CV.fromSkillIcon = function (p) {
    if (!p) return '';
    if (/^data:/i.test(String(p))) return String(p);
    var i = String(p).lastIndexOf('/');
    return i > -1 ? p.slice(0, i) + '#' + p.slice(i + 1) : p;
  };

  /* ---------- 画幅 ---------- */
  CV.skRatioNative = function (ratio) {
    var R = (CV.SK && CV.SK.RATIO_SIZES) || {};
    return R[ratio] || R['169'] || [1920, 1080];
  };
  CV.skillRatioOf = function (id) {
    var R = (CV.SK && CV.SK.RATIO_SIZES) || {};
    if (R[id]) return id;
    return ({ square: '11', land: '169', tall: '916', wide: '169' })[id] || '169';
  };

  /* ---------- 日期 / 期号（照 skills 的规则：2026-10-01 为第 1 期，每过一天 +1） ---------- */
  var ISSUE_ONE = new Date('2026-10-01T00:00:00+08:00').getTime();
  CV.todayStr = function () {
    try {
      return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Shanghai', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
    } catch (e) { return new Date().toISOString().slice(0, 10); }
  };
  CV.issueFor = function (dateStr) {
    var t = new Date(String(dateStr) + 'T00:00:00+08:00').getTime();
    if (isNaN(t)) return 1;
    return Math.floor((t - ISSUE_ONE) / 86400000) + 1;
  };
  CV.resolveIssue = function (sk) {
    var v = sk && sk.issue;
    if (v === undefined || v === null || v === '') return '第' + CV.issueFor(sk && sk.date) + '期';
    var s = String(v);
    return s.charAt(0) === '第' ? s : '第' + s + '期';
  };
  CV.skillHeader = function (sk) {
    return (sk && sk.header) ? sk.header : ('AI日报 | ' + CV.resolveIssue(sk));
  };

  /* ---------- 数据 ---------- */
  CV.skillDefaults = function (layout) {
    layout = layout || 'press';
    var base = {
      layout: layout, ratio: '169',
      title: 'GLM5.3\n灰度推送',
      brand: '智谱 AI', product: 'GLM5.3',
      kicker: 'AI 日报 · 新鲜事第一时间',
      date: '', issue: '', header: '',
      icon: '智谱 AI/智谱 AI/symbol-color',
      heroIcon: '',
      icons: [
        'OpenAI/OpenAI/symbol-color', 'Anthropic/Claude/symbol-color', 'Google/Gemini/symbol-color',
        'DeepSeek/DeepSeek/symbol-color', '月之暗面/Kimi/symbol-color',
        'MiniMax/MiniMax/symbol-color', '阿里通义/Qwen/appicon', 'xAI/Grok/symbol-color'
      ],
      iconCount: '',
      bg: DEFAULT_BG[layout] || '17-skeuomorphism',
      tone: '', gradientTone: '', off: {}, bgOpacity: 1, lineH: 1
    };
    /* duo：上下两组「大图标 + 标题」，每组 2–3 行；tune 是版式参数（图标大小/行距/描边） */
    if (layout === 'duo') {
      base.a = { icon: '智谱 AI/智谱 AI/symbol-color', lines: ['GLM5.3', '灰度推送'] };
      base.b = { icon: 'OpenAI/OpenAI/symbol-color', lines: ['GPT-5.3', '全面开放'] };
      base.tune = {};
    }
    return base;
  };

  var CARRY = ['title', 'brand', 'product', 'kicker', 'date', 'issue', 'header', 'icon', 'heroIcon',
    'tone', 'gradientTone', 'bg', 'bgOpacity', 'lineH', '__bgData', 'icons', 'iconCount', 'off', 'id', 'a', 'b', 'tune'];
  /* 每种版式有哪些可位移的块：换版式时把不存在的清掉，免得残留一份看不见的偏移 */
  var BADGE_KEYS = ['badge0', 'badge1', 'badge2', 'badge3', 'badge4', 'badge5', 'badge6', 'badge7', 'badge8'];
  CV.SK_KEYS_OF = {
    press: ['masthead', 'date', 'hero', 'title'].concat(BADGE_KEYS),
    swiss: ['masthead', 'date', 'icons', 'brand', 'product', 'rule', 'kicker'].concat(BADGE_KEYS),
    duo: ['masthead', 'date', 'duoiconA', 'duoiconB', 'duotitleA', 'duotitleB'].concat(BADGE_KEYS)
  };

  CV.composeSkill = function (style, content, ratio, prev) {
    style = style || {};
    content = content || (CV.defaultContent ? CV.defaultContent() : {});
    var layout = style.sk || style.layout || 'press';
    var sk = CV.skillDefaults(layout);
    sk.ratio = CV.skillRatioOf(ratio);
    /* 已经在 skills 文档里换版式：原样带过去，只换 layout —— 文案和底纹都不丢 */
    if (prev && prev.engine === 'skill' && prev.skill) {
      CARRY.forEach(function (k) {
        if (prev.skill[k] !== undefined && prev.skill[k] !== null) sk[k] = prev.skill[k];
      });
      sk.layout = layout;
      sk.ratio = CV.skillRatioOf(ratio);
      var keep = CV.SK_KEYS_OF[layout] || [];
      var off2 = {};
      Object.keys(sk.off || {}).forEach(function (k) {
        var v = sk.off[k];
        if (keep.indexOf(k) < 0) return;
        if (v && (v.x || v.y)) off2[k] = v;
      });
      sk.off = off2;
      var RTp = CV.ratioOf ? CV.ratioOf(CV.skillSiteRatio(sk.ratio)) : { id: 'square', w: 1080, h: 1080 };
      return {
        v: CV.VERSION, pv: CV.PRESET_VERSION, w: RTp.w, h: RTp.h, ratio: RTp.id, engine: 'skill',
        style: style.id || (layout === 'press' ? 'press' : 'swiss2'), layout: layout,
        bg: (layout === 'press' || layout === 'duo') ? '#efe9dc' : '#ffffff',
        tokens: {}, rgb: 20, content: content, layers: [], skill: sk
      };
    }
    if (content.title) sk.title = content.title;
    if (content.kicker) sk.kicker = content.kicker;

    sk.date = content.date ? String(content.date).replace(/[.\/]/g, '-') : CV.todayStr();
    if (content.icon) sk.icon = CV.toSkillIcon(content.icon);
    if (content.series) {
      var b = String(content.series).split('·').pop().trim();
      if (b) sk.brand = b;
    }
    var lines = String(sk.title).split('\n');
    if (!content.product) sk.product = lines[lines.length - 1].trim();
    var m = String(content.kicker || '').match(/第\s*(\d+)\s*期/);
    if (m) sk.issue = parseInt(m[1], 10);
    else if (content.badge && /^\d+$/.test(String(content.badge))) sk.issue = parseInt(content.badge, 10);
    var RT = CV.ratioOf ? CV.ratioOf(ratio) : { id: '169', w: 1920, h: 1080 };
    return {
      v: CV.VERSION, pv: CV.PRESET_VERSION, w: RT.w, h: RT.h, ratio: RT.id, engine: 'skill',
      style: style.id || 'skill_press', layout: layout,
      bg: (layout === 'press' || layout === 'duo') ? '#efe9dc' : '#ffffff',
      tokens: {}, rgb: 20, content: content, layers: [], skill: sk
    };
  };

  /* skills 契约数据 */
  /* 严格按 skills 的 data 契约输出：icons 是「主图标之外」的图标，iconCount 只有显式设置才给 */
  CV.skillData = function (doc) {
    var sk = doc.skill || (doc.skill = CV.skillDefaults());
    var lines = String(sk.title || '').split('\n').map(function (s) { return s.trim(); }).filter(Boolean);
    var d = {
      ratio: sk.ratio || doc.ratio,
      layout: sk.layout || 'press',
      bg: sk.bg || DEFAULT_BG[sk.layout || 'press'],
      __bgData: sk.__bgData,
      icon: sk.icon,
      icons: (sk.icons || []).filter(Boolean).slice(0, 8),
      heroIcon: sk.heroIcon || undefined,
      tone: sk.tone || '',
      gradientTone: sk.gradientTone || '',
      date: sk.date || CV.todayStr(),
      issue: CV.resolveIssue(sk),
      header: CV.skillHeader(sk),
      title: lines.join('\n'),
      titleLines: lines,
      brand: sk.brand,
      product: sk.product || lines[lines.length - 1] || '',
      kicker: sk.kicker
    };
    if (sk.bgOpacity != null && sk.bgOpacity !== '') d.bgOpacity = Math.max(0, Math.min(1, Number(sk.bgOpacity)));
    if (sk.lineH != null && sk.lineH !== '') d.lineH = Math.max(.5, Math.min(2.4, Number(sk.lineH)));
    d.tune = sk.tune || {};   /* 标题三色等版式参数，press / duo 都要传 */
    if (sk.iconCount !== '' && sk.iconCount !== undefined && sk.iconCount !== null) d.iconCount = Number(sk.iconCount);
    /* duo：两组各自一个图标 + 2–3 行标题；字段缺失时用主标题拆成上下两半兜底 */
    if (d.layout === 'duo') {
      var la = CV.duoLines(sk.a), lb = CV.duoLines(sk.b);
      var half = Math.ceil(lines.length / 2);
      if (!la.length) la = lines.slice(0, half);
      if (!lb.length) lb = lines.slice(half);
      d.a = { icon: (sk.a && sk.a.icon) || sk.icon, lines: la };
      d.b = { icon: (sk.b && sk.b.icon) || (sk.icons && sk.icons[0]) || sk.icon, lines: lb };
      d.tune = sk.tune || {};
      d.iconCount = 2;
    }
    return d;
  };

  /* ---------- 直接用 skills 的 item（review-*.json 里的一条）造文档 ---------- */
  CV.skillSiteRatio = function (ratio) {
    return ({ '11': 'square', '169': '169', '916': '916', '43': '43', '34': '34', '1610': '1610', '67': '67' })[ratio] || 'square';
  };
  CV.skillDocFromItem = function (item, styleId) {
    item = item || {};
    var layout = item.layout === 'swiss' ? 'swiss' : (item.layout === 'duo' ? 'duo' : 'press');
    var ratio = item.ratio || '11';
    var sk = CV.skillDefaults(layout);
    sk.ratio = ratio;
    sk.title = (item.titleLines && item.titleLines.length)
      ? item.titleLines.join('\n')
      : String(item.title || '').split('\n').join('\n');
    sk.brand = item.brand || '';
    sk.product = item.product || '';
    sk.kicker = item.kicker || '';
    sk.date = item.date || CV.todayStr();
    sk.issue = (item.issue === undefined || item.issue === null) ? '' : item.issue;
    sk.header = item.header || '';
    if (item.icon) sk.icon = item.icon;
    sk.heroIcon = item.heroIcon || '';
    sk.icons = (item.icons || []).slice(0, 8);
    if (layout === 'duo') {
      if (item.a) sk.a = { icon: item.a.icon || sk.icon, lines: (item.a.lines || []).slice(0, 3) };
      if (item.b) sk.b = { icon: item.b.icon || sk.icon, lines: (item.b.lines || []).slice(0, 3) };
      if (item.tune) sk.tune = item.tune;
    }
    sk.iconCount = (item.iconCount === undefined || item.iconCount === null) ? '' : item.iconCount;
    sk.bg = item.bg || DEFAULT_BG[layout];
    sk.__bgData = item.bgImage || item.backgroundImage || '';
    sk.tone = item.tone || '';
    sk.gradientTone = item.gradientTone || '';
    sk.id = item.id || '';
    var RT = CV.ratioOf ? CV.ratioOf(CV.skillSiteRatio(ratio)) : { id: 'square', w: 1080, h: 1080 };
    return {
      v: CV.VERSION, pv: CV.PRESET_VERSION, w: RT.w, h: RT.h, ratio: RT.id, engine: 'skill',
      style: styleId || (layout === 'press' ? 'press' : 'swiss2'), layout: layout,
      bg: (layout === 'press' || layout === 'duo') ? '#efe9dc' : '#ffffff',
      tokens: {}, rgb: 20, content: {}, layers: [], skill: sk
    };
  };
  /* 反向：把当前文档导出成 skills 的 item（能直接喂 scripts/render.mjs） */
  CV.skillItemOf = function (doc) {
    var sk = (doc && doc.skill) || {};
    var lines = String(sk.title || '').split('\n').filter(function (s) { return s.trim(); });
    var it = {
      id: sk.id || 'cover', layout: sk.layout || 'press', ratio: sk.ratio || '11',
      bg: sk.bg, titleLines: lines, icon: sk.icon, brand: sk.brand, product: sk.product,
      tone: sk.tone, kicker: sk.kicker
    };
    if (sk.heroIcon) it.heroIcon = sk.heroIcon;
    if (sk.icons && sk.icons.length) it.icons = sk.icons.slice();
    if (sk.iconCount !== '' && sk.iconCount !== undefined) it.iconCount = Number(sk.iconCount);
    if (sk.date) it.date = sk.date;
    if (sk.issue !== '' && sk.issue !== undefined) it.issue = sk.issue;
    if (sk.header) it.header = sk.header;
    return it;
  };

  /* 默认文档 = skills 的 review-11 第 1 条（打开就是真源出的那张） */
  CV.SK_SAMPLE = {
    id: 'press-06-openai', layout: 'press', bg: '06-artnouveau', ratio: '11',
    titleLines: ['OpenAI 发布', 'GPT-6.1 Terra'],
    icon: 'OpenAI/OpenAI/symbol-color', brand: 'OpenAI', product: 'GPT-6.1 Terra',
    tone: '#10a37f', kicker: 'AI 日报 · 新模型进入新阶段'
  };

  /* ---------- 渲染 ---------- */
  var lastHost = null, lastOpts = null;

  CV.renderSkill = function (doc, host, opts) {
    opts = opts || {};
    CV.__doc = doc;
    lastHost = host; lastOpts = opts;
    host.innerHTML = '';
    var sk = doc.skill || (doc.skill = CV.skillDefaults());
    /* 竖画幅没有竖版真源（press 的 9:16 规则只有定位没有字号）：改用正方形真源整幅居中，
       四周留真源底色（letterbox），绝不裁字 */
    var tallDoc = doc.h > doc.w * 1.1;
    var squareFallback = tallDoc && (sk.layout !== 'swiss' && sk.layout !== 'duo');
    var RR = squareFallback ? '11' : (sk.ratio || doc.ratio);
    var R = CV.skRatioNative(RR);
    var k = squareFallback
      ? Math.min(doc.w / R[0], doc.h / R[1])
      : Math.max(doc.w / R[0], doc.h / R[1]);
    var ox = Math.round((doc.w - R[0] * k) / 2);
    var oy = Math.round((doc.h - R[1] * k) / 2);

    var root = document.createElement('div');
    root.className = 'cv cv-skill-root' + (opts.edit ? ' cv-edit' : '');
    root.style.cssText = 'position:relative;overflow:hidden;width:' + doc.w + 'px;height:' + doc.h + 'px;' +
      'background:' + ((sk.layout === 'press' || sk.layout === 'duo') ? '#efe9dc' : '#ffffff');

    var st = STAGE;
    st.style.transformOrigin = '0 0';
    window.__SKSTAGE = st;
    root.appendChild(st);

    /* 真源会把 stage.className 整个重写，所以类名要在它跑完之后再挂 */
    var data916 = CV.skillData(doc);
    if (squareFallback) data916.ratio = '11';
    window.renderCover(data916);
    st.classList.add('cv-skill');
    st.style.transform = (k === 1 && !ox && !oy) ? '' :
      'translate(' + ox + 'px,' + oy + 'px) scale(' + k + ')';
    tagKeys(st);
    /* 只有圆阵版式才挂多图标；其它版式保持单主视觉（不做额外徽章行） */
    if (false) {
      var hero = st.querySelector('.hero-icon');
      if (hero) {
        /* 只用 stage 自身的布局尺寸算位置：不受画布缩放/变换影响 */
        var SW = st.offsetWidth || 1080, SH = st.offsetHeight || 1080;
        var d = Math.max(34, Math.round(SW * 0.052));
        var gap = Math.round(d * 0.26);
        var list = sk.icons.slice(0, 6);
        var total = list.length * d + (list.length - 1) * gap;
        var x0 = (SW - total) / 2;
        var y0 = Math.round(SH - d - SH * 0.035);   /* 贴底留 3.5% 白边 */
        list.forEach(function (path, i) {
          var cell = document.createElement('div');
          cell.className = 'sk-extra-badge';
          cell.setAttribute('data-sk', 'extra' + i);
          cell.style.cssText = 'position:absolute;border-radius:50%;background:#fff;box-shadow:0 2px 10px rgba(0,0,0,.16);' +
            'display:flex;align-items:center;justify-content:center;' +
            'left:' + Math.round(x0 + i * (d + gap)) + 'px;top:' + Math.round(y0) + 'px;' +
            'width:' + d + 'px;height:' + d + 'px;';
          var img = document.createElement('img');
          img.src = CV.iconSrc(path);
          img.alt = '';
          img.style.cssText = 'width:62%;height:62%;object-fit:contain;pointer-events:none';
          cell.appendChild(img);
          st.appendChild(cell);
        });
      }
    }
    /* 用户自己加的块：datebox = 和版式同款的票据框；其余是文字行 */
    (sk.extra || []).forEach(function (it) {
      var SW2 = st.offsetWidth || 1080, SH2 = st.offsetHeight || 1080;
      if (it.kind === 'datebox') {
        var w = Math.round((it.w || 0.30) * SW2);
        var hh = Math.round(w * 0.617);
        var box = document.createElement('div');
        box.className = 'sk-extra-block sk-extra-ticket';
        box.setAttribute('data-sk', 'extra:' + it.id);
        var offD = ((sk.off || {})['extra:' + it.id] || { x: 0, y: 0 });
        box.style.cssText = 'position:absolute;left:' + Math.round((SW2 - w) / 2 + offD.x) + 'px;top:' + Math.round((SH2 - hh) / 2 + offD.y) + 'px;' +
          'width:' + w + 'px;height:' + hh + 'px;box-sizing:border-box;border:4px solid #e8612a;border-radius:4px;' +
          'transform:rotate(-2deg);display:flex;align-items:center;justify-content:center;z-index:27;cursor:move;';
        var inner = document.createElement('div');
        inner.style.cssText = 'position:absolute;inset:8px;border:2px solid rgba(232,97,42,.55);border-radius:2px;';
        var dt = document.createElement('div');
        dt.textContent = it.text || '';
        dt.style.cssText = 'font-family:"MiSans Heavy","Microsoft YaHei",sans-serif;font-weight:900;' +
          'font-size:' + Math.round(hh * 0.26) + 'px;line-height:1.06;letter-spacing:-.01em;color:#e8612a;' +
          'text-align:center;white-space:pre-line;padding:0 6px;';
        box.appendChild(inner);
        box.appendChild(dt);
        st.appendChild(box);
        return;
      }
      var d = document.createElement('div');
      d.className = 'sk-extra-block';
      d.setAttribute('data-sk', 'extra:' + it.id);
      d.textContent = it.text || '';
      var offT = ((sk.off || {})['extra:' + it.id] || { x: 0, y: 0 });
      var tw2 = Math.round((it.w || 0.5) * SW2);
      var th2 = Math.round((it.size || 0.03) * SW2 * 1.3);
      d.style.cssText = 'position:absolute;left:' + Math.round((SW2 - tw2) / 2 + offT.x) + 'px;top:' + Math.round((SH2 - th2) / 2 + offT.y) + 'px;' +
        'width:' + Math.round((it.w || 0.5) * SW2) + 'px;font-size:' + Math.round((it.size || 0.03) * SW2) + 'px;' +
        'font-weight:' + (it.weight || 700) + ';color:' + (it.color || '#111') + ';line-height:1.25;z-index:26;' +
        'font-family:"MiSans Heavy","Noto Sans SC",sans-serif;';
      /* 描边：stroke 内层，stroke+stroke2 外圈，每层 16 个方向模拟包边 */
      if ((it.stroke || 0) > 0) {
        var sh2 = [];
        var ring = function (px, col) {
          if (!(px > 0)) return;
          for (var ri = 0; ri < 16; ri++) {
            var th = (ri * Math.PI) / 8;
            sh2.push((Math.cos(th) * px).toFixed(1) + 'px ' + (Math.sin(th) * px).toFixed(1) + 'px 0 ' + col);
          }
        };
        ring((it.stroke || 0) * SW2, it.strokeColor || '#14100a');
        ring(((it.stroke || 0) + (it.stroke2 || 0)) * SW2, it.stroke2Color || '#ffffff');
        d.style.textShadow = sh2.join(',');
      }
      st.appendChild(d);
    });
    applyHides(st, sk.hide || {});
    applyOffsets(st, sk.off || {});
    applyScale(st, sk.scale || {});
    host.appendChild(root);
  /* 用户「再加一个」的元素：克隆原元素 → 外观完全一致（必须在挂载之后跑，否则量到 0 尺寸） */
  /* 读出元素里「真正显示的那段文字」 */
  CV.nodeText = function (node) {
    if (!node) return '';
    var svgText = node.querySelector && node.querySelector('text');
    if (svgText) return (svgText.textContent || '').trim();
    var best = null, len = 0;
    [].forEach.call(node.querySelectorAll ? node.querySelectorAll('*') : [], function (n) {
      if (n.children && n.children.length) return;
      var t = ((n.innerText || n.textContent || '') + '').replace(/[ \t]+/g, ' ').trim();
      if (t.length > len) { len = t.length; best = t; }
    });
    return best || ((node.innerText || node.textContent || '') + '').replace(/[ \t]+/g, ' ').trim();
  };

  /* 把文字写进克隆体：SVG 改 <text>，div 改「文字最多的叶子节点」（保留票据的内外框） */
  function setNodeText(node, t) {
    if (!node || t == null) return;
    var svgText = node.querySelector && node.querySelector('text');
    if (svgText) { svgText.textContent = t; return; }
    var best = null, len = 0;
    [].forEach.call(node.querySelectorAll ? node.querySelectorAll('*') : [], function (n) {
      if (n.children && n.children.length) return;
      var l = (n.textContent || '').trim().length;
      if (l > len) { len = l; best = n; }
    });
    if (best) best.textContent = t;
    else node.textContent = t;
  }

  function materializeClones(st, sk) {

    (sk.clones || []).forEach(function (c, i) {
      var src = st.querySelector('[data-sk="' + c.key + '"]');
      if (!src) return;
      var box = document.createElement('div');
      box.className = 'sk-clone-box';
      box.setAttribute('data-sk', 'clone:' + c.id);
      var off = (sk.off || {})['clone:' + c.id] || { x: 0, y: 0 };
      /* SVG 元素没有 offsetLeft，统一用 rect 换算回 stage 本地坐标 */
      var sr = st.getBoundingClientRect();
      var rr = src.getBoundingClientRect();
      var kk2 = (st.offsetWidth ? (sr.width / st.offsetWidth) : 1) || 1;
      var SWc = st.offsetWidth || 1080, SHc = st.offsetHeight || 1080;
      var lx = (rr.left - sr.left) / kk2, ly = (rr.top - sr.top) / kk2;
      var lw = rr.width / kk2, lh = rr.height / kk2;
      /* 有快照尺寸就以快照为准：定位与宽度必须同一套数，否则居中会偏 */
      if (c.w && c.h) { lw = c.w; lh = c.h; }
      box.style.cssText = 'position:absolute;z-index:24;cursor:move;overflow:visible;' +
        /* 逐个往下错开「自身高度 + 12px」，加多个不会叠成一坨 */
        /* 新增的元素默认落在画布正中；加多个时按 18px 阶梯错开，拖动后以位移为准 */
        'left:' + Math.round((SWc - lw) / 2 + i * 18 + off.x) + 'px;' +
        'top:' + Math.round((SHc - lh) / 2 + i * 18 + off.y) + 'px;' +
        'width:' + Math.round(lw) + 'px;height:' + Math.round(lh) + 'px;';
      var cp;
      /* 有快照就用快照（内容冻结在创建那一刻），没有再退回「当场复制源块」 */
      if (c.html) {
        var holder0 = document.createElement('div');
        holder0.innerHTML = c.html;
        cp = holder0.firstElementChild;
        if (cp) {
          cp.removeAttribute('data-sk');
          cp.style.position = 'absolute'; cp.style.left = '0'; cp.style.top = '0';
          if (!c.svg) {
            /* 依赖祖先选择器才生效的底色/边框兜一层：把源元素的真实计算样式烘进来 */
            var cs0 = getComputedStyle(src);
            var SNAP0 = ['background', 'backgroundColor', 'backgroundImage', 'backgroundSize', 'backgroundPosition',
              'border', 'borderTop', 'borderRight', 'borderBottom', 'borderLeft', 'borderColor', 'borderWidth', 'borderStyle',
              'borderRadius', 'boxShadow', 'padding', 'color', 'fontFamily', 'fontSize', 'fontWeight', 'letterSpacing',
              'lineHeight', 'textShadow', 'textAlign', 'opacity'];
            SNAP0.forEach(function (k) { var v = cs0[k]; if (v && k !== 'background') { try { cp.style[k] = v; } catch (e) { } } });
          }
          if (c.w && c.h) { box.style.width = c.w + 'px'; box.style.height = c.h + 'px'; }
        }
        if (cp && cp.querySelectorAll) {
          [].forEach.call(cp.querySelectorAll('[id]'), function (n) { n.removeAttribute('id'); });
        }
        cp && cp.removeAttribute && cp.removeAttribute('data-sk');
        if (cp && c.text != null) setNodeText(cp, c.text);
        if (cp) { box.appendChild(cp); st.appendChild(box); }
        return;
      }
      if (src.tagName.toLowerCase() === 'svg') {
        /* SVG 整棵克隆：类名/属性都保留，白色描边光晕、字重、字距全部随原规则生效 */
        cp = src.cloneNode(true);
        cp.removeAttribute('data-sk');
        cp.style.position = 'absolute'; cp.style.left = '0'; cp.style.top = '0';
        var wAttr = parseFloat(src.getAttribute('width')) || 0;
        var hAttr = parseFloat(src.getAttribute('height')) || 0;
        if (wAttr && hAttr) {
          box.style.width = wAttr + 'px';
          box.style.height = hAttr + 'px';
        }
      } else {
        cp = src.cloneNode(true);
        /* 关键：把原元素的「真实计算样式」烘进克隆体。
           原来只搬 DOM，依赖祖先选择器才生效的底色/边框（比如日期票据的米白底）会丢，
           导致克隆体透明、能透出报纸纹理——看起来就和原件不一样了。 */
        var cs = getComputedStyle(src);
        var SNAP = ['background', 'backgroundColor', 'backgroundImage', 'backgroundSize', 'backgroundPosition',
          'border', 'borderTop', 'borderRight', 'borderBottom', 'borderLeft', 'borderColor', 'borderWidth', 'borderStyle',
          'borderRadius', 'boxShadow', 'padding', 'color', 'fontFamily', 'fontSize', 'fontWeight', 'letterSpacing',
          'lineHeight', 'textShadow', 'textAlign', 'opacity'];
        var paint = {};
        SNAP.forEach(function (k) { var v = cs[k]; if (v) paint[k] = v; });
        cp.style.cssText = 'position:absolute;left:0;top:0;';
        Object.keys(paint).forEach(function (k) { try { cp.style[k] = paint[k]; } catch (e) { } });
        if (cp.querySelectorAll) {
          [].forEach.call(cp.querySelectorAll('[id]'), function (n) { n.removeAttribute('id'); });
        }
      }
      cp.removeAttribute && cp.removeAttribute('data-sk');
      if (c.text != null) setNodeText(cp, c.text);
      box.appendChild(cp);
      st.appendChild(box);
    });
  }
    materializeClones(st, sk);
    /* swiss 行距：必须在挂到文档之后再量位置（游离节点量出来是 0） */
    if ((sk.layout || 'press') === 'swiss' && window.applySwissLineH && st.__pendingLineH) {
      window.applySwissLineH(st, st.__pendingLineH);
    }

    /* 字体晚到的话，量出来的字号是错的：就绪后按同一份 doc 再排一次 */
    if (!fontsDone) ensureFonts(function () {
      var App = window.App;
      if (App && App.doc === doc && App.apply) { App.apply(); return; }
      if (host.isConnected && CV.__doc === doc) CV.renderSkill(doc, host, opts);
    });
    return { root: root, map: {}, stage: st };
  };

  function tagKeys(st) {
    st.querySelectorAll('*').forEach(function (el) {
      if (el.dataset && el.dataset.sk) return;
      for (var i = 0; i < KEY_OF.length; i++) {
        if (el.classList.contains(KEY_OF[i][0])) { el.dataset.sk = KEY_OF[i][1]; return; }
      }
    });
    /* 圆阵里每一枚单独可拖、可缩放 */
    st.querySelectorAll('.badge').forEach(function (b, i) { b.dataset.sk = 'badge' + i; });
    /* duo：两个大图标、两条标题各自成块（可拖/可缩/可隐藏/可再加一个） */
    st.querySelectorAll('.duo-icon').forEach(function (n, i) { if (!n.dataset.sk) n.dataset.sk = 'duoicon' + (i ? 'B' : 'A'); });
    st.querySelectorAll('.duo-title').forEach(function (n, i) { if (!n.dataset.sk) n.dataset.sk = 'duotitle' + (i ? 'B' : 'A'); });
  }

  function applyHides(st, hide) {
    Object.keys(hide || {}).forEach(function (k) {
      if (!hide[k]) return;
      var el2 = st.querySelector('[data-sk="' + k + '"]');
      if (el2) el2.style.display = 'none';
    });
  }
  CV.applySkillHides = applyHides;

  /* 显示/隐藏一块（skills 版式的「删掉再放回来」） */
  /* 额外文字块：这套版式自带的块之外，用户还能自己加（渲染在舞台上层，可拖可删） */
  var EXTRA_PRESET = {
    datebox: function () {
      var t = CV.todayStr().split('-');
      return { kind: 'datebox', text: t[0] + '\n' + t[1] + '-' + t[2], x: 0.04, y: 0.82, w: 0.30 };
    },
    date: function () { return { text: CV.todayStr().replace(/-/g, '.'), size: 0.052, color: '#c0362c', weight: 900, x: 0.06, y: 0.86, w: 0.3 }; },
    issue: function () { return { text: 'AI 日报 | 第 ' + (CV.resolveIssue ? CV.resolveIssue(window.App.doc.skill) : '') + ' 期', size: 0.034, color: '#1f2937', weight: 800, x: 0.06, y: 0.93, w: 0.5 }; },
    note: function () { return { text: '备注：在这里写一行说明', size: 0.024, color: '#6b7280', weight: 500, x: 0.06, y: 0.965, w: 0.7 }; },
    /* 描边文字：stroke 内层 / stroke2 外圈，单位是画幅宽度的比例（和 size 一套坐标） */
    outlineWhite: function () {
      return { text: '描边文字', size: 0.052, color: '#ffffff', weight: 900,
        stroke: 0.0052, strokeColor: '#14100a', stroke2: 0.0022, stroke2Color: '#ffffff',
        x: 0.06, y: 0.72, w: 0.5 };
    },
    outlineYellow: function () {
      return { text: '描边文字', size: 0.052, color: '#f5c33b', weight: 900,
        stroke: 0.0052, strokeColor: '#14100a', stroke2: 0, stroke2Color: '#ffffff',
        x: 0.06, y: 0.72, w: 0.5 };
    }
  };
  /* 这套版式里实际渲染出来的每个元素，都能「再加一个」——克隆原元素，保证一模一样 */
  CV.SK_BLOCK_LABEL = { date: '日期票据', masthead: '报头', hero: '主视觉图标', title: '主标题',
    brand: '品牌名', product: '产品名', rule: '色条', kicker: '副标行', icons: '图标圆阵', badge: '圆阵徽章',
    duoiconA: '上组大图标', duoiconB: '下组大图标', duotitleA: '上组标题', duotitleB: '下组标题' };
  CV.skListBlocks = function () {
    var st = document.querySelector('.cv-skill');
    if (!st) return [];
    var keys = [];
    [].forEach.call(st.querySelectorAll('[data-sk]'), function (e) {
      var k = e.getAttribute('data-sk');
      if (!k || /^badge\d+$/.test(k) || /^(extra|clone):/.test(k)) return;
      if (keys.indexOf(k) < 0) keys.push(k);
    });
    return keys.map(function (k) { return { key: k, label: CV.SK_BLOCK_LABEL[k] || k }; });
  };
  CV.skAddClone = function (key) {
    var App = window.App;
    if (!App || !App.doc.skill) return;
    var sk = App.doc.skill;
    sk.clones = sk.clones || [];
    if (sk.clones.length >= 40) { App.toast('已经加到 40 个了，先删几个吧', 'err'); return; }
    CV.__cloneSeq = (CV.__cloneSeq || 0) + 1;
    /* 关键：克隆「当时的」内容与尺寸存进记录里，之后源块怎么改都不再影响它 —— 两块完全独立 */
    var rec = { id: 'c' + CV.__cloneSeq + '_' + Math.floor(Math.random() * 1e4), key: key };
    var srcEl = CV.skillEl(key);
    var stg = document.querySelector('.cv-skill');
    if (srcEl && stg) {
      var kk = (stg.offsetWidth ? stg.getBoundingClientRect().width / stg.offsetWidth : 1) || 1;
      var rr = srcEl.getBoundingClientRect();
      rec.w = Math.round(rr.width / kk);
      rec.h = Math.round(rr.height / kk);
      rec.svg = srcEl.tagName.toLowerCase() === 'svg';
      rec.html = srcEl.outerHTML;   /* 整个元素（保留 class / 属性），还原时尺寸与样式才不会塌 */
    }
    sk.clones.push(rec);
    App.apply(); App.commit();
    if (window.Panels) { Panels.textDirty && Panels.textDirty(); Panels.syncText(); }
    App.toast('已再加一个：' + (CV.SK_BLOCK_LABEL[key] || key), 'ok');
  };
  /* 把任意块（含 clone:/extra:）一键挪到画布正中 */
  CV.skCenter = function (key) {
    var App = window.App;
    var st = document.querySelector('.cv-skill');
    var el = CV.skillEl(key);
    if (!App || !st || !el) return;
    var sr = st.getBoundingClientRect(), er = el.getBoundingClientRect();
    var k = (st.offsetWidth ? sr.width / st.offsetWidth : 1) || 1;
    var dx = (sr.left + sr.width / 2) - (er.left + er.width / 2);
    var dy = (sr.top + sr.height / 2) - (er.top + er.height / 2);
    var sk = App.doc.skill;
    sk.off = sk.off || {};
    var cur = sk.off[key] || { x: 0, y: 0 };
    sk.off[key] = { x: Math.round(cur.x + dx / k), y: Math.round(cur.y + dy / k) };
    App.apply(); App.commit();
    if (window.Panels) { Panels.textDirty && Panels.textDirty(); Panels.syncText(); }
  };

  CV.skRemoveClone = function (id) {
    var App = window.App;
    if (!App || !App.doc.skill || !App.doc.skill.clones) return;
    App.doc.skill.clones = App.doc.skill.clones.filter(function (c) { return c.id !== id; });
    App.apply(); App.commit();
    if (window.Panels) { Panels.textDirty && Panels.textDirty(); Panels.syncText(); }
  };

  CV.skAddExtra = function (kind) {
    var App = window.App;
    if (!App || !App.doc.skill) return;
    var sk = App.doc.skill;
    sk.extra = sk.extra || [];
    if (sk.extra.length >= 8) { App.toast('最多再加 8 块', 'err'); return; }
    var base = (EXTRA_PRESET[kind] || EXTRA_PRESET.note)();
    sk.extra.push({
      id: 'x' + Date.now().toString(36).slice(-5),
      kind: kind, text: base.text, size: base.size, color: base.color, weight: base.weight,
      stroke: base.stroke || 0, strokeColor: base.strokeColor || '#14100a',
      stroke2: base.stroke2 || 0, stroke2Color: base.stroke2Color || '#ffffff',
      x: Math.min(0.9, base.x + sk.extra.length * 0.02), y: Math.min(0.9, base.y + (base.kind === 'datebox' ? 0 : sk.extra.length * 0.02)), w: base.w
    });
    App.apply();
    App.commit();
    if (window.Panels) { Panels.textDirty && Panels.textDirty(); Panels.syncText(); }
    App.toast('已加一块：' + ({ datebox: '日期票据（带框）', date: '文字日期', issue: '期号行', note: '备注行',
      outlineWhite: '描边文字（白字黑边）', outlineYellow: '描边文字（黄字黑边）' })[kind], 'ok');
  };
  CV.skRemoveExtra = function (id) {
    var App = window.App;
    if (!App || !App.doc.skill || !App.doc.skill.extra) return;
    App.doc.skill.extra = App.doc.skill.extra.filter(function (e) { return e.id !== id; });
    App.apply(); App.commit();
    if (window.Panels) { Panels.textDirty && Panels.textDirty(); Panels.syncText(); }
  };

  CV.skToggleBlock = function (key) {
    var App = window.App;
    if (!App || !App.doc.skill) return;
    var h = App.doc.skill.hide = App.doc.skill.hide || {};
    h[key] = !h[key];
    if (!h[key]) delete h[key];
    App.apply();
    if (App.pushHist) App.pushHist();
    if (App.commit) App.commit();
    if (window.Panels) Panels.syncInspector();
    App.toast((h[key] ? '已隐藏：' : '已显示：') + ((CV.SK_LABEL || {})[key] || key), 'ok');
  };

  function applyScale(st, scale) {
    Object.keys(scale || {}).forEach(function (key) {
      var el = st.querySelector('[data-sk="' + key + '"]');
      var v = scale[key];
      if (!el || !v || Math.abs(v - 1) < 0.001) return;
      el.style.transformOrigin = 'center center';
      el.style.scale = String(v);
    });
  }
  CV.applySkillScale = applyScale;

  function applyOffsets(st, off) {
    Object.keys(off || {}).forEach(function (key) {
      var el = st.querySelector('[data-sk="' + key + '"]');
      if (el) el.style.translate = off[key].x + 'px ' + off[key].y + 'px';
    });
  }
  CV.applySkillOffsets = applyOffsets;

  /* ---------- 命中 / 位置 ---------- */
  CV.skillEl = function (key) { return STAGE.querySelector('[data-sk="' + key + '"]'); };

  CV.skillPick = function (clientX, clientY) {
    var el = document.elementFromPoint(clientX, clientY);
    if (!el || !el.closest) return null;
    var hit = el.closest('[data-sk]');
    if (!hit || !STAGE.contains(hit)) return null;
    return { key: hit.dataset.sk, el: hit };
  };

  /* 元素在文档坐标里的框（已扣掉编辑器缩放）
     注意：SVG 标题的字形会超出 svg 盒子，所以取「自己 + 全部子孙」的外框并集 */
  CV.skillRect = function (el) {
    if (!el) return null;
    var root = document.querySelector('.cv-skill-root');
    if (!root) return null;
    var b = root.getBoundingClientRect();
    var sx = root.offsetWidth / (b.width || 1), sy = root.offsetHeight / (b.height || 1);
    var x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    function add(node) {
      var r = node.getBoundingClientRect();
      if (!r.width && !r.height) return;
      x0 = Math.min(x0, r.left); y0 = Math.min(y0, r.top);
      x1 = Math.max(x1, r.right); y1 = Math.max(y1, r.bottom);
    }
    /* 有子孙就按子孙的外框算（SVG 标题/报头的 svg 盒子比字形宽得多，
       直接用自己的盒子会出现「框很长、字只占一半」）；没有子孙才用自己的 */
    var counted = 0;
    if (el.querySelectorAll) {
      var kids = el.querySelectorAll('*');
      for (var i = 0; i < kids.length; i++) {
        var kr = kids[i].getBoundingClientRect();
        if (!kr.width && !kr.height) continue;
        add(kids[i]);
        counted++;
      }
    }
    if (!counted) add(el);
    if (!isFinite(x0)) return null;
    return { x: (x0 - b.left) * sx, y: (y0 - b.top) * sy, w: (x1 - x0) * sx, h: (y1 - y0) * sy };
  };

  /* ---------- 选择 ---------- */
  CV.skolSel = { key: null };

  CV.skSelect = function (key) {
    CV.skolSel.key = key || null;
    var App = window.App;
    if (App) {
      App.sel = key ? ('sk:' + key) : null;
      if (App.drawSel) App.drawSel();
      if (window.Panels) {
        if (!App.suppress) Panels.syncInspector();
        Panels.syncLayers();
      }
    }
  };

  /* ---------- 吸附参考线 ---------- */
  var GV = null, GH = null;
  function guides() {
    if (!GV) {
      GV = document.createElement('div'); GV.className = 'sk-guide sk-guide-v';
      GH = document.createElement('div'); GH.className = 'sk-guide sk-guide-h';
      document.body.appendChild(GV); document.body.appendChild(GH);
    }
    return { v: GV, h: GH };
  }
  function showGuide(axis, at) {
    var g = guides();
    var el = axis === 'x' ? g.v : g.h;
    if (at == null) { el.style.display = 'none'; return; }
    el.style.display = 'block';
    if (axis === 'x') { el.style.left = Math.round(at) + 'px'; el.style.top = '0px'; el.style.height = '100vh'; }
    else { el.style.top = Math.round(at) + 'px'; el.style.left = '0px'; el.style.width = '100vw'; }
  }
  CV.skHideGuides = function () { showGuide('x', null); showGuide('y', null); };

  function stageBox() {
    var st = STAGE, r = st.getBoundingClientRect();
    return { r: r, s: r.width / (st.offsetWidth || 1), w: st.offsetWidth, h: st.offsetHeight };
  }

  /* 元素「没被 translate 时」在 stage 里的 native 盒子：SVG 没有 offsetLeft/Width，统一从计算样式 + rect 反推 */
  function nativeBox(el) {
    var S = stageBox(), s = S.s || 1;
    var cs = getComputedStyle(el);
    var l = parseFloat(cs.left), t = parseFloat(cs.top);
    var r = el.getBoundingClientRect();
    var tf = el.style.translate || '';
    if (isNaN(l)) l = 0;
    if (isNaN(t)) t = 0;
    return { l: l, t: t, w: r.width / s, h: r.height / s, S: S, s: s, tf: tf };
  }
  CV.skNativeBox = nativeBox;

  /* 把「暂定 native 偏移」算成吸附后的偏移，并给出该画的参考线 */
  CV.skSnap = function (key, ox, oy, thr) {
    var el = CV.skillEl(key);
    if (!el) return { x: ox, y: oy, gx: null, gy: null };
    var nb = nativeBox(el), S = nb.S, s = nb.s || 1;
    var baseL = S.r.left + nb.l * s;
    var baseT = S.r.top + nb.t * s;
    var w = nb.w * s, h = nb.h * s;
    var L = baseL + ox * s, T = baseT + oy * s, R = L + w, B = T + h;
    var C = (L + R) / 2, M = (T + B) / 2;

    var xs = [S.r.left, S.r.left + S.r.width / 2, S.r.right];
    var ys = [S.r.top, S.r.top + S.r.height / 2, S.r.bottom];
    for (var i = 0; i < KEY_OF.length; i++) {
      var k2 = KEY_OF[i][1];
      if (k2 === key) continue;
      var e2 = CV.skillEl(k2);
      if (!e2) continue;
      var b = e2.getBoundingClientRect();
      xs.push(b.left, b.left + b.width / 2, b.right);
      ys.push(b.top, b.top + b.height / 2, b.bottom);
    }

    function best(anchors, targets, thr2) {
      var bi = -1, bd = thr2, bAt = null, bSign = 0;
      for (var a = 0; a < anchors.length; a++) {
        for (var t = 0; t < targets.length; t++) {
          var d = targets[t] - anchors[a];
          if (Math.abs(d) < Math.abs(bd)) { bd = d; bi = t; bAt = targets[t]; bSign = d; }
        }
      }
      return bAt == null ? { d: 0, at: null } : { d: bSign, at: bAt };
    }
    var bx = best([L, C, R], xs, thr);
    var by = best([T, M, B], ys, thr);
    return { x: ox + bx.d / s, y: oy + by.d / s, gx: bx.at, gy: by.at };
  };

  /* 对齐命令：以画布为基准（native 单位） */
  CV.skAlign = function (key, mode) {
    var el = CV.skillEl(key);
    var App = window.App;
    if (!el || !App || !App.doc.skill) return;
    var nb = nativeBox(el);
    var W = STAGE.offsetWidth, H = STAGE.offsetHeight;
    var l = nb.l, t = nb.t, w = nb.w, h = nb.h;
    var off = (App.doc.skill.off = App.doc.skill.off || {});
    var cur = off[key] || { x: 0, y: 0 };
    var nx = cur.x, ny = cur.y;
    if (mode === 'cx' || mode === 'cc') nx = Math.round((W - w) / 2 - l);
    if (mode === 'cy' || mode === 'cc') ny = Math.round((H - h) / 2 - t);
    if (mode === 'left') nx = -Math.round(l);
    if (mode === 'right') nx = Math.round(W - w - l);
    if (mode === 'top') ny = -Math.round(t);
    if (mode === 'bottom') ny = Math.round(H - h - t);
    off[key] = { x: nx, y: ny };
    el.style.translate = nx + 'px ' + ny + 'px';
    if (App.pushHist) App.pushHist();
    if (App.drawSel) App.drawSel();
    if (App.commit) App.commit();
  };

  /* ---------- 缩放（拖四角） ---------- */
  var scaling = null;
  /* 命中四角：直接按屏幕距离判断，不依赖覆盖层能否被点中（块跑出画布也能缩） */
  CV.skCornerHit = function (cx, cy, key, r) {
    var el = CV.skillEl(key);
    if (!el) return null;
    var b = el.getBoundingClientRect();
    if (!b.width && !b.height) return null;
    r = r || 12;
    var corners = { nw: [b.left, b.top], ne: [b.right, b.top], sw: [b.left, b.bottom], se: [b.right, b.bottom] };
    for (var k in corners) {
      var dx = cx - corners[k][0], dy = cy - corners[k][1];
      if (dx * dx + dy * dy <= r * r) return k;
    }
    return null;
  };

  CV.skScaleStart = function (e, key, dir) {
    var el = CV.skillEl(key);
    var App = window.App;
    if (!el || !App) return;
    e.preventDefault();
    e.stopPropagation();
    var r = el.getBoundingClientRect();
    var base = (App.doc.skill.scale && App.doc.skill.scale[key]) || 1;
    var span = Math.max(40, (r.width + r.height) / 2);
    var sx = e.clientX, sy = e.clientY;
    var sxDir = dir.indexOf('e') > -1 ? 1 : -1;
    var syDir = dir.indexOf('s') > -1 ? 1 : -1;
    scaling = { key: key, el: el, base: base, span: span, sx: sx, sy: sy, sxDir: sxDir, syDir: syDir, val: base };
    document.body.classList.add('sk-dragging');
    try { e.target.setPointerCapture(e.pointerId); } catch (err) { }
  };
  document.addEventListener('pointermove', function (e) {
    if (!scaling) return;
    var d = ((e.clientX - scaling.sx) * scaling.sxDir + (e.clientY - scaling.sy) * scaling.syDir) / 2;
    var v = Math.max(0.2, Math.min(6, scaling.base + d / (scaling.span / 2)));
    v = Math.round(v * 100) / 100;
    scaling.val = v;
    scaling.el.style.transformOrigin = 'center center';
    scaling.el.style.scale = String(v);
    var App = window.App;
    if (App && App.drawSel) App.drawSel();
  });
  document.addEventListener('pointerup', function () {
    if (!scaling) return;
    var s = scaling;
    scaling = null;
    document.body.classList.remove('sk-dragging');
    var App = window.App;
    if (!App || !App.doc.skill) return;
    App.doc.skill.scale = App.doc.skill.scale || {};
    if (Math.abs(s.val - 1) < 0.01) delete App.doc.skill.scale[s.key];
    else App.doc.skill.scale[s.key] = s.val;
    if (App.pushHist) App.pushHist();
    if (App.commit) App.commit();
    if (App.drawSel) App.drawSel();
  });
  CV.skScaleGet = function (key) {
    var App = window.App;
    return (App && App.doc.skill.scale && App.doc.skill.scale[key]) || 1;
  };
  CV.skScaleReset = function (key) {
    var App = window.App;
    if (!App || !App.doc.skill || !App.doc.skill.scale) return;
    delete App.doc.skill.scale[key];
    var el = CV.skillEl(key);
    if (el) el.style.scale = '';
    if (App.drawSel) App.drawSel();
  };

  /* ---------- 拖拽 ---------- */
  var drag = null;
  var lastTap = { key: null, at: 0 };

  /* 图标库拖进来的落点分配 */
  CV.skDropIcon = function (path, clientX, clientY) {
    var App = window.App;
    if (!App || !App.doc.skill) return '';
    var pick = CV.skillPick(clientX, clientY);
    var sk = App.doc.skill;
    var hero = CV.skillEl('hero');
    var inHero = false;
    if (hero) {
      var hr = hero.getBoundingClientRect();
      inHero = clientX >= hr.left && clientX <= hr.right && clientY >= hr.top && clientY <= hr.bottom;
    }
    if (pick && /^badge\d+$/.test(pick.key)) {
      var i = Number(pick.key.slice(5));
      if (i === 0) { sk.icon = path; sk.heroIcon = ''; }
      else { sk.icons = (sk.icons || []).filter(Boolean); sk.icons[i - 1] = path; sk.iconCount = ''; }
      App.apply(); App.commit();
      return '第 ' + (i + 1) + ' 枚图标';
    }
    if (inHero) {
      sk.icon = path; sk.heroIcon = '';
      App.apply(); App.commit();
      return '主图标';
    }
    if (pick && /^duoicon[AB]$/.test(pick.key)) {
      var sd = pick.key === 'duoiconB' ? 'b' : 'a';
      sk[sd] = sk[sd] || {};
      sk[sd].icon = path;
      App.apply(); App.commit();
      return sd === 'b' ? '下组大图标' : '上组大图标';
    }
    if ((sk.layout || 'press') === 'swiss') {
      sk.icons = (sk.icons || []).filter(Boolean).concat([path]).slice(0, 8);
      sk.iconCount = '';
      App.apply(); App.commit();
      return '圆阵新加一枚';
    }
    /* 报纸头版等非圆阵版式只保留一个主视觉图标 */
    {
      App.toast('这套版式只有主视觉图标；要多图标请切「极简圆阵」', '');
      return '';
    }
    sk.icon = path; sk.heroIcon = '';
    App.apply(); App.commit();
    return '主图标（press 只有主视觉位）';
  };

  CV.bindSkill = function (root, App) {
    var st = root.querySelector('.cv-skill');
    if (!st || st._skBound) return;
    st._skBound = true;

    /* 从左侧图标库拖图标进来 */
    st.addEventListener('dragover', function (e) {
      if (!e.dataTransfer) return;
      e.preventDefault();
      e.dataTransfer.dropEffect = 'copy';
      st.classList.add('sk-drop');
    });
    st.addEventListener('dragleave', function () { st.classList.remove('sk-drop'); });
    st.addEventListener('drop', function (e) {
      if (!e.dataTransfer) return;
      e.preventDefault();
      st.classList.remove('sk-drop');
      var raw = e.dataTransfer.getData('text/plain') || e.dataTransfer.getData('text');
      if (!raw) return;
      var info = CV.skDropIcon(CV.toSkillIcon(raw), e.clientX, e.clientY);
      if (info) App.toast('已换成：' + info, 'ok');
    });

    st.addEventListener('pointerdown', function (e) {
      if (e.button !== 0 || App.editing) return;
      var pick = CV.skillPick(e.clientX, e.clientY);
      if (!pick) { CV.skSelect(null); return; }
      /* 先看是不是在拽四角（缩放），再谈选择/拖动 */
      var selK = (CV.skolSel && CV.skolSel.key) || null;
      if (selK) {
        var corner = CV.skCornerHit(e.clientX, e.clientY, selK, 22);
        if (corner) { e.preventDefault(); e.stopPropagation(); CV.skScaleStart(e, selK, corner); return; }
      }
      /* 单击选，400ms 内连点同一块＝双击改字（比 dblclick 事件可靠，触摸也生效） */
      var now = Date.now();
      var dbl = lastTap.key === pick.key && now - lastTap.at < 400;
      lastTap.key = dbl ? null : pick.key;
      lastTap.at = now;
      if (dbl) { e.preventDefault(); e.stopPropagation(); CV.skEdit(pick.key); return; }
      e.preventDefault();
      e.stopPropagation();
      CV.skSelect(pick.key);
      var rect = st.getBoundingClientRect();
      var scale = rect.width / (st.offsetWidth || 1);
      drag = {
        key: pick.key, el: pick.el, sx: e.clientX, sy: e.clientY,
        scale: scale > 0 ? scale : 1,
        base: (App.doc.skill.off && App.doc.skill.off[pick.key]) || { x: 0, y: 0 },
        noSnap: !!e.shiftKey,
        now: null
      };
      document.body.classList.add('sk-dragging');
      try { pick.el.setPointerCapture(e.pointerId); } catch (err) { }
    });

    /* 右键：删掉这一枚圆阵图标（主图标不能删，只能换） */
    st.addEventListener('contextmenu', function (e) {
      var pick = CV.skillPick(e.clientX, e.clientY);
      if (!pick || pick.key.indexOf('badge') !== 0) return;
      e.preventDefault();
      var i = Number(pick.key.slice(5));
      if (i <= 0) { App.toast('主图标不能删，点它再从图标库选一个来换', ''); return; }
      App.doc.skill.icons = (App.doc.skill.icons || []).filter(Boolean);
      App.doc.skill.icons.splice(i - 1, 1);
      App.doc.skill.iconCount = '';
      if (App.doc.skill.scale) delete App.doc.skill.scale[pick.key];
      if (App.doc.skill.off) delete App.doc.skill.off[pick.key];
      App.apply(); App.commit();
      if (window.Panels) Panels.syncInspector();
      App.toast('已删掉第 ' + (i + 1) + ' 枚图标', 'ok');
    });

    st.addEventListener('dblclick', function (e) {
      var pick = CV.skillPick(e.clientX, e.clientY);
      if (!pick) return;
      e.preventDefault();
      CV.skEdit(pick.key);
    });   /* 兜底：键盘/触控板路径拿不到连点时会走这里 */
  };

  document.addEventListener('pointermove', function (e) {
    if (!drag) return;
    var dx = (e.clientX - drag.sx) / drag.scale;
    var dy = (e.clientY - drag.sy) / drag.scale;
    var raw = { x: drag.base.x + dx, y: drag.base.y + dy };
    var snapOn = !e.altKey && !drag.noSnap;
    var sn = snapOn ? CV.skSnap(drag.key, raw.x, raw.y, 6) : { x: raw.x, y: raw.y, gx: null, gy: null };
    drag.now = { x: Math.round(sn.x * 2) / 2, y: Math.round(sn.y * 2) / 2 };
    drag.el.style.translate = drag.now.x + 'px ' + drag.now.y + 'px';
    showGuide('x', sn.gx);
    showGuide('y', sn.gy);
    var App = window.App;
    if (App && App.drawSel) App.drawSel();
  });

  document.addEventListener('pointerup', function () {
    if (!drag) return;
    var d = drag;
    drag = null;
    document.body.classList.remove('sk-dragging');
    CV.skHideGuides();
    var App = window.App;
    if (!d.now || !App || !App.doc || !App.doc.skill) return;
    App.doc.skill.off = App.doc.skill.off || {};
    App.doc.skill.off[d.key] = d.now;
    if (App.commit) App.commit();
  });

  /* ---------- 改字 ---------- */
  var editor = null;

  function closeEditor() {
    if (!editor) return;
    var e = editor;
    editor = null;
    e.remove();
    var App = window.App;
    if (App) App.editing = false;
  }

  /* 找到「克隆 / 额外块」的记录（这两种没有版式字段，字存在记录里） */
  function extraRec(key) {
    var App = window.App;
    if (!App || !App.doc.skill) return null;
    var sk = App.doc.skill;
    var m = /^(clone|extra):(.+)$/.exec(String(key || ''));
    if (!m) return null;
    var arr = m[1] === 'clone' ? (sk.clones || []) : (sk.extra || []);
    var rec = arr.filter(function (x) { return x.id === m[2]; })[0];
    return rec ? { kind: m[1], rec: rec } : null;
  }

  CV.skEdit = function (key) {
    /* duo 的标题不是单个字段，是 a.lines / b.lines 两条数组 */
    var dk = /^duotitle([AB])$/.exec(key);
    if (dk) { CV.skEditDuo(dk[1] === 'B' ? 'b' : 'a'); return; }
    var field = FIELD_OF[key];
    var App = window.App;
    var hit = null;
    if (!field && App) hit = extraRec(key);
    if (hit) {
      /* 克隆/额外块直接编辑它自己的文字 */
      var elx = CV.skillEl(key);
      var bx = elx ? CV.skillRect(elx) : null;
      if (!bx) return;
      closeEditor();
      var rootx = document.querySelector('.cv-skill-root');
      var rrx = rootx.getBoundingClientRect();
      var sxx = rrx.width / rootx.offsetWidth;
      var tax = document.createElement('textarea');
      tax.dataset.skEdit = key;
      tax.value = String(hit.rec.text != null && hit.rec.text !== '' ? hit.rec.text : CV.nodeText(elx));
      tax.style.cssText = 'position:fixed;z-index:9999;left:' + (rrx.left + bx.x * sxx) + 'px;top:' + (rrx.top + bx.y * sxx) +
        'px;width:' + Math.max(160, bx.w * sxx) + 'px;min-height:34px;font:600 14px/1.5 system-ui,sans-serif;' +
        'padding:6px 8px;border:2px solid #2f6bff;border-radius:6px;background:#fff;color:#101114;' +
        'box-shadow:0 8px 30px rgba(0,0,0,.18);resize:both;';
      document.body.appendChild(tax);
      tax.focus(); tax.select();
      App.editing = true; editor = tax;
      var cm = function (ok) {
        var v = tax.value;
        closeEditor();
        if (!ok) return;
        hit.rec.text = v;
        if (App.pushHist) App.pushHist();
        App.apply(); if (App.commit) App.commit();
        if (window.Panels) { Panels.textDirty && Panels.textDirty(); Panels.syncText(); }
      };
      tax.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') { e.preventDefault(); cm(false); }
        else if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); cm(true); }
        e.stopPropagation();
      });
      tax.addEventListener('blur', function () { cm(true); });
      return;
    }
    if (!field || !App) { App && App.toast && App.toast('这一块由版式自动排版，改不了字', ''); return; }
    if (editor && editor.dataset.skEdit === field && document.activeElement === editor) return;
    var el = CV.skillEl(key);
    var box = CV.skillRect(el);
    if (!box) return;
    closeEditor();
    var root = document.querySelector('.cv-skill-root');
    var rr = root.getBoundingClientRect();
    var sx = rr.width / root.offsetWidth;
    var ta = document.createElement('textarea');
    ta.dataset.skEdit = field;
    /* 报头/期号这类字段默认是空的（由版式按日期算），直接读字段会得到空白输入框 → 退回元素上真实文字 */
    var fv = App.doc.skill[field];
    if (fv == null || String(fv).trim() === '') fv = CV.nodeText(CV.skillEl(key));
    ta.value = String(fv == null ? '' : fv);
    ta.style.cssText = 'position:fixed;z-index:9999;left:' + (rr.left + box.x * sx) + 'px;top:' + (rr.top + box.y * sx) +
      'px;width:' + Math.max(120, box.w * sx) + 'px;min-height:' + Math.max(28, Math.min(240, box.h * sx)) +
      'px;font:600 14px/1.5 system-ui,sans-serif;padding:6px 8px;border:2px solid #2f6bff;border-radius:6px;' +
      'background:#fff;color:#101114;box-shadow:0 8px 30px rgba(0,0,0,.18);resize:both;';
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    App.editing = true;
    editor = ta;
    var commit = function (ok) {
      var v = ta.value;
      closeEditor();
      if (!ok) return;
      App.doc.skill[field] = v;
      if (field === 'header' && !v.trim()) delete App.doc.skill.header;
      App.doc.content = App.doc.content || {};
      if (field === 'title') App.doc.content.title = v;
      else if (field === 'kicker') App.doc.content.kicker = v;
      else if (field === 'date') App.doc.content.date = String(v).replace(/-/g, '.');
      if (App.pushHist) App.pushHist();
      App.apply();
      if (App.commit) App.commit();
      if (window.Panels && Panels.syncContent) Panels.syncContent();
    };
    ta.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { e.preventDefault(); commit(false); }
      else if (e.key === 'Enter' && (e.metaKey || e.ctrlKey || field !== 'title')) { e.preventDefault(); commit(true); }
      e.stopPropagation();
    });
    ta.addEventListener('blur', function () { commit(true); });
  };

  /* ---------- 外部（键盘 / 面板）用的入口 ---------- */
  CV.isSkillDoc = function (doc) { return !!doc && doc.engine === 'skill'; };
  CV.__skFieldOf = FIELD_OF;
  CV.SK_LABEL = {
    date: '日期票据', masthead: '报头', hero: '主图标', title: '主标题', icons: '图标圆阵',
    brand: '品牌名', product: '产品名', rule: '色条', kicker: '副标行',
    duoiconA: '上组大图标', duoiconB: '下组大图标', duotitleA: '上组标题', duotitleB: '下组标题'
  };

  var PAD_POOL = ['OpenAI/OpenAI/symbol-color', 'Anthropic/Claude/symbol-color', 'Google/Gemini/symbol-color',
    'DeepSeek/DeepSeek/symbol-color', '月之暗面/Kimi/symbol-color', 'MiniMax/MiniMax/symbol-color',
    '智谱 AI/智谱 AI/symbol-color', 'xAI/Grok/symbol-color', '阿里通义/Qwen/appicon'];

  /* 把「主图标 + 圆阵」调到 n 个：多了截断，少了从池子里补 */
  CV.skSetIconCount = function (n) {
    var App = window.App;
    if (!App || !App.doc.skill) return;
    n = Math.max(1, Math.min(9, n | 0));
    var sk = App.doc.skill;
    var icons = (sk.icons || []).filter(Boolean);
    var want = n - 1;
    if (icons.length > want) icons = icons.slice(0, want);
    else {
      var used = [sk.icon].concat(icons);
      for (var i = 0; icons.length < want && i < PAD_POOL.length * 2; i++) {
        var cand = PAD_POOL[i % PAD_POOL.length];
        if (used.indexOf(cand) < 0) { icons.push(cand); used.push(cand); }
      }
    }
    sk.icons = icons;
    sk.iconCount = '';
    /* 顺手清掉超出范围的位移/缩放 */
    [sk.off, sk.scale].forEach(function (m) {
      if (!m) return;
      Object.keys(m).forEach(function (k) {
        var m2 = /^badge(\d+)$/.exec(k);
        if (m2 && Number(m2[1]) >= n) delete m[k];
      });
    });
    App.apply();
    if (App.commit) App.commit();
  };

  CV.skNudge = function (key, dx, dy) {
    var App = window.App;
    if (!App || !App.doc.skill) return;
    var off = (App.doc.skill.off = App.doc.skill.off || {});
    var o = off[key] || { x: 0, y: 0 };
    off[key] = { x: o.x + dx, y: o.y + dy };
    var el = CV.skillEl(key);
    if (el) el.style.translate = off[key].x + 'px ' + off[key].y + 'px';
    if (App.drawSel) App.drawSel();
  };

  CV.skResetOffset = function (key) {
    var App = window.App;
    if (!App || !App.doc.skill) return;
    if (App.doc.skill.off) delete App.doc.skill.off[key];
    if (App.doc.skill.scale) delete App.doc.skill.scale[key];
    var el = CV.skillEl(key);
    if (el) { el.style.translate = ''; el.style.scale = ''; }
    if (App.drawSel) App.drawSel();
  };

  /* 面板改字段：写进 skill 数据后整页重排（真源每次都是全量渲染） */
  CV.skSet = function (field, value, commit) {
    var App = window.App;
    if (!App || !App.doc.skill) return;
    /* 日期与期号互不牵连：手动改日期时，先把「当前显示的期号」固化成定值 */
    if (field === 'date' && App.doc.skill.issueFollow !== true && !App.doc.skill.issue) {
      App.doc.skill.issue = String(CV.issueFor(App.doc.skill.date));
    }
    if (field === 'iconCount') App.doc.skill.iconCount = Math.max(1, Math.min(9, Number(value) || 1));
    else App.doc.skill[field] = value;
    if (App.schedule) App.schedule(); else if (App.apply) App.apply();   /* 打字时按帧合并重排 */
    if (commit) App.commit();
  };

  /* ---------- duo（双图标报纸）专用：两组标题 / 两个图标 / 版式参数 ---------- */
  CV.duoLines = function (side) {
    if (!side) return [];
    var raw = side.lines != null ? side.lines : side.title;
    var arr = Array.isArray(raw) ? raw.slice() : String(raw == null ? '' : raw).split('\n');
    return arr.map(function (s) { return String(s).trim(); }).filter(Boolean).slice(0, 3);
  };

  CV.skSetDuo = function (side, text, commit) {
    var App = window.App;
    if (!App || !App.doc.skill) return;
    var k = side === 'b' ? 'b' : 'a';
    var sk = App.doc.skill;
    sk[k] = sk[k] || {};
    sk[k].lines = String(text == null ? '' : text).split('\n')
      .map(function (s) { return s.trim(); }).filter(Boolean).slice(0, 3);
    if (App.schedule) App.schedule(); else if (App.apply) App.apply();
    if (commit) App.commit();
  };

  CV.skSetDuoIcon = function (side, icon, commit) {
    var App = window.App;
    if (!App || !App.doc.skill) return;
    var k = side === 'b' ? 'b' : 'a';
    var sk = App.doc.skill;
    sk[k] = sk[k] || {};
    sk[k].icon = icon;
    if (App.apply) App.apply();
    if (commit) App.commit();
  };

  /* tune 的键：headFrac / iconH / iconMaxW / strokeFront / strokeHalo / gapK / maxSize */
  CV.skSetTune = function (name, value, commit) {
    var App = window.App;
    if (!App || !App.doc.skill) return;
    var sk = App.doc.skill;
    sk.tune = sk.tune || {};
    if (value === '' || value == null) delete sk.tune[name];
    else sk.tune[name] = value;
    if (App.schedule) App.schedule(); else if (App.apply) App.apply();
    if (commit) App.commit();
  };

  CV.skEditDuo = function (side) {
    var App = window.App;
    if (!App || !App.doc.skill) return;
    var key = side === 'b' ? 'duotitleB' : 'duotitleA';
    var el0 = CV.skillEl(key);
    var box = CV.skillRect(el0);
    if (!box) { App.toast && App.toast('这一组还没渲染出来', 'err'); return; }
    closeEditor();
    var rootEl = document.querySelector('.cv-skill-root');
    var rr = rootEl.getBoundingClientRect();
    var sx = rr.width / rootEl.offsetWidth;
    var cur = CV.duoLines(App.doc.skill[side === 'b' ? 'b' : 'a']);
    var ta = document.createElement('textarea');
    ta.dataset.skEdit = key;
    ta.value = cur.join('\n');
    ta.style.cssText = 'position:fixed;z-index:9999;left:' + (rr.left + box.x * sx) + 'px;top:' + (rr.top + box.y * sx) +
      'px;width:' + Math.max(260, box.w * sx) + 'px;min-height:' + Math.max(72, Math.min(300, box.h * sx)) +
      'px;font:600 15px/1.5 system-ui,sans-serif;padding:8px 10px;border:2px solid #2f6bff;border-radius:6px;' +
      'background:#fff;color:#101114;box-shadow:0 8px 30px rgba(0,0,0,.18);resize:both;';
    document.body.appendChild(ta);
    ta.focus(); ta.select();
    App.editing = true; editor = ta;
    var done = function (ok) {
      var v = ta.value;
      closeEditor();
      if (!ok) return;
      CV.skSetDuo(side, v, true);
      if (window.Panels) { Panels.textDirty && Panels.textDirty(); Panels.syncText(); }
    };
    ta.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { e.preventDefault(); done(false); }
      else if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); done(true); }
      e.stopPropagation();
    });
    ta.addEventListener('blur', function () { done(true); });
  };
})();


/* ==== skill.render.js ==== */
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
      headFrac: .170, marginBottom: .028, leftFrac: .018, iconH: .340, iconMaxW: .200,
      gapFrac: .050, rightFrac: .030, gapK: 1.18,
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


/* ==== export-static.js ==== */
/* 浏览器端出图：静态托管（GitHub Pages）没有 /api/render 时用这条
   做法：把画布节点 + skill.css + 字体/底纹/图标（全部转 data URL）塞进 SVG 的 foreignObject，
   再用 <img> 画到 canvas，最后写文件。输出与本地 Playwright 那条路径同尺寸。 */
(function () {
  var CV = window.CV = window.CV || {};

  var cache = { css: null, fonts: {}, imgs: {} };
  function __T() { return (CV.__t = CV.__t || {}); }

  function b64(buf) {
    var bytes = new Uint8Array(buf), s = '', CH = 0x8000;
    for (var i = 0; i < bytes.length; i += CH) s += String.fromCharCode.apply(null, bytes.subarray(i, i + CH));
    return btoa(s);
  }
  function assetUrl(rel) {
    try { return new URL(rel, location.href).href; } catch (e) { return rel; }
  }
  function absOf(u) {
    try { return new URL(u, location.href).href; } catch (e) { return u; }
  }

  /* 资源 → data URL（同源 fetch，失败返回 null） */
  function toDataURL(url, base) {
    var abs = base ? (function () { try { return new URL(url, base).href; } catch (e) { return absOf(url); } })() : absOf(url);
    if (cache.imgs[abs]) return Promise.resolve(cache.imgs[abs]);
    return fetch(abs).then(function (r) { return r.ok ? r.blob() : null; }).then(function (b) {
      if (!b) return null;
      return new Promise(function (res) {
        var fr = new FileReader();
        fr.onload = function () { cache.imgs[abs] = fr.result; res(fr.result); };
        fr.onerror = function () { res(null); };
        fr.readAsDataURL(b);
      });
    }).catch(function () { return null; });
  }

  /* 画布上真正用到的字体族（避免把 4 个 4MB 的中文字体全塞进去） */
  function usedFamilies(stage) {
    var fams = {};
    [].forEach.call(stage.querySelectorAll('*'), function (n) {
      var f = getComputedStyle(n).fontFamily || '';
      f.split(',').forEach(function (x) {
        var k = x.trim().replace(/^["']|["']$/g, '');
        if (k) fams[k.toLowerCase()] = true;
      });
    });
    return fams;
  }
  function keepOnlyUsedFonts(css, fams) {
    /* 只留 woff2：ttf 回退每个 7.8MB，内联后会把 SVG 撑到 30MB+ */
    css = css.replace(/,\s*url\((['"]?)[^'")]+\.ttf\1\)\s*format\((['"])truetype\2\)/gi, '');
    return css.replace(/@font-face\s*\{[^}]*\}/g, function (block) {
      var m = /font-family\s*:\s*(['"]?)([^;'"]+)\1/i.exec(block);
      var name = m ? m[2].trim().toLowerCase() : '';
      return fams[name] ? block : '';
    });
  }

  /* 取出 skill.css 并把 @font-face / url() 换成 data URL */
  function buildCss(stage) {
    if (cache.css) return Promise.resolve(cache.css);
    var cssURL = assetUrl('assets/css/skill.css');
    return fetch(cssURL).then(function (r) { return r.text(); }).then(function (rawCss) {
      var css = stage ? keepOnlyUsedFonts(rawCss, usedFamilies(stage)) : rawCss;
      var urls = [];
      css.replace(/url\((['"]?)([^'")]+)\1\)/g, function (m, q, u) {
        if (!/^data:/.test(u)) urls.push(u);
        return m;
      });
      var uniq = urls.filter(function (u, i) { return urls.indexOf(u) === i; });
      return Promise.all(uniq.map(function (u) { return toDataURL(u, cssURL); })).then(function (data) {
        var map = {};
        uniq.forEach(function (u, i) { if (data[i]) map[u] = data[i]; });
        var out = css.replace(/url\((['"]?)([^'")]+)\1\)/g, function (m, q, u) {
          return map[u] ? 'url("' + map[u] + '")' : m;
        });
        /* 兜底：把 ttf 源（此时已是 data:）再剥一次，避免一个字体带两套数据 */
        out = out.replace(/,\s*url\("data:[^"]+"\)\s*format\((['"])truetype\1\)/gi, '');
        cache.css = out;
        return out;
      });
    });
  }

  /* 克隆画布节点，把 img / background 全部换成 data URL */
  function inlineNode(node) {
    /* 必须在「原始（已挂载）节点」上取样式：游离克隆上 getComputedStyle 拿不到 filter/尺寸 */
    var origImgs = [].slice.call(node.querySelectorAll('img'));
    var origStyles = origImgs.map(function (im) {
      var cs = getComputedStyle(im);
      return { filter: cs.filter, width: cs.width, height: cs.height, left: cs.left, top: cs.top,
        zIndex: cs.zIndex, transform: cs.transform, opacity: cs.opacity, objectFit: cs.objectFit,
        translate: im.style.translate, scale: im.style.scale, tinline: im.style.transform };
    });
    var clone = node.cloneNode(true);
    var jobs = [];
    [].forEach.call(clone.querySelectorAll('img'), function (im) {
      var src = im.getAttribute('src') || '';
      if (!src || /^data:/.test(src)) return;
      jobs.push(toDataURL(src).then(function (d) { if (d) im.setAttribute('src', d); }));
    });
    [].forEach.call(clone.querySelectorAll('.bg, [style*="background-image"]'), function (el) {
      var bgi = (el.style && el.style.backgroundImage) || '';
      var m = /url\((['"]?)([^'")]+)\1\)/.exec(bgi);
      if (!m || /^data:/.test(m[2])) return;
      jobs.push(toDataURL(m[2]).then(function (d) { if (d) el.style.backgroundImage = 'url("' + d + '")'; }));
    });
    /* 编辑器专用的叠层不要进图 */
    [].forEach.call(clone.querySelectorAll('[data-sk-edit], .sk-ghost'), function (n) { n.remove(); });
    return Promise.all(jobs).then(function () {
      /* 内联完成后再把 <img> 换成 div+background（此刻 src 已是 data URL） */
      [].forEach.call(clone.querySelectorAll('img'), function () { });
        /* <img> 在 foreignObject 里会丢掉 CSS filter（.duo-icon 有双层 drop-shadow），
         所以先把投影烘进位图，再用「内层放大一圈的 div」还原外溢的阴影 */
      function parseShadows(f) {
        /* Chrome 把 filter 序列化成 drop-shadow(颜色 0px 0px 4px)，颜色在前；
           所以按「取全部 drop-shadow(...) → 抽出 3 个 px 数值 → 余下部分当颜色」来解析 */
        var out = [];
        String(f || '').replace(/drop-shadow\(([^)]*(?:\([^)]*\)[^)]*)*)\)/g, function (m0, body) {
          var nums = (body.match(/-?[\d.]+px/g) || []).map(function (v) { return parseFloat(v); });
          var color = body.replace(/-?[\d.]+px/g, '').replace(/\s+/g, ' ').trim() || 'rgba(0,0,0,.35)';
          if (nums.length >= 2) out.push({ dx: nums[0] || 0, dy: nums[1] || 0, blur: nums[2] || 0, color: color });
          return m0;
        });
        return out;
      }
      function bakeShadows(srcDataUrl, cssW, cssH, shadows) {
        return new Promise(function (resolve) {
          var im = new Image();
          im.onload = function () {
            var pad = 8;
            shadows.forEach(function (sh) { pad = Math.max(pad, Math.abs(sh.dx) + sh.blur + 4, Math.abs(sh.dy) + sh.blur + 4); });
            var W2 = Math.round(cssW + pad * 2), H2 = Math.round(cssH + pad * 2);
            var tmp = document.createElement('canvas');
            tmp.width = Math.round(cssW); tmp.height = Math.round(cssH);
            /* 按 object-fit: contain 等比缩放居中（真源就是 contain，拉伸会改图标大小） */
            var sc = Math.min(tmp.width / im.width, tmp.height / im.height);
            var dw = im.width * sc, dh = im.height * sc;
            tmp.getContext('2d').drawImage(im, (tmp.width - dw) / 2, (tmp.height - dh) / 2, dw, dh);
            var cv = document.createElement('canvas');
            cv.width = W2; cv.height = H2;
            var x = cv.getContext('2d');
            shadows.forEach(function (sh) {
              x.save();
              x.shadowColor = sh.color; x.shadowBlur = sh.blur; x.shadowOffsetX = sh.dx; x.shadowOffsetY = sh.dy;
              x.drawImage(tmp, pad, pad);
              x.restore();
            });
            x.drawImage(tmp, pad, pad);
            resolve({ url: cv.toDataURL('image/png'), pad: pad, w: W2, h: H2 });
          };
          im.onerror = function () { resolve(null); };
          im.src = srcDataUrl;
        });
      }

      var jobs2 = [];
      [].forEach.call(clone.querySelectorAll('img'), function (im, idx) {
        var src = im.getAttribute('src') || '';
        if (!/^data:/.test(src)) { im.remove(); return; }
        var cs = origStyles[idx] || {};
        cs.width = parseFloat(cs.width) ? cs.width : im.width + 'px';
        cs.height = parseFloat(cs.height) ? cs.height : im.height + 'px';
        var shadows = parseShadows(cs.filter);
        var w = parseFloat(cs.width) || im.width || 0;
        var h = parseFloat(cs.height) || im.height || 0;
        im.removeAttribute('crossorigin'); im.removeAttribute('integrity');
        if (!shadows.length || !w || !h) {
          /* 没投影：直接换 div + background，位置尺寸照抄 */
          var d0 = document.createElement('div');
          d0.style.cssText = 'position:absolute;';
          ['left', 'top', 'width', 'height', 'zIndex', 'transform', 'opacity'].forEach(function (k) { if (cs[k]) d0.style[k] = cs[k]; });
          if (cs.tinline) d0.style.transform = cs.tinline;
          if (cs.translate) d0.style.translate = cs.translate;
          if (cs.scale) d0.style.scale = cs.scale;
          if (!d0.style.width) d0.style.width = w + 'px';
          if (!d0.style.height) d0.style.height = h + 'px';
          d0.style.background = 'url("' + src + '") center/contain no-repeat';
          im.parentNode.replaceChild(d0, im);
          return;
        }
        jobs2.push(bakeShadows(src, w, h, shadows).then(function (baked) {
          if (!baked) { im.remove(); return; }
          var box = document.createElement('div');
          box.style.cssText = 'position:absolute;';
          ['left', 'top', 'width', 'height', 'zIndex'].forEach(function (k) { if (cs[k]) box.style[k] = cs[k]; });
          if (cs.opacity) box.style.opacity = cs.opacity;
          if (cs.tinline) box.style.transform = cs.tinline;
          if (cs.translate) box.style.translate = cs.translate;
          if (cs.scale) box.style.scale = cs.scale;
          if (!box.style.width) box.style.width = w + 'px';
          if (!box.style.height) box.style.height = h + 'px';
          var inner = document.createElement('div');
          inner.style.cssText = 'position:absolute;left:' + (-baked.pad) + 'px;top:' + (-baked.pad) +
            'px;width:' + baked.w + 'px;height:' + baked.h + 'px;background:url("' + baked.url + '") 0 0/100% 100% no-repeat';
          box.appendChild(inner);
          im.parentNode.replaceChild(box, im);
        }));
      });
      return Promise.all(jobs2).then(function () { return clone; });
    });
  }

  function stageOf() {
    var list = document.querySelectorAll('.cv-skill');
    for (var i = 0; i < list.length; i++) { if (list[i].offsetWidth && list[i].closest && list[i].closest('#stageBox')) return list[i]; }
    var st = list[0];
    if (st && st.offsetWidth) return st;
    var r = window.App && App.root;
    return r || null;
  }

  /* 调试出口（分段计时用） */
  CV.__exportDebug = { buildCss: buildCss, inlineNode: inlineNode, usedFamilies: usedFamilies };

  /* 主入口：返回 PNG Blob */
  CV.exportStatic = function (scale) {
    scale = scale || 2;
    var stage = stageOf();
    if (!stage) return Promise.reject(new Error('没有可导出的画布'));
    /* 以文档真实画幅为准（不是舞台原生尺寸）：非原生比例下舞台带 scale/translate，
       用 doc.w/h 当画布才和编辑器里看到的一致 */
    var dw = (window.App && App.doc && App.doc.w) || stage.offsetWidth || stage.getBoundingClientRect().width;
    var dh = (window.App && App.doc && App.doc.h) || stage.offsetHeight || stage.getBoundingClientRect().height;
    var w = Math.round(dw), h = Math.round(dh);
    if (!w || !h) return Promise.reject(new Error('画布尺寸为 0'));

    return Promise.all([buildCss(), inlineNode(stage)]).then(function (res) {
      var css = res[0], clone = res[1];
      var holder = document.createElement('div');
      holder.setAttribute('xmlns', 'http://www.w3.org/1999/xhtml');
      holder.style.cssText = 'width:' + w + 'px;height:' + h + 'px;position:relative;margin:0';
      /* 样式放在最前面，用 CDATA 包住：CSS 里的 > & 等符号不会被 XML 转义破坏 */
      var stEl = document.createElement('style');
      stEl.setAttribute('type', 'text/css');
      try { stEl.appendChild(document.createCDATASection(css)); } catch (e) { stEl.textContent = css; }
      holder.appendChild(stEl);
      holder.appendChild(clone);
      /* 必须走 XMLSerializer：HTML 里的 <br> / 未闭合标签在 XML 里非法，<img> 会直接加载失败 */
      var inner = new XMLSerializer().serializeToString(holder);
      var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="' + h + '">' +
        '<foreignObject x="0" y="0" width="' + w + '" height="' + h + '">' + inner + '</foreignObject></svg>';

      CV.__prog = 'svg'; (__T().svg = performance.now()); CV.__svgMB = +(svg.length / 1048576).toFixed(2);
      /* data: URL 不会污染 canvas；blob: URL 会让 toBlob 抛 SecurityError */
      var bytes = new TextEncoder().encode(svg);
      var url = 'data:image/svg+xml;base64,' + b64(bytes.buffer);
      return new Promise(function (resolve, reject) {
        var img = new Image();
        CV.__prog = 'decoding'; (__T().decodeStart = performance.now());
        img.onload = function () {
          CV.__prog = 'decoded'; (__T().decoded = performance.now());
          var c = document.createElement('canvas');
          c.width = Math.round(w * scale);
          c.height = Math.round(h * scale);
          var x = c.getContext('2d');
          x.fillStyle = '#ffffff';
          x.fillRect(0, 0, c.width, c.height);
          x.drawImage(img, 0, 0, c.width, c.height);
          URL.revokeObjectURL(url);
          CV.__prog = 'encoding'; (__T().encoding = performance.now());
          c.toBlob(function (b) { CV.__prog = b ? 'done' : 'blob-null'; (__T().done = performance.now()); b ? resolve(b) : reject(new Error('canvas 转 PNG 失败')); }, 'image/png');
        };
        img.onerror = function () { reject(new Error('SVG 栅格化失败')); };
        img.src = url;
      });
    });
  };

  /* ---------- 静态模式下的「导出目录」：File System Access + IndexedDB 记住句柄 ---------- */
  var DB = 'cover-fs', STORE = 'handles';
  function idb() {
    return new Promise(function (res, rej) {
      var r = indexedDB.open(DB, 1);
      r.onupgradeneeded = function () { r.result.createObjectStore(STORE); };
      r.onsuccess = function () { res(r.result); };
      r.onerror = function () { rej(r.error); };
    });
  }
  function idbSet(k, v) {
    return idb().then(function (db) {
      return new Promise(function (res) { var t = db.transaction(STORE, 'readwrite'); t.objectStore(STORE).put(v, k); t.oncomplete = function () { res(true); }; });
    }).catch(function () { return false; });
  }
  function idbGet(k) {
    return idb().then(function (db) {
      return new Promise(function (res) { var t = db.transaction(STORE, 'readonly'), q = t.objectStore(STORE).get(k); q.onsuccess = function () { res(q.result || null); }; q.onerror = function () { res(null); }; });
    }).catch(function () { return null; });
  }

  CV.dirHandle = null;
  CV.loadDirHandle = function () {
    return idbGet('exportDir').then(function (h) { CV.dirHandle = h || null; return h; });
  };
  CV.pickDirHandle = function () {
    if (!window.showDirectoryPicker) return Promise.reject(new Error('这个浏览器不支持选目录（换 Chrome / Edge 即可）'));
    return window.showDirectoryPicker({ mode: 'readwrite', id: 'cover-export', startIn: 'desktop' }).then(function (h) {
      CV.dirHandle = h;
      return idbSet('exportDir', h).then(function () { return h; });
    });
  };
  CV.dirName = function () { return CV.dirHandle ? CV.dirHandle.name : ''; };

  /* 目录里已有同名文件时自动加 -2 / -3（与本地 serve.mjs 的导出行为保持一致） */
  function uniqueName(dirHandle, filename) {
    var m = /^(.*?)(\.[^.]+)?$/.exec(filename) || [];
    var stem = m[1] || filename, ext = m[2] || '';
    var exists = function (n) { return dirHandle.getFileHandle(n, { create: false }).then(function () { return true; }, function () { return false; }); };
    return exists(filename).then(function (yes) {
      if (!yes) return filename;
      var i = 2;
      function tryN() {
        if (i > 99) return filename;
        var cand = stem + '-' + i + ext; i++;
        return exists(cand).then(function (has) { return has ? tryN() : cand; });
      }
      return tryN();
    });
  }
  CV.__uniqueName = uniqueName;

  /* 有句柄写目录，没有就走浏览器下载（= 浏览器的下载目录） */
  CV.saveStatic = function (blob, filename) {
    function viaAnchor() {
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = filename;
      document.body.appendChild(a); a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
      return { ok: true, dir: '浏览器下载目录', name: filename };
    }
    var h = CV.dirHandle;
    if (!h) return Promise.resolve(viaAnchor());
    var need = h.queryPermission ? h.queryPermission({ mode: 'readwrite' }) : Promise.resolve('granted');
    return need.then(function (p) {
      if (p === 'granted') return p;
      return h.requestPermission ? h.requestPermission({ mode: 'readwrite' }) : p;
    }).then(function (p) {
      if (p !== 'granted') return viaAnchor();
      return uniqueName(h, filename).then(function (real) {
        return h.getFileHandle(real, { create: true }).then(function (fh) { return { fh: fh, name: real }; });
      }).then(function (o) {
        var fh = o.fh, real = o.name;
        return fh.createWritable().then(function (w) {
          return Promise.resolve(w.write(blob)).then(function () { return w.close(); })
            .then(function () { return { ok: true, dir: h.name || '所选文件夹', name: real, written: true }; });
        });
      }).then(function (res0) {
        return res0;
      }).then(null, function () { return viaAnchor(); });

    }).catch(function () { return viaAnchor(); });
  };
})();


/* ==== panels.js ==== */
/* ==========================================================================
   面板层：内容表单 / 风格库 / 图标库 / 属性检查器 / 图层 / AI 生成
   ========================================================================== */
(function () {
  var CV = window.CV;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var App = null, ICONS = [], curVendor = '全部', shotURL = '';

  /* ---------- 小工具 ---------- */
  function el(tag, cls, txt) {
    var d = document.createElement(tag);
    if (cls) d.className = cls;
    if (txt != null) d.textContent = txt;
    return d;
  }
  function frag(html) {
    var t = document.createElement('template');
    t.innerHTML = html.trim();
    return t.content.firstElementChild;
  }
  function rowField(label, node, hint) {
    var f = el('div', 'field');
    /* 记住控件身份：面板重建后按这个把焦点/光标放回去。
       滑杆这类行的外层是 div，真控件在里面，标识要打在 input 上才找得到。 */
    if (node && node.dataset) {
      var focusable = (node.matches && node.matches('input,textarea,select')) ? node
        : (node.querySelector && node.querySelector('input,textarea,select'));
      var targetNode = focusable || node;
      if (targetNode.dataset && !targetNode.dataset.f) targetNode.dataset.f = 'f:' + label;
    }
    var lb = el('label');
    lb.appendChild(el('span', null, label));
    if (hint) lb.appendChild(el('span', 'hint', hint));
    f.appendChild(lb); f.appendChild(node);
    return f;
  }
  function input(value, oninput, type) {
    var i = document.createElement('input');
    i.className = 'input';
    i.type = type || 'text';
    i.value = value == null ? '' : value;
    if (oninput) i.addEventListener('input', function () { oninput(i.value); });
    return i;
  }
  function num(value, oninput, step) {
    var i = document.createElement('input');
    i.className = 'input'; i.type = 'number'; i.step = step || 1;
    i.value = value == null ? 0 : value;
    i.addEventListener('input', function () { oninput(parseFloat(i.value) || 0); });
    return i;
  }
  function slider(value, min, max, step, oninput, fmt, oncommit) {
    var wrap = el('div', 'slider');
    var r = document.createElement('input');
    r.type = 'range'; r.min = min; r.max = max; r.step = step; r.value = value;
    var v = el('span', 'val', fmt ? fmt(value) : value);
    var raf = 0, last = value;
    /* 拖动中用 rAF 合并高频 input，松手才提交 → 滑杆跟手 */
    r.addEventListener('input', function () {
      var x = parseFloat(r.value);
      last = x;
      v.textContent = fmt ? fmt(x) : x;
      if (!raf) raf = requestAnimationFrame(function () { raf = 0; oninput(last); });
    });
    r.addEventListener('change', function () {
      if (raf) { cancelAnimationFrame(raf); raf = 0; }
      oninput(last);
      if (oncommit) oncommit(last);
    });
    wrap.appendChild(r); wrap.appendChild(v);
    return wrap;
  }
  function seg(options, value, onpick) {
    var w = el('div', 'seg');
    options.forEach(function (o) {
      var b = el('button', o.v == value ? 'on' : null);
      b.type = 'button';
      b.textContent = o.t;
      if (o.title) b.title = o.title;
      b.addEventListener('click', function () {
        $$('button', w).forEach(function (x) { x.classList.remove('on'); });
        b.classList.add('on');
        onpick(o.v);
      });
      w.appendChild(b);
    });
    return w;
  }
  function colorRow(value, onpick) {
    var wrap = el('div');
    var sw = el('div', 'sw-row');
    var curBtn = el('button', 'sw-btn on');
    curBtn.type = 'button';
    curBtn.style.background = value;
    curBtn.title = '当前 ' + value;
    curBtn.addEventListener('click', function () { onpick(value); });
    sw.appendChild(curBtn);
    var t = (App.doc.tokens || {});
    var pal = [];
    ['ink', 'ink2', 'accent', 'bgSolid', 'card', 'gold', 'yellow', 'blue', 'red', 'grad', 'violet', 'steel'].forEach(function (k) {
      if (t[k] && typeof t[k] === 'string' && t[k].charAt(0) === '#') pal.push(t[k]);
    });
    pal.push('#ffffff', '#0e1115');
    pal.forEach(function (c) {
      var b = el('button', 'sw-btn' + (c.toLowerCase() === String(value).toLowerCase() ? ' on' : ''));
      b.type = 'button'; b.style.background = c; b.title = c;
      b.addEventListener('click', function () {
        $$$('.sw-btn', sw).forEach(function (x) { x.classList.remove('on'); });
        b.classList.add('on');
        onpick(c);
      });
      sw.appendChild(b);
    });
    wrap.appendChild(sw);
    var cf = el('div', 'colorfield');
    cf.style.marginTop = '6px';
    var ci = document.createElement('input');
    ci.type = 'color';
    ci.value = /^#[0-9a-f]{6}$/i.test(String(value)) ? value : '#000000';
    var hx = document.createElement('input');
    hx.className = 'hex';
    hx.value = value;
    function setColor(v) {
      ci.value = /^#[0-9a-f]{6}$/i.test(v) ? v : ci.value;
      hx.value = v;
      curBtn.style.background = v;
      $$('.sw-btn', sw).forEach(function (x) { x.classList.remove('on'); });
      curBtn.classList.add('on');
      onpick(v);
    }
    ci.addEventListener('input', function () { setColor(ci.value); });
    ci.addEventListener('change', function () { setColor(ci.value); });
    hx.addEventListener('input', function () {
      var v = hx.value.trim();
      if (/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(v)) setColor(v);
    });
    cf.appendChild(ci); cf.appendChild(hx);
    wrap.appendChild(cf);
    return wrap;
  }
  function group(title, nodes, right) {
    var g = el('div', 'group');
    var h = el('div', 'group-h');
    h.appendChild(el('span', 'group-t', title));
    if (right) h.appendChild(right);
    g.appendChild(h);
    (Array.isArray(nodes) ? nodes : [nodes]).forEach(function (n) { if (n) g.appendChild(n); });
    return g;
  }

  /* ---------- 内容表单 ---------- */
  var FIELDS = [
    { k: 'series', label: '栏目 / 频道', ph: '白鸦 · AI 日报' },
    { k: 'title', label: '主标题', ph: '一行一个换行', area: 3 },
    { k: 'sub', label: '副标题', ph: '支持 [[高亮片段]]', area: 2 },
    { k: 'kicker', label: '顶部小字', ph: '2026.10.28 · 第 561 期' },
    { k: 'date', label: '日期', ph: '2026.10.28' },
    { k: 'foot', label: '底部信息', ph: '每日 18:00 更新' }
  ];

  /* skills 版式只吃这几个真源字段，其余图层时代的字段别摆出来误导 */
  var SK_FIELDS = ['title', 'kicker', 'date', 'series'];

  function buildContentPane() {
    var p = $('#paneContent');
    p.innerHTML = '';
    var skMode = CV.isSkillDoc && CV.isSkillDoc(App.doc);
    if (skMode) {
      var tip = el('div', 'note');
      tip.innerHTML = '<b>skills 版式</b>：这里改的是 skills 真源字段（主标题 / 副标行 / 日期 / 品牌），会直接重排。';
      p.appendChild(tip);
    }
    FIELDS.filter(function (f) { return !skMode || SK_FIELDS.indexOf(f.k) > -1; }).forEach(function (f) {
      var node;
      if (f.area) {
        node = document.createElement('textarea');
        node.className = 'input'; node.rows = f.area; node.placeholder = f.ph;
      } else {
        node = input('', null);
        node.placeholder = f.ph;
      }
      node.dataset.k = f.k;
      node.addEventListener('input', function () {
        setRole(f.k, node.value, true);
      });
      node.addEventListener('change', function () { App.commit(); });
      p.appendChild(rowField(f.label, node));
    });
    var ic = el('button', 'btn');
    ic.id = 'btnPickIcon';
    ic.textContent = '选择主视觉图标 →';
    ic.style.width = '100%';
    ic.style.justifyContent = 'center';
    ic.addEventListener('click', function () { switchTab('icons'); });
    p.appendChild(rowField('主视觉图标', ic, '可直接拖进画布'));

    var gen = el('button', 'btn primary');
    gen.textContent = '重排当前风格';
    gen.style.width = '100%'; gen.style.justifyContent = 'center';
    gen.addEventListener('click', function () { App.recompose(); App.toast('已按当前风格重排', 'ok'); });
    p.appendChild(rowField('重排', gen, '保留全部文案'));

    /* skills 数据集：载入 / 切换 / 导出 */
    var bar = el('div', 'skillbar');
    var load = el('button', 'btn sm', '载入 skills 数据集');
    load.type = 'button';
    load.title = '读 assets/skills/review-11.json（skills 包里的样例）';
    load.addEventListener('click', function () {
      fetch('assets/skills/review-11.json').then(function (r) { return r.json(); }).then(function (d) {
        if (App.setSkillItems(d, 0)) App.toast('已载入 review-11（' + d.length + ' 条）', 'ok');
        else App.toast('数据里没有条目', 'err');
      }).catch(function () { App.toast('读不到 assets/skills/review-11.json，先跑 tools/sync-skill.mjs', 'err'); });
    });
    bar.appendChild(load);
    var exp = el('button', 'btn sm', '导出 skills JSON');
    exp.type = 'button';
    exp.title = '导出成 scripts/render.mjs 能直接吃的格式';
    exp.addEventListener('click', function () { App.exportSkillsJson(true); });
    bar.appendChild(exp);
    p.appendChild(rowField('skills 数据', bar, '支持直接载入 review 数据集 JSON'));
    p.appendChild(el('div', 'skillitems'));
  }

  function syncItems() {
    var host = document.querySelector('#paneContent .skillitems');
    if (!host) return;
    var n = (App.skillItems || []).length, idx = App.skillItemIndex || 0;
    if (host._n === n && host._i === idx && host.children.length) return;   /* 没变化就别重画，免得下拉失焦 */
    host._n = n; host._i = idx;
    host.innerHTML = '';
    var items = App.skillItems;
    if (!items || !items.length) {
      host.appendChild(el('div', 'note', '当前是单张封面。点「载入 skills 数据集」可一次导入 review-11.json 里的 10 条选题。'));
      return;
    }
    var sel = document.createElement('select');
    sel.className = 'input';
    items.forEach(function (it, i) {
      var o = document.createElement('option');
      o.value = String(i);
      /* 只显示中文可读信息：序号 + 选题名（标题拼起来），不再露出 swiss-25-qoder 这种英文 id */
      var stName = (CV.styleById && it.style && CV.styleById(it.style) ? CV.styleById(it.style).name : '') || '';
      var ttl = (it.titleLines || []).join(' ');
      o.textContent = '第 ' + (i + 1) + ' 条 · ' + (ttl || it.id || '') + (stName ? '（' + stName + '）' : '');
      sel.appendChild(o);
    });
    sel.value = String(App.skillItemIndex || 0);
    sel.addEventListener('change', function () { App.loadSkillItem(parseInt(sel.value, 10)); });
    host.appendChild(rowField('选题条目', sel, '切换即按该条重排'));
  }

  var SK_ROLE = { title: 'title', kicker: 'kicker', date: 'date', series: 'brand' };
  function syncContent() {
    if (!(CV.isSkillDoc && CV.isSkillDoc(App.doc))) {
      /* 图层文档：左栏回填规范文案（以前不回填，换风格后左栏还是旧字） */
      var cc = (App.content && App.content()) || {};
      document.querySelectorAll('#paneContent [data-k]').forEach(function (n) {
        if (n === document.activeElement) return;
        var k = n.dataset.k;
        var v = cc[k];
        if (v != null && n.value !== String(v)) n.value = String(v);
      });
      syncItems();
      return;
    }
    var sk = App.doc.skill || {};
    var c = App.doc.content || {};
    document.querySelectorAll('#paneContent [data-k]').forEach(function (n) {
      var k = n.dataset.k;
      if (n === document.activeElement) return;   /* 正在输入的框不要被回写打断 */
      var v = k === 'title' ? sk.title : k === 'kicker' ? sk.kicker : k === 'date' ? sk.date : c[k];
      if (v != null && n.value !== String(v)) n.value = String(v);
    });
    syncItems();
    var ic = document.getElementById('btnPickIcon');
    if (ic) ic.textContent = '当前：' + (sk.icon ? String(sk.icon).split('/').slice(-2, -1)[0] : '未选择') + ' · 换一个';
  }

  function setRole(role, value, live) {
    if (CV.isSkillDoc && CV.isSkillDoc(App.doc)) {
      var f = SK_ROLE[role];
      if (f) {
        /* 走统一入口：改日期时先固化期号，避免两条路径行为不一致 */
        var v2 = role === 'date' ? String(value).replace(/[.\\/]/g, '-') : value;
        CV.skSet(f, v2);
        if (!App.doc.content) App.doc.content = {};
        App.doc.content[role] = value;
        if (App.schedule) App.schedule(); else App.apply();
      }
      if (!live) App.commit();
      return;
    }
    var l = null;
    App.doc.layers.forEach(function (x) { if (x.role === role && x.type === 'text' && !l) l = x; });
    if (!l) return;
    l.text = value;
    if (!App.doc.content) App.doc.content = {};
    App.doc.content[role] = value;
    var e = App.map[l.id];
    if (e) { e.innerHTML = CV.rich(value); }
    App.apply();
    if (!live) App.commit();
  }

  /* ---------- 风格库 ---------- */
  function buildStylePane() {
    var p = $('#paneStyle');
    p.innerHTML = '';
    var grid = el('div', 'styles');
    CV.STYLES.forEach(function (s) {
      var b = el('button', 'style-card');
      b.type = 'button'; b.dataset.style = s.id;
      var sw = el('div', 'sw');
      sw.style.background = s.bg;
      var chips = [s.t.ink, s.t.accent, s.t.ink2, s.t.yellow || s.t.gold || s.t.blue || s.t.violet, s.t.bgSolid].filter(Boolean);
      chips.forEach(function (c, i) {
        var i2 = el('i');
        i2.style.background = c;
        i2.style.width = (i === 0 ? 22 : 10) + 'px';
        i2.style.height = (i === 0 ? 10 : 10) + 'px';
        sw.appendChild(i2);
      });
      var nm = el('div', 'nm');
      var sdesc = typeof s.sub === 'string' ? s.sub : (typeof s.desc === 'string' ? s.desc : '');
      nm.innerHTML = CV.esc(s.name) + '<small>' + CV.esc(sdesc) + '</small>';
      b.appendChild(sw); b.appendChild(nm);
      b.addEventListener('click', function () {
        App.recompose({ style: s.id });
        App.toast('已切换：' + s.name, 'ok');
      });
      grid.appendChild(b);
    });
    p.appendChild(group('风格预设 · ' + CV.STYLES.length + ' 套', grid));

    var lays = el('div', 'layouts');
    lays.id = 'layoutGrid';
    p.appendChild(group('版式', lays));



    var note = el('div', 'note');
    note.innerHTML = '<b>换风格不丢文案</b>：先从「内容」填一次，之后随时切风格/版式，文字会自动带过去。';
    p.appendChild(note);
  }

  /* ---------- 版式选择（按当前方向只显示对应骨架） ---------- */
  function renderLayouts() {
    var host = $('#layoutGrid');
    if (!host) return;
    host.innerHTML = '';
    var portraitNow = App && App.doc ? App.doc.h > App.doc.w : false;
    CV.LAYOUTS.filter(function (l) { return !!l.tall === portraitNow; }).forEach(function (l) {
      var b = el('button', 'lay' + (App && App.doc && App.doc.layout === l.id ? ' on' : ''));
      b.type = 'button';
      b.style.gridTemplateRows = '1fr 1fr';
      var bars = l.id === 'hero' ? [[0, 0, 60, 34], [60, 8, 38, 18]]
        : l.id === 'poster' ? [[16, 30, 68, 14], [30, 48, 40, 8]]
          : l.id === 'split' ? [[0, 0, 100, 18], [0, 22, 58, 34]]
            : l.id === 'stack' ? [[28, 0, 44, 16], [0, 20, 100, 26], [10, 50, 80, 10]]
              : l.id === 'sheet' ? [[0, 0, 100, 14], [6, 18, 88, 22], [28, 44, 44, 26]]
                : [[0, 20, 46, 40], [52, 8, 46, 52]];
      bars.forEach(function (r2) {
        var d = el('b');
        d.style.cssText = 'grid-column:1/-1;opacity:' + (r2[3] > 20 ? 0.95 : 0.55);
        b.appendChild(d);
      });
      b.title = l.name;
      b.dataset.layout = l.id;
      b.addEventListener('click', function () {
        var LO = CV.layoutById(l.id);
        var portrait = App.doc.h > App.doc.w;
        var opts = { layout: l.id };
        if (LO && LO.tall && !portrait) opts.ratio = 'xhs';
        if (LO && !LO.tall && portrait) opts.ratio = 'land';
        App.recompose(opts);
      });
      host.appendChild(b);
    });
  }

  /* ---------- 图标库：一厂商一格 · 按热度排序 · 右键看全部变体 ---------- */
  var VENDORS = [];      // { vendor, models, total, rep:{id,variant}, kw }
  var V_BY_NAME = {};
  var HOT = ['OpenAI', '字节跳动', 'Google', 'Meta', 'Anthropic', '智谱 AI', 'MiniMax', '月之暗面',
    'DeepSeek', '阿里通义', 'xAI', 'Microsoft', 'Mistral AI', 'Midjourney', 'Stability AI', 'Runway',
    'Perplexity', 'Manus', 'Cognition', '腾讯', '百度', '华为', '快手', '科大讯飞', '阶跃星辰',
    '零一万物', '百川智能', '面壁智能', '商汤', '上海AI实验室', '昆仑万维', '生数科技', '美团',
    '小米', '秘塔', '智源 BAAI', '360 智脑', 'Ollama', 'vLLM', 'ComfyUI', 'LangChain', 'Cline',
    'Suno', 'ElevenLabs', 'Luma AI', 'Pika', 'Krea', 'Ideogram', 'Recraft', 'Black Forest',
    'Cohere', 'AI21 Labs', 'Ai2', 'NVIDIA', 'Quora', 'Replit', 'Vercel', 'Dify', 'FastGPT',
    'Goose', 'Hermes', 'Hedra', 'Haiper', 'Tripo', 'Meshy', 'Viggle', 'NovelAI', 'Udio', 'TII'];
  function hotRank(v) { var i = HOT.indexOf(v); return i < 0 ? 999 : i; }

  var V_ORDER = ['symbol-color', 'symbol-black', 'appicon', 'symbol-trans-color', 'tile-light', 'symbol-white', 'tile-dark', 'appicon-trans'];
  function repVariant(list) {
    for (var i = 0; i < V_ORDER.length; i++) if (list.indexOf(V_ORDER[i]) > -1) return V_ORDER[i];
    return list[0];
  }
  function variantURL(id, v, dark) { return CV.iconSrc(id + '#' + v, dark); }
  function tileBg(v) { return /white/.test(v) ? '#151517' : '#ffffff'; }

  /* 出图面板：追加「导出当前底纹」 */
  function mountBgExport() {
    var pane = document.getElementById('paneExport');
    if (!pane || pane.__bgbtn) return;
    pane.__bgbtn = true;
    var box = document.createElement('div');
    box.className = 'group';
    var h = document.createElement('div');
    h.className = 'group-h';
    var t = document.createElement('span');
    t.className = 'group-t';
    t.textContent = '信息底纹';
    h.appendChild(t);
    box.appendChild(h);
    var tip = document.createElement('p');
    tip.className = 'empty';
    tip.textContent = '只导出当前选中的信息底纹（纯背景，不含任何文字图层）';
    tip.style.padding = '0 0 8px';
    box.appendChild(tip);
    var b = document.createElement('button');
    b.className = 'btn primary';
    b.type = 'button';
    b.textContent = '导出当前底纹';
    b.style.width = '100%';
    b.style.justifyContent = 'center';
    b.addEventListener('click', function () { App.exportBgPattern(2); });
    box.appendChild(b);
    pane.appendChild(box);

    /* 质量门禁自检 */
    var sbox = document.createElement('div');
    sbox.className = 'group';
    var sh = document.createElement('div');
    sh.className = 'group-h';
    var st2 = document.createElement('span');
    st2.className = 'group-t';
    st2.textContent = '质量自检';
    sh.appendChild(st2);
    sbox.appendChild(sh);
    var stip = document.createElement('p');
    stip.className = 'empty';
    stip.textContent = '出图前跑一遍：报头遮挡 / 圆阵完整 / 标题字号 / 安全区 / 画幅';
    stip.style.padding = '0 0 8px';
    sbox.appendChild(stip);
    var sb = document.createElement('button');
    sb.className = 'btn primary';
    sb.type = 'button';
    sb.textContent = '自检当前封面';
    sb.style.width = '100%';
    sb.style.justifyContent = 'center';
    var list = document.createElement('div');
    list.className = 'empty';
    list.style.cssText = 'padding:10px 0 0;line-height:1.7;font-size:12.5px';
    sb.addEventListener('click', function () {
      var probs = App.selfCheck();
      list.innerHTML = '';
      if (!probs.length) {
        list.style.color = '#0a8f4d';
        list.textContent = '通过：5 条门禁全部满足';
        App.toast('自检通过', 'ok');
        return;
      }
      list.style.color = '#b4231d';
      probs.forEach(function (p) {
        var d = document.createElement('div');
        d.textContent = '· ' + p;
        list.appendChild(d);
      });
      App.toast('自检发现 ' + probs.length + ' 个问题', 'err');
    });
    sbox.appendChild(sb);
    sbox.appendChild(list);
    pane.appendChild(sbox);
  }

  function buildIconPane() {
    var p = $('#paneIcons');
    p.innerHTML = '';

    var sc = el('div', 'icsearch');
    sc.innerHTML = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>';
    var si = input('', function (v) { renderIcons(v); });
    si.id = 'iconSearchInput';
    si.placeholder = '搜索模型 / 品牌…';
    sc.appendChild(si);
    p.appendChild(sc);

    /* 导入：单张 / 多张 / 文件夹 / .zip 都支持（隐藏的真实 input） */
    var fileIn = document.createElement('input');
    fileIn.type = 'file'; fileIn.accept = 'image/*,.zip,application/zip'; fileIn.multiple = true;
    fileIn.style.display = 'none'; fileIn.id = 'iconFileInput';
    fileIn.addEventListener('change', function (e) { importIconFiles(e.target.files); e.target.value = ''; });
    p.appendChild(fileIn);
    var dirIn = document.createElement('input');
    dirIn.type = 'file'; dirIn.multiple = true; dirIn.setAttribute('webkitdirectory', '');
    dirIn.style.display = 'none'; dirIn.id = 'iconDirInput';
    dirIn.addEventListener('change', function (e) { importIconFiles(e.target.files); e.target.value = ''; });
    p.appendChild(dirIn);

    var row = el('div', 'icacts');
    var bImport = el('button', 'btn sm', '导入图标');
    bImport.type = 'button'; bImport.title = '选单张/多张图片，或一个 .zip 压缩包';
    bImport.addEventListener('click', function () { fileIn.click(); });
    var bDir = el('button', 'btn sm', '导入文件夹');
    bDir.type = 'button'; bDir.title = '整个文件夹里的图标一起导入';
    bDir.addEventListener('click', function () { dirIn.click(); });
    row.appendChild(bImport); row.appendChild(bDir);
    p.appendChild(row);

    /* 「已导入图标」：独立按钮 + 独立列表，随时能看到自己导入的图标 */
    var bShow = el('button', 'btn sm', '已导入图标 (0)');
    bShow.type = 'button'; bShow.id = 'btnImported';
    bShow.style.cssText = 'width:100%;justify-content:center;margin-bottom:8px';
    bShow.addEventListener('click', function () {
      var w = $('#importedWrap'); if (!w) return;
      w.hidden = !w.hidden;
      if (!w.hidden) renderImported();
    });
    p.appendChild(bShow);

    var iw = el('div', 'icimported'); iw.id = 'importedWrap'; iw.hidden = true;
    var ih = el('div', 'icbar');
    ih.appendChild(el('span', 'iccount', '已导入图标'));
    var ic = el('span', 'iccount', ''); ic.id = 'importedCount';
    ih.appendChild(ic);
    iw.appendChild(ih);
    var ilist = el('div', 'iclist'); ilist.id = 'importedList';
    iw.appendChild(ilist);
    p.appendChild(iw);

    /* 当前正在为哪个槽位选图标（duo / 主图标 / 圆阵位） */
    var tb = el('div', 'ictarget'); tb.id = 'iconTarget'; tb.hidden = true;
    p.appendChild(tb);

    var bar = el('div', 'icbar');
    var cnt = el('span', 'iccount', '');
    cnt.id = 'iconCount';
    bar.appendChild(cnt);
    bar.appendChild(el('span', 'ichint', '左键拖入 · 右键看变体'));
    p.appendChild(bar);
    var list = el('div', 'iclist');
    list.id = 'iconList';
    p.appendChild(list);
    try { window.__VENDORS = VENDORS; } catch (e) { }

  }

  /* ---------- 导入图标：单张 / 多张 / 文件夹 / .zip（存 IndexedDB，持久化） ---------- */
  var IMPORTED = [];
  function iconIdb() {
    return new Promise(function (res, rej) {
      var r = indexedDB.open('cover-icons', 1);
      r.onupgradeneeded = function () { r.result.createObjectStore('icons', { keyPath: 'id' }); };
      r.onsuccess = function () { res(r.result); };
      r.onerror = function () { rej(r.error); };
    });
  }
  function iconDbAll() {
    return iconIdb().then(function (db) {
      return new Promise(function (res, rej) {
        var q = db.transaction('icons', 'readonly').objectStore('icons').getAll();
        q.onsuccess = function () { res(q.result || []); }; q.onerror = function () { rej(q.error); };
      });
    }).catch(function () { return []; });
  }
  function iconDbPut(rec) {
    return iconIdb().then(function (db) {
      return new Promise(function (res) { var t = db.transaction('icons', 'readwrite'); t.objectStore('icons').put(rec); t.oncomplete = function () { res(true); }; });
    }).catch(function () { return false; });
  }
  function iconDbDel(id) {
    return iconIdb().then(function (db) {
      return new Promise(function (res) { var t = db.transaction('icons', 'readwrite'); t.objectStore('icons').delete(id); t.oncomplete = function () { res(true); }; });
    }).catch(function () { return false; });
  }
  function loadImportedIcons() {
    return iconDbAll().then(function (rows) {
      IMPORTED = (rows || []).sort(function (a, b) { return (b.ts || 0) - (a.ts || 0); });
      renderImported();
      return IMPORTED;
    });
  }
  function newIconId() { return 'ic' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }

  function renderImported() {
    var btn = $('#btnImported'); if (btn) btn.textContent = '已导入图标 (' + IMPORTED.length + ')';
    var ic = $('#importedCount'); if (ic) ic.textContent = IMPORTED.length + ' 个';
    var list = $('#importedList'); if (!list) return;
    list.innerHTML = '';
    if (!IMPORTED.length) {
      list.appendChild(el('p', 'empty', '还没有导入图标。点「导入图标」选图片或 .zip，或「导入文件夹」整包导入。'));
      return;
    }
    IMPORTED.forEach(function (it) {
      var tile = el('div', 'ictile');
      tile.title = it.name + '（点击放入当前槽位）';
      var img = document.createElement('img');
      img.src = it.dataUrl; img.loading = 'lazy'; img.alt = it.name; img.draggable = false;
      tile.appendChild(img);
      var del = el('button', 'icdel', '×');
      del.type = 'button'; del.title = '从已导入里删除';
      del.addEventListener('click', function (e) {
        e.stopPropagation(); e.preventDefault();
        iconDbDel(it.id); IMPORTED = IMPORTED.filter(function (x) { return x.id !== it.id; }); renderImported();
        App.toast('已删除导入图标：' + it.name, '');
      });
      tile.appendChild(del);
      tile.addEventListener('click', function () { placeIcon(it.dataUrl, 'main'); });
      list.appendChild(tile);
    });
  }

  function iconMime(name) {
    var e = (String(name).split('.').pop() || '').toLowerCase();
    return ({ png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp', gif: 'image/gif', svg: 'image/svg+xml' })[e] || 'application/octet-stream';
  }
  function isImageName(name) { return /\.(png|jpe?g|webp|gif|svg)$/i.test(String(name || '')); }
  function readIconDataURL(file) {
    return new Promise(function (res, rej) { var fr = new FileReader(); fr.onload = function () { res(fr.result); }; fr.onerror = rej; fr.readAsDataURL(file); });
  }
  /* 最小 zip 解析：读中央目录，method 0=原样 / 8=deflate，靠浏览器 DecompressionStream 解压，零依赖 */
  function parseZip(buf) {
    var dv = new DataView(buf), sig = 0x06054b50, i = buf.byteLength - 22, found = -1;
    var lim = Math.max(0, buf.byteLength - 65557);
    for (; i >= lim; i--) { if (dv.getUint32(i, true) === sig) { found = i; break; } }
    if (found < 0) throw new Error('不是有效的 zip 文件');
    var count = dv.getUint16(found + 10, true), cdOff = dv.getUint32(found + 16, true);
    var p = cdOff, out = [], dec = new TextDecoder('utf-8');
    for (var k = 0; k < count; k++) {
      if (dv.getUint32(p, true) !== 0x02014b50) break;
      var method = dv.getUint16(p + 10, true);
      var compSize = dv.getUint32(p + 20, true);
      var nameLen = dv.getUint16(p + 28, true);
      var extraLen = dv.getUint16(p + 30, true);
      var commentLen = dv.getUint16(p + 32, true);
      var lho = dv.getUint32(p + 42, true);
      var name = dec.decode(new Uint8Array(buf, p + 46, nameLen));
      var lnameLen = dv.getUint16(lho + 26, true), lextraLen = dv.getUint16(lho + 28, true);
      var dataStart = lho + 30 + lnameLen + lextraLen;
      if (!/\/$/.test(name)) out.push({ name: name, method: method, dataStart: dataStart, compSize: compSize });
      p += 46 + nameLen + extraLen + commentLen;
    }
    return out;
  }
  function inflateZipEntry(buf, e) {
    var bytes = new Uint8Array(buf, e.dataStart, e.compSize);
    if (e.method === 0) return Promise.resolve(new Blob([bytes]));
    if (e.method === 8) {
      if (typeof DecompressionStream === 'undefined') return Promise.reject(new Error('浏览器不支持解压'));
      var stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
      return new Response(stream).blob();
    }
    return Promise.reject(new Error('不支持的压缩方式 ' + e.method));
  }
  function unzipIconFile(file) {
    return file.arrayBuffer().then(function (buf) {
      var entries;
      try { entries = parseZip(buf); } catch (e) { return []; }
      return Promise.all(entries.filter(function (e) { return isImageName(e.name); }).map(function (e) {
        return inflateZipEntry(buf, e).then(function (blob) {
          return readIconDataURL(new File([blob], e.name.split('/').pop(), { type: iconMime(e.name) }));
        }).then(function (d) { return { name: e.name.split('/').pop(), dataUrl: d }; }).catch(function () { return null; });
      }));
    });
  }
  function importIconFiles(files) {
    var arr = Array.prototype.slice.call(files || []);
    if (!arr.length) return;
    App.toast('正在读取 ' + arr.length + ' 个文件…', 'wait');
    var jobs = arr.map(function (f) {
      if (/\.zip$/i.test(f.name) || f.type === 'application/zip' || f.type === 'application/x-zip-compressed') return unzipIconFile(f);
      if (/^image\//.test(f.type) || isImageName(f.name)) return readIconDataURL(f).then(function (d) { return [{ name: f.name, dataUrl: d }]; });
      return Promise.resolve([]);
    });
    Promise.all(jobs).then(function (all) {
      var items = [];
      all.forEach(function (x) { (x || []).forEach(function (it) { if (it && it.dataUrl) items.push(it); }); });
      if (!items.length) { App.toast('没找到图片（支持 png/jpg/webp/gif/svg 或含图片的 .zip）', 'err'); return; }
      var added = 0;
      items.forEach(function (it) {
        if (IMPORTED.some(function (x) { return x.name === it.name && x.dataUrl.length === it.dataUrl.length; })) return;
        var rec = { id: newIconId(), name: it.name, dataUrl: it.dataUrl, ts: Date.now() };
        IMPORTED.unshift(rec); iconDbPut(rec); added++;
      });
      renderImported();
      var w = $('#importedWrap'); if (w) w.hidden = false;
      App.toast('已导入 ' + added + ' 个图标' + (added < items.length ? '（跳过 ' + (items.length - added) + ' 个重复）' : ''), 'ok');
    }).catch(function (e) { App.toast('导入失败：' + e.message, 'err'); });
  }

  /* 图标库顶部提示：现在正在给哪个槽位选图标 */
  function renderIconTarget() {
    var tb = $('#iconTarget'); if (!tb) return;
    if (!App || !App.doc) { tb.hidden = true; return; }
    var slot = App.iconSlot, txt = '';
    if (CV.isSkillDoc && CV.isSkillDoc(App.doc) && App.doc.skill && App.doc.skill.layout === 'duo') {
      if (slot === 'duoB') txt = '正在为【下组大图标】选择 · 点下方任意图标即可替换';
      else if (slot === 'duoA') txt = '正在为【上组大图标】选择 · 点下方任意图标即可替换';
      else txt = '先在右侧属性里点「上组 / 下组大图标」槽位，再回来点图标替换';
    } else if (slot === 'hero') txt = '正在为【主图标】选择 · 点下方任意图标即可替换';
    else if (typeof slot === 'number') txt = '正在为【圆阵第 ' + (slot + 2) + ' 位】选择 · 点图标替换';
    if (!txt) { tb.hidden = true; tb.innerHTML = ''; return; }
    tb.hidden = false;
    tb.innerHTML = '';
    tb.appendChild(el('span', '', txt));
    var x = el('button', 'btn sm', '取消');
    x.type = 'button';
    x.addEventListener('click', function () { App.iconSlot = null; renderIconTarget(); if (window.Panels) Panels.syncInspector(); });
    tb.appendChild(x);
  }

  /* 精灵图：一次请求拿到全部品牌图标（替代逐张 <img>）；带版本号，旧缓存不会把图标墙刷成空白 */
  var SPRITE = null;
  var ICON_VER = 'v13';
  function loadSprite() {
    fetch('assets/icons/sprite.json?v=' + ICON_VER, { cache: 'force-cache' })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        SPRITE = j;
        /* 精灵图本身要能解码，否则退回逐张图标，绝不让图标墙空白 */
        var probe = new Image();
        probe.onerror = function () {
          SPRITE = null;
          var si3 = document.getElementById('iconSearchInput');
          if (document.getElementById('iconList')) renderIcons(si3 ? si3.value : '');
        };
        probe.src = 'assets/icons/sprite.png?v=' + ICON_VER;
        var si2 = document.getElementById('iconSearchInput');
        if (document.getElementById('iconList')) renderIcons(si2 ? si2.value : '');
      })
      .catch(function () { });
  }
  function spriteStyle(key) {
    if (!SPRITE || !SPRITE.map[key]) return null;
    var c = SPRITE.map[key][0], rr = SPRITE.map[key][1];
    var numW = SPRITE.w - SPRITE.cell, numH = SPRITE.h - SPRITE.cell;
    return {
      backgroundImage: 'url(assets/icons/sprite.png?v=' + ICON_VER + ')',
      backgroundSize: ((SPRITE.w / SPRITE.cell) * 100) + '% auto',
      backgroundPosition: (numW ? (c / numW) * 100 : 0).toFixed(2) + '% ' + (numH ? (rr / numH) * 100 : 0).toFixed(2) + '%',
      backgroundRepeat: 'no-repeat'
    };
  }

  function renderIcons(q) {
    var host = $('#iconList');
    if (!host) return;
    host.innerHTML = '';
    var kw = (q || '').toLowerCase().trim();
    var hits = VENDORS.filter(function (v) { return !kw || v.kw.indexOf(kw) > -1; });
    var cnt = $('#iconCount');
    if (cnt) {
      var n = 0;
      hits.forEach(function (v) { n += v.total; });
      cnt.textContent = hits.length + ' 个品牌 · ' + n + ' 个图标';
    }
    if (!hits.length) { host.appendChild(el('p', 'empty', '没有匹配的品牌')); return; }
    var frag = document.createDocumentFragment();
    hits.slice(0, 400).forEach(function (v) {
      var tile = el('div', 'ictile');
      tile.draggable = false;
      tile.style.webkitUserDrag = 'none';
      tile.title = v.vendor + '（' + v.models.length + ' 个模型 · ' + v.total + ' 个图标）';
      var key = v.rep.id + '#' + v.rep.variant;
      var ss = spriteStyle(key);
      if (ss) {
        var ph = el('i', 'isp');
        ph.style.backgroundImage = ss.backgroundImage;
        ph.style.backgroundSize = ss.backgroundSize;
        ph.style.backgroundPosition = ss.backgroundPosition;
        ph.style.backgroundRepeat = ss.backgroundRepeat;
        tile.appendChild(ph);
      } else {
        var img = document.createElement('img');
        img.src = variantURL(v.rep.id, v.rep.variant, App.doc.dark);
        img.alt = v.vendor;
        img.draggable = false;
        img.loading = 'lazy';
        img.decoding = 'async';
        tile.appendChild(img);
      }
      tile.appendChild(el('span', 'ibadge', String(v.total)));
      tile.addEventListener('pointerdown', function (e) { startIconDrag(e, v.rep.id + '#' + v.rep.variant); });
      tile.addEventListener('click', function () {
        if (App.__skipClick) { App.__skipClick = false; return; }
        placeIcon(v.rep.id + '#' + v.rep.variant, 'main');
      });
      tile.addEventListener('contextmenu', function (e) {
        e.preventDefault();
        openVendorPopover(v, e.clientX, e.clientY);
      });
      frag.appendChild(tile);
    });
    host.appendChild(frag);
  }

  /* ---------- 右键浮层：该品牌全部模型 × 全部变体 ---------- */
  var pop = null;
  function closePop() { if (pop) { pop.remove(); pop = null; } }
  function openVendorPopover(v, x, y) {
    closePop();
    pop = el('div', 'icpop');
    var head = el('div', 'icp-h');
    var htxt = el('div', 'icp-ht');
    htxt.innerHTML = '<b>' + CV.esc(v.vendor) + '</b><span>' + v.models.length + ' 个模型 · ' + v.total + ' 个图标</span>';
    var xBtn = el('button', 'icp-x', '关闭');
    xBtn.type = 'button';
    xBtn.addEventListener('click', closePop);
    head.appendChild(htxt); head.appendChild(xBtn);
    pop.appendChild(head);
    var body = el('div', 'icp-b');
    v.models.forEach(function (m) {
      var sec = el('div', 'icp-sec');
      var t = el('div', 'icp-t');
      t.innerHTML = CV.esc(m.product) + '<i>' + m.variants.length + '</i>';
      sec.appendChild(t);
      var grid = el('div', 'icp-g');
      m.variants.forEach(function (vv) {
        var ref = m.id + '#' + vv;
        var b = el('button', 'icp-i');
        b.type = 'button';
        b.draggable = false;
        b.style.webkitUserDrag = 'none';
        b.title = m.product + ' · ' + vv;
        b.style.background = tileBg(vv);
        var im = document.createElement('img');
        im.src = variantURL(m.id, vv, App.doc.dark);
        im.draggable = false;
        b.appendChild(im);
        b.addEventListener('pointerdown', function (e) { startIconDrag(e, ref, true); });
        b.addEventListener('click', function () {
          if (App.__skipClick) { App.__skipClick = false; return; }
          placeIcon(ref, 'main');
          closePop();
        });
        grid.appendChild(b);
      });
      sec.appendChild(grid);
      body.appendChild(sec);
    });
    pop.appendChild(body);
    document.body.appendChild(pop);
    var w = pop.offsetWidth || 470, hh = pop.offsetHeight || 420;
    pop.style.left = Math.max(10, Math.min(x, window.innerWidth - w - 14)) + 'px';
    pop.style.top = Math.max(10, Math.min(y, window.innerHeight - hh - 14)) + 'px';
    setTimeout(function () { document.addEventListener('pointerdown', onDoc, true); }, 0);
    function onDoc(ev) {
      if (pop && !pop.contains(ev.target)) { closePop(); document.removeEventListener('pointerdown', onDoc, true); }
    }
  }

  function placeIcon(ref, mode) {
    if (CV.isSkillDoc && CV.isSkillDoc(App.doc)) {
      var path = CV.toSkillIcon(ref);
      /* duo：没选槽位时也别「点了没反应」——默认改当前选中的那组，再退到上组 */
      if (App.doc.skill && App.doc.skill.layout === 'duo' && App.iconSlot !== 'duoA' && App.iconSlot !== 'duoB' && typeof App.iconSlot !== 'number') {
        var dk = (CV.skolSel && CV.skolSel.key) || '';
        App.iconSlot = /^duoiconB$/.test(dk) ? 'duoB' : 'duoA';
      }
      /* duo：两个大图标各有自己的槽位 */
      if (App.iconSlot === 'duoA' || App.iconSlot === 'duoB') {
        var sdD = App.iconSlot === 'duoB' ? 'b' : 'a';
        App.doc.skill[sdD] = App.doc.skill[sdD] || {};
        App.doc.skill[sdD].icon = path;
        App.apply(); App.commit();
        App.iconSlot = null;   /* 放好就清空，下一次点图标不会误覆盖 */
        App.toast((sdD === 'b' ? '下组大图标' : '上组大图标') + '：' + CV.iconLabel(ref) + '（要换另一组请回右侧属性点对应槽位）', 'ok');
        if (window.Panels) Panels.syncInspector();
        renderIconTarget();
        return;
      }
      if (typeof App.iconSlot === 'number') {
        var arr = App.doc.skill.icons = (App.doc.skill.icons || []).filter(Boolean);
        if (App.iconSlot >= arr.length) { arr.push(path); App.iconSlot = arr.length - 1; }
        else arr[App.iconSlot] = path;
        App.doc.skill.iconCount = '';
        App.apply(); App.commit();
        App.toast('圆阵第 ' + (App.iconSlot + 2) + ' 位：' + CV.iconLabel(ref), 'ok');
      } else {
        App.doc.skill.icon = path;
        App.doc.skill.heroIcon = '';        /* 用户选的图标要盖过 skills 数据里的 heroIcon */
        App.apply(); App.commit();
        App.toast('主图标：' + CV.iconLabel(ref), 'ok');
      }
      if (window.Panels) Panels.syncInspector();
      renderIconTarget();
      return;
    }
    if (mode === 'layer') {
      App.addLayer(CV.I('icon', ref, { x: 720, y: 220, w: 260, h: 260 }), true);
      App.toast('已插入图层：' + CV.iconLabel(ref), 'ok');
      return;
    }
    var l = null;
    App.doc.layers.forEach(function (x) { if (x.type === 'icon' && x.role === 'icon' && !l) l = x; });
    if (l) {
      l.icon = ref;
      if (!App.doc.content) App.doc.content = {};
      App.doc.content.icon = ref;
    } else {
      App.doc.layers.push(CV.I('icon', ref, { x: 720, y: 180, w: 320, h: 320 }));
    }
    App.apply();
    App.commit();
    App.toast('主视觉：' + CV.iconLabel(ref), 'ok');
  }

  /* ---------- 文字元素库 ---------- */
  var ELEMENTS = [
    {
      g: '封面', items: [
        ['日期水印', function (t) { return CV.T('datewm', '2026.10.28', { x: 848, y: 44, w: 248, size: 15, font: 'mono', align: 'right', ls: .1, color: t.ink2 }); }],
        ['顶栏', function (t) { return CV.S('topbar', 'rect', { x: 0, y: 0, w: CV.W, h: 96, color: t.ink }); }],
        ['元信息行', function (t) { return CV.T('meta', '2026.10.28 · 第 561 期 · 22 条', { x: 64, y: 44, w: 620, size: 15, font: 'mono', ls: .16, upper: true, color: t.ink2 }); }],
        ['大标题', function (t) { return CV.T('title', '在这里输入大标题', { x: 64, y: 150, w: 600, size: 92, fit: true, maxH: 300, font: 'heavy', color: t.ink }); }],
        ['白字黑边', function (t) {
          return CV.T('title', '在这里输入大标题', {
            x: 64, y: 190, w: 640, size: 116, fit: true, maxH: 330, font: 'heavy', weight: 900,
            color: '#ffffff', stroke: 12, strokeColor: '#14100a', lh: 1.02
          });
        }],
        ['黄字黑边', function (t) {
          return CV.T('title', '在这里输入大标题', {
            x: 64, y: 190, w: 640, size: 116, fit: true, maxH: 330, font: 'heavy', weight: 900,
            color: '#f5c33b', stroke: 12, strokeColor: '#14100a', lh: 1.02
          });
        }],
        ['描边大字（黄）', function (t) {
          return CV.T('title', '在这里输入大标题', {
            x: 64, y: 190, w: 640, size: 116, fit: true, maxH: 330, font: 'heavy', weight: 900,
            color: '#f5c33b', stroke: 14, strokeColor: '#14100a', stroke2: 5, stroke2Color: '#ffffff', lh: 1.02
          });
        }],
        ['期号行', function (t) {
          return CV.T('kicker', 'AI 日报 | 第 561 期', { x: 64, y: 44, w: 560, size: 20, font: 'bold', weight: 700, ls: .04, color: t.ink2 });
        }],
        ['副标题', function (t) { return CV.T('sub', '副标题，把重点用 [[高亮]] 包住', { x: 64, y: 470, w: 520, size: 23, font: 'bold', lh: 1.6, color: t.ink2 }); }],
        ['分隔线', function (t) { return CV.S('rule', 'bar', { x: 64, y: 120, w: 76, h: 5, color: t.accent }); }],
        ['分类卡', function (t) { return CV.S('pill', 'round', { x: 64, y: 300, w: 180, h: 44, color: t.accent, radius: 12, opacity: .92 }); }]
      ]
    },
    {
      g: '图表', items: [
        ['雷达图', function (t) { return CV.RADAR('radar', null, { x: 320, y: 120, w: 420, h: 420 }); }]
      ]
    },
    {
      g: '报纸版式', items: [
        ['报头', function (t) {
          return CV.T('mast', 'AI 日报 | 第 561 期', {
            x: 64, y: 22, w: 900, size: 62, font: 'heavy', weight: 900, ls: .02, lh: 1.1, color: t.ink
          });
        }],
        ['日期框', function (t) {
          return [
            CV.S('datebox', 'round', { x: 64, y: 116, w: 152, h: 72, color: '#ffffff', radius: 4, bw: 3, bc: t.accent }),
            CV.T('datetxt', '2026\n10-28', {
              x: 64, y: 126, w: 152, size: 22, font: 'mono', weight: 900, align: 'center', lh: 1.3, color: t.accent
            })
          ];
        }],
        ['正文栏', function (t) {
          return CV.T('npcols', CV.npText ? CV.npText(4) : '正文…', {
            x: 64, y: 210, w: 1032, size: 12, font: 'serif', weight: 400, lh: 1.46, ls: .01,
            color: '#a8a29a', cols: 7, gap: 14, rule: 'rgba(0,0,0,.16)', maxH: 430, align: 'justify'
          });
        }],
        ['栏线', function (t) {
          return CV.S('colrule', 'bar', { x: 64, y: 200, w: 1032, h: 2, color: t.ink, opacity: .55, radius: 0 });
        }]
      ]
    },
    {
      g: '新闻页', items: [
        ['眉标', function (t) { return CV.T('kicker', 'SECTION / 眉标', { x: 64, y: 40, w: 420, size: 11, font: 'mono', ls: .3, color: t.accent }); }],
        ['强调条', function (t) { return CV.T('hl', '一句话强调，压住版面', { x: 64, y: 556, w: 660, size: 26, font: 'heavy', color: t.accent }); }],
        ['正文', function (t) { return CV.T('body', '正文段落……', { x: 48, y: 600, w: 1064, size: 12.5, font: 'serif', lh: 1.8, color: t.ink2, cols: 3, gap: 28, maxH: 92 }); }],
        ['导语', function (t) { return CV.T('deck', '导语：把本期最要紧的一句话放在这里', { x: 64, y: 360, w: 780, size: 19, font: 'bold', lh: 1.55, color: t.ink2 }); }],
        ['要点列表', function (t) { return CV.T('list', '01　要点一\n02　要点二\n03　要点三', { x: 64, y: 400, w: 520, size: 18, font: 'bold', lh: 1.9, color: t.ink }); }],
        ['数据块', function (t) { return CV.T('num', '561', { x: 900, y: 520, w: 200, size: 96, font: 'impact', align: 'right', color: t.accent }); }]
      ]
    },
    {
      g: '通用', items: [
        ['字幕', function (t) { return CV.T('cap', '字幕：一行说明文字', { x: 80, y: 660, w: 1000, size: 18, font: 'bold', align: 'center', color: '#ffffff' }); }],
        ['标签带', function (t) { return CV.S('tape', 'rect', { x: 0, y: 300, w: CV.W, h: 44, color: t.accent, opacity: .9 }); }],
        ['页脚', function (t) { return CV.T('foot', '页脚：来源 / 时间 / 版权', { x: 64, y: 672, w: 640, size: 12, font: 'mono', ls: .06, color: t.ink2 }); }],
        ['图片', function (t) { return CV.S('slot', 'rect', { x: 120, y: 180, w: 380, h: 300, color: 'rgba(0,0,0,.06)', bw: 2, bc: t.ink2, radius: 10 }); }]
      ]
    }
  ];

  /* skills 文档的「文字」页：把版式里的块列出来，可隐藏 / 放回 */
  var SK_TEXT_ROWS = {
    press: [['date', '日期票据'], ['masthead', '报头 · AI日报 | 第N期'], ['title', '主标题（黄字）'], ['hero', '主视觉图标']],
    swiss: [['date', '日期票据'], ['masthead', '报头 · AI日报 | 第N期'], ['brand', '品牌名'], ['product', '产品名'],
            ['rule', '色条'], ['kicker', '副标行'], ['icons', '图标圆阵']],
    duo: [['date', '日期票据'], ['masthead', '报头 · AI日报 | 第N期'], ['duoiconA', '上组大图标'],
          ['duotitleA', '上组标题'], ['duoiconB', '下组大图标'], ['duotitleB', '下组标题']]
  };
  function buildSkillTextPane(p) {
    var sk = App.doc.skill || {};
    var live = (CV.skListBlocks && CV.skListBlocks()) || [];
    var rows = live.length ? live.map(function (o) { return [o.key, o.label]; }) : (SK_TEXT_ROWS[sk.layout] || SK_TEXT_ROWS.press);
    var g = el('div', 'elgroup');
    g.appendChild(el('div', 'elgroup-t', '这套版式里的块（点一下隐藏 / 放回）'));
    rows.forEach(function (r) {
      var key = r[0], name = r[1];
      var hidden = !!(sk.hide && sk.hide[key]);
      var b = el('button', 'elitem');
      b.type = 'button';
      b.appendChild(el('b', null, hidden ? '＋' : '－'));
      b.appendChild(el('span', null, name + (hidden ? '（已隐藏，点击加回）' : '')));
      b.style.opacity = hidden ? '.62' : '1';
      b.addEventListener('click', function () { CV.skToggleBlock(key); });
      g.appendChild(b);
      /* 右侧再加一个：克隆这个元素，外观和原版一模一样 */
      var add = el('button', 'btn sm extra-add');
      add.type = 'button';
      add.textContent = '再加一个';
      add.title = '把「' + name + '」再复制一个到画布';
      add.addEventListener('click', function (e) { e.stopPropagation(); CV.skAddClone(key); });
      b.appendChild(add);
    });
    p.appendChild(g);
    /* 加一块：版式自带的块只能隐藏/放回，这里再给「自己加一块」 */
    var g2 = el('div', 'elgroup');
    g2.appendChild(el('div', 'elgroup-t', '＋ 再加一块（可拖动、可删）'));
    [['datebox', '日期票据（带框，同版式款）'], ['issue', '期号行（文字）'], ['note', '备注行（文字）'],
      ['outlineWhite', '描边文字 · 白字黑边'], ['outlineYellow', '描边文字 · 黄字黑边']].forEach(function (o) {
      var b = el('button', 'elitem');
      b.type = 'button';
      b.appendChild(el('b', null, '＋'));
      b.appendChild(el('span', null, o[1]));
      b.addEventListener('click', function () { CV.skAddExtra(o[0]); });
      g2.appendChild(b);
    });
    (sk.clones || []).forEach(function (c) {
      var row = el('div', 'extra-row');
      var nm = el('span', 'extra-name', '再加的 · ' + ((CV.SK_BLOCK_LABEL || {})[c.key] || c.key));
      var mid = el('button', 'btn sm', '居中');
      mid.type = 'button';
      mid.addEventListener('click', function () { CV.skCenter('clone:' + c.id); });
      var del = el('button', 'btn sm', '删');
      del.type = 'button';
      del.addEventListener('click', function () { CV.skRemoveClone(c.id); });
      row.appendChild(nm);
      row.appendChild(mid);
      row.appendChild(del);
      g2.appendChild(row);
    });
    (sk.extra || []).forEach(function (it) {
      var row = el('div', 'extra-row');
      var nm = el('span', 'extra-name', (it.kind === 'datebox' ? '票据框 · ' : '') + ((it.text || '').replace(/\n/g, ' ').slice(0, 12) || '(空)'));
      var mid2 = el('button', 'btn sm', '居中');
      mid2.type = 'button';
      mid2.addEventListener('click', function () { CV.skCenter('extra:' + it.id); });
      row.appendChild(mid2);
      var del = el('button', 'btn sm', '删');
      del.type = 'button';
      del.addEventListener('click', function () { CV.skRemoveExtra(it.id); });
      row.appendChild(nm);
      row.appendChild(del);
      g2.appendChild(row);
    /* 描边文字：直接在块上给「描边 / 边色 / 外圈 / 外圈色」，改完立刻重画 */
    if ((it.stroke || 0) > 0) {
      var swIn = num(it.stroke, function (v) { it.stroke = Math.max(0, Number(v) || 0); App.apply(); App.commit(); }, 0.001);
      swIn.style.width = '72px'; swIn.title = '内层描边（画幅宽度的比例，0.005 ≈ 10px）';
      var scIn = document.createElement('input'); scIn.type = 'color'; scIn.value = it.strokeColor || '#14100a';
      scIn.style.width = '34px'; scIn.style.height = '26px'; scIn.style.padding = '0';
      scIn.addEventListener('input', function () { it.strokeColor = scIn.value; App.apply(); App.commit(); });
      var swOut = num(it.stroke2 || 0, function (v) { it.stroke2 = Math.max(0, Number(v) || 0); App.apply(); App.commit(); }, 0.001);
      swOut.style.width = '72px'; swOut.title = '外圈描边';
      var scOut = document.createElement('input'); scOut.type = 'color'; scOut.value = it.stroke2Color || '#ffffff';
      scOut.style.width = '34px'; scOut.style.height = '26px'; scOut.style.padding = '0';
      scOut.addEventListener('input', function () { it.stroke2Color = scOut.value; App.apply(); App.commit(); });
      row.appendChild(el('span', 'hint', '描边'));
      row.appendChild(swIn); row.appendChild(scIn);
      row.appendChild(el('span', 'hint', '外圈'));
      row.appendChild(swOut); row.appendChild(scOut);
    }
    });
    p.appendChild(g2);
    var pick = el('button', 'btn sm', '选中这些块去改字（双击画布上的块也行）');
    pick.type = 'button';
    pick.style.width = '100%';
    pick.addEventListener('click', function () { App.toast('在画布上双击任意块即可改字', ''); });
    p.appendChild(pick);
    var note = el('div', 'note');
    note.innerHTML = '<b>这一套由 skills 真源排版</b>：块的文字、字号、描边都是真源算的，' +
      '这里只控制「显示/隐藏」；想换文案用「内容」页或直接双击画布上的块。';
    p.appendChild(note);
  }

  function buildTextPane() {
    var p = $('#paneText');
    if (!p) return;
    p.innerHTML = '';
    textPaneSig = ((CV.isSkillDoc && CV.isSkillDoc(App.doc)) ? 'skill:' + (App.doc.skill && App.doc.skill.layout) : 'layer:' + (App.doc && App.doc.style));
    if (CV.isSkillDoc && CV.isSkillDoc(App.doc)) { buildSkillTextPane(p); return; }
    ELEMENTS.forEach(function (grp) {
      var g = el('div', 'elgroup');
      g.appendChild(el('div', 'elgroup-t', grp.g));
      grp.items.forEach(function (it) {
        var b = el('button', 'elitem');
        b.type = 'button';
        var n = el('span', null, it[0]);
        var plus = el('b', null, '+');
        b.appendChild(plus); b.appendChild(n);
        b.addEventListener('click', function () {
          var t = App.doc.tokens || {};
          var made = it[1](t);
          (Array.isArray(made) ? made : [made]).forEach(function (l) { App.addLayer(l, true); });
          App.commit();
          App.toast('已添加「' + it[0] + '」');
        });
        g.appendChild(b);
      });
      p.appendChild(g);
    });
    var note = el('div', 'note');
    note.innerHTML = '<b>点击即插入</b>，插入后可直接拖动 / 改字 / 调参。颜色会自动取当前风格的强调色与墨色。';
    p.appendChild(note);
  }

  /* ---------- 画布：纸纹 / 背景 ---------- */
  var paperRefs = {};
  /* skills 文档的画布页：只留跟真源有关的（底纹 / 复位 / 说明） */
  function buildSkillCanvasPane(p) {
    var sk = App.doc.skill || {};
    var tip = el('div', 'note');
    tip.innerHTML = '<b>skills 版式</b>：底色、渐变、纸张纹理都由真源决定，这里只留信息底纹与复位。';
    p.appendChild(tip);
    p.appendChild(group('信息底纹（' + (sk.layout === 'press' ? 'press' : sk.layout === 'duo' ? 'duo' : 'swiss') + '）', [bgSwatches(sk)]));
    var resetAll = el('button', 'btn sm', '复位全部位移与缩放');
    resetAll.type = 'button';
    resetAll.addEventListener('click', function () {
      App.doc.skill.off = {};
      App.doc.skill.scale = {};
      App.apply(); App.commit();
      App.toast('已复位', 'ok');
    });
    p.appendChild(group('复位', [resetAll]));
    var keys = el('div', 'note');
    keys.innerHTML = '<b>快捷键</b>：拖块移动（Shift/Alt 关吸附）· 拖角缩放 · 双击改字 · 方向键微调 · Delete 复位该块 · Ctrl+0 适应 · Ctrl+1 100%';
    p.appendChild(keys);
  }

  function buildCanvasPane() {
    setTimeout(function () { bindRangeFills(document); }, 0);
    var p = $('#paneCanvas');
    if (!p) return;
    p.innerHTML = '';
    /* 按文档类型分派：skills 文档只显示跟真源有关的东西 */
    if (CV.isSkillDoc && CV.isSkillDoc(App.doc)) {
      p.dataset.mode = 'skill';
      buildSkillCanvasPane(p);
      return;
    }
    p.dataset.mode = 'layer';
    p.dataset.style = String((App.doc && App.doc.style) || '');
    var g1 = el('div', 'group');
    var h = el('div', 'group-h');
    h.appendChild(el('span', 'group-t', '纸纹'));
    var sw = el('button', 'switch');
    sw.type = 'button';
    sw.id = 'paperSwitch';
    sw.addEventListener('click', function () {
      var d = App.doc;
      d.paper = Object.assign({ on: false, opacity: 80, noise: 60, scale: 260 }, d.paper || {});
      d.paper.on = d.paper.on !== true;   /* 默认关，点一下才开 */
      App.apply(); App.commit();
    });
    h.appendChild(sw);
    g1.appendChild(h);

    var mkSlider = function (label, key, min, max, step, unit) {
      var f = el('div', 'field');
      var lb = el('label');
      lb.appendChild(el('span', null, label));
      var hint = el('span', 'hint', '');
      lb.appendChild(hint);
      f.appendChild(lb);
      var wrap = el('div', 'slider');
      var r = document.createElement('input');
      r.type = 'range'; r.min = min; r.max = max; r.step = step;
      var v = el('span', 'val', '');
      r.addEventListener('input', function () {
        var d = App.doc;
        d.paper = Object.assign({ on: true, opacity: 80, noise: 60, scale: 260 }, d.paper || {});
        d.paper[key] = parseFloat(r.value);
        v.textContent = r.value + unit;
        hint.textContent = r.value + unit;
        if (key === 'scale') { v.textContent = r.value + 'px'; hint.textContent = r.value + 'px'; }
        App.paperLive();
      });
      r.addEventListener('change', function () { App.commit(); });
      wrap.appendChild(r); wrap.appendChild(v);
      f.appendChild(wrap);
      paperRefs[key] = { r: r, v: v, hint: hint, unit: unit };
      return f;
    };
    g1.appendChild(mkSlider('不透明度', 'opacity', 0, 100, 1, '%'));
    g1.appendChild(mkSlider('噪点密度', 'noise', 0, 100, 1, '%'));
    g1.appendChild(mkSlider('纹理尺寸', 'scale', 80, 600, 10, 'px'));
    /* 纸纹只给「设计上就有纸感」的风格（配置里带 paperCfg 的） */
    var stCfg = null;
    try { stCfg = (CV.styleById && App.doc && App.doc.style) ? CV.styleById(App.doc.style) : null; } catch (e) { stCfg = null; }
    if (!stCfg || stCfg.paperCfg) p.appendChild(g1);

    var g2 = el('div', 'group');
    g2.appendChild(el('div', 'group-h')).appendChild(el('span', 'group-t', '背景'));
    var bgBox = el('div', 'chiprow');
    [['#ffffff', '纯白'], ['#f4f8ff', '冷白'], ['#efe7d6', '纸色'], ['#f1ece1', '米色'], ['#0e1115', '墨黑']].forEach(function (o) {
      var b = el('button', null, o[1]);
      b.type = 'button';
      b.addEventListener('click', function () {
        App.doc.bg = o[0];
        App.apply(); App.commit();
      });
      bgBox.appendChild(b);
    });
    g2.appendChild(bgBox);
    var restore = el('button', 'btn');
    restore.textContent = '恢复该风格默认背景';
    restore.style.width = '100%'; restore.style.marginTop = '8px'; restore.style.justifyContent = 'center';
    restore.addEventListener('click', function () {
      var p2 = CV.styleById(App.doc.style);
      App.doc.bg = p2.bg;
      App.apply(); App.commit();
    });
    g2.appendChild(restore);

    /* ---- 渐变 ---- */
    var gl = el('label', 'seclabel'); gl.appendChild(el('span', null, '渐变'));
    g2.appendChild(gl);
    var grads = [
      ['柔和', ['#f4f1ff', '#e6e9ff', '#f7e9f2']],
      ['冷蓝', ['#eef4ff', '#dbe6ff', '#f0f4ff']],
      ['暖米', ['#fdf4ec', '#f8e8d8', '#fbf1e6']],
      ['墨黑', ['#1b1e24', '#2a2f38', '#14161a']]
    ];
    var grow = el('div', 'chiprow');
    grads.forEach(function (g) {
      var b = el('button', '', g[0]);
      b.type = 'button';
      b.style.background = 'linear-gradient(135deg,' + g[1][0] + ',' + g[1][1] + ',' + g[1][2] + ')';
      b.style.color = (g[0] === '墨黑') ? '#fff' : '#333';
      b.addEventListener('click', function () {
        App.setBg('linear-gradient(135deg,' + g[1][0] + ' 0%,' + g[1][1] + ' 55%,' + g[1][2] + ' 100%)', true);
        App.toast('背景：' + g[0] + '渐变', 'ok');
      });
      grow.appendChild(b);
    });
    g2.appendChild(grow);

    /* ---- 自定义纯色 ---- */
    var cl = el('div', 'field');
    var clb = el('label', 'seclabel'); clb.appendChild(el('span', null, '自定义底色'));
    cl.appendChild(clb);
    var crow = el('div', 'chiprow');
    var cIn = document.createElement('input');
    cIn.type = 'color';
    cIn.value = '#eef2ff';
    cIn.addEventListener('input', function () { App.setBg(cIn.value, false); });
    cIn.addEventListener('change', function () { App.setBg(cIn.value, true); });
    crow.appendChild(cIn);
    var cHint = el('span', 'hint', '直接调色');
    crow.appendChild(cHint);
    cl.appendChild(crow);
    g2.appendChild(cl);

    /* ---- 自定义渐变 ---- */
    var gl2 = el('div', 'field');
    var glb = el('label', 'seclabel'); glb.appendChild(el('span', null, '自定义渐变'));
    var gv = el('span', 'hint', '135°');
    glb.appendChild(gv);
    gl2.appendChild(glb);
    var g2row = el('div', 'chiprow');
    var c1 = document.createElement('input'); c1.type = 'color'; c1.value = '#e8f0ff';
    var c2 = document.createElement('input'); c2.type = 'color'; c2.value = '#f8ecf3';
    [c1, c2].forEach(function (x) { g2row.appendChild(x); });
    var ang = document.createElement('input');
    ang.type = 'range'; ang.min = 0; ang.max = 360; ang.step = 5; ang.value = 135;
    ang.style.flex = '1';
    g2row.appendChild(ang);
    var applyGrad = function (commit) {
      gv.textContent = ang.value + '°';
      App.setBg(App.gradientCss(c1.value, c2.value, ang.value), commit);
    };
    ang.addEventListener('input', function () { applyGrad(false); });
    ang.addEventListener('change', function () { applyGrad(true); });
    c1.addEventListener('input', function () { applyGrad(false); });
    c1.addEventListener('change', function () { applyGrad(true); });
    c2.addEventListener('input', function () { applyGrad(false); });
    c2.addEventListener('change', function () { applyGrad(true); });
    gl2.appendChild(g2row);
    g2.appendChild(gl2);

    /* ---- 上传背景图 ---- */
    var up = el('button', 'btn primary');
    up.textContent = '上传背景图…';
    up.style.width = '100%'; up.style.marginTop = '6px'; up.style.justifyContent = 'center';
    var bgFile = document.createElement('input');
    bgFile.type = 'file';
    bgFile.accept = 'image/*';
    bgFile.style.display = 'none';
    up.addEventListener('click', function () { bgFile.click(); });
    bgFile.addEventListener('change', function () {
      var f = bgFile.files && bgFile.files[0];
      if (!f) return;
      App.readImageFile(f, function (data) {
        App.setBgImage({ src: data });
        App.toast('背景图已设置（可调模糊/压暗）', 'ok');
      });
    });
    g2.appendChild(up);
    g2.appendChild(bgFile);

    var bgI = (window.App && App.doc && App.doc.bgImage) || null;
    if (bgI && bgI.src) {
      var fits = el('div', 'chiprow');
      [['铺满', 'cover'], ['完整', 'contain']].forEach(function (o) {
        var b = el('button', (bgI.fit || 'cover') === o[1] ? 'on' : '', o[0]);
        b.type = 'button';
        b.addEventListener('click', function () { App.setBgImage({ fit: o[1] }); });
        fits.appendChild(b);
      });
      g2.appendChild(fits);
      [['模糊', 'blur', 0, 30], ['压暗', 'dim', 0, 85]].forEach(function (o) {
        var f3 = el('div', 'field');
        var lb = el('label');
        lb.appendChild(el('span', null, o[0]));
        var hv = el('span', 'hint', (bgI[o[1]] || 0) + (o[1] === 'blur' ? 'px' : '%'));
        lb.appendChild(hv);
        f3.appendChild(lb);
        var wrap3 = el('div', 'slider');
        var r3 = document.createElement('input');
        r3.type = 'range'; r3.min = o[2]; r3.max = o[3]; r3.step = 1;
        r3.value = bgI[o[1]] || 0;
        r3.addEventListener('input', function () {
          hv.textContent = r3.value + (o[1] === 'blur' ? 'px' : '%');
        });
        r3.addEventListener('change', function () {
          var o2 = {}; o2[o[1]] = parseInt(r3.value, 10);
          App.setBgImage(o2);
        });
        wrap3.appendChild(r3);
        f3.appendChild(wrap3);
        g2.appendChild(f3);
      });
      /* 图片区域 */
      var rl = el('label', 'seclabel'); rl.appendChild(el('span', null, '图片区域'));
      g2.appendChild(rl);
      var rrow = el('div', 'chiprow');
      [['全屏', 0, 0, 100, 100], ['右半', 50, 0, 50, 100], ['左半', 0, 0, 50, 100],
       ['上半', 0, 0, 100, 50], ['下半', 0, 50, 100, 50]].forEach(function (o) {
        var cur = (bgI.w === o[3] && bgI.h === o[4] && (bgI.x || 0) === o[1] && (bgI.y || 0) === o[2]);
        var b = el('button', cur ? 'on' : '', o[0]);
        b.type = 'button';
        b.addEventListener('click', function () { App.setBgImage({ x: o[1], y: o[2], w: o[3], h: o[4] }); });
        rrow.appendChild(b);
      });
      g2.appendChild(rrow);

      /* 渐变遮罩 */
      var fl = el('label', 'seclabel'); fl.appendChild(el('span', null, '渐变遮罩'));
      g2.appendChild(fl);
      var frow = el('div', 'chiprow');
      [['无', 'none'], ['左淡', 'left'], ['右淡', 'right'], ['上淡', 'top'], ['下淡', 'bottom'], ['四周', 'radial']].forEach(function (o) {
        var cur = ((bgI.fade && bgI.fade.dir) || 'none') === o[1];
        var b = el('button', cur ? 'on' : '', o[0]);
        b.type = 'button';
        b.addEventListener('click', function () { App.setBgImage({ fade: { dir: o[1], strength: (bgI.fade && bgI.fade.strength) || 45 } }); });
        frow.appendChild(b);
      });
      g2.appendChild(frow);

      if (bgI.fade && bgI.fade.dir && bgI.fade.dir !== 'none') {
        var sfl = el('div', 'field');
        var slb = el('label');
        slb.appendChild(el('span', null, '遮罩强度'));
        var shv = el('span', 'hint', (bgI.fade.strength || 45) + '%');
        slb.appendChild(shv);
        sfl.appendChild(slb);
        var swrap = el('div', 'slider');
        var sr = document.createElement('input');
        sr.type = 'range'; sr.min = 5; sr.max = 95; sr.step = 1; sr.value = bgI.fade.strength || 45;
        sr.addEventListener('input', function () { shv.textContent = sr.value + '%'; });
        sr.addEventListener('change', function () {
          App.setBgImage({ fade: { dir: bgI.fade.dir, strength: parseInt(sr.value, 10) } });
        });
        swrap.appendChild(sr);
        sfl.appendChild(swrap);
        g2.appendChild(sfl);
      }

      /* 图片不透明度 */
      var opf = el('div', 'field');
      var opl = el('label');
      opl.appendChild(el('span', null, '图片不透明度'));
      var ohv = el('span', 'hint', (bgI.opacity == null ? 100 : bgI.opacity) + '%');
      opl.appendChild(ohv);
      opf.appendChild(opl);
      var owrap = el('div', 'slider');
      var orr = document.createElement('input');
      orr.type = 'range'; orr.min = 5; orr.max = 100; orr.step = 1; orr.value = bgI.opacity == null ? 100 : bgI.opacity;
      orr.addEventListener('input', function () { ohv.textContent = orr.value + '%'; });
      orr.addEventListener('change', function () { App.setBgImage({ opacity: parseInt(orr.value, 10) }); });
      owrap.appendChild(orr);
      opf.appendChild(owrap);
      g2.appendChild(opf);

      var rm = el('button', 'btn danger');
      rm.textContent = '移除背景图';
      rm.style.width = '100%'; rm.style.marginTop = '6px'; rm.style.justifyContent = 'center';
      rm.addEventListener('click', function () { App.setBgImage(null); App.toast('已移除背景图'); });
      g2.appendChild(rm);
    }

    p.appendChild(g2);

    /* 吸附 & 参考线 */
    var g3 = el('div', 'group');
    var h3 = el('div', 'group-h');
    h3.appendChild(el('span', 'group-t', '辅助'));
    g3.appendChild(h3);
    [['吸附对齐', 'snap', '拖动时自动贴中线 / 边距 / 兄弟元素']].forEach(function (o) {
      var line = el('div', 'toggleline');
      line.appendChild(el('span', null, o[0]));
      var sw = el('button', 'switch');
      sw.type = 'button';
      sw.dataset.aux = o[1];
      line.title = o[2];
      line.appendChild(sw);
      g3.appendChild(line);
    });
    p.appendChild(g3);

    /* 信息底纹 */
    var bpc = (window.App && App.doc && App.doc.bgPattern) || null;
    var g4 = el('div', 'group');
    var h4 = el('div', 'group-h');
    h4.appendChild(el('span', 'group-t', '信息底纹 · ' + (CV.BG_PATTERNS ? CV.BG_PATTERNS.length : 0) + ' 种'));
    g4.appendChild(h4);
    var bgTip = el('p', 'empty', '用真实 AI 资讯铺满画布当背景，纯底纹、无标签');
    bgTip.style.padding = '0 0 8px';
    g4.appendChild(bgTip);
    var prow = el('div', 'chiprow');
    var noneB = el('button', !bpc ? 'on' : '', '无');
    noneB.type = 'button';
    noneB.addEventListener('click', function () { App.setBgPattern(null); App.toast('已关闭信息底纹'); });
    prow.appendChild(noneB);
    (CV.BG_PATTERNS || []).forEach(function (bp) {
      var b = el('button', bpc === bp.id ? 'on' : '', bp.name);
      b.type = 'button';
      b.title = bp.name + ' · ' + bp.cols + ' 栏';
      b.addEventListener('click', function () { App.setBgPattern(bp.id); App.toast('背景底纹：' + bp.name, 'ok'); });
      prow.appendChild(b);
    });
    g4.appendChild(prow);
    p.appendChild(g4);

    var note = el('div', 'note');
    note.innerHTML = '纸纹由三张贴图叠加而成（纸纤维 / 颗粒 / 褶皱）。<b>纹理尺寸</b> 越小颗粒越细。';
    p.appendChild(note);
  }

  function bindAuxSwitches() {
    var pane = $('#paneCanvas');
    if (!pane || pane.__aux) return;
    pane.__aux = true;
    pane.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('[data-aux]') : null;
      if (!b) return;
      var k = b.dataset.aux;
      App.doc[k] = App.doc[k] || { on: true };
      App.doc[k].on = App.doc[k].on === false;
      App.apply(); App.commit();
      App.toast((k === 'snap' ? '吸附' : '参考线') + (App.doc[k].on ? '已开启' : '已关闭'));
    });
  }

  function syncCanvas() {
    setTimeout(function () { bindRangeFills(document); }, 0);
    var pane = $('#paneCanvas');
    var want = (CV.isSkillDoc && CV.isSkillDoc(App.doc)) ? 'skill' : 'layer';
    /* 同一引擎里换风格也要重建：纸纹这类分组是按风格配置挂载的 */
    if (pane && (pane.dataset.mode !== want || pane.dataset.style !== String(App.doc && App.doc.style))) {
      buildCanvasPane();
      return;
    }
    var d = App.doc;
    var sw = $('#paperSwitch');
    if (sw) sw.classList.toggle('on', !(d.paper && d.paper.on === false));
    var DEF = { opacity: 80, noise: 60, scale: 260 };
    var p = Object.assign({}, DEF, d.paper || {});
    [].forEach.call(document.querySelectorAll('#paneCanvas [data-aux]'), function (b) {
      var o = App.doc[b.dataset.aux] || {};
      b.classList.toggle('on', o.on !== false);
    });
    Object.keys(paperRefs).forEach(function (k) {
      var o = paperRefs[k];
      if (!o.r) return;
      if (document.activeElement === o.r) return;
      o.r.value = p[k];
      o.v.textContent = p[k] + o.unit;
      o.hint.textContent = p[k] + o.unit;
    });
  }

  /* ---------- 选中后的：对齐 / 网格排列 / 缩放 / 旋转 ---------- */
  var gCols = 'auto', gGap = 32;

  /* ---------- 圆阵工具（属性面板） ---------- */
  /* ---------- 雷达图编辑器（数据/颜色/字号全可改） ---------- */
  function radarTools(l) {
    var out = [];
    var c = l.radar || (l.radar = CV.radarDefault());
    var gb = el('div');

    c.axes.forEach(function (ax, i) {
      var row = el('div', 'field');
      /* 第一行：维度名 + 数值（可手输）+ 删除这一维 */
      var top = el('div');
      top.style.display = 'flex';
      top.style.gap = '6px';
      top.style.alignItems = 'center';
      var li = document.createElement('input');
      li.type = 'text'; li.value = ax.label;
      li.style.flex = '1';
      li.addEventListener('input', function () { ax.label = li.value; App.radarLive && App.radarLive(l); });
      li.addEventListener('change', function () { App.commit(); });
      var vi = document.createElement('input');
      vi.type = 'number'; vi.step = '0.01'; vi.value = ax.value;
      vi.style.width = '76px';
      vi.addEventListener('input', function () {
        ax.value = parseFloat(vi.value) || 0;
        if (sl) sl.value = ax.value;
        App.radarLive && App.radarLive(l);
      });
      vi.addEventListener('change', function () { App.commit(); });
      var del = el('button', 'btn sm', '×');
      del.type = 'button';
      del.title = '删掉这一维';
      del.style.width = '26px';
      del.addEventListener('click', function () {
        if ((c.axes || []).length <= 3) { App.toast('至少保留 3 个维度', 'err'); return; }
        c.axes.splice(i, 1);
        App.apply(); App.commit(); Panels.syncInspector();
      });
      top.appendChild(li); top.appendChild(vi); top.appendChild(del);
      row.appendChild(top);
      /* 第二行：数值滑杆（0..max） */
      var wr = el('div', 'slider');
      var sl = document.createElement('input');
      sl.type = 'range'; sl.min = 0; sl.max = c.max || 100; sl.step = 0.5; sl.value = ax.value;
      var vv = el('span', 'val', String(ax.value));
      sl.addEventListener('input', function () {
        ax.value = parseFloat(sl.value) || 0;
        vv.textContent = String(ax.value);
        vi.value = ax.value;
        App.radarLive && App.radarLive(l);
      });
      sl.addEventListener('change', function () { App.commit(); });
      wr.appendChild(sl); wr.appendChild(vv);
      row.appendChild(wr);
      gb.appendChild(row);
    });

    /* 维度增删 + 手绘质感 */
    var addRow = el('div');
    addRow.style.cssText = 'display:flex;gap:6px;margin:6px 0 2px';
    var addB = el('button', 'btn sm', '＋ 加一维');
    addB.type = 'button';
    addB.style.flex = '1';
    addB.addEventListener('click', function () {
      if ((c.axes || []).length >= 9) { App.toast('最多 9 维', 'err'); return; }
      c.axes.push({ label: '维度' + (c.axes.length + 1), value: Math.round((c.max || 100) * 0.6) });
      App.apply(); App.commit(); Panels.syncInspector();
    });
    addRow.appendChild(addB);
    var handWrap = el('label');
    handWrap.style.cssText = 'display:flex;align-items:center;gap:5px;font-size:11.5px';
    var handIn = document.createElement('input');
    handIn.type = 'checkbox'; handIn.checked = !!c.hand;
    handIn.addEventListener('change', function () { c.hand = handIn.checked; App.apply(); App.commit(); });
    handWrap.appendChild(handIn);
    handWrap.appendChild(el('span', null, '手绘质感'));
    addRow.appendChild(handWrap);
    gb.appendChild(addRow);

    var fm = el('div', 'field');
    fm.style.marginTop = '10px';
    var l1 = el('label'); l1.appendChild(el('span', null, '最大值'));
    fm.appendChild(l1);
    var mi = document.createElement('input');
    mi.type = 'number'; mi.min = '1'; mi.value = c.max;
    mi.style.width = '100%';
    mi.addEventListener('input', function () { c.max = parseFloat(mi.value) || 100; App.radarLive && App.radarLive(l); });
    mi.addEventListener('change', function () { App.commit(); });
    fm.appendChild(mi);
    gb.appendChild(fm);

    var cr = el('div', 'chiprow');
    cr.style.marginTop = '10px';
    [['线色', 'color'], ['填充', 'fill'], ['文字', 'labelColor']].forEach(function (o) {
      var wrap = el('div');
      wrap.style.textAlign = 'center';
      var ci = document.createElement('input');
      ci.type = 'color'; ci.value = c[o[1]] || '#000000';
      ci.addEventListener('input', function () {
        c[o[1]] = ci.value;
        if (o[1] === 'labelColor') c.valueColor = ci.value;
        App.radarLive && App.radarLive(l);
      });
      ci.addEventListener('change', function () { App.commit(); });
      wrap.appendChild(ci);
      var cap = el('span', 'hint', o[0]);
      cap.style.display = 'block';
      wrap.appendChild(cap);
      cr.appendChild(wrap);
    });
    gb.appendChild(cr);

    [['标签字号', 'labelSize', 12, 80], ['数值字号', 'valueSize', 12, 80]].forEach(function (o) {
      var f = el('div', 'field');
      f.style.marginTop = '10px';
      var lb = el('label');
      lb.appendChild(el('span', null, o[0]));
      var hv = el('span', 'hint', c[o[1]] + 'px');
      lb.appendChild(hv);
      f.appendChild(lb);
      var wr = el('div', 'slider');
      var r = document.createElement('input');
      r.type = 'range'; r.min = o[2]; r.max = o[3]; r.step = 1; r.value = c[o[1]];
      r.addEventListener('input', function () { hv.textContent = r.value + 'px'; c[o[1]] = parseInt(r.value, 10); App.radarLive && App.radarLive(l); });
      r.addEventListener('change', function () { App.commit(); });
      wr.appendChild(r);
      f.appendChild(wr);
      gb.appendChild(f);
    });

    out.push(group('雷达图数据', gb));
    return out;
  }

  /* 风格专属快捷区：按能力表决定显示什么（不同风格 → 不同面板） */
  function styleExtraTools() {
    var caps = (CV.styleCaps && CV.styleCaps(App.doc.style)) || {};
    if (caps.engine === 'skill') return null;
    var rows = [];
    var titleL = App.doc.layers.filter(function (l) { return l && l.role === 'title' && l.type === 'text'; })[0];
    if (titleL && (titleL.stroke || titleL.stroke2)) {
      rows.push(rowField('标题描边', slider(titleL.stroke || 0, 0, 30, 1, function (v) {
        titleL.stroke = v;
        var el2 = App.map[titleL.id];
        if (el2) CV.applyLayer(el2, titleL, App.doc);
      }, function (v) { return v + 'px'; }), '这套风格的字是描边字'));
    }
    if (caps.paper) {
      var pv = (App.doc.paper && App.doc.paper.opacity) || 80;
      rows.push(rowField('纸纹强度', slider(pv, 0, 100, 1, function (v) {
        App.doc.paper = App.doc.paper || {};
        App.doc.paper.on = true;
        App.doc.paper.opacity = v;
        App.apply();
      }, function (v) { return v + '%'; }), '这套风格带纸纹'));
    }
    if (caps.matrix) {
      var b = el('button', 'btn sm', '按枚数智能排布（' + caps.iconLayers + ' 枚）');
      b.type = 'button';
      b.style.width = '100%';
      b.addEventListener('click', function () { App.circleCluster('pattern'); App.apply(); App.commit(); });
      rows.push(rowField('圆阵', b, '图标与圆环一起重排并收进画布'));
    }
    if (caps.radar) {
      var rb = el('button', 'btn sm', '选中雷达图去改数据');
      rb.type = 'button';
      rb.style.width = '100%';
      rb.addEventListener('click', function () {
        var l = App.doc.layers.filter(function (x) { return x && x.type === 'radar'; })[0];
        if (l) { App.select(l.id); App.toast('已选中雷达图，下面可改维度与数值', 'ok'); }
      });
      rows.push(rowField('雷达', rb, '这套风格有多维度评分'));
    }
    if (!rows.length) return null;
    return group(caps.name + ' · 专属', rows);
  }

  /* 圆阵：数量 + 槽位（与「极简圆阵」同一套参数，图层风格也用这一套） */
  function matrixCountRow() {
    var icons = App.doc.layers.filter(function (l) { return l.type === 'icon' && !l.hidden; });
    var n = icons.length;
    var wrap = el('div', 'sk-count');
    var minus = el('button', 'btn sm', '−');
    minus.type = 'button';
    minus.addEventListener('click', function () { App.clusterSetCount(n - 1, { quiet: true }); App.commit(); Panels.syncInspector(); });
    var sl = slider(n, 1, 9, 1,
      function (v) { App.clusterSetCount(v, { quiet: true }); },
      function (v) { return v + ' 个'; },
      function () { App.commit(); if (window.Panels) Panels.syncInspector(); });
    var inp = sl.querySelector('input'), val = sl.querySelector('.val');
    if (inp) inp.style.flex = '1';
    var plus = el('button', 'btn sm', '＋');
    plus.type = 'button';
    plus.addEventListener('click', function () { App.clusterSetCount(n + 1, { quiet: true }); App.commit(); Panels.syncInspector(); });
    wrap.appendChild(minus);
    if (inp) wrap.appendChild(inp);
    if (val) wrap.appendChild(val);
    wrap.appendChild(plus);
    return rowField('图标数量', wrap, '含主图标 · 拖滑块或点 − / ＋');
  }

  function matrixChips() {
    var icons = App.doc.layers.filter(function (l) { return l.type === 'icon' && !l.hidden; });
    var wrap = el('div', 'sk-slots');
    icons.forEach(function (l) {
      var b = el('button', 'sk-slot' + (App.sel === l.id ? ' on' : ''));
      b.type = 'button';
      b.title = String(l.icon || '') + '（点选 · 右键删掉这一枚）';
      try {
        var img = document.createElement('img');
        img.src = CV.iconSrc(l.icon);
        b.appendChild(img);
      } catch (e) { b.textContent = '◉'; }
      b.addEventListener('click', function () { App.select(l.id); });
      b.addEventListener('contextmenu', function (e) { e.preventDefault(); App.clusterRemove(l.id); });
      wrap.appendChild(b);
    });
    var add = el('button', 'sk-slot sk-slot-add');
    add.type = 'button';
    add.textContent = '+';
    add.title = '再加一枚';
    add.addEventListener('click', function () { App.clusterSetCount(icons.length + 1); });
    wrap.appendChild(add);
    return rowField('圆阵图标', wrap, '点一枚就选中它；右键删；＋ 加一枚');
  }

  function clusterTools() {
    var out = [];
    var c = App.__cluster;
    var gb = el('div');
    if (App.doc.layers.some(function (l) { return l.type === 'icon' && !l.hidden; })) {
      gb.appendChild(matrixCountRow());
      gb.appendChild(matrixChips());
    }
    var tipn = el('p', 'empty', c ? ('当前 ' + c.cols + ' × ' + c.rows + '，直径 ' + Math.round(c.d) + 'px') : '先选图标，点一个网格即可排布');
    tipn.style.padding = '0 0 8px';
    gb.appendChild(tipn);

    var gr = el('div', 'chiprow');
    App.CLUSTER_GRIDS.forEach(function (g) {
      var on = c && c.cols === g[0] && c.rows === g[1];
      var b = el('button', on ? 'on' : '', g[0] + '×' + g[1]);
      b.type = 'button';
      b.addEventListener('click', function () { App.circleCluster(g); });
      gr.appendChild(b);
    });
    var au = el('button', '', '自动');
    au.type = 'button';
    au.addEventListener('click', function () { App.circleCluster('auto'); });
    gr.appendChild(au);
    gb.appendChild(gr);

    /* 更多排布：按枚数套用 cover-studio 的几何（三角 / 2-1-2 / 3-1-3 / 3-2-3） */
    var gsub = el('div', 'group');
    var hsub = el('div', 'group-h');
    var tsub = el('span', 'group-t', '更多排布');
    hsub.appendChild(tsub);
    gsub.appendChild(hsub);
    var nIcon = App.multi && App.multi.length ? App.multi.length : (App.doc.layers.filter(function (l) { return l.type === 'icon'; }).length || 0);
    var nm = (function (n) {
      return n <= 1 ? '单枚' : n === 2 ? '横排 2' : n === 3 ? '等边三角' : n === 4 ? '2×2' : n === 5 ? '2-1-2' :
        n === 6 ? '2×3' : n === 7 ? '3-1-3' : n === 8 ? '3-2-3' : '3×3 方阵';
    })(Math.min(9, nIcon));
    var tsub2 = el('p', 'empty', '当前 ' + Math.min(9, nIcon) + ' 枚 → ' + nm + '（三角形/错位排法，比网格更像手排）');
    tsub2.style.padding = '0 0 8px';
    gsub.appendChild(tsub2);
    var bsub = el('button', 'btn', '按枚数智能排布');
    bsub.type = 'button';
    bsub.style.width = '100%';
    bsub.style.justifyContent = 'center';
    bsub.addEventListener('click', function () { App.circleCluster('pattern'); });
    gsub.appendChild(bsub);
    gb.appendChild(gsub);

    [['圆间距', 0, 30, App.__ringOpts.gap, '%', function (v) { App.clusterGapLive(v); }, function () { App.__ringOpts.gap = +this.value; App.commit(); }],
     ['整体缩放', 40, 200, 100, '%', function (v) { App.clusterScale(v); }, function () { App.commit(); }],
     ['整体旋转', -180, 180, 0, '°', function (v) { App.clusterRotate(v); }, function () { App.commit(); }]
    ].forEach(function (o) {
      var f = el('div', 'field');
      f.style.marginTop = '10px';
      var lb = el('label');
      lb.appendChild(el('span', null, o[0]));
      var hv = el('span', 'hint', o[3] + o[4]);
      lb.appendChild(hv);
      f.appendChild(lb);
      var wr = el('div', 'slider');
      var r = document.createElement('input');
      r.type = 'range'; r.min = o[1]; r.max = o[2]; r.step = 1; r.value = o[3];
      r.addEventListener('input', function () { hv.textContent = r.value + o[4]; o[5](parseInt(r.value, 10)); });
      r.addEventListener('change', function () { hv.textContent = r.value + o[4]; (o[6] || function () { App.commit(); }).call(r); if (window.Panels) Panels.syncInspector(); });
      wr.appendChild(r);
      f.appendChild(wr);
      gb.appendChild(f);
    });

    var tl = el('div', 'toggleline');
    tl.appendChild(el('span', null, '按品牌色描边'));
    var sw = el('button', App.__ringOpts.brand ? 'switch on' : 'switch');
    sw.type = 'button';
    sw.addEventListener('click', function () {
      App.__ringOpts.brand = !App.__ringOpts.brand;
      sw.classList.toggle('on', App.__ringOpts.brand);
      if (App.__cluster) App.circleCluster([App.__cluster.cols, App.__cluster.rows]);
    });
    tl.appendChild(sw);
    gb.appendChild(tl);
    out.push(group('圆阵', gb));
    return out;
  }

  function selectionTools(l) {
    var out = [];

    var ag = el('div');
    var row1 = el('div', 'toolgrid');
    [['左对齐', 'l'], ['水平居中', 'hc'], ['右对齐', 'r'],
    ['顶对齐', 't'], ['垂直居中', 'vc'], ['底对齐', 'b']].forEach(function (o) {
      var b = el('button', null, o[0]); b.type = 'button';
      b.dataset.act = 'align:' + o[1];
      row1.appendChild(b);
    });
    ag.appendChild(row1);
    var row2 = el('div', 'toolgrid');
    row2.style.marginTop = '4px';
    [['横向分布', 'h'], ['纵向分布', 'v']].forEach(function (o) {
      var b = el('button', null, o[0]); b.type = 'button';
      b.dataset.act = 'dist:' + o[1];
      row2.appendChild(b);
    });
    var all = el('button', null, '全选元素'); all.type = 'button';
    all.dataset.act = 'selectAll';
    row2.appendChild(all);
    ag.appendChild(row2);
    out.push(group('对齐', ag));

    var gb = el('div');
    var n1 = el('div', 'note');
    n1.textContent = '把图标整齐排成网格，自动居中（选中的非图标图层会自动跳过）';
    n1.style.marginBottom = '8px';
    gb.appendChild(n1);
    var f1 = el('div', 'field');
    var lb1 = el('label'); lb1.appendChild(el('span', null, '列数'));
    f1.appendChild(lb1);
    var cr = el('div', 'chiprow');
    ['2', '3', '4', '5', '6', '自动'].forEach(function (n) {
      var val = n === '自动' ? 'auto' : n;
      var b = el('button', gCols === val ? 'on' : '', n);
      b.type = 'button';
      b.dataset.cols = val;
      b.dataset.act = 'gridcols:' + val;
      b.title = '点一下就重排';
      cr.appendChild(b);
    });
    f1.appendChild(cr);
    gb.appendChild(f1);
    var f2 = el('div', 'field');
    var lb2 = el('label');
    lb2.appendChild(el('span', null, '间距'));
    var hint2 = el('span', 'hint', gGap + 'px');
    lb2.appendChild(hint2);
    f2.appendChild(lb2);
    var wrap2 = el('div', 'slider');
    var r2 = document.createElement('input');
    r2.type = 'range'; r2.min = 0; r2.max = 120; r2.step = 1; r2.value = gGap;
    var v2 = el('span', 'val', gGap + 'px');
    r2.addEventListener('input', function () { gGap = parseInt(r2.value, 10); v2.textContent = gGap + 'px'; hint2.textContent = gGap + 'px'; App.gridLive(gCols, gGap); });
    r2.addEventListener('change', function () { App.gridArrange(gCols, gGap); });
    wrap2.appendChild(r2); wrap2.appendChild(v2);
    f2.appendChild(wrap2);
    gb.appendChild(f2);
    var tip = el('p', 'empty', '点列数立即重排（只作用于图标）');
    tip.style.padding = '4px 0 0';
    gb.appendChild(tip);
    out.push(group('网格排列', gb));

    var sb = el('div');
    var c5 = el('div', 'chiprow');
    [0.5, 0.75, 1.25, 1.5, 2].forEach(function (k) {
      var b = el('button', null, '×' + k); b.type = 'button';
      b.dataset.act = 'scale:' + k;
      c5.appendChild(b);
    });
    sb.appendChild(c5);
    var f3 = el('div', 'field');
    f3.style.marginTop = '8px';
    var lb3 = el('label');
    lb3.appendChild(el('span', null, '缩放到'));
    var h3 = el('span', 'hint', '100%');
    lb3.appendChild(h3);
    f3.appendChild(lb3);
    var wrap3 = el('div', 'slider');
    var r3 = document.createElement('input');
    r3.type = 'range'; r3.min = 20; r3.max = 200; r3.step = 1; r3.value = 100;
    var v3 = el('span', 'val', '100%');
    r3.addEventListener('pointerdown', function () { App.__scaleBase = null; });
    r3.addEventListener('input', function () {
      v3.textContent = r3.value + '%'; h3.textContent = r3.value + '%';
      App.scaleSelTo(parseInt(r3.value, 10));
    });
    r3.addEventListener('change', function () {
      App.commit(); App.__scaleBase = null;
      r3.value = 100; v3.textContent = '100%'; h3.textContent = '100%';
    });
    wrap3.appendChild(r3); wrap3.appendChild(v3);
    f3.appendChild(wrap3);
    sb.appendChild(f3);
    out.push(group('整体缩放', sb));

    var rb = el('div');
    var c6 = el('div', 'chiprow');
    [-90, -45, -15, 15, 45, 90].forEach(function (d) {
      var b = el('button', null, (d > 0 ? '+' : '') + d + '°'); b.type = 'button';
      b.dataset.act = 'rotadd:' + d;
      c6.appendChild(b);
    });
    rb.appendChild(c6);
    var f4 = el('div', 'field');
    f4.style.marginTop = '8px';
    var lb4 = el('label');
    lb4.appendChild(el('span', null, '旋转到'));
    var h4 = el('span', 'hint', Math.round(l.rot || 0) + '°');
    lb4.appendChild(h4);
    f4.appendChild(lb4);
    var wrap4 = el('div', 'slider');
    var r4 = document.createElement('input');
    r4.type = 'range'; r4.min = -180; r4.max = 180; r4.step = 1; r4.value = Math.round(l.rot || 0);
    var v4 = el('span', 'val', Math.round(l.rot || 0) + '°');
    r4.addEventListener('input', function () {
      v4.textContent = r4.value + '°'; h4.textContent = r4.value + '°';
      App.rotateLive(parseFloat(r4.value));       /* 只改 transform，跟手 */
    });
    r4.addEventListener('change', function () {
      App.commit();                                /* 松手才落盘 */
      if (window.Panels) Panels.syncInspector();
    });
    wrap4.appendChild(r4); wrap4.appendChild(v4);
    f4.appendChild(wrap4);
    rb.appendChild(f4);
    out.push(group('整体旋转', rb));
    return out;
  }

  /* 滑块填充色：把 --p 写成 0-100% */
  function syncRangeFill(r) {
    var mn = parseFloat(r.min || 0), mx = parseFloat(r.max || 100);
    var p = ((parseFloat(r.value || 0) - mn) / (mx - mn)) * 100;
    r.style.setProperty('--p', p.toFixed(1) + '%');
  }
  function bindRangeFills(root) {
    [].forEach.call((root || document).querySelectorAll('input[type=range]'), function (r) {
      if (!r.__fill) {
        r.__fill = true;
        r.addEventListener('input', function () { syncRangeFill(r); });
      }
      syncRangeFill(r);
    });
  }
  window.bindRangeFills = bindRangeFills;

  /* ---------- 属性面板：事件委托（重绘也不会丢 handler） ---------- */
  function mountPanelDelegation() {
    var pane = $('#paneProps');
    if (!pane || pane.__bound) return;
    pane.__bound = true;
    pane.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('[data-act]') : null;
      if (!b) return;
      var act = b.dataset.act;
      if (act === 'selectAll') { App.selectAll(); return; }
      if (act === 'gridcols:') { return; }
      if (act.indexOf('gridcols:') === 0) { gCols = act.slice(9); App.gridArrange(gCols, gGap); return; }
      if (act === 'grid') { App.gridArrange(gCols, gGap); return; }
      if (act.indexOf('align:') === 0) { App.align(act.slice(6)); return; }
      if (act.indexOf('dist:') === 0) { App.distribute(act.slice(5)); return; }
      if (act.indexOf('scale:') === 0) {
        var k = parseFloat(act.slice(6));
        App.__scaleBase = null; App.scaleSelTo(k * 100); App.__scaleBase = null; App.commit();
        return;
      }
      if (act.indexOf('rotadd:') === 0) { App.rotateAdd(parseFloat(act.slice(7))); return; }
    });
  }

  /* ---------- 检查器 ---------- */
  /* ---------- skills 版式（press / swiss）：字段直接对真源 ---------- */
  /* ---------- 底纹缩略图 ---------- */
  var BGS = ['17-skeuomorphism', '16-flat', '26-editorial', '25-nordic', '09-memphis',
    '14-neumorphism', '28-mono', '29-grid', '06-artnouveau', '18-material'];
  function bgSwatches(sk) {
    var wrap = el('div', 'sk-bgs');
    /* 空白：不铺底纹，只留画布纸色 */
    var blank = el('button', 'sk-bg sk-bg-blank' + ((sk.bg === 'blank' || !sk.bg) ? ' on' : ''));
    blank.type = 'button';
    blank.title = '空白（不铺底纹，只留纸色）';
    blank.addEventListener('click', function () {
      CV.skSet('bg', 'blank');
      App.commit();
      if (window.Panels) Panels.syncInspector();
    });
    wrap.appendChild(blank);
    BGS.forEach(function (name) {
      var b = el('button', 'sk-bg' + (sk.bg === name ? ' on' : ''));
      b.type = 'button';
      b.title = name;
      b.style.backgroundImage = 'url(assets/backgrounds/thumbs/' + name + '.webp)';
      b.addEventListener('click', function () {
        CV.skSet('bg', name);
        App.commit();
        if (window.Panels) Panels.syncInspector();
      });
      wrap.appendChild(b);
    });
    return wrap;
  }

  /* ---------- 图标槽位（主图标 + 圆阵） ---------- */
  function iconChip(path, label, active, onClick, onRemove) {
    var b = el('button', 'sk-slot' + (active ? ' on' : ''));
    b.type = 'button';
    b.title = label + (onRemove ? '（右键删除）' : '');
    var img = document.createElement('img');
    img.src = CV.iconSrc(CV.fromSkillIcon(path));
    img.alt = '';
    b.appendChild(img);
    b.addEventListener('click', onClick);
    if (onRemove) b.addEventListener('contextmenu', function (e) { e.preventDefault(); onRemove(); });
    return b;
  }

  function iconSlots(sk) {
    var wrap = el('div', 'sk-slots');
    /* 主图标 */
    wrap.appendChild(iconChip(sk.icon, '主图标：' + String(sk.icon || ''), App.iconSlot === 'hero', function () {
      App.iconSlot = 'hero'; Panels.syncInspector();
      App.toast('已选中「主图标」，去左侧图标库点一个', '');
    }));
    if (sk.layout === 'swiss') {
      (sk.icons || []).forEach(function (p, i) {
        if (!p) return;
        wrap.appendChild(iconChip(p, p, App.iconSlot === i, function () {
          App.iconSlot = i; Panels.syncInspector();
          App.toast('已选中圆阵第 ' + (i + 2) + ' 位，去左侧图标库点一个', '');
        }, function () {
          App.doc.skill.icons.splice(i, 1);
          App.doc.skill.iconCount = '';
          if (App.iconSlot === i) App.iconSlot = null;
          App.apply(); App.commit(); Panels.syncInspector();
        }));
      });
      var plus = el('button', 'sk-slot sk-slot-add');
      plus.type = 'button';
      plus.textContent = '+';
      plus.title = '加一个圆阵图标（自动挑一个还没用过的）';
      plus.addEventListener('click', function () {
        var used = [App.doc.skill.icon].concat(App.doc.skill.icons || []);
        var pool = ['OpenAI/OpenAI/symbol-color', 'Anthropic/Claude/symbol-color', 'Google/Gemini/symbol-color',
          'DeepSeek/DeepSeek/symbol-color', '月之暗面/Kimi/symbol-color', 'MiniMax/MiniMax/symbol-color',
          '智谱 AI/智谱 AI/symbol-color', 'xAI/Grok/symbol-color', '阿里通义/Qwen/appicon'];
        var pick = null;
        for (var i = 0; i < pool.length; i++) if (used.indexOf(pool[i]) < 0) { pick = pool[i]; break; }
        if (!pick) { App.toast('圆阵最多 9 个', 'err'); return; }
        App.doc.skill.icons = (App.doc.skill.icons || []).concat([pick]);
        App.doc.skill.iconCount = '';
        App.apply(); App.commit(); Panels.syncInspector();
      });
      wrap.appendChild(plus);
    }
    return wrap;
  }

  /* ---------- duo（双图标报纸）面板控件 ---------- */
  var DUO_TUNE_DEF = { iconH: .34, iconMaxW: .24, gapK: 1.55, strokeFront: .16, strokeHalo: .10 };

  function duoIconSlots(sk) {
    var wrap = el('div', 'sk-slots');
    [['a', '上组'], ['b', '下组']].forEach(function (sd) {
      var side = sd[0], nm = sd[1];
      var slot = 'duo' + (side === 'b' ? 'B' : 'A');
      var cur = (sk[side] && sk[side].icon) || sk.icon;
      wrap.appendChild(iconChip(cur, nm + '大图标：' + String(cur || ''), App.iconSlot === slot, function () {
        App.iconSlot = slot;
        Panels.syncInspector();
        switchTab('icons', false);
        renderIconTarget();
        App.toast('已选中「' + nm + '大图标」，在左侧图标库点一个即可替换', '');
      }));
    });
    return wrap;
  }

  function duoLinesInput(sk, side) {
    var ta = document.createElement('textarea');
    ta.className = 'input'; ta.rows = 2;
    ta.value = CV.duoLines(sk[side]).join('\n');
    ta.addEventListener('input', function () { CV.skSetDuo(side, ta.value); });
    ta.addEventListener('change', function () { App.commit(); });
    return ta;
  }

  /* 版式颜色：写 sk.tune 的某个键，空 = 回真源默认 */
  function tuneColorCtl(sk, key, def) {
    var t = sk.tune || {};
    var cur = t[key] || def;
    var inp = document.createElement('input');
    inp.type = 'color';
    inp.value = cur;
    inp.style.cssText = 'width:44px;height:28px;padding:0;border:1px solid var(--border);border-radius:6px;background:none';
    inp.title = def;
    inp.addEventListener('input', function () { CV.skSetTune(key, inp.value); });
    inp.addEventListener('change', function () { CV.skSetTune(key, inp.value, true); });
    var btn = el('button', 'btn sm', '复位');
    btn.type = 'button';
    btn.addEventListener('click', function () { CV.skSetTune(key, '', true); });
    var wrap = el('div', 'row');
    wrap.style.cssText = 'display:flex;gap:6px;align-items:center';
    wrap.appendChild(inp); wrap.appendChild(btn);
    return wrap;
  }

  /* 期号来源：手动（与日期独立，默认）/ 跟随日期 */
  function issueFollowCtl(sk) {
    var cur = (sk.issueFollow === true) ? 'follow' : 'manual';
    return seg([{ v: 'manual', t: '手动' }, { v: 'follow', t: '跟随日期' }], cur, function (v) {
      CV.skSet('issueFollow', v === 'follow', true);
      if (v === 'manual' && !sk.issue) CV.skSet('issue', String(CV.issueFor(sk.date)), true);
      App.commit();
      Panels.syncInspector();
    });
  }

  /* 行距：press/swiss/duo 通用倍率，默认 100% = 真源 */
  function lineHCtl(sk) {
    var cur = (sk.lineH != null && sk.lineH !== '') ? Number(sk.lineH) : 1;
    return slider(cur, .6, 2, .01, function (v) { CV.skSet('lineH', v); },
      function (v) { return Math.round(v * 100) + '%'; },
      function (v) { App.commit(); });
  }

  /* 底纹浓度：写 doc.skill.bgOpacity（0.15–1），默认 1 = 原样 */
  function bgOpacityCtl(sk) {
    var cur = (sk.bgOpacity != null && sk.bgOpacity !== '') ? Number(sk.bgOpacity) : 1;
    return slider(cur, .15, 1, .01, function (v) { CV.skSet('bgOpacity', v); },
      function (v) { return Math.round(v * 100) + '%'; },
      function (v) { App.commit(); });
  }

  /* 折行方式：照排 / 自动 */
  function duoTuneSeg(sk) {
    var t = sk.tune || {};
    var cur = t.wrap === 'auto' ? 'auto' : 'never';
    return seg([{ v: 'never', t: '照排' }, { v: 'auto', t: '自动折行' }], cur, function (v) {
      CV.skSetTune('wrap', v, true);
      App.commit();
      Panels.syncInspector();
    });
  }

  function duoTuneCtl(sk, key, min, max, step) {
    var t = sk.tune || {};
    var cur = (t[key] != null) ? Number(t[key]) : DUO_TUNE_DEF[key];
    return slider(cur, min, max, step, function (v) { CV.skSetTune(key, v); },
      function (v) { return Math.round(v * 100) / 100 + ''; },
      function (v) { CV.skSetTune(key, v, true); App.commit(); });
  }

  /* 数量：滑块 + − / + 三个入口 */
  /* 图标数量：与「缩放」同款——整条滑杆 + 右侧数值，没有 −/＋。
     9 档若用 step=1，拇指只在 9 个点之间跳，手感就是「一格一格卡」；
     这里 step=0.1 让拇指连续滑动，取整才是真正枚数。 */
  function iconCountCtl(sk) {
    var cur = effIconCount(sk);
    return slider(cur, 1, 9, 0.1, function (v) {
      var n = Math.max(1, Math.min(9, Math.round(v)));
      if (App.doc.skill.iconCount !== n) App.doc.skill.iconCount = n;   /* 拖动中只记数字，不重排 */
    }, function (v) { return Math.round(v) + ' 个'; }, function (v) {
      var n = Math.max(1, Math.min(9, Math.round(v)));
      CV.skSet('iconCount', n, true);                                   /* 松手才重排一次 */
      App.commit();
      Panels.syncInspector();
    });
  }
  /* 选中块的缩放 */
  function scaleCtl() {
    var key = (CV.skolSel && CV.skolSel.key) || null;
    if (!key) return el('div', 'note', '先在画布上点一块（或拖它的角）');
    var cur = CV.skScaleGet(key);
    var sl = slider(Math.round(cur * 100), 20, 300, 5, function (v) {
      App.doc.skill.scale = App.doc.skill.scale || {};
      if (Math.abs(v / 100 - 1) < 0.01) delete App.doc.skill.scale[key];
      else App.doc.skill.scale[key] = v / 100;
      var el2 = CV.skillEl(key);
      if (el2) {
        el2.style.transformOrigin = 'center center';
        el2.style.scale = Math.abs(v / 100 - 1) < 0.01 ? '' : String(v / 100);
      }
      if (App.drawSel) App.drawSel();
    }, function (v) { return v + '%'; });
    var inp = sl.querySelector('input');
    if (inp) inp.addEventListener('change', function () { App.pushHist(); App.commit(); });
    return sl;
  }

  function alignBar() {
    var wrap = el('div', 'sk-align');
    [['cx', '水平居中'], ['left', '贴左'], ['right', '贴右'],
     ['cy', '垂直居中'], ['top', '贴顶'], ['bottom', '贴底']].forEach(function (o) {
      var b = el('button', 'btn sm', o[1]);
      b.type = 'button';
      b.addEventListener('click', function () {
        var k = (CV.skolSel && CV.skolSel.key) || null;
        if (!k) { App.toast('先在画布上点选一块，再对齐', ''); return; }
        CV.skAlign(k, o[0]);
        App.toast('已' + o[1], 'ok');
      });
      wrap.appendChild(b);
    });
    return wrap;
  }

  /* 「日期跟随今天」开关：默认开；关掉＝锁定当前日期 */
  function followTodayCtl(sk) {
    var wrap = el('div');
    wrap.style.cssText = 'display:flex;align-items:center;gap:8px';
    var lab = el('label');
    lab.style.cssText = 'display:flex;align-items:center;gap:5px;font-size:12px;cursor:pointer';
    var cb = document.createElement('input');
    cb.type = 'checkbox';
    cb.checked = !sk.dateLock;
    cb.addEventListener('change', function () {
      App.doc.skill.dateLock = !cb.checked;
      if (cb.checked && App.refreshIssueDate) App.refreshIssueDate(true);
      App.apply(); App.commit(); Panels.syncInspector();
      App.toast(cb.checked ? '日期跟随今天' : '已锁定 ' + (App.doc.skill.date || ''), 'ok');
    });
    lab.appendChild(cb);
    lab.appendChild(el('span', null, '跟随今天'));
    wrap.appendChild(lab);
    var now = el('span', 'val', CV.todayStr());
    wrap.appendChild(now);
    return wrap;
  }

  function effIconCount(sk) {
    if (sk.iconCount !== '' && sk.iconCount !== undefined && sk.iconCount !== null) return Math.max(1, Math.min(9, Number(sk.iconCount)));
    return Math.max(1, Math.min(9, ((sk.icons || []).length) + 1));
  }

  function skillPane() {
    var sk = App.doc.skill || {};
    var out = el('div');
    var put = function (k, v) { CV.skSet(k, v); };
    var putHard = function (k, v) { CV.skSet(k, v); App.commit(); };

    var ta = document.createElement('textarea');
    ta.className = 'input'; ta.rows = 2; ta.value = String(skBug(sk.title));
    ta.addEventListener('input', function () { put('title', ta.value); });
    ta.addEventListener('change', function () { App.commit(); });

    var bs = bgSwatches(sk);
    var icb = iconSlots(sk);

    var reset = el('button', 'btn sm', '把这张图所有手动位移复位');
    reset.type = 'button';
    reset.addEventListener('click', function () {
      App.doc.skill.off = {};
      App.apply(); App.commit();
      App.toast('已复位', 'ok');
    });

    var LAYOUT_NAME = { press: '报纸头版 press', swiss: '极简圆阵 swiss', duo: '双图标报纸 duo' };
    var rows;
    if (sk.layout === 'duo') {
      var tuneReset = el('button', 'btn sm', '版式参数复位');
      tuneReset.type = 'button';
      tuneReset.addEventListener('click', function () {
        App.doc.skill.tune = {};
        App.apply(); App.commit();
        Panels.syncInspector();
        App.toast('已复位到真源默认值', 'ok');
      });
      rows = [
        rowField('上组标题', duoLinesInput(sk, 'a'), '一行一句 · 最多 3 行 · 双击画布也能改'),
        rowField('上组大图标', duoIconSlots(sk), '点槽位 → 去左侧图标库点一个'),
        rowField('下组标题', duoLinesInput(sk, 'b'), '一行一句 · 最多 3 行'),
        rowField('下组大图标', duoIconSlots(sk), '点槽位 → 去左侧图标库点一个'),
        rowField('日期', input(sk.date, function (v) { put('date', v); }), 'YYYY-MM-DD · 左上橙色票据'),
        rowField('期号来源', issueFollowCtl(sk), '手动：改日期不动期号（默认）；跟随：日期一变期号一起翻'),
        rowField('这期日期', followTodayCtl(sk), sk.dateLock ? '已锁定，不会跟着明天变' : '默认跟随今天（跨零点自动翻页）'),
        rowField('报头', input(sk.header, function (v) { put('header', v); }), '留空 = 自动'),
        rowField('底纹', bs, '10 张信息底纹 · 点缩略图即换'),
        rowField('底纹浓度', bgOpacityCtl(sk), '默认 100%（底纹原样铺满）· 嫌抢字可以调低'),
        rowField('折行方式', duoTuneSeg(sk), '照排：你给几行就几行；自动：一行装不下才折两行'),
        rowField('图标大小', duoTuneCtl(sk, 'iconH', .18, .52, .01), '占画幅高度的比例 · 默认 34%'),
        rowField('图标最大宽', duoTuneCtl(sk, 'iconMaxW', .12, .40, .01), '防止长标题把图标挤扁 · 默认 24%'),
        rowField('行距', lineHCtl(sk), '组内各行的距离 · 100% = 真源 · 也可只调这一组'),
        rowField('标题黑描边', duoTuneCtl(sk, 'strokeFront', 0, .40, .01), '黄字外侧的黑边 · 默认 16%'),
        rowField('外圈白描边', duoTuneCtl(sk, 'strokeHalo', 0, .30, .01), '黑边外侧的留白 · 默认 10%'),
        rowField('标题字色', tuneColorCtl(sk, 'fill', '#ffc21a'), '黄字 / 白字都在这里改'),
        rowField('黑边颜色', tuneColorCtl(sk, 'strokeFrontColor', '#151515'), '内层描边颜色 · 白字黑边 = 白字 + 黑边'),
        rowField('白边颜色', tuneColorCtl(sk, 'strokeHaloColor', '#ffffff'), '外圈描边颜色'),
        rowField('缩放（选中块）', scaleCtl(), '拖角也能缩放 · 双击标签复位'),
        rowField('对齐画布', alignBar(), '先点一块再对齐'),
        tuneReset,
        reset
      ];
    } else {
      rows = [
        rowField('主标题', ta, '一行一句 · press 主标题 / swiss 取第二行当产品名'),
        rowField('品牌名', input(sk.brand, function (v) { put('brand', v); }), 'swiss 左侧大字'),
        rowField('产品名', input(sk.product, function (v) { put('product', v); }), 'swiss 品牌色第二行'),
        rowField('日期', input(sk.date, function (v) { put('date', v); }), 'YYYY-MM-DD'),
        rowField('期号', num(sk.issue, function (v) { put('issue', v); }), '留空 = 按日期推算 · 现在 ' + CV.resolveIssue(sk)),
        rowField('期号来源', issueFollowCtl(sk), '手动：改日期不动期号（默认）；跟随：日期一变期号一起翻'),
        rowField('这期日期', followTodayCtl(sk), sk.dateLock ? '已锁定，不会跟着明天变' : '默认跟随今天（跨零点自动翻页）'),
        rowField('报头', input(sk.header, function (v) { put('header', v); }), '留空 = 自动'),
        rowField('副标行', input(sk.kicker, function (v) { put('kicker', v); }), '圆阵左下'),

        rowField('底纹', bs, '10 张信息底纹 · 点缩略图即换'),
        rowField('底纹浓度', bgOpacityCtl(sk), '默认 100% · 嫌抢字可以调低'),
        rowField('行距', lineHCtl(sk), '标题各行之间的距离 · 100% = 真源'),
        rowField('标题字色', tuneColorCtl(sk, 'fill', '#ffc21a'), '黄字 / 白字都在这里改'),
        rowField('黑边颜色', tuneColorCtl(sk, 'strokeFrontColor', '#151515'), '内层描边颜色 · 白字黑边 = 白字 + 黑边'),
        rowField('白边颜色', tuneColorCtl(sk, 'strokeHaloColor', '#ffffff'), '外圈描边颜色'),
        rowField('图标数量', iconCountCtl(sk), '拖滑块或点 − / + · 右键圆阵里的图标可单独删'),
        rowField('圆阵图标', iconSlots(sk), '点槽位 → 去左侧图标库点一个；右键删掉这一枚'),
        rowField('缩放（选中块）', scaleCtl(), '拖角也能缩放 · 双击标签复位'),
        rowField(sk.layout === 'swiss' ? '图标（主 + 圆阵）' : '主图标', icb, '点槽位 → 去左侧图标库点一个'),
        rowField('对齐画布', alignBar(), '先点一块再对齐'),
        reset
      ];
    }
    out.appendChild(group('skills · ' + (LAYOUT_NAME[sk.layout] || '报纸头版 press'), rows));

    var note = el('div', 'note');
    note.innerHTML = '<b>这一套就是 skills 真源</b>：几何、字号、描边、圆阵全部由 cover-studio 的渲染器算，' +
      '站点只提供编辑。拖拽会额外叠一个位移；双击文字可改词。';
    out.appendChild(note);
    return out;
  }
  function skBug(v) { return v == null ? '' : String(v); }

  /* 面板重建时保住正在编辑的输入框：按 data-f 复原焦点与光标位置 */
  function captureFocus(p) {
    var a = document.activeElement;
    if (!a || !p.contains(a) || !a.dataset || !a.dataset.f) return null;
    var ins = (a.tagName === 'INPUT' || a.tagName === 'TEXTAREA');
    return { f: a.dataset.f, s: ins ? a.selectionStart : null, e: ins ? a.selectionEnd : null, scroll: ins ? a.scrollTop : 0 };
  }
  function restoreFocus(p, st) {
    if (!st) return false;
    var n = p.querySelector('[data-f="' + String(st.f).replace(/"/g, '\\"') + '"]');
    if (!n) return false;
    n.focus();
    try {
      if (st.s != null && n.setSelectionRange) n.setSelectionRange(st.s, st.e == null ? st.s : st.e);
      if (st.scroll) n.scrollTop = st.scroll;
    } catch (e) { }
    return true;
  }

  function syncInspector() {
    setTimeout(function () { bindRangeFills(document); }, 0);
    var p = $('#paneProps');
    if (!p) return;
    var keep = captureFocus(p);
    p.innerHTML = '';
    if (CV.isSkillDoc && CV.isSkillDoc(App.doc)) { p.appendChild(skillPane()); if (keep) restoreFocus(p, keep); return; }
    var l = App.selLayer();
    if (!l) {
      p.appendChild(group('画布', [
        el('p', 'empty', '点画布上的元素开始编辑；双击文字直接改。')
      ]));
      var mk = el('div', 'note');
      mk.innerHTML = '<b>快捷键</b>：方向键微调 · Shift+方向 10px · Ctrl+Z 撤销 · Ctrl+D 复制 · Ctrl+S 出图 · [ ] 调字号 · Esc 取消选择';
      p.appendChild(mk);
      var ex0 = styleExtraTools();
      if (ex0) p.appendChild(ex0);
      /* 未选中时：圆阵参数放最前（和极简圆阵一致），再是对齐与网格 */
      clusterTools().forEach(function (g) { p.appendChild(g); });
      selectionTools({ rot: 0 }).forEach(function (g) { p.appendChild(g); });
      if (l && l.type === 'radar') radarTools(l).forEach(function (g) { p.appendChild(g); });
      if (keep) restoreFocus(p, keep);
      return;
    }
    var patch = function (o) {
      App.suppress = true;
      App.updateSel(o);
      App.suppress = false;
    };
    var live = function (o) {
      for (var k in o) l[k] = o[k];
      var e = App.map[l.id];
      if (e) CV.applyLayer(e, l, App.doc);
      App.suppress = true;
      App.apply();
      App.suppress = false;
    };

    if (l.type === 'text') {
      var ta = document.createElement('textarea');
      ta.className = 'input'; ta.rows = 3; ta.value = l.text;
      ta.addEventListener('input', function () { l.text = ta.value; var e = App.map[l.id]; if (e) e.innerHTML = CV.rich(ta.value); live({ text: ta.value }); });
      ta.addEventListener('change', function () { App.commit(); });
      var goEdit = el('button', 'btn sm', '在画布上编辑（Enter）');
      goEdit.style.marginBottom = '8px';
      goEdit.addEventListener('click', function () { App.editSel(); });
      p.appendChild(rowField('文本', ta, '\\n 换行 · [[高亮]]'));
      p.appendChild(goEdit);

      var ff = el('select', 'input');
      [['heavy', '黑体 Heavy'], ['bold', '黑体 Bold'], ['puhui', '阿里普惠'], ['bahn', 'Bahnschrift'], ['impact', 'Impact'], ['black', 'Arial Black']].forEach(function (o) {
        var op = document.createElement('option');
        op.value = o[0]; op.textContent = o[1];
        if (o[0] === l.font) op.selected = true;
        ff.appendChild(op);
      });
      ff.addEventListener('change', function () { patch({ font: ff.value }); });
      p.appendChild(rowField('字体', ff));

      p.appendChild(rowField('字号', slider(l.size, 8, 220, 1, function (v) { live({ size: v }); }, function (v) { return Math.round(v); }), Math.round(l.size) + 'px'));
      p.appendChild(rowField('字重', seg([{ v: 400, t: '常规' }, { v: 700, t: '粗' }, { v: 900, t: '特粗' }], l.weight, function (v) { patch({ weight: v }); })));
      p.appendChild(rowField('行高', slider(l.lh, 0.82, 2, 0.01, function (v) { live({ lh: v }); }, function (v) { return v.toFixed(2); })));
      p.appendChild(rowField('字距', slider(l.ls, -0.08, 0.3, 0.005, function (v) { live({ ls: v }); }, function (v) { return v.toFixed(3); })));
      p.appendChild(rowField('对齐', seg([{ v: 'left', t: '左' }, { v: 'center', t: '中' }, { v: 'right', t: '右' }], l.align, function (v) { patch({ align: v }); })));
      p.appendChild(rowField('颜色', colorRow(l.color, function (c) { patch({ color: c }); })));
      p.appendChild(rowField('描边', num(l.stroke || 0, function (v) { live({ stroke: v }); }), '内层描边（贴字的那圈），0 = 不描'));
      p.appendChild(rowField('描边色', colorRow(l.strokeColor || '#ffffff', function (c) { patch({ strokeColor: c }); })));
      p.appendChild(rowField('外圈描边', num(l.stroke2 || 0, function (v) { live({ stroke2: v }); }), '第二层包边，叠在内层外面 · 黄字黑边再套白边就靠它'));
      p.appendChild(rowField('外圈色', colorRow(l.stroke2Color || '#14110e', function (c) { patch({ stroke2Color: c }); })));
      var sh = el('select', 'input');
      [['', '无'], ['glow', '发光'], ['hard', '硬投影'], ['drop', '柔投影'], ['lift', '悬浮']].forEach(function (o) {
        var op = document.createElement('option');
        op.value = o[0]; op.textContent = o[1];
        if ((l.shadow || '') === o[0]) op.selected = true;
        sh.appendChild(op);
      });
      sh.addEventListener('change', function () { patch({ shadow: sh.value }); });
      p.appendChild(rowField('文字阴影', sh));
      p.appendChild(rowField('不透明度', slider(l.opacity == null ? 1 : l.opacity, 0.05, 1, 0.01, function (v) { live({ opacity: v }); }, function (v) { return Math.round(v * 100) + '%'; })));
      p.appendChild(rowField('旋转', slider(l.rot || 0, -30, 30, 0.5, function (v) { live({ rot: v }); }, function (v) { return v.toFixed(1) + '°'; })));
      p.appendChild(rowField('自适应字号', seg([{ v: true, t: '开' }, { v: false, t: '关' }], !!l.fit, function (v) { patch({ fit: v }); })));
    }

    if (l.type === 'icon') {
      var cur = CV.iconParts(l.icon);
      var pick = el('button', 'btn');
      pick.textContent = CV.iconLabel(l.icon) + ' · 换一个';
      pick.style.width = '100%'; pick.style.justifyContent = 'center';
      pick.addEventListener('click', function () { switchTab('icons'); });
      p.appendChild(rowField('图标', pick));
      var it = null;
      ICONS.forEach(function (x) { if (x.id === cur.id) it = x; });
      if (it) {
        var vsel = el('select', 'input');
        it.variants.forEach(function (v) {
          var op = document.createElement('option');
          op.value = v; op.textContent = v;
          if (v === cur.variant) op.selected = true;
          vsel.appendChild(op);
        });
        vsel.addEventListener('change', function () { patch({ icon: cur.id + '#' + vsel.value }); });
        p.appendChild(rowField('变体', vsel));
      }
      p.appendChild(rowField('宽度', slider(l.w, 24, 900, 1, function (v) { live({ w: v }); if (l.h) { l.h = Math.round(v); var e = App.map[l.id]; if (e) CV.applyLayer(e, l, App.doc); } }, function (v) { return Math.round(v); })));
      p.appendChild(rowField('不透明度', slider(l.opacity == null ? 1 : l.opacity, 0.05, 1, 0.01, function (v) { live({ opacity: v }); }, function (v) { return Math.round(v * 100) + '%'; })));
      p.appendChild(rowField('旋转', slider(l.rot || 0, -180, 180, 1, function (v) { live({ rot: v }); }, function (v) { return Math.round(v) + '°'; })));
      p.appendChild(rowField('圆角', slider(l.radius || 0, 0, 200, 1, function (v) { live({ radius: v }); }, function (v) { return Math.round(v); })));
      p.appendChild(rowField('单色', seg([{ v: 'none', t: '原色' }, { v: 'mono', t: '全黑' }, { v: 'invert', t: '反白' }], l.tint || 'none', function (v) { patch({ tint: v }); })));
    }

    if (l.type === 'image') {
      var chg = el('button', 'btn sm', '换一张图片');
      chg.addEventListener('click', function () { var ii2 = $('#imgInput'); if (ii2) ii2.click(); });
      var bg2 = el('button', 'btn sm', '设为背景图');
      bg2.addEventListener('click', function () { App.setAsBg(); });
      var rowi = el('div', 'row');
      rowi.appendChild(chg); rowi.appendChild(bg2);
      p.appendChild(group('图片', rowi));
      p.appendChild(rowField('裁切', seg([{ v: 'cover', t: '铺满' }, { v: 'contain', t: '完整' }], l.fit || 'cover', function (v) { patch({ fit: v }); })));
      p.appendChild(rowField('压暗', slider(l.dim || 0, 0, 0.85, 0.01, function (v) { live({ dim: v }); }, function (v) { return Math.round(v * 100) + '%'; })));
      p.appendChild(rowField('压暗色', colorRow(l.dimColor || '#0e1115', function (c) { patch({ dimColor: c }); })));
      p.appendChild(rowField('模糊', slider(l.blur || 0, 0, 30, 0.5, function (v) { live({ blur: v }); }, function (v) { return v.toFixed(0) + 'px'; })));
      p.appendChild(rowField('黑白', slider(l.gray || 0, 0, 1, 0.05, function (v) { live({ gray: v }); }, function (v) { return Math.round(v * 100) + '%'; })));
      p.appendChild(rowField('圆角', slider(l.radius || 0, 0, 200, 1, function (v) { live({ radius: v }); }, function (v) { return Math.round(v); })));
      p.appendChild(rowField('不透明度', slider(l.opacity == null ? 1 : l.opacity, 0.05, 1, 0.01, function (v) { live({ opacity: v }); }, function (v) { return Math.round(v * 100) + '%'; })));
      p.appendChild(rowField('旋转', slider(l.rot || 0, -180, 180, 1, function (v) { live({ rot: v }); }, function (v) { return Math.round(v) + '°'; })));
    }

    if (l.type === 'shape' || l.type === 'raw') {
      if (l.type === 'shape') {
        var ss = el('select', 'input');
        [['rect', '矩形'], ['round', '圆角矩形'], ['circle', '圆形'], ['ring', '圆环'], ['bar', '长条'], ['line', '细线'],
        ['tri', '三角形'], ['tri-d', '倒三角'], ['wedge', '楔形'], ['quarter', '四分之一圆'], ['star4', '四角星'],
        ['blob', '有机形'], ['half', '半圆']].forEach(function (o) {
          var op = document.createElement('option');
          op.value = o[0]; op.textContent = o[1];
          if (o[0] === l.shape) op.selected = true;
          ss.appendChild(op);
        });
        ss.addEventListener('change', function () { patch({ shape: ss.value }); });
        p.appendChild(rowField('形状', ss));
        p.appendChild(rowField('颜色', colorRow(l.color, function (c) { patch({ color: c }); })));
        p.appendChild(rowField('边框', num(l.bw || 0, function (v) { live({ bw: v }); })));
        p.appendChild(rowField('边框色', colorRow(l.bc || '#000000', function (c) { patch({ bc: c }); })));
        p.appendChild(rowField('圆角', slider(l.radius || 0, 0, 200, 1, function (v) { live({ radius: v }); }, function (v) { return Math.round(v); })));
      } else {
        p.appendChild(el('p', 'empty', '这是预设生成的图形层（可移动 / 缩放 / 删除）。'));
      }
      p.appendChild(rowField('不透明度', slider(l.opacity == null ? 1 : l.opacity, 0.02, 1, 0.01, function (v) { live({ opacity: v }); }, function (v) { return Math.round(v * 100) + '%'; })));
      p.appendChild(rowField('旋转', slider(l.rot || 0, -180, 180, 1, function (v) { live({ rot: v }); }, function (v) { return Math.round(v) + '°'; })));
    }

    /* 通用：位置尺寸 */
    var pos = el('div');
    var r1 = el('div', 'row');
    r1.appendChild(rowField('X', num(Math.round(l.x), function (v) { live({ x: v }); })));
    r1.appendChild(rowField('Y', num(Math.round(l.y), function (v) { live({ y: v }); })));
    pos.appendChild(r1);
    var r2 = el('div', 'row');
    r2.appendChild(rowField('宽', num(Math.round(l.w), function (v) { live({ w: v }); })));
    r2.appendChild(rowField('高', num(Math.round(l.h || 0), function (v) { if (l.type !== 'text') live({ h: v }); })));
    pos.appendChild(r2);
    p.appendChild(group('位置与尺寸', pos));
    var ex1 = styleExtraTools();
      if (ex1) p.appendChild(ex1);
      selectionTools(l).forEach(function (g) { p.appendChild(g); });
      clusterTools().forEach(function (g) { p.appendChild(g); });
      if (l && l.type === 'radar') radarTools(l).forEach(function (g) { p.appendChild(g); });

    var ops = el('div', 'row');
    ops.style.flexWrap = 'wrap';
    [['置顶', function () { App.order('front'); }], ['上移', function () { App.order('up'); }],
    ['下移', function () { App.order('down'); }], ['置底', function () { App.order('back'); }],
    ['复制', function () { App.duplicate(); }], ['删除', function () { App.removeSel(); }]].forEach(function (o) {
      var b = el('button', 'btn sm', o[0]);
      b.type = 'button';
      if (o[0] === '删除') b.style.color = 'var(--destructive)';
      b.addEventListener('click', o[1]);
      ops.appendChild(b);
    });
    p.appendChild(group('操作', ops));
  }

  /* ---------- 图层列表 ---------- */
  /* skills 版式的「图层」= 版式里可点选的那几块，顺序按真源叠放 */
  var SK_ROWS = {
    press: ['masthead', 'date', 'hero', 'title'],
    swiss: ['masthead', 'date', 'brand', 'product', 'rule', 'kicker', 'icons']
  };
  function skillLayerList(p) {
    var sk = App.doc.skill || {};
    var list = el('div', 'layerlist');
    (SK_ROWS[sk.layout] || SK_ROWS.press).forEach(function (key) {
      var sk2 = CV.SK_LABEL || {};
      var r = el('div', 'lrow' + (App.sel === 'sk:' + key ? ' on' : ''));
      r.appendChild(el('span', 'ty', '◼'));
      r.appendChild(el('span', 'tx', sk2[key] || key));
      var off = (sk.off || {})[key];
      var hidden = !!(sk.hide && sk.hide[key]);
      if (hidden) { r.style.opacity = '.55'; r.querySelector('.tx').style.textDecoration = 'line-through'; }
      /* 眼睛：显示 / 隐藏这块 */
      var eye = el('span', 'eye', hidden ? '⊘' : '◉');
      eye.style.cursor = 'pointer';
      eye.style.opacity = hidden ? '.55' : '1';
      eye.title = hidden ? '已隐藏 —— 点这里放回画布' : '点这里隐藏这块';
      eye.addEventListener('click', function (e) {
        e.stopPropagation();
        CV.skToggleBlock(key);
      });
      r.appendChild(eye);
      var dot = el('span', 'eye', off ? '⟲' : '·');
      dot.style.cursor = off ? 'pointer' : 'default';
      dot.title = off ? '已手动位移 ' + off.x + ',' + off.y + ' —— 点这里复位' : '未位移';
      dot.style.opacity = off ? '1' : '.3';
      dot.addEventListener('click', function (e) {
        e.stopPropagation();
        CV.skResetOffset(key); App.pushHist(); App.apply(); App.commit();
      });
      r.appendChild(dot);
      r.addEventListener('click', function () { CV.skSelect(key); });
      list.appendChild(r);
    });
    p.appendChild(list);
    var note = el('div', 'note');
    note.innerHTML = '版式位置由 skills 真源算，<b>拖拽只会叠一个位移</b>；点 ⟲ 复位。';
    p.appendChild(note);
  }

  function syncLayers() {
    var p = $('#paneLayers');
    if (!p) return;
    p.innerHTML = '';
    if (CV.isSkillDoc && CV.isSkillDoc(App.doc)) { skillLayerList(p); return; }
    var bar = el('div', 'lyrbar');
    [['清空全部', 'all', '删除画布上所有图层（可撤销）'], ['清空图标', 'icon', '只删图标图层，保留文字与装饰'], ['清空文字', 'text', '只删文字层，保留图标、形状和背景底纹']].forEach(function (o) {
      var b = el('button', 'btn sm', o[0]);
      b.type = 'button';
      b.title = o[2];
      b.addEventListener('click', function () { App.clearLayers(o[1]); });
      bar.appendChild(b);
    });
    p.appendChild(bar);

    var list = el('div', 'layerlist');
    App.doc.layers.slice().reverse().forEach(function (l) {
      var r = el('div', 'lrow' + (l.id === App.sel ? ' on' : '') + (l.hidden ? ' hid' : ''));
      var ty = el('span', 'ty', l.type === 'text' ? 'T' : l.type === 'icon' ? '◉' : l.type === 'shape' ? '◼' : '✦');
      var tx = el('span', 'tx', (l.role || l.type) + ' · ' + (l.type === 'text' ? CV.plain(l.text).replace(/\n/g, ' ').slice(0, 18) : l.type === 'icon' ? CV.iconLabel(l.icon) : (l.shape || 'graphic')));
      var lock = el('span', 'eye', l.locked ? '🔒' : '🔓');
      lock.style.cursor = 'pointer';
      lock.style.opacity = l.locked ? '1' : '.35';
      lock.title = l.locked ? '已锁定（画布上点不到）' : '未锁定（可点选、可拖动）';
      lock.addEventListener('click', function (e) {
        e.stopPropagation();
        l.locked = !l.locked;
        App.apply(); App.commit();
        App.toast(l.locked ? '已锁定：' + (l.role || l.type) : '已解锁：' + (l.role || l.type), 'ok');
      });
      var eye = el('span', 'eye', l.hidden ? '○' : '●');
      eye.style.cursor = 'pointer';
      eye.addEventListener('click', function (e) {
        e.stopPropagation();
        l.hidden = !l.hidden;
        App.apply(); App.commit();
      });
      r.appendChild(ty); r.appendChild(tx); r.appendChild(lock); r.appendChild(eye);
      r.dataset.id = l.id;
      r.addEventListener('click', function () {
        if (App.__skipRowClick) { App.__skipRowClick = false; return; }
        App.select(l.id);
      });
      /* 拖拽排序：面板自上而下 = 顶层 → 底层 */
      r.addEventListener('pointerdown', function (e) {
        if (e.button !== 0) return;
        var startY = e.clientY, moved = false;
        function move(ev) {
          if (!moved && Math.abs(ev.clientY - startY) < 4) return;
          moved = true;
          r.classList.add('dragging');
          var rows = [].slice.call(list.querySelectorAll('.lrow'));
          rows.forEach(function (row) {
            if (row === r) return;
            var b = row.getBoundingClientRect();
            if (ev.clientY > b.top && ev.clientY < b.bottom) {
              if (ev.clientY < b.top + b.height / 2) list.insertBefore(r, row);
              else list.insertBefore(r, row.nextSibling);
            }
          });
        }
        function up() {
          document.removeEventListener('pointermove', move);
          document.removeEventListener('pointerup', up);
          r.classList.remove('dragging');
          if (!moved) return;
          App.__skipRowClick = true;
          setTimeout(function () { App.__skipRowClick = false; }, 80);
          var ids = [].slice.call(list.querySelectorAll('.lrow')).map(function (row) { return row.dataset.id; });
          ids.reverse();                       /* 面板自上而下 = 顶层 → 底层 */
          var map = {};
          App.doc.layers.forEach(function (x) { map[x.id] = x; });
          App.doc.layers = ids.map(function (id) { return map[id]; }).filter(Boolean);
          App.apply(); App.commit();
          App.toast('图层顺序已更新', 'ok');
        }
        document.addEventListener('pointermove', move);
        document.addEventListener('pointerup', up);
      });
      list.appendChild(r);
    });
    p.appendChild(group('图层 · ' + App.doc.layers.length, list));
    var note = el('div', 'note');
    note.innerHTML = '自上而下＝前后叠放顺序（最上面的最先绘制在底层）。';
    p.appendChild(note);
  }

  function syncStyles() {
    syncCanvas();
    $$('.style-card').forEach(function (b) { b.classList.toggle('on', b.dataset.style === App.doc.style); });
    renderLayouts();
  }
  function syncHist() {
    var u = $('#btnUndo'), r = $('#btnRedo');
    if (u) u.disabled = App.hi <= 0;
    if (r) r.disabled = App.hi >= App.hist.length - 1;
  }
  /* ---------- 导出目录（写在「出图」页，本地 serve.mjs 存在 studio.settings.json） ---------- */
  function buildExportDirCtl() {
    var box = $('#exportDirGroup');
    if (!box) return;
    box.innerHTML = '';
    var head = el('div', 'group-h');
    head.appendChild(el('span', 'group-t', '导出目录'));
    box.appendChild(head);

    var isLocal = App.settingsState === 'local';
    var inp = document.createElement('input');
    inp.className = 'input';
    inp.placeholder = isLocal ? '默认：下载文件夹' : '浏览器下载目录（或点右边按钮选一个文件夹）';
    inp.value = isLocal ? ((App.settings && App.settings.exportDir) || '')
      : ((window.CV && CV.dirName && CV.dirName()) || '');
    inp.readOnly = !isLocal;
    inp.addEventListener('change', function () { if (isLocal) App.setExportDir(inp.value.trim()); });
    inp.addEventListener('keydown', function (ev) { ev.stopPropagation(); });

    var row = el('div', 'row');
    row.style.cssText = 'display:flex;gap:6px;margin-top:6px;flex-wrap:wrap';

    if (isLocal) {
      var pick = el('button', 'btn sm', '选择文件夹…');
      pick.type = 'button';
      pick.addEventListener('click', function () { App.pickExportDir(); });
      var open = el('button', 'btn sm', '打开该目录');
      open.type = 'button';
      open.addEventListener('click', function () { App.revealExport(App.settings && App.settings.exportDir); });
      var reset = el('button', 'btn sm', '用下载文件夹');
      reset.type = 'button';
      reset.title = '恢复成系统下载目录';
      reset.addEventListener('click', function () {
        App.setExportDir(App.defaultExportDir || App.settings.exportDir).then(function () { buildExportDirCtl(); });
      });
      row.appendChild(pick); row.appendChild(open); row.appendChild(reset);
    } else {
      var pick2 = el('button', 'btn sm', '选择文件夹…');
      pick2.type = 'button';
      pick2.title = '浏览器会记住这个目录，下次直接写进去';
      pick2.addEventListener('click', function () {
        if (!window.CV || !CV.pickDirHandle) { App.toast('这个浏览器不支持选目录，换 Chrome / Edge', 'err'); return; }
        CV.pickDirHandle().then(function (h) { App.toast('导出目录 = ' + h.name, 'ok'); buildExportDirCtl(); })
          .catch(function (err) { if (err && err.name !== 'AbortError') App.toast('选择目录失败：' + err.message, 'err'); });
      });
      var reset2 = el('button', 'btn sm', '用浏览器下载目录');
      reset2.type = 'button';
      reset2.addEventListener('click', function () {
        if (window.CV) CV.dirHandle = null;
        try { indexedDB.deleteDatabase('cover-fs'); } catch (err) { }
        buildExportDirCtl();
      });
      row.appendChild(pick2); row.appendChild(reset2);
    }
    box.appendChild(row);
    box.appendChild(rowField('路径', inp, isLocal
      ? '出图会直接写进这个文件夹（同名不覆盖，自动加 -2）'
      : '静态托管：在浏览器里出 PNG；没选目录就进浏览器下载目录，选了就写进那个文件夹'));

    var note = $('#exportNote');
    if (note) {
      note.innerHTML = isLocal
        ? '出图由本地 Playwright 生成 PNG，直接写进上面的目录；完成后可点「打开该目录」。'
        : '当前是静态托管：点「出图」会在浏览器里直接生成 PNG 并保存，目录见上。';
    }
  }
  /* ---------- 导出历史：持久化、可回看、可重新下载 ---------- */
  function fmtTime(ts) {
    if (!ts) return '';
    try {
      var d = new Date(ts), p = function (n) { return (n < 10 ? '0' : '') + n; };
      return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes());
    } catch (e) { return ''; }
  }
  function shotCard(it) {
    var card = el('div', 'group shotcard');
    var thumb = document.createElement('img');
    thumb.className = 'shotthumb';
    thumb.src = it.thumb || it.url || '';
    thumb.alt = it.name || '';
    card.appendChild(thumb);
    var kv1 = el('div', 'kv'); kv1.innerHTML = '<span class="k">文件</span><span class="v">' + CV.esc(it.name || '') + '</span>';
    var kv2 = el('div', 'kv'); kv2.innerHTML = '<span class="k">尺寸</span><span class="v">' + CV.esc(it.size || '') + '</span>';
    var kv3 = el('div', 'kv'); kv3.innerHTML = '<span class="k">位置</span><span class="v" style="word-break:break-all">' + CV.esc(it.dir || '浏览器下载目录') + '</span>';
    var kv4 = el('div', 'kv'); kv4.innerHTML = '<span class="k">时间</span><span class="v">' + CV.esc(fmtTime(it.ts)) + '</span>';
    card.appendChild(kv1); card.appendChild(kv2); card.appendChild(kv3); card.appendChild(kv4);
    var brow = el('div', 'row');
    brow.style.cssText = 'display:flex;gap:6px;margin-top:8px;flex-wrap:wrap';
    if (it.url) {
      var dl = el('a', 'btn sm', '下载');
      dl.href = it.url; dl.download = it.name || ''; dl.style.textDecoration = 'none';
      brow.appendChild(dl);
    }
    if (it.path) {
      var bOpen = el('button', 'btn sm', '打开所在文件夹');
      bOpen.type = 'button';
      bOpen.addEventListener('click', function () { App.revealExport(it.path); });
      brow.appendChild(bOpen);
    }
    var bDel = el('button', 'btn sm', '删除记录');
    bDel.type = 'button';
    bDel.addEventListener('click', function () { if (App.removeShot) App.removeShot(it.id); });
    brow.appendChild(bDel);
    card.appendChild(brow);
    return card;
  }
  function renderShotHistory() {
    var p = $('#shotResult') || $('#paneShot');
    if (!p) return;
    p.innerHTML = '';
    var list = (App && App.shotHistory) || [];
    if (!list.length) {
      p.appendChild(el('p', 'note', '还没有导出记录。点上方「出图 PNG」导出后，每一张都会留在下面（可重新下载）。'));
      return;
    }
    var h = el('div', 'group-h');
    h.style.cssText = 'display:flex;align-items:center;gap:8px';
    h.appendChild(el('span', 'group-t', '导出历史 · ' + list.length + ' 张（最近在前）'));
    var clr = el('button', 'btn sm', '清空记录');
    clr.type = 'button'; clr.style.cssText = 'margin-left:auto';
    clr.addEventListener('click', function () { if (App.clearShotHistory) App.clearShotHistory(); });
    h.appendChild(clr);
    p.appendChild(h);
    list.forEach(function (it) { p.appendChild(shotCard(it)); });
  }
  function showShot() { renderShotHistory(); switchTab('shot', true); }   /* 兼容旧调用：渲染历史并切到「出图」 */

  /* ---------- Tab ---------- */
  /* 文字页是否与当前文档匹配（引擎 + 风格），不匹配就重建 */
  var textPaneSig = '';
  function textDirty() { textPaneSig = ''; }
  function syncText() {
    var p = $('#paneText');
    if (!p) return;
    if (!window.App || !App.doc) { textPaneSig = ''; buildTextPane(); return; }
    var sig = ((CV.isSkillDoc && CV.isSkillDoc(App.doc)) ? 'skill:' + (App.doc.skill && App.doc.skill.layout) : 'layer:' + (App.doc && App.doc.style));
    if (sig === textPaneSig) return;
    textPaneSig = sig;
    buildTextPane();
  }

  function switchTab(name, right) {
    var scope = right ? '.panel.right' : '.panel.left';
    $$(scope + ' .tab').forEach(function (t) { t.classList.toggle('on', t.dataset.tab === name); });
    $$(scope + ' .pane').forEach(function (p) { p.classList.toggle('on', p.id === 'pane' + name.charAt(0).toUpperCase() + name.slice(1)); });
    if (!right && name === 'icons') { renderIcons($('#iconSearchInput') ? $('#iconSearchInput').value : ''); renderIconTarget(); }
    /* 文字页要跟着「当前是 skills 版式还是图层风格」重建，否则切了风格还显示旧那套 */
    if (!right && name === 'text') buildTextPane();
  }

  /* ---------- AI 生成 ---------- */
  var ICON_KW = [
    ['kimi|moonshot|月之暗面', '月之暗面/Kimi'],
    ['claude|anthropic|opus|sonnet', 'Anthropic/Claude'],
    ['chatgpt|openai|gpt|sora', 'OpenAI/OpenAI'],
    ['codex', 'OpenAI/Codex'],
    ['gemini|谷歌|google|deepmind', 'Google/Gemini'],
    ['deepseek|深度求索', 'DeepSeek/DeepSeek'],
    ['豆包|doubao', '字节跳动/豆包'],
    ['即梦|seedance', '字节跳动/Seedance'],
    ['glm|智谱|chatglm', '智谱 AI/智谱 AI'],
    ['minimax|海螺', 'MiniMax/MiniMax'],
    ['qwen|通义|千问', '阿里通义/Qwen'],
    ['grok', 'xAI/Grok'],
    ['cursor', 'xAI/Cursor'],
    ['文心|ernie|百度', '百度/文心一言'],
    ['混元|hunyuan|腾讯', '腾讯/腾讯混元'],
    ['星火|讯飞', '科大讯飞/讯飞星火'],
    ['midjourney', 'Midjourney/Midjourney'],
    ['flux', 'Black Forest/FLUX'],
    ['suno', 'Suno/Suno'],
    ['perplexity', 'Perplexity/Perplexity'],
    ['manus', 'Manus/Manus'],
    ['llama|meta', 'Meta/Meta Llama'],
    ['mistral', 'Mistral AI/Mistral AI'],
    ['copilot', 'Microsoft/GitHub Copilot'],
    ['windsurf', 'Cognition/Windsurf'],
    ['devin', 'Cognition/Devin']
  ];

  function autoIcon(text) {
    var t = (text || '').toLowerCase();
    for (var i = 0; i < ICON_KW.length; i++) {
      var re = new RegExp(ICON_KW[i][0]);
      if (re.test(t)) return ICON_KW[i][1] + '#symbol-color';
    }
    return 'OpenAI/OpenAI#symbol-color';
  }

  function vlen(s) {
    var n = 0;
    for (var i = 0; i < s.length; i++) n += /[\x00-\xff]/.test(s.charAt(i)) ? 0.56 : 1;
    return n;
  }
  function tokens(s) {
    return s.match(/[A-Za-z0-9][A-Za-z0-9.:%+\-\/]*|\s+|[\s\S]/g) || [];
  }
  function autoBreak(text, per) {
    per = per || 7;
    var clean = String(text || '').replace(/\s+/g, ' ').trim();
    var segs = clean.split(/[|｜，,。！!？?；;、]/).filter(function (s) { return s.trim(); });
    if (!segs.length) segs = [clean || 'AI 日报'];
    var lines = [], cur = '';
    var flush = function () { if (cur.trim()) lines.push(cur.trim()); cur = ''; };
    segs.forEach(function (seg) {
      tokens(seg.trim()).forEach(function (tk) {
        if (tk === ' ') { if (cur) cur += ' '; return; }
        if (cur && vlen(cur + tk) > per) { flush(); cur = tk; }
        else cur += tk;
      });
      flush();
    });
    if (!lines.length) lines = [clean || 'AI 日报'];
    return lines.slice(0, 3).join('\n');
  }

  function smartParse(raw, styleId, layoutId) {
    var t = String(raw || '').trim();
    if (!t) return null;
    var now = new Date();
    var ymd = now.getFullYear() + '.' + String(now.getMonth() + 1).padStart(2, '0') + '.' + String(now.getDate()).padStart(2, '0');
    return {
      style: styleId || App.doc.style,
      layout: layoutId || App.doc.layout,
      content: {
        title: autoBreak(t, 7),
        sub: t.length > 12 ? t.slice(0, 22) : '今日 AI 速览',
        kicker: ymd + ' · AI 日报',
        date: ymd,
        series: (App.doc.content && App.doc.content.series) || '白鸦 · AI 日报',
        foot: 'AI 前沿速览 · 每日 18:00 更新',
        badge: String(now.getDate()),
        icon: autoIcon(t)
      }
    };
  }

  function openAiModal() {
    var mask = $('#mask'), modal = $('#modal');
    var cur = 0;
    var styles = CV.STYLES.map(function (s) { return { v: s.id, t: s.name }; });
    modal.innerHTML = '';
    var head = frag('<div class="modal-h"><div><h3>AI 一键生成</h3><p>三种方式：离线智能解析 / 直连模型 / 粘贴 JSON</p></div><div class="spacer"></div><button class="btn icon" id="mClose">✕</button></div>');
    var body = el('div', 'modal-b');
    var foot = el('div', 'modal-f');

    var tabs = el('div', 'seg');
    ['智能解析', '模型直连', '粘贴 JSON'].forEach(function (n, i) {
      var b = el('button', i === 0 ? 'on' : null, n);
      b.type = 'button';
      b.addEventListener('click', function () {
        cur = i;
        $$('button', tabs).forEach(function (x) { x.classList.remove('on'); });
        b.classList.add('on');
        render();
      });
      tabs.appendChild(b);
    });
    var holder = el('div');
    holder.style.marginTop = '12px';
    body.appendChild(tabs);
    body.appendChild(holder);
    modal.appendChild(head); modal.appendChild(body); modal.appendChild(foot);
    mask.classList.add('on');
    head.querySelector('#mClose').addEventListener('click', function () { mask.classList.remove('on'); });
    mask.addEventListener('click', function (e) { if (e.target === mask) mask.classList.remove('on'); });

    function applyPayload(p) {
      if (!p || !p.content) { App.toast('返回内容为空', 'err'); return; }
      App.recompose({ style: p.style || App.doc.style, layout: p.layout || App.doc.layout, content: p.content });
      mask.classList.remove('on');
      App.toast('已生成：' + (CV.styleById(p.style || App.doc.style).name), 'ok');
    }

    function render() {
      holder.innerHTML = '';
      foot.innerHTML = '';
      if (cur === 0) {
        var ta = document.createElement('textarea');
        ta.className = 'input'; ta.rows = 3;
        ta.placeholder = '把今天最想突出的一条丢进来，例：智谱 GLM5.3 灰度推送，Orion 3 万亿参数曝光';
        holder.appendChild(rowField('原始标题', ta));
        var st = el('select', 'input');
        styles.forEach(function (o) {
          var op = document.createElement('option'); op.value = o.v; op.textContent = o.t;
          if (o.v === App.doc.style) op.selected = true;
          st.appendChild(op);
        });
        holder.appendChild(rowField('风格', st));
        var lay = el('select', 'input');
        CV.LAYOUTS.forEach(function (o) {
          var op = document.createElement('option'); op.value = o.id; op.textContent = o.name;
          if (o.id === App.doc.layout) op.selected = true;
          lay.appendChild(op);
        });
        holder.appendChild(rowField('版式', lay));
        var b = el('button', 'btn primary', '生成封面');
        b.addEventListener('click', function () {
          var p = smartParse(ta.value, st.value, lay.value);
          if (!p) { App.toast('先输入一句标题', 'err'); return; }
          applyPayload(p);
        });
        foot.appendChild(b);
      }
      if (cur === 1) {
        var ta2 = document.createElement('textarea');
        ta2.className = 'input'; ta2.rows = 4;
        ta2.placeholder = '描述这一期：主题、要点、想强调的数字、希望的语气…';
        holder.appendChild(rowField('创作简报', ta2, '由 serve.mjs 代理调用模型'));

        /* —— 模型连接设置（存在本机，随请求发送给 serve.mjs 代理） —— */
        var AIK = 'cover-ai-conf';
        var saved = {};
        try { saved = JSON.parse(localStorage.getItem(AIK) || '{}'); } catch (e) { saved = {}; }
        var inBase = document.createElement('input');
        inBase.className = 'input';
        inBase.placeholder = 'https://api.deepseek.com  或  http://127.0.0.1:8787/v1（Magpie）';
        inBase.value = saved.baseURL || 'http://127.0.0.1:3425/v1';   /* Magpie 默认地址 */
        var inKey = document.createElement('input');
        inKey.className = 'input';
        inKey.type = 'password';
        inKey.placeholder = 'sk-…（只存本机浏览器）';
        inKey.value = saved.apiKey || 'magpie';                        /* Magpie 默认密钥 */
        var inModel = document.createElement('input');
        inModel.className = 'input';
        inModel.placeholder = 'deepseek-chat / gpt-4o-mini / 你的网关模型名';
        inModel.value = saved.model || '';
        var saveConf = function () {
          localStorage.setItem(AIK, JSON.stringify({ baseURL: inBase.value.trim(), apiKey: inKey.value.trim(), model: inModel.value.trim() }));
        };
        inBase.addEventListener('change', saveConf);
        inKey.addEventListener('change', saveConf);
        inModel.addEventListener('change', saveConf);

        var connRow = el('div', 'row');
        connRow.style.cssText = 'display:flex;gap:6px;flex-wrap:wrap';
        var bMag = el('button', 'btn sm', '用 Magpie 本地网关');
        bMag.type = 'button';
        bMag.addEventListener('click', function () {
          inBase.value = 'http://127.0.0.1:3425/v1';
          inKey.value = 'magpie';
          saveConf();
          App.toast('已填入 Magpie 地址与密钥', 'ok');
        });
        var bPing = el('button', 'btn sm', '测试连接');
        bPing.type = 'button';
        bPing.addEventListener('click', function () {
          saveConf();
          bPing.disabled = true; bPing.textContent = '测试中…';
          fetch('api/ai/ping', {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ baseURL: inBase.value.trim(), apiKey: inKey.value.trim() })
          }).then(function (r) { return r.json(); }).then(function (j) {
            bPing.disabled = false; bPing.textContent = '测试连接';
            App.toast(j.ok ? '连接正常：' + j.baseURL : ('连接失败：' + j.error), j.ok ? 'ok' : 'err');
          }).catch(function (e) { bPing.disabled = false; bPing.textContent = '测试连接'; App.toast('网络错误：' + e.message, 'err'); });
        });
        connRow.style.cssText = 'display:flex;gap:8px;justify-content:flex-end;flex-wrap:nowrap';
        connRow.appendChild(bMag);
        connRow.appendChild(bPing);
        holder.appendChild(rowField('模型地址 Base URL', inBase, 'OpenAI 兼容接口，末尾不要带 /chat/completions'));
        holder.appendChild(rowField('API 密钥', inKey, '只保存在本机浏览器；不填则用 studio.ai.json'));
        holder.appendChild(rowField('模型名', inModel, '网关里可用的模型 id'));
        var connLine = el('div', 'field');
        var cl = el('div');
        cl.style.cssText = 'display:flex;align-items:center;gap:10px';
        var clLab = document.createElement('label');
        clLab.textContent = '连接';
        clLab.style.cssText = 'margin:0;flex:0 0 auto;font-size:12.5px;font-weight:600;color:#374151';
        var clSpacer = el('div');
        clSpacer.style.cssText = 'flex:1 1 auto';
        cl.appendChild(clLab);
        cl.appendChild(clSpacer);
        cl.appendChild(bMag);
        cl.appendChild(bPing);
        connLine.appendChild(cl);
        holder.appendChild(connLine);
        var st2 = el('select', 'input');
        var op0 = document.createElement('option'); op0.value = ''; op0.textContent = '（让模型决定）';
        st2.appendChild(op0);
        styles.forEach(function (o) { var op = document.createElement('option'); op.value = o.v; op.textContent = o.t; st2.appendChild(op); });
        holder.appendChild(rowField('指定风格', st2));
        var out = el('div', 'aiout hidden');
        holder.appendChild(out);
        var b2 = el('button', 'btn primary', '调用模型');
        b2.addEventListener('click', function () {
          b2.disabled = true; b2.innerHTML = '<span class="spin"></span> 生成中…';
          out.classList.remove('hidden'); out.textContent = '请求中…';
          fetch('/api/ai', {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ brief: ta2.value, style: st2.value, baseURL: inBase.value.trim(), apiKey: inKey.value.trim(), model: inModel.value.trim() })
          }).then(function (r) { return r.json(); }).then(function (j) {
            b2.disabled = false; b2.textContent = '调用模型';
            if (j.ok) { out.textContent = JSON.stringify(j.data, null, 2); applyPayload(j.data); }
            else {
              out.textContent = j.error || '失败';
              var p2 = smartParse(ta2.value, st2.value || App.doc.style);
              if (p2) { out.textContent += '\n\n已回退到离线智能解析。'; applyPayload(p2); }
            }
          }).catch(function (e) {
            b2.disabled = false; b2.textContent = '调用模型';
            out.textContent = '网络错误：' + e.message;
          });
        });
        var copy = el('button', 'btn', '复制提示词');
        copy.addEventListener('click', function () {
          fetch('api/prompt').then(function (r) { return r.text(); }).then(function (t) {
            t = t.replace('{{BRIEF}}', ta2.value || '').replace('{{STYLE}}', st2.value || '');
            navigator.clipboard.writeText(t).then(function () { App.toast('提示词已复制，可粘贴到任意对话模型', 'ok'); });
          });
        });
        foot.appendChild(copy); foot.appendChild(b2);
      }
      if (cur === 2) {
        var ta3 = document.createElement('textarea');
        ta3.className = 'input'; ta3.rows = 8;
        ta3.placeholder = '{"style":"bauhaus","layout":"poster","content":{"title":"...","series":"..."}}';
        holder.appendChild(rowField('模型返回的 JSON', ta3));
        var b3 = el('button', 'btn primary', '应用');
        b3.addEventListener('click', function () {
          try {
            var j = JSON.parse(ta3.value);
            if (j.content) applyPayload(j);
            else if (j.layers) { App.setDoc(j); mask.classList.remove('on'); App.toast('已载入完整封面 JSON', 'ok'); }
            else applyPayload({ content: j });
          } catch (e) { App.toast('JSON 解析失败：' + e.message, 'err'); }
        });
        foot.appendChild(b3);
      }
    }
    render();
  }

  /* ---------- 初始化 ---------- */
  function init(app) {
    App = app;
    App.gdragging = false;
    App.onSettings = buildExportDirCtl;
    App.onExportDirChange = function () { buildExportDirCtl(); };

    $$('.panel.left .tab').forEach(function (t) {
      t.addEventListener('click', function () { switchTab(t.dataset.tab); });
    });
    $$('.panel.right .tab').forEach(function (t) {
      t.addEventListener('click', function () {
        $$('.panel.right .tab').forEach(function (x) { x.classList.remove('on'); });
        t.classList.add('on');
        $$('.panel.right .pane').forEach(function (p) { p.classList.toggle('on', p.id === 'pane' + t.dataset.tab.charAt(0).toUpperCase() + t.dataset.tab.slice(1)); });
      });
    });

    mountPanelDelegation();
    buildContentPane();
    buildStylePane();
    buildIconPane();
    loadImportedIcons();
    mountBgExport();
    if (!SPRITE) loadSprite();
    buildTextPane();
    buildCanvasPane();
    buildExportDirCtl();
    if (App.loadSettings) App.loadSettings();
    bindAuxSwitches();

    $('#btnUndo').addEventListener('click', function () { App.undo(); });
    $('#btnRedo').addEventListener('click', function () { App.redo(); });
    $('#btnPng').addEventListener('click', function () { App.exportPng(2); });
    $('#btnJson').addEventListener('click', function () { App.exportJson(); });
    var bh = $('#btnHtml');
    if (bh) bh.addEventListener('click', function () { App.exportHtml(); });
    $('#btnImport').addEventListener('click', function () { $('#fileInput').click(); });
    $('#fileInput').addEventListener('change', function (e) {
      if (e.target.files[0]) App.importJson(e.target.files[0]);
      e.target.value = '';
    });
    var rsel = $('#ratioSelect');
    if (rsel && window.CV && CV.RATIOS) {
      var fams = [];
      CV.RATIOS.forEach(function (r) { if (fams.indexOf(r.family) < 0) fams.push(r.family); });
      fams.forEach(function (fam) {
        var og = document.createElement('optgroup');
        og.label = fam;
        CV.RATIOS.filter(function (r) { return r.family === fam; }).forEach(function (r) {
          var op = document.createElement('option');
          op.value = r.id;
          op.textContent = r.name + '  ' + r.w + '×' + r.h;
          og.appendChild(op);
        });
        rsel.appendChild(og);
      });
      rsel.addEventListener('change', function () { App.setRatio(rsel.value); });
    }
    var bi = $('#btnImg'), ii = $('#imgInput');
    if (bi && ii) {
      bi.addEventListener('click', function () { ii.click(); });
      ii.addEventListener('change', function (e) {
        if (e.target.files[0]) App.pickImage(e.target.files[0], false);
        e.target.value = '';
      });
    }
    $('#btnAi').addEventListener('click', openAiModal);
    $('#btnFit').addEventListener('click', function () { App.fitZoom(); App.drawSel(); });
    var mk = document.querySelector('.brand-mark');
    if (mk) {
      mk.style.cursor = 'pointer';
      mk.addEventListener('click', cycleMark);
      var savedMark = null;
      try { savedMark = localStorage.getItem('cover-mark'); } catch (e) { }
      applyMark(savedMark || 'stack');
    }
    var th = $('#btnTheme');
    if (th) th.addEventListener('click', function () {
      var root = document.documentElement;
      var dark = root.getAttribute('data-theme') === 'dark';
      var next = dark ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      try { localStorage.setItem('cover-theme', next); } catch (e) { }
      App.toast(next === 'dark' ? '深色模式' : '浅色模式');
    });
    try {
      if (localStorage.getItem('cover-theme') === 'dark') document.documentElement.setAttribute('data-theme', 'dark');
    } catch (e) { }
    $$('#scaleSeg button').forEach(function (b) {
      b.addEventListener('click', function () {
        $$('#scaleSeg button').forEach(function (x) { x.classList.remove('on'); });
        b.classList.add('on');
        App.exportPng(parseInt(b.dataset.scale, 10));
      });
    });

    fetch('assets/icons.json?v=' + ICON_VER).then(function (r) { return r.json(); }).then(function (j) {
      ICONS = j.items || [];
      var byName = {};
      ICONS.forEach(function (it) {
        var m = { id: it.id, vendor: it.vendor, product: it.product, kw: it.kw, variants: it.variants.slice() };
        (byName[m.vendor] = byName[m.vendor] || []).push(m);
      });
      VENDORS = Object.keys(byName).map(function (name) {
        var models = byName[name];
        models.sort(function (a, b) {
          return b.variants.length - a.variants.length || a.product.localeCompare(b.product);
        });
        var best = models[0];
        var total = 0, kw = name;
        models.forEach(function (m) { total += m.variants.length; kw += ' ' + m.kw; });
        return {
          vendor: name, models: models, total: total, kw: kw.toLowerCase(),
          rep: { id: best.id, variant: repVariant(best.variants) }
        };
      }).sort(function (a, b) {
        var ra = hotRank(a.vendor), rb = hotRank(b.vendor);
        return ra - rb || a.vendor.localeCompare(b.vendor, 'zh');
      });
      V_BY_NAME = byName;
      renderIcons($('#iconSearchInput') ? $('#iconSearchInput').value : '');
    }).catch(function () { App.toast('图标索引加载失败', 'err'); });
  }

  function afterBoot() {
    var c = App.doc.content || CV.defaultContent();
    FIELDS.forEach(function (f) {
      var n = $('[data-k="' + f.k + '"]');
      if (n) n.value = c[f.k] == null ? '' : c[f.k];
    });
    var b = $('#btnPickIcon');
    if (b) b.textContent = '当前：' + CV.iconLabel(c.icon || '') + ' · 换一个';
    syncStyles(); syncHist();
    var sz = $('#sizeLabel');
    if (sz) sz.textContent = App.doc.w + ' × ' + App.doc.h;
    var rsel2 = $('#ratioSelect');
    if (rsel2 && App.doc.ratio) rsel2.value = App.doc.ratio;
  }

  /* 落位：用画布自身的坐标换算（x 线性、y 分段线性），再按真实渲染矩形校正。
     不假设缩放方式，舞台怎么套 transform / zoom 都准。 */
  function dropAtCursor(ref, clientX, clientY, tileScreen) {
    var layer = CV.I('icon', ref, { x: 0, y: 0, w: 100, h: 100 });
    App.addLayer(layer, true);
    var el = App.map[layer.id];
    if (!el) return;
    var M = CV.metrics(App.doc), s = App.stageScale ? App.stageScale() : 1;
    var perX = (M.k * s) || 1;                              // 屏幕像素 / 设计单位（x）
    var slopeY = function (y) { return (M.y(y + 1) - M.y(y)) * s || perX; };
    var r0 = el.getBoundingClientRect();                    // 图层在 doc(0,0) 时的屏幕原点
    var size = Math.max(16, Math.min(1200, Math.round(tileScreen / perX)));
    layer.w = size; layer.h = size;
    layer.x = Math.round((clientX - r0.left) / perX - size / 2);
    layer.y = Math.round(M.iy((clientY - r0.top) / (s || 1)) - size / 2);
    App.apply();
    /* 定稿后按真实矩形校正两轮（不比公式，直接量） */
    for (var pass = 0; pass < 2; pass++) {
      var el2 = App.map[layer.id];
      if (!el2) break;
      var r2 = el2.getBoundingClientRect();
      var dx2 = clientX - (r2.left + r2.width / 2);
      var dy2 = clientY - (r2.top + r2.height / 2);
      if (Math.abs(dx2) <= 0.6 && Math.abs(dy2) <= 0.6) break;
      layer.x = Math.round((layer.x + dx2 / perX) * 10) / 10;
      layer.y = Math.round((layer.y + dy2 / slopeY(layer.y)) * 10) / 10;
      CV.applyLayer(el2, layer, App.doc);
      if (App.drawSel) App.drawSel();
    }
    App.commit();
    App.toast('落点 (' + layer.x + ',' + layer.y + ') · 尺寸 ' + size + '（屏幕 ' + Math.round(size * perX) + 'px）', 'ok');
    try {
      console.log('[drop] perDoc=' + perX.toFixed(4) + ' size=' + size +
        ' 屏幕尺寸=' + (size * perX).toFixed(1) + 'px 期望=' + Math.round(tileScreen) +
        ' layer=(' + layer.x + ',' + layer.y + ')');
    } catch (e) { }
  }

  /* ---------- 指针拖拽：不依赖 HTML5 drag，放在文件末尾避免被替换 ---------- */
  var ghostEl = null;
  /* 落点换算：只用「视觉盒子 / 设计尺寸」的比例，缩放怎么实现都不影响 */
  function docPoint(cx, cy) {
    var cv = (window.App && App.root) || document.querySelector('#cover .cv');
    if (!cv) return null;
    var r = cv.getBoundingClientRect();
    if (!r.width || !r.height) return null;
    if (cx < r.left || cx > r.right || cy < r.top || cy > r.bottom) return null;
    var dw = cv.offsetWidth || (window.App && App.doc && App.doc.w) || r.width;
    var dh = cv.offsetHeight || (window.App && App.doc && App.doc.h) || r.height;
    return {
      x: (cx - r.left) / r.width * dw,
      y: (cy - r.top) / r.height * dh,
      scale: r.width / dw
    };
  }
  function startIconDrag(ev, ref, fromPop) {
    if (ev.button !== 0) return;
    /* 阻止浏览器原生拖拽/选择，否则会走另一条旧公式，落点会偏 */
    if (ev.preventDefault) ev.preventDefault();
    var sx = ev.clientX, sy = ev.clientY, moved = false;
    var srcEl = ev.currentTarget;
    var tileScreen = 0;
    try {
      var tb = srcEl.getBoundingClientRect();
      tileScreen = Math.max(16, Math.min(tb.width, tb.height));
    } catch (e) { }
    if (!tileScreen) tileScreen = 40;
    function move(e) {
      if (!moved) {
        if (Math.abs(e.clientX - sx) + Math.abs(e.clientY - sy) < 5) return;
        moved = true;
        document.body.classList.add('cv-dragging');
        ghostEl = el('div', 'icdrag');
        var im = document.createElement('img');
        im.src = CV.iconSrc(ref, App.doc.dark);
        ghostEl.appendChild(im);
        document.body.appendChild(ghostEl);
      }
      var gs = Math.max(24, Math.min(160, Math.round(tileScreen)));
      ghostEl.style.width = gs + 'px';
      ghostEl.style.height = gs + 'px';
      ghostEl.style.borderRadius = Math.round(gs * 0.17) + 'px';
      ghostEl.style.transform = 'translate(' + (e.clientX - gs / 2) + 'px,' + (e.clientY - gs / 2) + 'px)';
      var dp = docPoint(e.clientX, e.clientY);
      var drop = document.querySelector('.cv-drop');
      if (drop) drop.classList.toggle('on', !!dp);
    }
    function up(e) {
      document.removeEventListener('pointermove', move);
      document.removeEventListener('pointerup', up);
      document.removeEventListener('pointercancel', up);
      document.body.classList.remove('cv-dragging');
      if (ghostEl) { ghostEl.remove(); ghostEl = null; }
      var drop = document.querySelector('.cv-drop');
      if (drop) drop.classList.remove('on');
      if (!moved) {
        if (!fromPop) { App.__skipClick = true; placeIcon(ref, 'main'); setTimeout(function () { App.__skipClick = false; }, 60); }
        return;
      }
      var dp = docPoint(e.clientX, e.clientY);
      if (!dp) return;
      App.__skipClick = true;
      if (CV.isSkillDoc && CV.isSkillDoc(App.doc)) {
        /* skills 文档：按落点分配（主图标 / 某一枚圆阵 / 新加一枚） */
        var info = CV.skDropIcon(CV.toSkillIcon(ref), e.clientX, e.clientY);
        if (info) App.toast('已换成：' + info, 'ok');
      } else {
        dropAtCursor(ref, e.clientX, e.clientY, tileScreen);
      }
      if (fromPop && typeof closePop === 'function') closePop();
      setTimeout(function () { App.__skipClick = false; }, 60);
    }
    document.addEventListener('pointermove', move);
    document.addEventListener('pointerup', up);
    document.addEventListener('pointercancel', up);
  }

  /* ---------- 品牌标记：四款可切换 ---------- */
  var MARKS = [
    {
      id: 'stack', name: '封面叠层',
      svg: '<svg viewBox="0 0 32 32" width="28" height="28" fill="none" xmlns="http://www.w3.org/2000/svg">' +
        '<defs><linearGradient id="mkA" x1="6" y1="4" x2="30" y2="30" gradientUnits="userSpaceOnUse">' +
        '<stop offset="0" stop-color="#5B93FF"/><stop offset=".55" stop-color="#1F6BFF"/><stop offset="1" stop-color="#0043AD"/>' +
        '</linearGradient></defs>' +
        '<rect x="2.6" y="2.6" width="17.4" height="17.4" rx="5" fill="#C7D8FF" opacity=".72"/>' +
        '<rect x="10.2" y="10.2" width="18.8" height="18.8" rx="5.6" fill="url(#mkA)"/>' +
        '<rect x="13.6" y="14.6" width="9.6" height="2.3" rx="1.15" fill="#fff" opacity=".96"/>' +
        '<rect x="13.6" y="18.6" width="5.4" height="2.3" rx="1.15" fill="#fff" opacity=".62"/>' +
        '<path d="M24.55 20.4l.86 2.44 2.44.86-2.44.86-.86 2.44-.86-2.44-2.44-.86 2.44-.86.86-2.44z" fill="#fff" opacity=".95"/>' +
        '</svg>'
    },
    {
      id: 'construct', name: '构成主义',
      svg: '<svg viewBox="0 0 32 32" width="28" height="28" fill="none" xmlns="http://www.w3.org/2000/svg">' +
        '<defs><linearGradient id="mkB" x1="4" y1="4" x2="28" y2="28" gradientUnits="userSpaceOnUse">' +
        '<stop offset="0" stop-color="#4A86FF"/><stop offset="1" stop-color="#00307F"/></linearGradient>' +
        '<clipPath id="mkBc"><rect x="3" y="3" width="26" height="26" rx="7"/></clipPath></defs>' +
        '<rect x="3" y="3" width="26" height="26" rx="7" fill="url(#mkB)"/>' +
        '<g clip-path="url(#mkBc)">' +
        '<path d="M0 22.6 L32 8.2 L32 15.4 L0 29.8 Z" fill="#fff" opacity=".93"/>' +
        '<path d="M0 16.6 L32 2.2 L32 5.4 L0 19.8 Z" fill="#fff" opacity=".38"/>' +
        '</g>' +
        '<circle cx="9.6" cy="9.2" r="3.5" fill="#fff" opacity=".92"/>' +
        '</svg>'
    },
    {
      id: 'bauhaus', name: '包豪斯',
      svg: '<svg viewBox="0 0 32 32" width="28" height="28" fill="none" xmlns="http://www.w3.org/2000/svg">' +
        '<defs><linearGradient id="mkC" x1="2" y1="2" x2="30" y2="30" gradientUnits="userSpaceOnUse">' +
        '<stop offset="0" stop-color="#4F8CFF"/><stop offset="1" stop-color="#002E7A"/></linearGradient></defs>' +
        '<rect x="2" y="2" width="28" height="28" rx="8" fill="url(#mkC)"/>' +
        '<circle cx="11" cy="10.6" r="4.1" fill="#fff"/>' +
        '<rect x="17.6" y="15.4" width="8.2" height="8.2" rx="1" fill="#BFD4FF" transform="rotate(12 21.7 19.5)"/>' +
        '<path d="M9 20.6l4.7 7.6H4.3z" fill="#fff" opacity=".86"/>' +
        '</svg>'
    },
    {
      id: 'swiss', name: '瑞士极简',
      svg: '<svg viewBox="0 0 32 32" width="28" height="28" fill="none" xmlns="http://www.w3.org/2000/svg">' +
        '<defs><linearGradient id="mkD" x1="3" y1="3" x2="29" y2="29" gradientUnits="userSpaceOnUse">' +
        '<stop offset="0" stop-color="#3C7BFF"/><stop offset="1" stop-color="#002F80"/></linearGradient></defs>' +
        '<rect x="3" y="3" width="26" height="26" rx="4.5" fill="url(#mkD)"/>' +
        '<rect x="8" y="8.6" width="16" height="3.2" rx="1.6" fill="#fff" opacity=".96"/>' +
        '<rect x="8" y="14.9" width="10.6" height="3.2" rx="1.6" fill="#fff" opacity=".56"/>' +
        '<rect x="8" y="21.2" width="16" height="1.6" rx=".8" fill="#fff" opacity=".32"/>' +
        '</svg>'
    }
  ];
  function applyMark(id) {
    var box = document.querySelector('.brand-mark');
    if (!box) return;
    var m = MARKS[0];
    for (var i = 0; i < MARKS.length; i++) if (MARKS[i].id === id) m = MARKS[i];
    box.innerHTML = m.svg;
    box.title = '品牌标记：' + m.name + '（点击切换）';
    box.dataset.mark = m.id;
    try { localStorage.setItem('cover-mark', m.id); } catch (e) { }
  }
  function cycleMark() {
    var cur = null;
    try { cur = localStorage.getItem('cover-mark'); } catch (e) { }
    var idx = 0;
    for (var i = 0; i < MARKS.length; i++) if (MARKS[i].id === cur) idx = i;
    var next = MARKS[(idx + 1) % MARKS.length];
    applyMark(next.id);
    App.toast('品牌标记：' + next.name + '（' + (idx + 2) + '/4）');
  }

  window.Panels = {
    init: init, afterBoot: afterBoot,
    syncInspector: syncInspector, syncLayers: syncLayers, syncStyles: syncStyles, syncContent: syncContent,
    syncHist: syncHist, showShot: showShot, renderShotHistory: renderShotHistory, renderImported: renderImported, syncCanvas: syncCanvas, syncText: syncText, textDirty: textDirty, commit: function () { if (App) App.commit(); },
    smartParse: smartParse
  };
})();


/* ==== studio.js ==== */
/* studio core part 1 */
(function () {
  var CV = window.CV;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var App = { doc: null, sel: null, zoom: 1, hist: [], hi: -1, editing: false, map: {}, locked: false };
  window.App = App;

  /* 命中兜底：没点到图层时按 7px 容差找最近的（细长条 / 1px 线专用） */
  function hitFallback(cx, cy) {
    var pad = 7, best = null;
    for (var i = App.doc.layers.length - 1; i >= 0; i--) {
      var l = App.doc.layers[i];
      if (l.hidden || l.locked) continue;
      var el = App.map[l.id];
      if (!el) continue;
      var r = el.getBoundingClientRect();
      if (!r.width && !r.height) continue;
      if (cx >= r.left - pad && cx <= r.right + pad && cy >= r.top - pad && cy <= r.bottom + pad) {
        best = { l: l, el: el };
        break;
      }
    }
    return best;
  }
  App.hitFallback = hitFallback;

  /* 命中栈：从顶到底列出盖住该点的图层；细线（屏幕宽或高 <=6px）额外给 5px 容差 */
  /* 旋转过的图层：外接矩形会把四个角都算成命中，得按 -rot 反算点 */
  function inRotated(l, el, r, cx, cy, pad) {
    var root = App.root || document.querySelector('#cover .cv');
    if (!root) return false;
    var M = CV.metrics(App.doc), s = stageScale() || 1;
    var rr = root.getBoundingClientRect();
    var px = ((cx - rr.left) / s) / (M.k || 1);          /* 屏幕 → 设计坐标 */
    var py = M.iy((cy - rr.top) / s);
    var w = l.w, h = l.h || (el.offsetHeight / (M.h(1) || 1));
    var a = -(l.rot || 0) * Math.PI / 180;
    var dx = px - (l.x + w / 2), dy = py - (l.y + h / 2);
    var rx = dx * Math.cos(a) - dy * Math.sin(a);
    var ry = dx * Math.sin(a) + dy * Math.cos(a);
    var padDoc = pad / ((M.k * s) || 1);
    return Math.abs(rx) <= w / 2 + padDoc && Math.abs(ry) <= h / 2 + padDoc;
  }

  function layersAt(cx, cy) {
    var out = [];
    App.doc.layers.forEach(function (l) {
      if (l.hidden || l.locked) return;
      var el = App.map[l.id];
      if (!el) return;
      var r = el.getBoundingClientRect();
      if (!r.width && !r.height) return;
      var thin = (r.width <= 6 || r.height <= 6);
      var pad = thin ? 5 : 0;
      if (l.rot) {
        if (inRotated(l, el, r, cx, cy, pad)) out.push({ l: l, el: el, thin: thin });
        return;
      }
      if (cx >= r.left - pad && cx <= r.right + pad && cy >= r.top - pad && cy <= r.bottom + pad) {
        out.push({ l: l, el: el, thin: thin });
      }
    });
    return out.reverse();   /* 顶层在前 */
  }
  /* 取点上的图层：细线优先；deep=true 时从当前选中往下轮一个（Figma 的 Ctrl 深选） */
  function pickAt(cx, cy, deep) {
    var stack = layersAt(cx, cy);
    if (!stack.length) return null;
    if (deep) {
      var idx = -1;
      stack.forEach(function (h, i) { if (h.l.id === App.sel) idx = i; });
      return stack[(idx + 1) % stack.length];
    }
    var t = null;
    stack.forEach(function (h) { if (!t && h.thin) t = h; });
    return t || stack[0];
  }
  App.pickAt = pickAt;

  App.getLayer = function (id) {
    var L = App.doc.layers;
    for (var i = 0; i < L.length; i++) if (L[i].id === id) return L[i];
    return null;
  };
  /* 正在进行的拖拽/缩放/框选可以整体取消（Esc、失焦、pointerup 丢失都走这里） */
  App.cancelDrag = function () {
    var f = App.__dragCancel;
    App.__dragCancel = null;
    if (!f) return false;
    try { f(); } catch (e) { }
    return true;
  };
  /* 拖拽状态清理：pointerup 丢失 / 切窗口 / 失焦时兜底，避免永远「拖不动」 */
  function clearDragState() {
    App.cancelDrag();
    document.body.classList.remove('cv-dragging');
    document.body.classList.remove('marquee-drag');
    document.body.classList.remove('alt-down');
    var mv = document.querySelector('.marquee');
    if (mv) mv.remove();
    var gh = document.querySelector('.icdrag');
    if (gh) gh.remove();
  }
  App.clearDragState = clearDragState;
  window.addEventListener('blur', clearDragState);
  document.addEventListener('visibilitychange', function () { if (document.hidden) clearDragState(); });
  document.addEventListener('pointercancel', clearDragState);
  /* 任何新的按下都先清一次历史状态 */
  document.addEventListener('pointerdown', function () { 
    document.body.classList.remove('marquee-drag');
  }, true);

  /* 真实缩放：量渲染宽 / CSS 宽反推，transform / zoom / 改宽度都准 */
  function stageScale() {
    var cv = App.root || document.querySelector('#cover .cv');
    if (!cv) return App.zoom || 1;
    var w = cv.getBoundingClientRect().width;
    var dw = cv.offsetWidth || (App.doc && App.doc.w) || w;
    return (w > 0 && dw > 0) ? w / dw : (App.zoom || 1);
  }
  App.stageScale = stageScale;

  /* 屏幕像素 → 设计单位：用图层自身渲染宽反推，内容被缩放也不会偏 */
  function screenToDoc(el, l) {
    /* 与 style 写入严格互逆：style = M.x(l.x)，屏幕 = style * stageScale */
    try {
      var M = CV.metrics(App.doc);
      var s = stageScale();
      if (s > 0 && M.k > 0) {
        var y0 = (l && l.y) || 0;
        var dyDoc = Math.abs(M.y(y0 + 1) - M.y(y0)) || M.k;   /* y 方向是分段线性，取局部斜率 */
        return { x: 1 / (M.k * s), y: 1 / (dyDoc * s) };
      }
    } catch (e) { }
    var s2 = stageScale();
    var k2 = s2 > 0 ? 1 / s2 : 1;
    return { x: k2, y: k2 };
  }
  App.screenToDoc = screenToDoc;

  App.selLayer = function () { return App.sel ? App.getLayer(App.sel) : null; };

  App.pushHist = function () {
    var snap = JSON.stringify(App.doc);
    if (App.hist[App.hi] === snap) return;
    App.hist = App.hist.slice(0, App.hi + 1);
    App.hist.push(snap);
    if (App.hist.length > 80) App.hist.shift();
    App.hi = App.hist.length - 1;
    saveLocal();
    if (window.Panels) Panels.syncHist();
  };
  App.undo = function () {
    if (!App.hist || App.hist.length < 2) { App.toast('没有可撤销的步骤'); return false; }
    if (App.hi <= 0) return;
    App.hi--; App.doc = JSON.parse(App.hist[App.hi]); App.sel = null; App.apply(); saveLocal();
    if (window.Panels) Panels.syncHist();
    App.toast('已撤销');
  };
  App.redo = function () {
    if (!App.hist || App.hi >= App.hist.length - 1) { App.toast('没有可重做的步骤'); return false; }
    App.hi++; App.doc = JSON.parse(App.hist[App.hi]); App.sel = null; App.apply(); saveLocal();
    if (window.Panels) Panels.syncHist();
    App.toast('已重做');
  };

  function saveLocal() {
    try { localStorage.setItem('cover-studio-doc', JSON.stringify(App.doc)); } catch (e) { }
  }
  App.loadLocal = function () {
    try { var s = localStorage.getItem('cover-studio-doc'); return s ? JSON.parse(s) : null; }
    catch (e) { return null; }
  };

  App.setDoc = function (doc, keepSel) {
    App.doc = doc;
    if (!keepSel) App.sel = null;
    App.pushHist();
    App.apply();
  };
  var CONTENT_ROLES = ['series', 'kicker', 'date', 'title', 'sub', 'foot'];
  /* 文案真源 = doc.content；图层里同名的文字只在 content 缺这一项时兜底。
     （以前是「图层反向覆盖 content」，装饰层一多就会把 series/date 写串，越换风格越乱） */
  App.content = function () {
    var c = JSON.parse(JSON.stringify(App.doc.content || CV.defaultContent()));
    CONTENT_ROLES.forEach(function (role) {
      if (c[role] != null && String(c[role]).trim() !== '') return;
      var l = null;
      App.doc.layers.forEach(function (x) { if (x.role === role && !l) l = x; });
      if (l) c[role] = l.text;
    });
    var ic = null;
    App.doc.layers.forEach(function (x) { if (x.type === 'icon' && x.role === 'icon' && !ic) ic = x; });
    if (ic) c.icon = ic.icon;
    return c;
  };
  /* 这期 = 今天：未锁定日期时，开机与过零点自动把日期换成当天，期号/报头跟着重算 */
  App.refreshIssueDate = function (silent) {
    var t = CV.todayStr();
    var d = App.doc || {};
    var cur = d.skill ? d.skill.date : (d.content && d.content.date);
    var norm = cur ? String(cur).replace(/[.\/]/g, '-').slice(0, 10) : '';
    if (norm === t) return false;
    var changed = false;
    if (d.skill) {
      if (d.skill.dateLock) return false;
      /* 跨零点翻页时：期号来源=手动（默认）就把翻页前那一期固化，日期换了期号不动；
         来源=跟随才整版一起翻。用户自己写的报头永远不覆盖。 */
      if (d.skill.issueFollow === true) {
        d.skill.issue = '';
        d.skill.header = '';
      } else if (!d.skill.issue) {
        d.skill.issue = String(CV.issueFor(norm || t));
      }
      d.skill.date = t;
      changed = true;
    }
    if (!d.content) d.content = {};
    if (!d.content.dateLock) { d.content.date = t.replace(/-/g, '.'); changed = true; }
    (d.layers || []).forEach(function (l) {
      if (l && l.role === 'date' && l.type === 'text' && !d.content.dateLock) l.text = t.replace(/-/g, '.');
    });
    if (changed) {
      App.apply();
      App.commit();
      if (!silent) App.toast('这期已更新为 ' + t, 'ok');
    }
    return changed;
  };
  App.todayIs = function () { return CV.todayStr(); };

  App.setRatio = function (id) {
    var RT = CV.ratioOf(id);
    if (CV.isSkillDoc && CV.isSkillDoc(App.doc)) {
      App.doc.ratio = id;
      if (App.doc.skill) App.doc.skill.ratio = CV.skillRatioOf(id);
      App.recompose({ ratio: id });
      App.toast('画幅：' + RT.name + ' · ' + RT.w + '×' + RT.h, 'ok');
      return;
    }
    var wasP = App.doc.h > App.doc.w;
    var nowP = RT.h > RT.w;
    if (wasP !== nowP) {
      var next = CV.ALT[App.doc.layout] || (nowP ? 'stack' : 'hero');
      App.recompose({ ratio: RT.id, layout: next });
    } else {
      App.doc.w = RT.w;
      App.doc.h = RT.h;
      App.doc.ratio = RT.id;
      App.apply();
      App.commit();
      saveLocal();
    }
    App.toast('画幅：' + RT.name + ' · ' + RT.w + '×' + RT.h, 'ok');
  };
  App.recompose = function (opts) {
    /* 旧代码在这里给 press 塞过 bgPattern=skeuomorphism，skills 版式会被那层拟物底纹盖住，
       已经删掉：press 的底纹由 skills 真源自己画 */
    opts = opts || {};
    var content = opts.content || App.content();
    var keep = App.doc.layers.filter(function (l) { return l.type === 'image' && l.role === 'bg'; });
    var doc = CV.compose(opts.style || App.doc.style, opts.layout || App.doc.layout, content, opts.ratio || App.doc.ratio, App.doc);
    if (keep.length) doc.layers = keep.concat(doc.layers);
    doc.id = App.doc.id;
    doc.brand = App.doc.brand;   /* 保留采样到的品牌色 */
    App.doc = doc; App.sel = null;
    App.pushHist(); App.apply(); saveLocal();
  };

  /* 纸纹实时预览：拖滑块时只改 fx 的内联样式，零重绘 */
  /* 背景：纯色 / 渐变（实时预览，松手才进撤销栈） */
  App.setBgPattern = function (id) {
    if (!id) delete App.doc.bgPattern; else App.doc.bgPattern = id;
    App.apply(); App.commit();
  };

  App.setBg = function (css, commit) {
    App.doc.bg = css;
    if (App.root) App.root.style.background = css;
    if (commit) App.commit();
  };
  App.gradientCss = function (a, b, angle) {
    return 'linear-gradient(' + angle + 'deg,' + a + ' 0%,' + b + ' 100%)';
  };
  App.setBgImage = function (obj) {
    if (obj === null) delete App.doc.bgImage;
    else App.doc.bgImage = Object.assign({ fit: 'cover', blur: 0, dim: 0, x: 0, y: 0, w: 100, h: 100, opacity: 100, fade: { dir: 'none', strength: 45 } }, App.doc.bgImage || {}, obj);
    App.apply();
    App.commit();
  };
  /* 上传图片 -> 压缩到 1920 宽以内，存 dataURL */
  App.readImageFile = function (file, cb) {
    var fr = new FileReader();
    fr.onload = function () {
      var img = new Image();
      img.onload = function () {
        var maxW = 1920, sc = Math.min(1, maxW / img.naturalWidth);
        var c = document.createElement('canvas');
        c.width = Math.round(img.naturalWidth * sc);
        c.height = Math.round(img.naturalHeight * sc);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        try { cb(c.toDataURL('image/jpeg', 0.86)); } catch (e) { cb(fr.result); }
      };
      img.onerror = function () { cb(fr.result); };
      img.src = fr.result;
    };
    fr.readAsDataURL(file);
  };

  App.paperLive = function () {
    var root = App.root;
    if (!root) return;
    var p = App.doc.paper || {};
    var on = p.on === true;
    var hasPaper = !!root.querySelector('.cv-fx.paper');
    if (on !== hasPaper) { App.apply(); return; }      /* 开关状态变化才需要重建 */
    var po = (p.opacity == null ? 80 : p.opacity) / 100;
    var pn = (p.noise == null ? 60 : p.noise) / 100;
    var ps = p.scale == null ? 260 : p.scale;
    var e1 = root.querySelector('.cv-fx.paper');
    if (e1) { e1.style.opacity = (po * 0.55).toFixed(3); e1.style.backgroundSize = ps + 'px ' + ps + 'px'; }
    var e2 = root.querySelector('.cv-fx.wrinkle');
    if (e2) { e2.style.opacity = (po * 0.34).toFixed(3); e2.style.backgroundSize = (ps * 1.9) + 'px ' + (ps * 1.9) + 'px'; }
    var e3 = root.querySelector('.cv-fx.grain');
    if (e3) { e3.style.opacity = (pn * 0.5).toFixed(3); e3.style.backgroundSize = Math.max(32, Math.round(ps * 0.5)) + 'px ' + Math.max(32, Math.round(ps * 0.5)) + 'px'; }
  };

  /* 网格间距实时预览：直接挪 DOM，不整屏重绘 */
  App.gridLive = function (cols, gap) {
    var pk = App.iconSet();
    var set = pk.list;
    if (!set.length) { App.gridArrange(cols, gap); return; }
    App.gridPlace(set, cols, gap);
    var ML = CV.metrics(App.doc);
    set.forEach(function (l) {
      var el = App.map[l.id];
      if (el) { el.style.left = ML.x(l.x) + 'px'; el.style.top = ML.y(l.y) + 'px'; }
    });
    if (App.drawSel) App.drawSel();
  };

  App.apply = function (opts) {
    if (App.editing) return;
    var quiet = !!(opts && opts.quiet);
    var host = $('#cover');
    var out = CV.render(App.doc, host, { edit: true });
    [].forEach.call(out.root.querySelectorAll('.cv-text[contenteditable]'), function (e) { e.removeAttribute('contenteditable'); });
    App.map = out.map;
    App.root = out.root;
    bindStage(out.root);
    if (!quiet) App.fitZoom();
    drawSel();
    if (quiet) return;
    if (CV.isSkillDoc && CV.isSkillDoc(App.doc) && window.Panels && Panels.syncContent) Panels.syncContent();
    /* 画布页要跟着「skills ↔ 图层」切换重建，否则换了风格还显示上一套的区块 */
    if (window.Panels && Panels.syncCanvas) Panels.syncCanvas();
    /* 文字页同样要跟着风格/引擎重建（skills 版式列块，图层风格列元素库） */
    if (window.Panels && Panels.syncText) Panels.syncText();
    if (App.syncBrand) requestAnimationFrame(function () { App.syncBrand(); });
    (function () {
      var bs = document.getElementById('brandSub');
      if (bs && CV.STYLES) bs.textContent = 'COVER STUDIO · ' + CV.STYLES.length + ' STYLES';
    })();
    if (window.Panels) {
      if (!App.suppress) Panels.syncInspector();
      Panels.syncLayers();
      Panels.syncStyles();
    }
  };
  /* 从主视觉图标取品牌色，套到背景与标题上（只改颜色，不动版式） */
  App.__brandFor = null;
  App.syncBrand = function () {
    var doc = App.doc;
    if (doc.style !== 'xiaoxinya') return;
    var ic = null;
    doc.layers.forEach(function (l) { if (!ic && l.type === 'icon' && l.role === 'icon') ic = l; });
    if (!ic) return;
    var key = ic.icon;
    if (App.__brandFor === key) return;
    var el = App.map[ic.id];
    if (!el || !el.complete || !el.naturalWidth) {
      App.__brandTry = (App.__brandTry || 0) + 1;
      if (App.__brandTry < 12) setTimeout(function () { App.syncBrand(); }, 160);
      return;
    }
    App.__brandTry = 0;
    var c = CV.brandColorOf(el);
    if (!c) {
      App.__brandTry = (App.__brandTry || 0) + 1;
      if (App.__brandTry < 12) setTimeout(function () { App.syncBrand(); }, 160);
      return;
    }
    App.__brandFor = key;
    doc.brand = c;
    doc.bg = 'linear-gradient(135deg,' + CV.tint(c, 0.92) + ' 0%,' + CV.tint(c, 0.875) + ' 55%,' + CV.tint(c, 0.82) + ' 100%)';
    if (App.root) App.root.style.background = doc.bg;
    doc.layers.forEach(function (l) {
      if (l.role === 'title') l.color = c;
      else if (l.role === 'pill') l.color = c;
      else if (l.role === 'kicker') l.color = CV.tint(c, 0.18);
      else return;
      var e2 = App.map[l.id];
      if (e2) { if (l.type === 'shape') e2.style.background = l.color; else e2.style.color = l.color; }
    });
    App.commit();
  };

  App.schedule = (function () {
    var q = false;
    return function () {
      if (q) return;
      q = true;
      /* quiet：打字时只重画画布，不重建左右面板（否则输入框被换掉、必须重新点一次） */
      requestAnimationFrame(function () { q = false; App.apply({ quiet: true }); });
    };
  })();

  /* 缩放：以某个屏幕点为锚（默认画布中心保持不动） */
  App.applyZoom = function (z, clientX, clientY) {
    var wrap = $('#stageScroll'), box = $('#stageBox');
    var coverEl = $('#cover');
    z = Math.max(0.1, Math.min(4, z));
    var old = App.zoom || 1;
    var oldRect = coverEl ? coverEl.getBoundingClientRect() : null;
    var docX = oldRect ? (clientX - oldRect.left) / old : null;
    var docY = oldRect ? (clientY - oldRect.top) / old : null;
    App.zoom = z;
    box.style.width = Math.round(App.doc.w * z) + 'px';
    box.style.height = Math.round(App.doc.h * z) + 'px';
    var cover = $('#cover'), selL = $('#selLayer');
    [cover, selL].forEach(function (el) {
      el.style.transformOrigin = 'top left';
      el.style.transform = 'scale(' + z + ')';
      el.style.width = App.doc.w + 'px';
      el.style.height = App.doc.h + 'px';
    });
    selL.style.position = 'absolute';
    selL.style.left = '0';
    selL.style.top = '0';
    var zp = $('#zoomLabel');
    if (zp) zp.textContent = Math.round(z * 100) + '%';
    if (docX != null) {
      var nr = cover.getBoundingClientRect();
      var wr = wrap.getBoundingClientRect();
      wrap.scrollLeft += (nr.left - wr.left) + docX * z - (clientX - wr.left);
      wrap.scrollTop += (nr.top - wr.top) + docY * z - (clientY - wr.top);
    }
  };

  App.fitZoom = function () {
    var wrap = $('#stageScroll');
    var aw = wrap.clientWidth - 60, ah = wrap.clientHeight - 60;
    var z = Math.min(aw / App.doc.w, ah / App.doc.h, 1);
    z = Math.max(0.12, Math.round(z * 1000) / 1000);
    var wr = wrap.getBoundingClientRect();
    App.applyZoom(z, wr.left + wrap.clientWidth / 2, wr.top + wrap.clientHeight / 2);
  };

  App.multi = [];
  App.selSet = function () {
    var ids = App.multi.length ? App.multi : (App.sel ? [App.sel] : []);
    var out = [];
    ids.forEach(function (id) { var l = App.getLayer(id); if (l) out.push(l); });
    return out;
  };
  App.select = function (id, additive) {
    if (!id) { App.sel = null; App.multi = []; }
    else if (additive) {
      var i = App.multi.indexOf(id);
      if (i > -1) App.multi.splice(i, 1);
      else App.multi.push(id);
      App.sel = App.multi.length ? App.multi[App.multi.length - 1] : null;
    } else {
      App.multi = [id];
      App.sel = id;
    }
    drawSel();
    if (window.Panels) { Panels.syncInspector(); Panels.syncLayers(); }
  };
  App.deselect = function () { App.select(null); };
  App.selectMany = function (ids) {
    App.multi = (ids || []).slice();
    App.sel = App.multi.length ? App.multi[App.multi.length - 1] : null;
    drawSel();
    if (window.Panels) { Panels.syncInspector(); Panels.syncLayers(); }
    if (App.multi.length) App.toast('已框选 ' + App.multi.length + ' 个图层', 'ok');
  };
  App.selectAll = function () {
    App.multi = App.doc.layers.filter(function (l) { return !l.hidden; }).map(function (l) { return l.id; });
    App.sel = App.multi[App.multi.length - 1] || null;
    drawSel();
    if (window.Panels) { Panels.syncInspector(); Panels.syncLayers(); }
  };

  /* 参考线常显：中线 / 三分线 / 安全区（只画在编辑器覆盖层，不进出图） */
  function drawGuides() {
    var host = $('#selLayer');
    if (!host) return;
    [].forEach.call(host.querySelectorAll('.guide-line'), function (n) { n.remove(); });
    var g = App.doc.guides || {};
    if (g.on === false) return;
    var W = App.doc.w, H = App.doc.h, S = 64;
    var vs = [W / 2, W / 3, (W * 2) / 3, S, W - S];
    var hs = [H / 2, H / 3, (H * 2) / 3, S, H - S];
    vs.forEach(function (x, i) {
      var d = document.createElement('div');
      d.className = 'guide-line' + (i === 0 ? ' strong' : '');
      d.style.cssText = 'position:absolute;left:' + x + 'px;top:0;width:1px;height:' + H + 'px;pointer-events:none;' +
        'background:' + (i === 0 ? 'rgba(255,45,135,.55)' : 'rgba(0,101,253,.28)');
      host.appendChild(d);
    });
    hs.forEach(function (y, i) {
      var d = document.createElement('div');
      d.className = 'guide-line' + (i === 0 ? ' strong' : '');
      d.style.cssText = 'position:absolute;top:' + y + 'px;left:0;height:1px;width:' + W + 'px;pointer-events:none;' +
        'background:' + (i === 0 ? 'rgba(255,45,135,.55)' : 'rgba(0,101,253,.28)');
      host.appendChild(d);
    });
  }
  App.drawGuides = drawGuides;

  /* 选中圆阵成员时，返回整组包围盒（让外框包住整组并跟手） */
  /* 用成员元素的屏幕矩形换算成覆盖层坐标（覆盖层与画布同为 doc 像素） */
  function unionRectInStage(ids) {
    var root = App.root; if (!root) return null;
    var rr = root.getBoundingClientRect(), s = stageScale() || 1;
    var x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    ids.forEach(function (id) {
      var el = App.map[id]; if (!el) return;
      var r = el.getBoundingClientRect();
      if (!r.width && !r.height) return;
      x0 = Math.min(x0, r.left); y0 = Math.min(y0, r.top);
      x1 = Math.max(x1, r.right); y1 = Math.max(y1, r.bottom);
    });
    if (!isFinite(x0)) return null;
    return { x: (x0 - rr.left) / s, y: (y0 - rr.top) / s, w: (x1 - x0) / s, h: (y1 - y0) / s };
  }

  function clusterSelBounds() {
    /* 只用真实存在的圆阵成员（cring_ 环 + 对应图标）的当前坐标，不用历史 base */
    var ids = clusterMembers().map(function (l) { return l.id; });
    if (ids.length < 2) return null;
    var sel = (App.multi && App.multi.length) ? App.multi : (App.sel ? [App.sel] : []);
    if (!sel.length) return null;
    var hit = false;
    sel.forEach(function (id) { if (ids.indexOf(id) > -1) hit = true; });
    if (!hit) return null;
    var b = { x: 1e9, y: 1e9, x2: -1e9, y2: -1e9 };
    ids.forEach(function (id) {
      var l = App.getLayer(id); if (!l) return;
      var e2 = App.map[id];
      var h = l.type === 'text' ? (e2 ? e2.offsetHeight : l.h || 0) : (l.h || l.w || (e2 ? e2.offsetHeight : 0));
      b.x = Math.min(b.x, l.x); b.y = Math.min(b.y, l.y);
      b.x2 = Math.max(b.x2, l.x + (l.w || 0)); b.y2 = Math.max(b.y2, l.y + h);
    });
    var ur = unionRectInStage(ids);
    if (!ur) return null;
    ur.n = ids.length;
    return ur;
  }

  function drawSel() {
    var host = $('#selLayer');
    if (!host) return;
    host.innerHTML = '';
    if (CV.isSkillDoc && CV.isSkillDoc(App.doc)) { drawSkillSel(host); return; }
    var cb = clusterSelBounds();
    if (cb) {
      var b = $('#selBox') || document.createElement('div');
      b.id = 'selBox';
      b.className = 'sel';
      b.style.cssText = 'position:absolute;left:' + cb.x + 'px;top:' + cb.y + 'px;width:' + cb.w + 'px;height:' + cb.h + 'px;pointer-events:none';
      host.appendChild(b);
      showSelInfo({ length: cb.n, x: cb.x, y: cb.y, w: cb.w, h: cb.h }, 'cluster');
      return;
    }
    var set = App.selSet();
    showSelInfo(set);
    if (!set.length) return;
    if (set.length > 6) {
      var b = { x: 1e9, y: 1e9, x2: -1e9, y2: -1e9 };
      set.forEach(function (l) {
        var e2 = App.map[l.id]; if (!e2) return;
        var h = l.type === 'text' ? e2.offsetHeight : (l.h || e2.offsetHeight);
        b.x = Math.min(b.x, l.x); b.y = Math.min(b.y, l.y);
        b.x2 = Math.max(b.x2, l.x + l.w); b.y2 = Math.max(b.y2, l.y + h);
      });
      var ur2 = unionRectInStage(set.map(function (l) { return l.id; })) || { x: b.x, y: b.y, w: 0, h: 0 };
      var box = document.createElement('div');
      box.className = 'sel secondary';
      box.style.left = ur2.x + 'px'; box.style.top = ur2.y + 'px';
      box.style.width = ur2.w + 'px'; box.style.height = ur2.h + 'px';
      var tg = document.createElement('div');
      tg.className = 'tag';
      tg.textContent = set.length + ' 个图层 · Esc 取消';
      box.appendChild(tg);
      host.appendChild(box);
      return;
    }
    set.forEach(function (l) {
      var el2 = App.map[l.id];
      if (!el2) return;
      var box = document.createElement('div');
      box.className = 'sel' + (l.id === App.sel ? '' : ' secondary');
      box.style.left = el2.offsetLeft + 'px';
      box.style.top = el2.offsetTop + 'px';
      /* 文字按字形实际外框（Range）贴合：l.w 是排版宽度，常常比字宽很多 */
      var bw = Math.max(el2.offsetWidth, el2.scrollWidth), bh = Math.max(el2.offsetHeight, el2.scrollHeight);
      if (l.type === 'text') {
        try {
          var rg = document.createRange();
          rg.selectNodeContents(el2);
          var ir = rg.getBoundingClientRect();
          if (ir.width > 0) {
            var er = el2.getBoundingClientRect();
            var z = (stageScale && stageScale()) || 1;
            var pad = 10;
            box.style.left = Math.round((el2.offsetLeft + (ir.left - er.left) / z - pad)) + 'px';
            box.style.top = Math.round((el2.offsetTop + (ir.top - er.top) / z - pad * 0.5)) + 'px';
            bw = ir.width / z + pad * 2;
            bh = ir.height / z + pad;
          }
        } catch (e) { }
      }
      box.style.width = bw + 'px';
      box.style.height = bh + 'px';
      if (l.rot) box.style.transform = 'rotate(' + l.rot + 'deg)';
      if (l.id === App.sel) {
        var tag = document.createElement('div');
        tag.className = 'tag';
        var M1 = CV.metrics(App.doc);
        tag.textContent = (set.length > 1 ? set.length + ' 个 · ' : '') + (l.role || l.type) + ' · ' +
          Math.round(M1.w(l.w)) + ' × ' + Math.round(el2.offsetHeight);
        box.appendChild(tag);
        ['nw', 'ne', 'sw', 'se'].forEach(function (k) {
          if (l.type === 'text' && (k === 'nw' || k === 'sw')) return;
          var hd = document.createElement('div');
          hd.className = 'h';
          hd.dataset.h = k;
          hd.addEventListener('pointerdown', function (e) { startResize(e, k); });
          box.appendChild(hd);
        });
      }
      host.appendChild(box);
    });
  }
  /* skills 版式：选择框只画框和标签（版式尺寸由真源算，不给缩放手柄） */
  var SK_LABEL = CV.SK_LABEL || {};
  function drawSkillSel(host) {
    var sel = CV.skolSel || {};
    if (!sel.key) { showSelInfo([]); return; }
    var el2 = CV.skillEl(sel.key);
    var box = CV.skillRect(el2);
    if (!box) return;
    var d = document.createElement('div');
    d.className = 'sel';
    d.style.cssText = 'position:absolute;left:' + box.x + 'px;top:' + box.y + 'px;width:' + box.w + 'px;height:' + box.h + 'px;pointer-events:none';
    var tg = document.createElement('div');
    tg.className = 'tag';
    var sc = CV.skScaleGet ? CV.skScaleGet(sel.key) : 1;
    tg.textContent = (SK_LABEL[sel.key] || sel.key) + ' · ' + Math.round(box.w) + '×' + Math.round(box.h) +
      (Math.abs(sc - 1) > 0.01 ? ' · ×' + sc.toFixed(2) : '') +
      (CV.__skFieldOf && CV.__skFieldOf[sel.key] ? ' · 双击改字' : '');
    d.appendChild(tg);
    /* 四角缩放：拖角=缩放这一块，双击标签复位 */
    ['nw', 'ne', 'sw', 'se'].forEach(function (k) {
      var hd = document.createElement('div');
      hd.className = 'h';
      hd.dataset.h = k;
      hd.style.pointerEvents = 'auto';
      hd.addEventListener('pointerdown', function (e) { CV.skScaleStart(e, sel.key, k); });
      d.appendChild(hd);
    });
    tg.style.pointerEvents = 'auto';
    tg.title = '双击复位缩放';
    tg.addEventListener('dblclick', function () {
      CV.skScaleReset(sel.key);
      App.pushHist(); App.apply(); App.commit();
    });
    host.appendChild(d);
    showSelInfo([]);
  }
  App.drawSel = drawSel;

  var selInfoEl = null;
  function showSelInfo(set) {
    if (!selInfoEl) {
      selInfoEl = document.createElement('div');
      selInfoEl.id = 'selInfo';
      selInfoEl.className = 'selinfo';
      document.body.appendChild(selInfoEl);
    }
    if (!set || set.length < 2) { selInfoEl.classList.remove('on'); return; }
    var l = App.selLayer();
    selInfoEl.innerHTML = '<b>已选 ' + set.length + ' 个图层</b>' +
      '<span>主选：' + CV.esc((l && (l.role || l.type)) || '-') + '</span>' +
      '<button type="button">取消选择 (Esc)</button>';
    selInfoEl.querySelector('button').addEventListener('click', function () { App.deselect(); });
    selInfoEl.classList.add('on');
  }

  document.addEventListener('keydown', function (e) { if (e.key === 'Alt') document.body.classList.add('alt-down'); });
  document.addEventListener('keyup', function (e) { if (e.key === 'Alt') document.body.classList.remove('alt-down'); });
  window.addEventListener('blur', function () { document.body.classList.remove('alt-down'); });
  /* ---------------- 画布交互 ---------------- */
  function bindStage(root) {
    if (CV.isSkillDoc && CV.isSkillDoc(App.doc)) { CV.bindSkill(root, App); return; }
    if (root._bound) return;
    root._bound = true;
    /* 中键：任意位置起框选，顺便压掉浏览器自动滚动 */
    root.addEventListener('mousedown', function (e) { if (e.button === 1) e.preventDefault(); });
    root.addEventListener('auxclick', function (e) { if (e.button === 1) e.preventDefault(); });
    root.addEventListener('pointerdown', function (e) {
      if (e.button === 1) {
        e.preventDefault();
        startMarquee(e, e.shiftKey, true);   /* 中键：只框图标 */
        return;
      }
      if (e.button !== 0) return;
      var deep = e.ctrlKey || e.metaKey;
      var pick = pickAt(e.clientX, e.clientY, deep);
      if (!pick) {
        if (!e.shiftKey) App.deselect();
        startMarquee(e, e.shiftKey, false);
        return;
      }
      var el = pick.el;
      var l = pick.l;
      /* 点已多选中的元素时不要打散多选，否则整组拖动失效 */
      var inMulti = App.multi.length > 1 && App.multi.indexOf(l.id) > -1;
      if (e.shiftKey || !inMulti) {
        App.select(l.id, e.shiftKey);
      } else {
        App.sel = l.id;
        drawSel();
        if (window.Panels) { Panels.syncInspector(); Panels.syncLayers(); }
      }
      if (App.editing) return;
      /* 自己判定双击：同一个文字图层 350ms 内点两下 → 直接进入编辑 */
      var now = Date.now();
      if (l.type === 'text' && App.__lastClick && App.__lastClick.id === l.id && now - App.__lastClick.t < 320) {
        App.__lastClick = null;
        startEdit(el, l);
        return;
      }
      App.__lastClick = { id: l.id, t: now };
      startDrag(e, el, l);
    });
    root.addEventListener('dblclick', function (e) {
      var el = e.target.closest ? e.target.closest('.cv-text') : null;
      if (!el) return;
      var l = App.getLayer(el.dataset.id);
      if (!l) return;
      e.preventDefault();
      startEdit(el, l);
    });
    root.addEventListener('paste', function (e) {
      if (!App.editing) return;
      e.preventDefault();
      var t = (e.clipboardData || window.clipboardData).getData('text');
      document.execCommand('insertText', false, t);
    });
    root.addEventListener('dragover', function (e) {
      if (e.dataTransfer && e.dataTransfer.types && e.dataTransfer.types.indexOf('Files') > -1) {
        e.preventDefault();
        if (root._drop) root._drop.classList.add('on');
        return;
      }
      if (!App.gdragging) return;
      e.preventDefault();
      e.dataTransfer.dropEffect = 'none';
    });
    root.addEventListener('dragleave', function () { if (root._drop) root._drop.classList.remove('on'); });
    root.addEventListener('drop', function (e) {
      if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files.length) {
        e.preventDefault();
        App.pickImage(e.dataTransfer.files[0], false);
        return;
      }
      if (root._drop) root._drop.classList.remove('on');
      /* 图标投放统一走 panels.js 的指针拖拽（比例换算 + 与格子同尺寸），这里不再处理 */
    });
  }

  var NG = [];
  function showGuides(list) {
    var host = $('#selLayer');
    NG.forEach(function (g) { g.remove(); });
    NG = (list || []).map(function (g) {
      var d = document.createElement('div');
      d.className = 'guide';
      d.style.cssText = g.vertical
        ? 'left:' + g.at + 'px;top:0;width:1px;height:' + App.doc.h + 'px'
        : 'top:' + g.at + 'px;left:0;height:1px;width:' + App.doc.w + 'px';
      host.appendChild(d);
      return d;
    });
  }

  function startDrag(e, el, l) {
    var sx = e.clientX, sy = e.clientY, ox = l.x, oy = l.y, moved = false, z = screenToDoc(el, l);
    /* 命中已多选的图层时，整组一起拖 */
    var group = null, fromCluster = false;
    if (App.multi.length > 1 && App.multi.indexOf(l.id) > -1) {
      group = App.selSet().map(function (x) { return { id: x.id, x: x.x, y: x.y }; });
    } else if (App.clusterIds) {
      var cids = App.clusterIds();
      if (cids.length > 1 && cids.indexOf(l.id) > -1) {
        fromCluster = true;
        group = cids.map(function (id) { return App.getLayer(id); })
          .filter(Boolean).map(function (x) { return { id: x.id, x: x.x, y: x.y }; });
      }
    }
    function move(ev) {
      var dx = (ev.clientX - sx) * z.x, dy = (ev.clientY - sy) * z.y;
      if (!moved && Math.abs(dx) + Math.abs(dy) < 1.5) return;
      moved = true;
      document.body.classList.add('cv-dragging');
      if (group) {
        var MG = CV.metrics(App.doc);
        group.forEach(function (g) {
          var L = App.getLayer(g.id);
          if (!L) return;
          L.x = g.x + dx; L.y = g.y + dy;
          var e2 = App.map[g.id];
          if (e2) { e2.style.left = MG.x(L.x) + 'px'; e2.style.top = MG.y(L.y) + 'px'; }
        });
        drawSel();
        return;
      }
      var nx = ox + dx, ny = oy + dy;
      var sn = (!ev.altKey && App.doc.snap && App.doc.snap.on === true) ? snapPos(nx, ny, l) : null;   /* 吸附默认关：要跟手 */
      if (sn) { nx = sn.x; ny = sn.y; showGuides(sn.guides); }
      var MWd = (CV.MASTER ? CV.MASTER.w : 1160), MHd = (CV.MASTER ? CV.MASTER.h : 720);
      var halfW = (l.w || 0) * 0.5, halfH = ((l.type === 'text' ? el.offsetHeight : l.h) || l.w || 0) * 0.5;
      l.x = Math.min(Math.max(nx, -halfW), MWd - halfW);
      l.y = Math.min(Math.max(ny, -halfH), MHd - halfH);
      var M1 = CV.metrics(App.doc);
      el.style.left = M1.x(l.x) + 'px'; el.style.top = M1.y(l.y) + 'px';
      drawSel();
    }
    function cancel() {
      document.removeEventListener('pointermove', move);
      document.removeEventListener('pointerup', up);
      document.body.classList.remove('cv-dragging');
      showGuides([]);
      if (group) group.forEach(function (g) { var L = App.getLayer(g.id); if (L) { L.x = g.x; L.y = g.y; } });
      else { l.x = ox; l.y = oy; }
      App.apply();
    }
    function up() {
      App.__dragCancel = null;
      document.removeEventListener('pointermove', move);
      document.removeEventListener('pointerup', up);
      document.body.classList.remove('cv-dragging');
      showGuides([]);
      if (moved) {
        if (group) { App.apply(); if (fromCluster && App.refreshClusterBase) App.refreshClusterBase(); App.toast('已移动 ' + group.length + ' 个图层'); }
        App.commit();
        if (window.Panels) Panels.syncInspector();
      }
    }
    App.__dragCancel = cancel;
    document.addEventListener('pointermove', move);
    document.addEventListener('pointerup', up);
  }

  function snapPos(x, y, l) {
    var T = 5, out = { x: x, y: y, guides: [] }, W = App.doc.w, H = App.doc.h, hh = l.h || 0;
    var cx = [0, Math.round((W - l.w) / 2), W - l.w, 64, W - 64 - l.w];
    var cy = [0, Math.round((H - hh) / 2), H - hh, 64, H - 64 - hh];
    for (var i = 0; i < cx.length; i++) {
      if (Math.abs(x - cx[i]) < T) { out.x = cx[i]; out.guides.push({ at: cx[i] + (i === 1 ? l.w / 2 : 0), vertical: true }); break; }
    }
    for (var j = 0; j < cy.length; j++) {
      if (Math.abs(y - cy[j]) < T) { out.y = cy[j]; out.guides.push({ at: cy[j], vertical: false }); break; }
    }
    return out.guides.length ? out : null;
  }

  function startResize(e, dir) {
    e.stopPropagation();
    e.preventDefault();
    var l = App.selLayer(); if (!l) return;
    var el = App.map[l.id]; if (!el) return;
    var sx = e.clientX, sy = e.clientY, z = screenToDoc(el, l);
    var o = { x: l.x, y: l.y, w: l.w, h: l.h || el.offsetHeight };
    var ratio = o.w ? o.h / o.w : 1;
    document.body.classList.add('cv-dragging');
    function move(ev) {
      var dx = (ev.clientX - sx) * z.x, dy = (ev.clientY - sy) * z.y;
      var x = o.x, y = o.y, w = o.w, h = o.h;
      if (dir.indexOf('e') > -1) w = o.w + dx;
      if (dir.indexOf('w') > -1) { w = o.w - dx; x = o.x + dx; }
      if (dir.indexOf('s') > -1) h = o.h + dy;
      if (dir.indexOf('n') > -1) { h = o.h - dy; y = o.y + dy; }
      w = Math.max(32, w);
      if (l.type === 'text') h = el.offsetHeight;
      else h = Math.max(8, ev.shiftKey ? w * ratio : h);
      l.x = Math.round(x); l.y = Math.round(y); l.w = Math.round(w);
      if (l.type !== 'text') l.h = Math.round(h);
      CV.applyLayer(el, l, App.doc);
      drawSel();
    }
    function cancel() {
      document.removeEventListener('pointermove', move);
      document.removeEventListener('pointerup', up);
      document.body.classList.remove('cv-dragging');
      l.x = o.x; l.y = o.y; l.w = o.w;
      if (l.type !== 'text') l.h = o.h;
      CV.applyLayer(el, l, App.doc);
      App.apply();
    }
    function up() {
      App.__dragCancel = null;
      document.removeEventListener('pointermove', move);
      document.removeEventListener('pointerup', up);
      document.body.classList.remove('cv-dragging');
      App.apply();
      App.commit();
      if (window.Panels) Panels.syncInspector();
    }
    App.__dragCancel = cancel;
    document.addEventListener('pointermove', move);
    document.addEventListener('pointerup', up);
  }

  /* ---------------- 框选（中键 或 左键空白处） ---------------- */
  function startMarquee(e, additive, onlyIcon) {
    var sx = e.clientX, sy = e.clientY;
    var base = additive ? App.multi.slice() : [];
    var mv = document.createElement('div');
    mv.className = 'marquee';
    document.body.appendChild(mv);
    document.body.classList.add('cv-dragging');
    document.body.classList.add('marquee-drag');
    var moved = false;
    function paint(ev) {
      var x = Math.min(sx, ev.clientX), y = Math.min(sy, ev.clientY);
      var w = Math.abs(ev.clientX - sx), h = Math.abs(ev.clientY - sy);
      mv.style.left = x + 'px'; mv.style.top = y + 'px';
      mv.style.width = w + 'px'; mv.style.height = h + 'px';
      return { l: x, t: y, r: x + w, b: y + h, w: w, h: h };
    }
    function move(ev) {
      if (!moved && Math.abs(ev.clientX - sx) + Math.abs(ev.clientY - sy) > 3) moved = true;
      if (moved) paint(ev);
    }
    function up(ev) {
      document.removeEventListener('pointermove', move);
      document.removeEventListener('pointerup', up);
      document.removeEventListener('pointercancel', up);
      document.body.classList.remove('cv-dragging');
      document.body.classList.remove('marquee-drag');
      var box = paint(ev);
      mv.remove();
      if (!moved) {
        if (!additive) App.deselect();
        return;
      }
      var ids = base.slice();
      App.doc.layers.forEach(function (l) {
        if (l.hidden || l.locked) return;
        if (onlyIcon && l.type !== 'icon') return;
        var el = App.map[l.id];
        if (!el) return;
        var r = el.getBoundingClientRect();
        if (r.right >= box.l && r.left <= box.r && r.bottom >= box.t && r.top <= box.b) {
          if (ids.indexOf(l.id) < 0) ids.push(l.id);
        }
      });
      App.selectMany(ids);
      if (!ids.length) App.toast(onlyIcon ? '范围内没有图标' : '框选范围内没有图层');
    }
    App.__dragCancel = function () {
      document.removeEventListener('pointermove', move);
      document.removeEventListener('pointerup', up);
      document.removeEventListener('pointercancel', up);
      document.body.classList.remove('marquee-drag');
      var mv = document.querySelector('.marquee');
      if (mv) mv.remove();
    };
    document.addEventListener('pointermove', move);
    document.addEventListener('pointerup', up);
    document.addEventListener('pointercancel', up);
  }

  /* ---------------- 行内编辑 ---------------- */
  function serializeRich(el) {
    var out = '';
    (function walk(n) {
      [].slice.call(n.childNodes).forEach(function (c) {
        if (c.nodeType === 3) out += c.nodeValue;
        else if (c.nodeType === 1) {
          if (c.tagName === 'BR') out += '\n';
          else if (c.classList && c.classList.contains('hl')) out += '[[' + c.textContent + ']]';
          else if (c.tagName === 'DIV' || c.tagName === 'P') {
            if (out && out.slice(-1) !== '\n') out += '\n';
            walk(c);
          } else walk(c);
        }
      });
    })(el);
    return out.replace(/\u00a0/g, ' ').replace(/\n+$/, '');
  }

  function startEdit(el, l) {
    App.editing = true;
    el.setAttribute('contenteditable', 'true');
    el.focus();
    try {
      var r = document.createRange(); r.selectNodeContents(el);
      var s = window.getSelection(); s.removeAllRanges(); s.addRange(r);
    } catch (err) { }
    function done(save) {
      el.removeEventListener('blur', onBlur);
      el.removeEventListener('keydown', onKey);
      el.removeAttribute('contenteditable');   /* 关键：不摘掉的话双击会变浏览器选词 */
      try { var sel = window.getSelection(); if (sel && sel.rangeCount) sel.removeAllRanges(); } catch (e) { }
      App.editing = false;
      var t = serializeRich(el);
      if (save && t !== l.text) {
        l.text = t;
        if (CONTENT_ROLES.indexOf(l.role) > -1) {
          App.doc.content = App.doc.content || {};
          App.doc.content[l.role] = t;
        }
        App.apply(); App.commit();
      } else App.apply();
    }
    function onBlur() { done(true); }
    function onKey(ev) {
      if (ev.key === 'Escape') { ev.preventDefault(); el.blur(); }
      if (ev.key === 'Enter' && (ev.ctrlKey || ev.metaKey)) { ev.preventDefault(); el.blur(); }
      ev.stopPropagation();
    }
    el.addEventListener('blur', onBlur);
    el.addEventListener('keydown', onKey);
  }

  App.editSel = function () {
    var l = App.selLayer();
    if (!l || l.type !== 'text') return;
    var el = App.map[l.id];
    if (el) startEdit(el, l);
  };

  /* ---------------- 群组操作 ---------------- */
  function selBounds(set) {
    var x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    set.forEach(function (l) {
      var el2 = App.map[l.id];
      var w = l.w || 0, h = l.type === 'text' ? (el2 ? el2.offsetHeight : 0) : (l.h || 0);
      x0 = Math.min(x0, l.x); y0 = Math.min(y0, l.y);
      x1 = Math.max(x1, l.x + w); y1 = Math.max(y1, l.y + h);
    });
    return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
  }
  App.align = function (mode) {
    var set = App.selSet(); if (!set.length) return;
    var W = App.doc.w, H = App.doc.h, M = 64;
    set.forEach(function (l) {
      var el2 = App.map[l.id];
      var w = l.w || 0, h = l.type === 'text' ? (el2 ? el2.offsetHeight : 0) : (l.h || 0);
      if (mode === 'l') l.x = M;
      else if (mode === 'r') l.x = W - M - w;
      else if (mode === 'hc') l.x = Math.round((W - w) / 2);
      else if (mode === 't') l.y = M;
      else if (mode === 'b') l.y = H - M - h;
      else if (mode === 'vc') l.y = Math.round((H - h) / 2);
    });
    App.apply(); App.commit();
    App.toast('已对齐');
  };
  App.distribute = function (dir) {
    var set = App.selSet();
    if (set.length < 3) { App.toast('至少选 3 个元素才能分布', 'err'); return; }
    if (dir === 'h') {
      set.sort(function (a, b) { return a.x - b.x; });
      var x0 = set[0].x, xn = set[set.length - 1].x, s = (xn - x0) / (set.length - 1);
      set.forEach(function (l, i) { l.x = Math.round(x0 + s * i); });
    } else {
      set.sort(function (a, b) { return a.y - b.y; });
      var y0 = set[0].y, yn = set[set.length - 1].y, s2 = (yn - y0) / (set.length - 1);
      set.forEach(function (l, i) { l.y = Math.round(y0 + s2 * i); });
    }
    App.apply(); App.commit();
    App.toast('已等距分布');
  };
  /* 网格排列只对图标生效：优先用选中的图标，没有就用画布上全部图标 */
  App.iconSet = function () {
    var sel = App.selSet().filter(function (l) { return l.type === 'icon'; });
    if (sel.length >= 2) return { list: sel, from: 'sel' };
    var all = App.doc.layers.filter(function (l) { return l.type === 'icon' && !l.hidden && !l.locked; });
    if (all.length >= 2) return { list: all, from: 'all' };
    return { list: [], from: 'none' };
  };

  /* 网格落位：以选中图标的「原始包围盒中心」为锚点，不强制挪到画布正中 */
  /* 图标圆阵：等径圆整齐堆叠 + 同步缩放/旋转/间距 */
  App.__ringOpts = { gap: 8, brand: true };
  App.__cluster = null;            /* { cols, rows, d, cx, cy, base: [{id,x,y,w,h}] } */
  App.CLUSTER_GRIDS = [[2, 1], [3, 1], [2, 2], [3, 2], [4, 2], [3, 3], [4, 3], [5, 3]];

  function clusterMembers() {
    var rings = {}, icons = [];
    App.doc.layers.forEach(function (l) {
      var r = String(l.role);
      if (r.indexOf('cring_') === 0) rings[r.slice(6)] = l;
    });
    App.doc.layers.forEach(function (l) {
      if (l.type === 'icon' && rings[l.id]) icons.push(l);
    });
    var all = [];
    icons.forEach(function (ic) { all.push(rings[ic.id], ic); });
    return all;
  }

  /* cover-studio skill 的 1–9 圆阵几何（单位：直径倍数） */
  var CV_PATTERNS = {
    1: [[0, 0]], 2: [[0, 0], [1, 0]],
    3: [[-0.537, -0.31], [0.537, -0.31], [0, 0.62]],
    4: [[0, 0], [1, 0], [0, 1], [1, 1]],
    5: [[0, 0], [1, 0], [0.5, 1], [0, 2], [1, 2]],
    6: [[0, 0], [1, 0], [0, 1], [1, 1], [0, 2], [1, 2]],
    7: [[0, 0], [1, 0], [2, 0], [1, 1], [0, 2], [1, 2], [2, 2]],
    8: [[0, 0], [1, 0], [2, 0], [0.5, 1], [1.5, 1], [0, 2], [1, 2], [2, 2]],
    9: [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1], [0, 2], [1, 2], [2, 2]]
  };
  var CV_DIAM = { 1: 0.151, 2: 0.157, 3: 0.163, 4: 0.163, 5: 0.133, 6: 0.124, 7: 0.112, 8: 0.106, 9: 0.115 };

  /* 圆阵：调整枚数（自动补/删图标 + 对应圆环），与 skills 版式的「图标数量」同一语义 */
  App.clusterSetCount = function (n, opts) {
    var quiet = !!(opts && opts.quiet);
    n = Math.max(1, Math.min(9, n | 0));
    var icons = App.doc.layers.filter(function (l) { return l.type === 'icon' && !l.hidden; });
    if (!icons.length) return;
    var cur = icons.length;
    if (n < cur) {
      for (var i = cur - 1; i >= n; i--) App.clusterRemove(icons[i].id, true);
    } else if (n > cur) {
      var pool = ['OpenAI/OpenAI#symbol-color', 'Anthropic/Claude#symbol-color', 'Google/Gemini#symbol-color',
        'DeepSeek/DeepSeek#symbol-color', '月之暗面/Kimi#symbol-color', 'MiniMax/MiniMax#symbol-color',
        '智谱 AI/智谱 AI#symbol-color', 'xAI/Grok#symbol-color', '阿里通义/Qwen#appicon'];
      var used = icons.map(function (x) { return x.icon; });
      for (var j = cur; j < n; j++) {
        var pick = pool[j % pool.length];
        for (var k = 0; k < pool.length; k++) if (used.indexOf(pool[k]) < 0) { pick = pool[k]; break; }
        used.push(pick);
        /* 新图标沿用现有图标/圆环的尺寸，紧挨着最后一枚放，并配一个同尺寸圆环（保持成对） */
        var last = icons[icons.length - 1] || { x: 700, y: 200, w: 120, h: 120 };
        /* 找这颗图标「配对的圆环」：圆心最近的圆形图层（每套风格的环角色名不一样，按几何找） */
        var lcx = last.x + (last.w || 0) / 2, lcy = last.y + (last.h || last.w || 0) / 2;
        var ring = null, best = 1e9;
        App.doc.layers.forEach(function (l) {
          if (!l || l.type !== 'shape' || l.shape !== 'circle') return;
          var w2 = l.w || 0; if (!w2) return;
          var cx2 = l.x + w2 / 2, cy2 = l.y + (l.h || w2) / 2;
          var d = Math.hypot(cx2 - lcx, cy2 - lcy);
          if (d < w2 * 0.9 && d < best) { best = d; ring = l; }
        });
        var w = (ring && ring.w) ? Math.round(ring.w * 0.54) : (last.w || 120);
        var step = (ring && ring.w ? ring.w : (last.w || 120)) + 24;
        var nx = last.x + step, ny = last.y;
        var nl = CV.I('icon', pick, { x: nx, y: ny, w: w, h: w });
        App.doc.layers.push(nl);
        if (ring) {
          var rw = ring.w, rh = ring.h || rw;
          App.doc.layers.push(CV.S('cring_' + nl.id, 'circle', {
            x: Math.round(nx + w / 2 - rw / 2), y: Math.round(ny + w / 2 - rh / 2),
            w: rw, h: rh, color: ring.color || '#ffffff', radius: 999,
            bw: ring.bw || 2, bc: ring.bc || '#dfe6f2', opacity: ring.opacity == null ? 1 : ring.opacity
          }));
        }
        icons.push(nl);
      }
    }
    App.__cluster = null;
    /* 只增删，不擅自重排整簇：想整齐用「按枚数智能排布」或网格按钮 */
    try { App.clusterFit(); } catch (e) { }
    App.apply({ quiet: quiet });
    if (!quiet) {
      App.commit();
      if (window.Panels) Panels.syncInspector();
    }
  };

  App.clusterRemove = function (id, silent) {
    var L = App.doc.layers;
    var ic = L.filter(function (l) { return l.id === id; })[0];
    if (!ic) return;
    /* 它配对的圆环按几何找出来一起删（各风格的环角色名都不一样） */
    var cx0 = ic.x + (ic.w || 0) / 2, cy0 = ic.y + (ic.h || ic.w || 0) / 2;
    var pair = null, bestD = 1e9;
    L.forEach(function (l) {
      if (!l || l.type !== 'shape' || l.shape !== 'circle') return;
      var w2 = l.w || 0; if (!w2) return;
      var d = Math.hypot((l.x + w2 / 2) - cx0, (l.y + (l.h || w2) / 2) - cy0);
      if (d < w2 * 0.6 && d < bestD) { bestD = d; pair = l; }
    });
    var keep = L.filter(function (l) {
      return l.id !== id && l.role !== 'cring_' + id && !(pair && l.id === pair.id);
    });
    if (keep.filter(function (l) { return l.type === 'icon'; }).length < 1) { App.toast('至少留一个图标', 'err'); return; }
    App.doc.layers = keep;
    if (App.sel === id) App.sel = null;
    if (!silent) {
      App.__cluster = null;
      App.apply(); App.commit();
      if (window.Panels) Panels.syncInspector();
    }
  };

  /* 圆阵整体收进画布：超出就等比缩小 + 平移回画布内（图标与圆环一起动） */
  App.clusterFit = function (margin) {
    var M = margin == null ? 56 : margin;
    var L = App.doc.layers;
    var grp = L.filter(function (l) {
      return l && (l.type === 'icon' || (l.type === 'shape' && /^cring_/.test(String(l.role))));
    });
    if (!grp.length) return;
    function bbox() {
      var x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
      grp.forEach(function (l) {
        x0 = Math.min(x0, l.x); y0 = Math.min(y0, l.y);
        x1 = Math.max(x1, l.x + (l.w || 0)); y1 = Math.max(y1, l.y + (l.h || l.w || 0));
      });
      return { x0: x0, y0: y0, x1: x1, y1: y1, w: x1 - x0, h: y1 - y0 };
    }
    var bb = bbox();
    var availW = App.doc.w - M * 2, availH = App.doc.h - M * 2;
    var s = Math.min(1, availW / Math.max(1, bb.w), availH / Math.max(1, bb.h));
    if (s < 0.999) {
      var cx = (bb.x0 + bb.x1) / 2, cy = (bb.y0 + bb.y1) / 2;
      grp.forEach(function (l) {
        var ow = l.w || 0, oh = l.h || ow;
        l.w = Math.max(8, Math.round(ow * s));
        l.h = Math.max(8, Math.round(oh * s));
        l.x = Math.round(cx + (l.x - cx) * s);
        l.y = Math.round(cy + (l.y - cy) * s);
      });
      bb = bbox();
    }
    var dx = 0, dy = 0;
    if (bb.x0 < M) dx = M - bb.x0;
    if (bb.x1 + dx > App.doc.w - M) dx = App.doc.w - M - bb.x1;
    if (bb.y0 < M) dy = M - bb.y0;
    if (bb.y1 + dy > App.doc.h - M) dy = App.doc.h - M - bb.y1;
    if (dx || dy) grp.forEach(function (l) { l.x = Math.round(l.x + dx); l.y = Math.round(l.y + dy); });
  };

  App.circleCluster = function (spec) {
    var pick = App.iconSet();
    if (!pick.list.length) { App.toast('画布上没有图标', 'err'); return; }
    var set = pick.list;
    var total = set.length;
    var grid;
    if (typeof spec === 'number' && isFinite(spec)) {
      var c0 = Math.max(1, Math.min(spec, total));
      grid = [c0, Math.ceil(total / c0)];
    } else if (spec && spec.length === 2) grid = spec;
    else if (spec === 'auto' || !spec) {
      var n0 = total;
      grid = n0 <= 2 ? [2, 1] : (n0 === 3 ? [3, 1] : (n0 === 4 ? [2, 2] : (n0 <= 6 ? [3, 2] : (n0 <= 8 ? [4, 2] : [3, 3]))));
    } else grid = [parseInt(spec, 10) || 3, Math.ceil(total / (parseInt(spec, 10) || 3))];

    if (spec === 'pattern') {
      var cnt = Math.min(9, set.length);
      var pat = CV_PATTERNS[cnt] || CV_PATTERNS[9];
      var d0 = Math.round(App.doc.w * (CV_DIAM[cnt] || 0.115));
      var gp = Math.round(d0 * 0.06);
      var xs = pat.map(function (p) { return p[0]; }), ys = pat.map(function (p) { return p[1]; });
      var minX = Math.min.apply(null, xs), maxX = Math.max.apply(null, xs);
      var minY = Math.min.apply(null, ys), maxY = Math.max.apply(null, ys);
      var tw = (maxX - minX + 1) * d0 + (maxX - minX) * gp;
      var th = (maxY - minY + 1) * d0 + (maxY - minY) * gp;
      var bx = 1e9, by = 1e9, bx2 = -1e9, by2 = -1e9;
      set.forEach(function (l) {
        bx = Math.min(bx, l.x); by = Math.min(by, l.y);
        bx2 = Math.max(bx2, l.x + (l.w || 0)); by2 = Math.max(by2, l.y + (l.h || l.w || 0));
      });
      var ox0 = Math.round((bx + bx2) / 2 - tw / 2), oy0 = Math.round((by + by2) / 2 - th / 2);
      App.doc.layers = App.doc.layers.filter(function (l) { return String(l.role).indexOf('cring_') !== 0; });
      set.forEach(function (l, i) {
        var p = pat[i] || [0, 0];
        var cx3 = ox0 + (p[0] - minX) * (d0 + gp), cy3 = oy0 + (p[1] - minY) * (d0 + gp);
        var el3 = App.map[l.id];
        var bc = '#101114';
        if (App.__ringOpts.brand) { try { bc = CV.ringColorFor(l.icon) || CV.brandColorOf(el3) || '#101114'; } catch (e) { } }
        App.doc.layers.splice(App.doc.layers.indexOf(l), 0, CV.S('cring_' + l.id, 'circle', {
          x: cx3, y: cy3, w: d0, h: d0, color: '#ffffff', radius: 999,
          bw: Math.max(2, Math.round(d0 * 0.028)), bc: bc
        }));
        l.clusterD = d0;
        l.w = Math.round(d0 * 0.54); l.h = l.w;
        l.x = cx3 + Math.round(d0 * 0.23); l.y = cy3 + Math.round(d0 * 0.23);
        l.rot = 0;
      });
      App.clusterFit();
      App.__cluster = { cols: cnt, rows: 1, d: d0, gap: 6, cx: ox0 + tw / 2, cy: oy0 + th / 2,
        base: clusterMembers().map(function (l) { return { id: l.id, x: l.x, y: l.y, w: l.w, h: l.h || l.w, rot: l.rot || 0 }; }) };
      App.apply(); App.commit();
      App.toast('已排成 ' + cnt + ' 枚 skill 圆阵', 'ok');
      return;
    }
    var gap = App.__ringOpts.gap == null ? 8 : App.__ringOpts.gap;
    var d = 0;
    set.forEach(function (l) {
      var old = App.doc.layers.filter(function (r) { return r.role === 'cring_' + l.id; })[0];
      if (old && old.w > d) d = old.w;
    });
    if (!d) set.forEach(function (l) { d = Math.max(d, l.clusterD || l.w || 0); });
    if (!d) d = Math.round(App.doc.w * 0.125);
    var gpx = Math.round(d * gap / 100);

    var x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    set.forEach(function (l) {
      x0 = Math.min(x0, l.x); y0 = Math.min(y0, l.y);
      x1 = Math.max(x1, l.x + (l.w || d)); y1 = Math.max(y1, l.y + (l.h || d));
    });
    var totalW = grid[0] * d + (grid[0] - 1) * gpx;
    var totalH = grid[1] * d + (grid[1] - 1) * gpx;
    var ox = Math.round((x0 + x1) / 2 - totalW / 2);
    var oy = Math.round((y0 + y1) / 2 - totalH / 2);

    App.doc.layers = App.doc.layers.filter(function (l) {
      var r = String(l.role);
      if (r.indexOf('cring_') === 0) return false;
      if (/^ring\d+$/.test(r)) return false;
      return true;
    });

    set.forEach(function (l, i) {
      var col = i % grid[0], row = Math.floor(i / grid[0]);
      var cx = ox + col * (d + gpx), cy = oy + row * (d + gpx);
      var brand = '#101114';
      var el = App.map[l.id];
      if (App.__ringOpts.brand && el) { try { brand = CV.brandColorOf(el) || '#101114'; } catch (e) { } }
      var ring = CV.S('cring_' + l.id, 'circle', {
        x: cx, y: cy, w: d, h: d, color: '#ffffff', radius: 999,
        bw: Math.max(2, Math.round(d * 0.028)), bc: brand
      });
      var at = App.doc.layers.indexOf(l);
      App.doc.layers.splice(at, 0, ring);
      var pad = Math.round(d * 0.22);
      l.clusterD = d;
      l.w = Math.round(d * 0.56); l.h = l.w;
      l.x = cx + pad; l.y = cy + pad;
      l.rot = 0;
    });

    App.__cluster = {
      cols: grid[0], rows: grid[1], d: d, gap: gap,
      cx: ox + totalW / 2, cy: oy + totalH / 2,
      base: clusterMembers().map(function (l) {
        return { id: l.id, x: l.x, y: l.y, w: l.w, h: l.h || l.w, rot: l.rot || 0 };
      })
    };
    App.apply(); App.commit();
    App.toast('已排成 ' + grid[0] + ' × ' + grid[1] + ' 圆阵（' + set.length + ' 个图标）', 'ok');
  };

  /* 圆阵成员 id（圆环 + 对应图标） */
  App.clusterIds = function () {
    var live = clusterMembers().map(function (l) { return l.id; });
    if (live.length > 1) return live;
    var c = App.__cluster;
    if (c && c.base && c.base.length) {
      return c.base.map(function (b) { return b.id; }).filter(function (id) { return !!App.getLayer(id); });
    }
    return clusterMembers().map(function (l) { return l.id; });
  };
  /* 拖动后刷新基点，保证后续缩放/旋转仍然以新位置为中心 */
  App.refreshClusterBase = function () {
    var c = App.__cluster; if (!c) return;
    var mem = clusterMembers();
    if (!mem.length) { App.__cluster = null; return; }
    var x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    mem.forEach(function (l) {
      x0 = Math.min(x0, l.x); y0 = Math.min(y0, l.y);
      x1 = Math.max(x1, l.x + (l.w || 0)); y1 = Math.max(y1, l.y + (l.h || l.w || 0));
    });
    c.cx = (x0 + x1) / 2; c.cy = (y0 + y1) / 2;
    c.base = mem.map(function (l) {
      return { id: l.id, x: l.x, y: l.y, w: l.w, h: l.h || l.w, rot: l.rot || 0 };
    });
  };

  /* 同步缩放（跟手，不重绘） */
  /* 雷达图实时预览：只重画这一张 SVG */
  App.radarLive = function (l) {
    var el = App.map[l.id];
    if (!el) return;
    var html = CV.radarSvg(l.radar || {});
    el.innerHTML = html;
    el.__rb = html;
  };

  App.clusterScale = function (pct) {
    var c = App.__cluster; if (!c) return;
    c.scalePct = pct;
    var k = pct / 100;
    c.base.forEach(function (b) {
      var l = App.getLayer(b.id); if (!l) return;
      l.x = Math.round(c.cx + (b.x - c.cx) * k);
      l.y = Math.round(c.cy + (b.y - c.cy) * k);
      l.w = Math.max(8, Math.round(b.w * k));
      l.h = Math.max(8, Math.round(b.h * k));
      var el = App.map[l.id];
      if (el) {
        var MC = CV.metrics(App.doc);
        el.style.left = MC.x(l.x) + 'px'; el.style.top = MC.y(l.y) + 'px';
        el.style.width = MC.w(l.w) + 'px'; el.style.height = MC.w(l.h) + 'px';
      }
    });
    if (App.drawSel) App.drawSel();
  };

  /* 同步旋转（跟手） */
  App.clusterRotate = function (deg) {
    var c = App.__cluster; if (!c) return;
    c.base.forEach(function (b) {
      var l = App.getLayer(b.id); if (!l) return;
      l.rot = deg;
      var el = App.map[l.id];
      if (el) el.style.transform = deg ? 'rotate(' + deg + 'deg)' : '';
    });
    if (App.drawSel) App.drawSel();
  };

  /* 同步间距（跟手：按新间距重排一次，不落盘） */
  App.clusterGapLive = function (gapPct) {
    if (!App.__cluster) return;
    var keep = App.__ringOpts.gap;
    App.__ringOpts.gap = gapPct;
    App.circleCluster([App.__cluster.cols, App.__cluster.rows]);
    App.__ringOpts.gap = keep;
  };

  App.gridPlace = function (set, cols, gap) {
    gap = gap == null ? 32 : gap;
    var n = cols === 'auto' ? Math.ceil(Math.sqrt(set.length)) : parseInt(cols, 10);
    n = Math.max(1, Math.min(n || 1, set.length));
    var rows = Math.ceil(set.length / n);
    var items = set.map(function (l) {
      var el = App.map[l.id];
      var h = l.type === 'text' ? (el ? el.offsetHeight : 0) : (l.h || 0);
      return { l: l, w: l.w || 0, h: h };
    });
    var cw = 0, ch = 0;
    items.forEach(function (it) { cw = Math.max(cw, it.w); ch = Math.max(ch, it.h); });
    var cellW = cw + gap, cellH = ch + gap;
    var totalW = n * cellW - gap, totalH = rows * cellH - gap;
    var x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    items.forEach(function (it) {
      x0 = Math.min(x0, it.l.x); y0 = Math.min(y0, it.l.y);
      x1 = Math.max(x1, it.l.x + it.w); y1 = Math.max(y1, it.l.y + it.h);
    });
    var M = 64;
    /* 放不下就整体缩小（之前只夹原点，9 个大图标会互相压 + 冲出画布） */
    var availW = App.doc.w - M * 2, availH = App.doc.h - M * 2;
    var sFit = Math.min(1, availW / Math.max(1, totalW), availH / Math.max(1, totalH));
    if (sFit < 0.999) {
      items.forEach(function (it) {
        var nw = Math.max(10, Math.round(it.w * sFit));
        var nh = Math.max(10, Math.round((it.h || it.w) * sFit));
        it.l.w = nw;
        if (it.l.type !== 'text') it.l.h = nh;
        /* 同一枚图标后面的圆环跟着缩，保持同心 */
        App.doc.layers.forEach(function (c) {
          if (!c || c.type !== 'shape') return;
          if (String(c.role) !== 'cring_' + it.l.id) return;
          var cx0 = c.x + (c.w || 0) / 2, cy0 = c.y + (c.h || c.w || 0) / 2;
          c.w = Math.max(10, Math.round((c.w || 0) * sFit));
          c.h = Math.max(10, Math.round((c.h || c.w || 0) * sFit));
          c.x = Math.round(cx0 - c.w / 2);
          c.y = Math.round(cy0 - c.h / 2);
        });
        it.w = it.l.w; it.h = it.l.h || nh;
      });
      cw = 0; ch = 0;
      items.forEach(function (it) { cw = Math.max(cw, it.w); ch = Math.max(ch, it.h); });
      cellW = cw + gap; cellH = ch + gap;
      totalW = n * cellW - gap; totalH = rows * cellH - gap;
    }
    var bxc = (x0 + x1) / 2, byc = (y0 + y1) / 2;
    var ox = bxc - totalW / 2, oy = byc - totalH / 2;
    ox = Math.max(M, Math.min(ox, App.doc.w - M - totalW));
    oy = Math.max(M, Math.min(oy, App.doc.h - M - totalH));
    items.forEach(function (it, i) {
      var c = i % n, r = Math.floor(i / n);
      it.l.x = Math.round(ox + c * cellW + (cw - it.w) / 2);
      it.l.y = Math.round(oy + r * cellH + (ch - it.h) / 2);
    });
    App.clusterFit();
    return { n: n, rows: rows };
  };

  App.gridArrange = function (cols, gap) {
    var pick = App.iconSet();
    if (!pick.list.length) { App.toast('画布上没有图标可排布', 'err'); return; }
    var set = pick.list;
    if (pick.from === 'all') {
      App.selectMany(set.map(function (l) { return l.id; }));
      App.toast('只排图标：本次作用于画布上全部 ' + set.length + ' 个图标');
    } else if (set.length < App.selSet().length) {
      App.toast('只排图标：忽略 ' + (App.selSet().length - set.length) + ' 个非图标图层');
    }
    var r = App.gridPlace(set, cols, gap);
    App.apply(); App.commit();
    App.toast('已排成 ' + r.n + ' 列 × ' + r.rows + ' 行（' + set.length + ' 个图标，位置沿用原处）', 'ok');
  };
  App.scaleSelTo = function (pct) {
    var set = App.selSet(); if (!set.length) return;
    if (!App.__scaleBase) {
      App.__scaleBase = set.map(function (l) {
        var el2 = App.map[l.id];
        return {
          id: l.id, x: l.x, y: l.y, w: l.w || 0, size: l.size,
          h: l.type === 'text' ? (el2 ? el2.offsetHeight : 0) : (l.h || 0)
        };
      });
    }
    var b = selBounds(set), k = pct / 100;
    var cx = b.x + b.w / 2, cy = b.y + b.h / 2;
    App.__scaleBase.forEach(function (o) {
      var l = App.getLayer(o.id); if (!l) return;
      l.x = Math.round(cx + (o.x - cx) * k);
      l.y = Math.round(cy + (o.y - cy) * k);
      l.w = Math.max(l.type === 'text' ? 24 : 2, Math.round(o.w * k));
      if (l.type === 'text') { if (o.size) l.size = Math.max(8, Math.round(o.size * k)); }
      else l.h = Math.max(1, Math.round(o.h * k));
    });
    App.suppress = true; App.apply(); App.suppress = false;
  };
  /* 实时旋转：只改内联 transform，零重绘零落盘（跟手） */
  App.rotateLive = function (deg) {
    var set = App.selSet();
    set.forEach(function (l) {
      l.rot = deg;
      var el = App.map[l.id];
      if (el) el.style.transform = deg ? 'rotate(' + deg + 'deg)' : '';
    });
    if (App.drawSel) App.drawSel();
  };

  App.rotateSelTo = function (deg) {
    App.selSet().forEach(function (l) { l.rot = deg; });
    App.apply(); App.commit();
  };
  App.rotateAdd = function (deg) {
    App.selSet().forEach(function (l) { l.rot = Math.round(((l.rot || 0) + deg) * 10) / 10; });
    App.apply(); App.commit();
  };

  /* ---------------- 图层操作 ---------------- */
  App.commit = function () { App.pushHist(); saveLocal(); };
  App.addLayerAt = function (l, quiet, index) {
    App.doc.layers.splice(index == null ? App.doc.layers.length : index, 0, l);
    App.sel = l.id;
    App.apply();
    App.commit();
    if (!quiet) App.toast('已添加图片图层');
    return l;
  };
  App.addLayer = function (l, quiet) {
    App.doc.layers.push(l);
    App.sel = l.id;
    App.apply();
    App.commit();
    if (!quiet) App.toast('已添加' + ({ text: '文字', icon: '图标', shape: '形状', raw: '图形' }[l.type] || '图层'));
    return l;
  };
  App.updateSel = function (patch) {
    var l = App.selLayer(); if (!l) return;
    for (var k in patch) l[k] = patch[k];
    if (patch && patch.text != null && CONTENT_ROLES.indexOf(l.role) > -1) {
      App.doc.content = App.doc.content || {};
      App.doc.content[l.role] = patch.text;
    }
    var el = App.map[l.id];
    if (el) CV.applyLayer(el, l, App.doc);
    App.apply();
    App.commit();
  };
  App.clearLayers = function (mode) {
    var before = App.doc.layers.length;
    App.doc.layers = App.doc.layers.filter(function (l) {
      if (mode === 'icon') return l.type !== 'icon';
      if (mode === 'text') return l.type !== 'text';
      return false;
    });
    var removed = before - App.doc.layers.length;
    if (!removed) { App.toast(mode === 'icon' ? '没有图标可清空' : '画布已经是空的', 'err'); return; }
    App.sel = null;
    App.multi = [];
    App.apply();
    App.commit();
    var what = mode === 'icon' ? '图标' : (mode === 'text' ? '文字（背景底纹保留）' : '全部');
    App.toast('已清空 ' + removed + ' 个' + what + '图层 · Ctrl+Z 可撤销', 'ok');
  };

  App.removeSel = function () {
    var set = App.selSet(); if (!set.length) return;
    var kill = {};
    set.forEach(function (l) { kill[l.id] = 1; });
    App.doc.layers = App.doc.layers.filter(function (x) { return !kill[x.id]; });
    App.sel = null; App.multi = [];
    App.apply(); App.commit();
    App.toast('已删除 ' + set.length + ' 个图层');
  };
  App.duplicate = function () {
    var set = App.selSet(); if (!set.length) return;
    var made = [];
    set.forEach(function (l) {
      var c = JSON.parse(JSON.stringify(l));
      c.id = CV.uid(l.type.charAt(0));
      c.x += 24; c.y += 24;
      App.doc.layers.push(c);
      made.push(c.id);
    });
    App.multi = made; App.sel = made[made.length - 1];
    App.apply(); App.commit();
    App.toast('已创建副本 ×' + made.length);
  };
  App.order = function (dir) {
    var l = App.selLayer(); if (!l) return;
    var L = App.doc.layers, i = L.indexOf(l);
    if (i < 0) return;
    L.splice(i, 1);
    var j = dir === 'front' ? L.length : dir === 'back' ? 0 : Math.min(L.length, Math.max(0, i + (dir === 'up' ? 1 : -1)));
    L.splice(j, 0, l);
    App.apply(); App.commit();
  };
  App.nudge = function (dx, dy) {
    var set = App.selSet(); if (!set.length) return;
    var M = CV.metrics(App.doc);
    set.forEach(function (l) {
      l.x += dx; l.y += dy;
      var el = App.map[l.id];
      if (el) { el.style.left = M.x(l.x) + 'px'; el.style.top = M.y(l.y) + 'px'; }
    });
    drawSel();
    if (window.Panels) Panels.syncInspector();
  };

  /* ---------------- 导出 ---------------- */
  /* 画幅比例标签：16:9 → "16-9"（文件名不能带冒号），导出默认按它命名 */
  App.ratioLabel = function () {
    var w = Math.round((App.doc && App.doc.w) || 0), h = Math.round((App.doc && App.doc.h) || 0);
    if (!w || !h) return 'cover';
    function gcd(a, b) { while (b) { var t = a % b; a = b; b = t; } return a; }
    var g = gcd(w, h), a = w / g, b = h / g;
    if (a > 60 || b > 60) return w + 'x' + h;
    return a + '-' + b;
  };
  App.slug = function () {
    var d = (App.doc.content && App.doc.content.date) || '';
    var k = d.replace(/[^\d]/g, '');
    if (k.length >= 8) k = k.slice(0, 4) + '-' + k.slice(4, 6) + '-' + k.slice(6, 8);
    var stem = App.doc.style || 'cover';
    if (App.doc.layout && App.doc.layout !== App.doc.style) stem += '_' + App.doc.layout;
    return App.ratioLabel() + '_' + stem + (k ? '_' + k : '');
  };
  /* 只导出「信息底纹」这一层，得到纯背景 PNG */
  /* cover-studio 的 5 条质量门禁 */
  App.selfCheck = function () {
    var probs = [], doc = App.doc, root = App.root;
    if (!root) return ['画布未就绪'];
    var rr0 = root.getBoundingClientRect(), s = stageScale() || 1, M = CV.metrics(doc);
    var rectOf = function (id) {
      var el = App.map[id]; if (!el) return null;
      var r = el.getBoundingClientRect();
      return { x: (r.left - rr0.left) / s, y: (r.top - rr0.top) / s, w: r.width / s, h: r.height / s };
    };
    var byRole = {};
    doc.layers.forEach(function (l) { if (l.opacity !== 0 && !byRole[l.role]) byRole[l.role] = l; });
    var mast = byRole['kicker'], mr = mast ? rectOf(mast.id) : null;
    if (mr) doc.layers.forEach(function (l) {
      if (l === mast || l.hidden || (l.opacity == null ? 1 : l.opacity) < 0.35) return;
      if (l.type !== 'text' && l.type !== 'icon') return;
      var r = rectOf(l.id); if (!r) return;
      var ix = Math.max(0, Math.min(mr.x + mr.w, r.x + r.w) - Math.max(mr.x, r.x));
      var iy = Math.max(0, Math.min(mr.y + mr.h, r.y + r.h) - Math.max(mr.y, r.y));
      if (ix * iy > mr.w * mr.h * 0.3) probs.push('报头被「' + l.role + '」遮挡');
    });
    var rings = doc.layers.filter(function (l) { return String(l.role).indexOf('cring_') === 0; });
    if (rings.length) {
      var icons = doc.layers.filter(function (l) { return l.type === 'icon' && l.opacity !== 0; });
      if (rings.length !== icons.length) probs.push('圆阵 ' + rings.length + ' 环 / ' + icons.length + ' 图标 数量不符');
      var seen = {}, dup = 0;
      icons.forEach(function (i2) { if (seen[i2.icon]) dup++; seen[i2.icon] = 1; });
      if (dup) probs.push('圆阵里有 ' + dup + ' 个重复图标');
      rings.forEach(function (r2) { if (r2.x < 0 || r2.y < 0 || r2.x + r2.w > M.W || r2.y + r2.h > M.H) probs.push('圆阵越界'); });
    }
    var ti = byRole['title'];
    if (ti && doc.style === 'press') {
      var el2 = App.map[ti.id];
      var lhpx = el2 ? parseFloat(getComputedStyle(el2).fontSize) * (ti.lh || 1.1) : 1;
      var lines = el2 ? Math.max(1, Math.round(el2.offsetHeight / Math.max(1, lhpx))) : 1;
      if (lines > 3) probs.push('标题 ' + lines + ' 行（建议 ≤3）');
      if (M.fs(ti.size) < 130) probs.push('标题字号 ' + Math.round(M.fs(ti.size)) + 'px < 130px');
    }
    if (doc.style === 'swiss2') {
      var safe = 1040 * (M.W / 1920);
      ['title', 'sub'].forEach(function (r3) {
        var l = byRole[r3]; if (!l) return;
        if (l.x + l.w > safe + 2) probs.push((r3 === 'title' ? '品牌名' : '产品名') + ' 超出 1040px 安全区');
      });
    }
    if (Math.abs(doc.w / doc.h - 16 / 9) > 0.01) probs.push('画幅不是 16:9（' + doc.w + '×' + doc.h + '）');
    if (doc.w % 2 || doc.h % 2) probs.push('画布尺寸必须偶数');
    return probs;
  };

  App.exportBgPattern = function (scale) {
    scale = scale || 2;
    var id = App.doc.bgPattern;
    if (!id) { App.toast('先在「画布 → 背景」里选一个信息底纹', 'err'); return; }
    if (!CV.bgPatternById(id)) { App.toast('底纹标识无效：' + id, 'err'); return; }
    if (App.locked) return;
    App.locked = true;
    App.toast('正在导出底纹…', 'wait');
    var doc = {
      w: App.doc.w, h: App.doc.h, master: App.doc.master, ratio: App.doc.ratio,
      bg: '#ffffff', fx: [], layers: [], dark: false, tokens: {}, content: {},
      bgPattern: id
    };
    fetch('api/render', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ doc: doc, name: 'bg-' + id, scale: scale })
    }).then(function (r) {
      if (r.status === 404 || (r.headers.get('content-type') || '').indexOf('json') < 0) throw new Error('no-render-api');
      return r.json();
    }).then(function (j) {
      App.locked = false;
      if (j.ok) { App.toast('底纹已导出 ' + j.name, 'ok', j.size); if (window.Panels && Panels.showShot) Panels.showShot(j.url + '?t=' + Date.now(), j); }
      else App.toast('导出失败：' + (j.error || '未知'), 'err');
    }).catch(function (err) {
      App.locked = false;
      App.toast(err.message === 'no-render-api' ? '静态托管模式不支持服务端出图，请本地运行' : ('导出失败：' + err.message), 'err');
    });
  };

  /* ---------------- 导出目录设置 ---------------- */
  App.settings = App.settings || { exportDir: '' };
  App.settingsState = 'idle';           /* idle | local | static */
  App.loadSettings = function () {
    return fetch('api/settings').then(function (r) { return r.json(); }).then(function (j) {
      if (j && j.ok) {
        App.settings = j.settings || App.settings;
        App.settingsState = 'local';
        App.defaultExportDir = j.defaultDir || '';
        try { localStorage.setItem('cover-export-dir', App.settings.exportDir || ''); } catch (e) { }
      }
      if (App.onSettings) App.onSettings();
      return App.settings;
    }).catch(function () {
      App.settingsState = 'static';
      try { App.settings.exportDir = localStorage.getItem('cover-export-dir') || ''; } catch (e) { }
      if (App.onSettings) App.onSettings();
      return App.settings;
    });
  };
  App.setExportDir = function (dir) {
    if (App.settingsState !== 'local') {
      App.settings.exportDir = dir || '';
      try { localStorage.setItem('cover-export-dir', App.settings.exportDir); } catch (e) { }
      if (App.onSettings) App.onSettings();
      return Promise.resolve(App.settings);
    }
    return fetch('api/settings', { method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ exportDir: dir }) }).then(function (r) { return r.json(); }).then(function (j) {
      if (!j.ok) { App.toast('目录不可用：' + (j.error || dir), 'err'); return App.settings; }
      App.settings = j.settings;
      App.toast('导出目录已改为 ' + App.settings.exportDir, 'ok');
      if (App.onSettings) App.onSettings();
      return App.settings;
    }).catch(function (e) { App.toast('保存目录失败：' + e.message, 'err'); return App.settings; });
  };
  App.pickExportDir = function () {
    if (App.settingsState !== 'local') { App.toast('静态托管模式：请用浏览器下载目录（设置里可直接填路径）', ''); return Promise.resolve(); }
    App.toast('请在弹出的窗口里选一个文件夹…', 'wait');
    return fetch('api/pick-dir', { method: 'POST' }).then(function (r) { return r.json(); }).then(function (j) {
      if (!j.ok) { App.toast(j.canceled ? '已取消' : '没选到目录', ''); return; }
      App.settings = j.settings;
      App.toast('导出目录 = ' + App.settings.exportDir, 'ok');
      if (App.onSettings) App.onSettings();
    }).catch(function (e) { App.toast('选择目录失败：' + e.message, 'err'); });
  };
  App.revealExport = function (path) {
    if (!path) return;
    fetch('api/reveal', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ path: path }) })
      .catch(function () { App.toast('打开文件夹失败（静态托管不支持）', 'err'); });
  };

  /* ---------------- 导出历史（IndexedDB 持久化，重开页面也在） ---------------- */
  App.shotHistory = App.shotHistory || [];
  function shotIdb() {
    return new Promise(function (res, rej) {
      var r = indexedDB.open('cover-shots', 1);
      r.onupgradeneeded = function () { r.result.createObjectStore('shots', { keyPath: 'id' }); };
      r.onsuccess = function () { res(r.result); };
      r.onerror = function () { rej(r.error); };
    });
  }
  function shotDbAll() {
    return shotIdb().then(function (db) {
      return new Promise(function (res, rej) {
        var q = db.transaction('shots', 'readonly').objectStore('shots').getAll();
        q.onsuccess = function () { res(q.result || []); }; q.onerror = function () { rej(q.error); };
      });
    }).catch(function () { return []; });
  }
  function shotDbPut(rec) {
    return shotIdb().then(function (db) {
      return new Promise(function (res) { var t = db.transaction('shots', 'readwrite'); t.objectStore('shots').put(rec); t.oncomplete = function () { res(true); }; });
    }).catch(function () { return false; });
  }
  function shotDbDel(id) {
    return shotIdb().then(function (db) {
      return new Promise(function (res) { var t = db.transaction('shots', 'readwrite'); t.objectStore('shots').delete(id); t.oncomplete = function () { res(true); }; });
    }).catch(function () { return false; });
  }
  function makeThumb(blob, max) {
    max = max || 360;
    return new Promise(function (res) {
      try {
        var url = URL.createObjectURL(blob), img = new Image();
        img.onload = function () {
          try {
            var k = Math.min(1, max / Math.max(img.width, img.height));
            var c = document.createElement('canvas');
            c.width = Math.max(1, Math.round(img.width * k));
            c.height = Math.max(1, Math.round(img.height * k));
            c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
            res(c.toDataURL('image/jpeg', 0.72));
          } catch (e) { res(''); }
          URL.revokeObjectURL(url);
        };
        img.onerror = function () { URL.revokeObjectURL(url); res(''); };
        img.src = url;
      } catch (e) { res(''); }
    });
  }
  App.recordExport = function (entry) {
    entry = entry || {};
    entry.id = entry.id || ('sh' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6));
    entry.ts = entry.ts || Date.now();
    if (!entry.url && entry.blob) { try { entry.url = URL.createObjectURL(entry.blob); } catch (e) { } }
    App.shotHistory.unshift(entry);
    while (App.shotHistory.length > 12) {
      var d = App.shotHistory.pop();
      if (d && d.blob && d.url) { try { URL.revokeObjectURL(d.url); } catch (e) { } }
      if (d) shotDbDel(d.id);
    }
    App.lastExport = { ok: true, name: entry.name, dir: entry.dir, size: entry.size, path: entry.path || '' };
    if (entry.blob) shotDbPut({ id: entry.id, name: entry.name, dir: entry.dir, size: entry.size, ts: entry.ts, thumb: entry.thumb || '', blob: entry.blob });
    if (window.Panels && Panels.showShot) Panels.showShot();   /* 渲染历史并切到「出图」页 */
    return entry;
  };
  App.loadShotHistory = function () {
    return shotDbAll().then(function (rows) {
      rows = (rows || []).sort(function (a, b) { return (b.ts || 0) - (a.ts || 0); });
      App.shotHistory = rows.map(function (r) {
        var e = { id: r.id, name: r.name, dir: r.dir, size: r.size, ts: r.ts, thumb: r.thumb || '', blob: r.blob || null, url: '' };
        if (r.blob) { try { e.url = URL.createObjectURL(r.blob); } catch (err) { } }
        return e;
      });
      if (window.Panels && Panels.renderShotHistory) Panels.renderShotHistory();
      return App.shotHistory;
    }).catch(function () { App.shotHistory = []; });
  };
  App.removeShot = function (id) {
    var it = (App.shotHistory || []).filter(function (x) { return x.id === id; })[0];
    if (it && it.blob && it.url) { try { URL.revokeObjectURL(it.url); } catch (e) { } }
    App.shotHistory = (App.shotHistory || []).filter(function (x) { return x.id !== id; });
    shotDbDel(id);
    if (window.Panels && Panels.renderShotHistory) Panels.renderShotHistory();
    App.toast('已删除这条导出记录', '');
  };
  App.clearShotHistory = function () {
    (App.shotHistory || []).forEach(function (it) { if (it.blob && it.url) { try { URL.revokeObjectURL(it.url); } catch (e) { } } });
    App.shotHistory = [];
    shotIdb().then(function (db) {
      return new Promise(function (res) { var t = db.transaction('shots', 'readwrite'); t.objectStore('shots').clear(); t.oncomplete = function () { res(true); }; });
    }).catch(function () { });
    if (window.Panels && Panels.renderShotHistory) Panels.renderShotHistory();
    App.toast('已清空导出历史', '');
  };

  App.exportPng = function (scale) {
    scale = scale || 2;
    if (App.locked) { App.toast('上一张还在出图，请稍候或刷新页面', ''); return; }
    /* 浏览器端出图：必须在“点击手势”内立刻弹出「保存文件」框（默认桌面），
       否则异步之后弹不出；也不要“选文件夹”，桌面含系统文件会被浏览器拦。 */
    App.__fhP = null;
    if (App.settingsState !== 'local' && window.showSaveFilePicker) {
      try {
        var _nm = (App.slug ? App.slug() : 'cover') + '@' + scale + 'x.png';
        App.__fhP = window.showSaveFilePicker({ suggestedName: _nm, startIn: 'desktop', types: [{ description: 'PNG 图片', accept: { 'image/png': ['.png'] } }] });
        App.__fhP.catch(function () { });
      } catch (e) { App.__fhP = null; }
    }
    App.locked = true;
    App.toast('正在出图…', 'wait');
    fetch('api/render', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ doc: App.doc, name: App.slug(), scale: scale, dir: App.settings.exportDir || undefined })
    }).then(function (r) {
      if (r.status === 404 || (r.headers.get('content-type') || '').indexOf('json') < 0) throw new Error('no-render-api');
      return r.json();
    }).then(function (j) {
      App.locked = false;
      if (j.ok) {
        App.lastExport = j;
        App.toast('已保存 ' + j.name + ' → ' + (j.dir || ''), 'ok', j.size);
        App.recordExport({ name: j.name, dir: j.dir, size: j.size, path: j.path || '', thumb: (j.url || '') + '?t=' + Date.now(), url: (j.url || '') + '?t=' + Date.now(), blob: null });
      } else {
        App.toast('出图失败：' + (j.error || '未知'), 'err');
      }
    }).catch(function (err) {
      App.locked = false;
      if (err.message === 'no-render-api') {
        /* 静态托管：在浏览器里直接栅格化出 PNG（不再退化成 JSON） */
        App.exportPngStatic(scale);
      } else {
        App.toast('出图失败：' + err.message, 'err');
      }
    });
  };
  /* 浏览器端出图：静态托管（Pages）也能拿到 PNG，直接进下载目录或用户选的目录 */
  App.exportPngStatic = function (scale) {
    scale = scale || 2;
    if (!window.CV || !CV.exportStatic) { App.toast('浏览器端出图不可用', 'err'); App.locked = false; return; }
    /* 保存句柄：在点击时已用「保存文件」对话框（默认桌面）取得，避免“选文件夹”被系统文件规则拦截 */
    var fhP = App.__fhP || null; App.__fhP = null;
    var name0 = (App.slug ? App.slug() : 'cover') + '@' + scale + 'x.png';
    var t0 = Date.now(), done = false, timer = null, pt = null;
    function finish(err, r) {
      if (done) return; done = true;
      if (timer) clearTimeout(timer);
      if (pt) clearInterval(pt);
      App.locked = false;
      if (err) { App.toast('出图失败：' + ((err && err.message) || err) + '（可再点一次重试）', 'err'); return; }
      if (!r || !r.save) { App.toast('出图失败', 'err'); return; }
      var size = Math.round(App.doc.w * scale) + '×' + Math.round(App.doc.h * scale);
      App.recordExport({ name: r.save.name || name0, dir: r.save.dir || '', size: size, path: '', thumb: r.thumb, blob: r.blob });
      if (r.save.cancelled) { App.toast('已取消保存；已放进「导出历史」，可点历史里的「下载」再存', 'ok'); return; }
      if (!r.save.ok) { App.toast('出图失败', 'err'); return; }
      if (r.save.written === true) {
        App.toast('已保存 ' + r.save.name + ' → ' + r.save.dir + '（' + Math.round((Date.now() - t0) / 100) / 10 + 's）', 'ok');
      } else {
        App.toast('已生成 ' + r.save.name + '；若没弹出保存，请到「导出历史」点「下载」', 'ok');
      }
    }
    /* 兜底：90s 没结果才判定超时并解锁，绝不永久卡死；期间实时显示阶段进度 */
    timer = setTimeout(function () { finish(new Error('出图超时')); }, 90000);
    var lastMsg = '';
    function prog() {
      var pg = (window.CV && CV.__prog) || '';
      var m = pg === 'encoding' ? '正在编码 PNG…'
        : (pg === 'svg' || pg === 'decoding' || pg === 'decoded') ? '正在生成图片…'
          : '正在内联字体/素材…';
      if (m !== lastMsg) { lastMsg = m; App.toast(m + '（首次约 10–30 秒，请稍候）', 'wait'); }
    }
    pt = setInterval(prog, 900); prog();
    CV.exportStatic(scale).then(function (blob) {
      function save() {
        if (fhP) {
          return fhP.then(function (fh) { return fh.createWritable(); })
            .then(function (w) { return Promise.resolve(w.write(blob)).then(function () { return w.close(); }); })
            .then(function () { return { ok: true, dir: '桌面 / 你选择的位置', name: name0, written: true }; })
            .catch(function (e) { if (e && e.name === 'AbortError') return { ok: false, cancelled: true, name: name0, dir: '' }; throw e; });
        }
        return CV.saveStatic(blob, name0);
      }
      return Promise.all([save(), makeThumb(blob)]).then(function (a) {
        return { save: a[0], thumb: a[1], blob: blob };
      });
    }).then(function (r) { finish(null, r); }, function (e) { finish(e); });
  };

  /* 读图 -> 压到 1600px 宽 -> dataURL，避免 JSON 过大 */
  App.pickImage = function (file, asBg) {
    if (!file || !/^image\//.test(file.type)) { App.toast('请拖入图片文件', 'err'); return; }
    var fr = new FileReader();
    fr.onload = function () {
      var img = new Image();
      img.onload = function () {
        var maxW = 1600;
        var k = Math.min(1, maxW / img.naturalWidth);
        var c = document.createElement('canvas');
        c.width = Math.round(img.naturalWidth * k);
        c.height = Math.round(img.naturalHeight * k);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        var url = c.toDataURL('image/jpeg', 0.86);
        var layer = CV.IMG(asBg ? 'bg' : 'pic', url, {
          x: 0, y: 0, w: CV.W, h: CV.H, fit: 'cover',
          dim: asBg ? 0.18 : 0, dimColor: (App.doc.tokens && App.doc.tokens.ink) || '#0e1115'
        });
        if (asBg) App.addLayerAt(layer, true, 0);
        else App.addLayer(layer, true);
        App.toast(asBg ? '已设为背景图' : '已插入图片', 'ok');
      };
      img.onerror = function () { App.toast('图片读取失败', 'err'); };
      img.src = fr.result;
    };
    fr.readAsDataURL(file);
  };
  App.setAsBg = function () {
    var l = App.selLayer();
    if (!l || l.type !== 'image') return;
    l.x = 0; l.y = 0; l.w = CV.W; l.h = CV.H; l.fit = 'cover'; l.role = 'bg';
    var i = App.doc.layers.indexOf(l);
    if (i > 0) { App.doc.layers.splice(i, 1); App.doc.layers.unshift(l); }
    App.apply(); App.commit();
    App.toast('已设为背景图', 'ok');
  };
  function toDataUrl(url) {
    return fetch(url).then(function (r) { return r.blob(); }).then(function (b) {
      return new Promise(function (res, rej) {
        var fr = new FileReader();
        fr.onload = function () { res(fr.result); };
        fr.onerror = rej;
        fr.readAsDataURL(b);
      });
    });
  }
  App.exportHtml = function () {
    App.toast('正在打包 HTML…', 'wait');
    var steps = [fetch('assets/css/cover.css').then(function (r) { return r.text(); })];
    Promise.all(steps).then(function (arr) {
      var css = arr[0];
      var texNames = ['grain', 'paper', 'wrinkle', 'dot', 'stripe'];
      return Promise.all(texNames.map(function (n) {
        return toDataUrl('assets/tex/' + n + '.png').then(function (d) { return { n: n, d: d }; }).catch(function () { return null; });
      })).then(function (tex) {
        tex.forEach(function (t) {
          if (!t) return;
          css = css.split('../tex/' + t.n + '.png').join(t.d);
        });
        return css;
      });
    }).then(function (css) {
      var host = document.querySelector('#cover .cv');
      var clone = host.cloneNode(true);
      var imgs = [].slice.call(clone.querySelectorAll('img'));
      return Promise.all(imgs.map(function (im) {
        var src = im.getAttribute('src') || '';
        if (!src || src.indexOf('data:') === 0) return null;
        var abs = src.charAt(0) === '/' ? src.slice(1) : src;
        return toDataUrl(abs).then(function (d) { im.setAttribute('src', d); }).catch(function () { });
      })).then(function () { return css; });
    }).then(function (css) {
      var host = document.querySelector('#cover .cv');
      var clone = host.cloneNode(true);
      clone.classList.remove('cv-edit');
      var html = '<!doctype html>\n<html lang="zh-CN">\n<head>\n<meta charset="utf-8">\n' +
        '<meta name="viewport" content="width=device-width,initial-scale=1">\n' +
        '<title>' + CV.esc(App.slug()) + '</title>\n' +
        '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Sans+SC:wght@400;700;900&family=Noto+Serif+SC:wght@400;700;900&family=Archivo+Black&display=swap">\n' +
        '<style>\n*{margin:0;padding:0;box-sizing:border-box}\nhtml,body{background:#e9edf3;min-height:100%;display:grid;place-items:center;padding:24px}\n' +
        css + '\n</style>\n</head>\n<body>\n' + clone.outerHTML + '\n</body>\n</html>\n';
      App.__lastHtml = html;
      var blob = new Blob([html], { type: 'text/html;charset=utf-8' });
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = App.slug() + '.html';
      a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 3000);
      App.toast('已导出 HTML（含内联图片/纹理，双击即开）', 'ok');
    }).catch(function (e) { App.toast('导出失败：' + e.message, 'err'); });
  };
  App.exportJson = function () {
    var blob = new Blob([JSON.stringify(App.doc, null, 2)], { type: 'application/json' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = App.slug() + '.cover.json';
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
    App.toast('已导出 JSON');
  };
  /* skills 的数据集（review-*.json）：一个数组，一条一张封面 */
  App.setSkillItems = function (items, pick) {
    items = (items || []).filter(function (it) { return it && (it.layout || it.titleLines); });
    if (!items.length) return false;
    App.skillItems = items;
    App.loadSkillItem(pick || 0);
    if (window.Panels) { Panels.syncContent(); Panels.syncStyles(); }
    return true;
  };
  App.loadSkillItem = function (i) {
    var items = App.skillItems || [];
    var it = items[i];
    if (!it) return;
    App.skillItemIndex = i;
    App.sel = null;
    App.iconSlot = null;
    CV.skolSel.key = null;
    App.setDoc(CV.skillDocFromItem(it, (it.layout === 'swiss') ? 'swiss2' : (it.layout === 'duo' ? 'duo' : 'press')));
    App.toast('已载入 skills 条目 ' + (it.id || ('#' + i)) + '（' + (i + 1) + '/' + items.length + '）', 'ok');
    if (window.Panels) Panels.syncContent();
  };

  App.importJson = function (file) {
    var fr = new FileReader();
    fr.onload = function () {
      try {
        var d = JSON.parse(fr.result);
        if (Array.isArray(d)) {
          if (App.setSkillItems(d, 0)) App.toast('已载入 skills 数据集 ' + d.length + ' 条', 'ok');
          else App.toast('这份 JSON 里没有封面条目', 'err');
          return;
        }
        if (d && d.items && Array.isArray(d.items)) {
          if (App.setSkillItems(d.items, 0)) App.toast('已载入 skills 数据集 ' + d.items.length + ' 条', 'ok');
          return;
        }
        if (!d.layers) throw new Error('不是有效的封面 JSON');
        App.skillItems = null;
        App.sel = null; App.setDoc(d);
        App.toast('已载入 ' + (file.name || 'JSON'), 'ok');
      } catch (err) { App.toast('载入失败：' + err.message, 'err'); }
    };
    fr.readAsText(file);
  };

  /* 保存 JSON：skills 数据集在场时，导出成能直接喂 scripts/render.mjs 的形状 */
  App.exportSkillsJson = function (all) {
    var items = all && App.skillItems && App.skillItems.length
      ? App.skillItems.slice()
      : [CV.skillItemOf(App.doc)];
    if (App.skillItems && App.skillItems.length) items[App.skillItemIndex || 0] = CV.skillItemOf(App.doc);
    var blob = new Blob([JSON.stringify(items, null, 2)], { type: 'application/json' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'skills-covers-' + Date.now() + '.json';
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
    App.toast('已导出 skills JSON（' + items.length + ' 条，可直接喂 render.mjs）', 'ok');
  };

  /* ---------------- toast ---------------- */
  App.toast = function (msg, kind, sub) {
    var box = $('#toasts');
    if (!box) return;
    var d = document.createElement('div');
    d.className = 'toast' + (kind === 'ok' ? ' ok' : kind === 'err' ? ' err' : '');
    d.innerHTML = (kind === 'wait' ? '<span class="spin"></span>' : '') + CV.esc(msg) +
      (sub ? ' <code>' + CV.esc(sub) + '</code>' : '');
    box.appendChild(d);
    setTimeout(function () {
      d.style.transition = 'opacity .3s,transform .3s';
      d.style.opacity = 0; d.style.transform = 'translateY(8px)';
      setTimeout(function () { d.remove(); }, 320);
    }, kind === 'wait' ? 1400 : 2800);
  };

  /* ---------------- 快捷键 ---------------- */
  document.addEventListener('keydown', function (e) {
    var tag = (e.target.tagName || '').toLowerCase();
    var inField = tag === 'input' || tag === 'textarea' || tag === 'select' || e.target.isContentEditable;
    var mod = e.ctrlKey || e.metaKey;
    if (mod && e.key.toLowerCase() === 'z') { e.preventDefault(); e.shiftKey ? App.redo() : App.undo(); return; }
    if (mod && e.key.toLowerCase() === 'y') { e.preventDefault(); App.redo(); return; }
    if (mod && e.key === '0') { e.preventDefault(); App.fitZoom(); App.drawSel(); return; }
    if (mod && e.key === '1') { e.preventDefault(); var w0 = $('#stageScroll').getBoundingClientRect();
      App.applyZoom(1, w0.left + $('#stageScroll').clientWidth / 2, w0.top + $('#stageScroll').clientHeight / 2);
      App.drawSel(); return; }
    if (mod && e.key.toLowerCase() === 's') { e.preventDefault(); App.exportPng(); return; }
    if (mod && e.key.toLowerCase() === 'd') { e.preventDefault(); App.duplicate(); return; }
    if (mod && e.key.toLowerCase() === 'a') { e.preventDefault(); App.selectAll(); return; }
    if (inField) return;
    if (e.key === 'Escape') {
      if (App.__dragCancel && App.cancelDrag()) { e.preventDefault(); return; }
      if (!App.editing) App.deselect();
      return;
    }
    var skSel = (CV.isSkillDoc && CV.isSkillDoc(App.doc)) ? (CV.skolSel && CV.skolSel.key) : null;
    /* 选中的是「再加一个」出来的克隆 → Delete/Backspace 直接删掉它 */
    if (skSel && /^clone:/.test(String(skSel)) && (e.key === 'Delete' || e.key === 'Backspace')) {
      e.preventDefault();
      CV.skRemoveClone(String(skSel).slice(6));
      CV.skolSel = null;
      return;
    }
    if (skSel && (e.key === 'Delete' || e.key === 'Backspace')) {
      e.preventDefault(); CV.skResetOffset(skSel); App.pushHist(); App.apply(); App.commit(); return;
    }
    if (skSel && (e.key === 'Enter' || e.key === 'F2')) {
      e.preventDefault(); CV.skEdit(skSel); return;
    }
    if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); App.removeSel(); return; }
    if (skSel && e.key.indexOf('Arrow') === 0) {
      e.preventDefault();
      var ss = e.shiftKey ? 10 : 1;
      CV.skNudge(skSel, e.key === 'ArrowLeft' ? -ss : e.key === 'ArrowRight' ? ss : 0,
        e.key === 'ArrowUp' ? -ss : e.key === 'ArrowDown' ? ss : 0);
      App.commit();
      return;
    }
    if (e.key.indexOf('Arrow') === 0) {
      e.preventDefault();
      var s = e.shiftKey ? 10 : 1;
      App.nudge(e.key === 'ArrowLeft' ? -s : e.key === 'ArrowRight' ? s : 0,
        e.key === 'ArrowUp' ? -s : e.key === 'ArrowDown' ? s : 0);
      App.commit();
      return;
    }
    var l = App.selLayer();
    if (!l) return;
    if (l.type === 'text' && (e.key === 'Enter' || e.key === 'F2')) {
      e.preventDefault();
      App.editSel();
      return;
    }
    if (skSel && (e.key === '[' || e.key === ']')) {
      App.toast('skills 版式的字号由真源算，不能单独改', '');
      return;
    }
    if (l.type === 'text' && (e.key === '[' || e.key === ']')) {
      e.preventDefault();
      App.updateSel({ size: Math.max(10, l.size + (e.key === ']' ? 2 : -2)) });
    }
    if (e.code === 'Backquote') { e.preventDefault(); App.recompose(); App.toast('已按当前预设重排'); }
  });

  /* ---------------- 启动 ---------------- */
  App.BUILD = '2026-12-11-f122';
  function stampBuild() {
    document.documentElement.dataset.build = App.BUILD;
    var bar = document.querySelector('.stage-bar');
    if (!bar || document.getElementById('buildTag')) return;
    var tag = document.createElement('span');
    tag.id = 'buildTag';
    tag.className = 'pill';
    tag.title = '当前运行的前端构建号，用于确认是否已更新';
    tag.textContent = 'build ' + App.BUILD;
    tag.style.opacity = '.62';
    bar.appendChild(tag);
  }

  App.boot = function () {
    stampBuild();
    var doc = App.loadLocal();
    if (!doc || !doc.layers) doc = CV.skillDocFromItem(CV.SK_SAMPLE);
    /* 老存档的 style 已经是 skills 版式、但文档还是图层结构 → 直接升级，避免属性面板串味 */
    try {
      var st0 = doc.style ? CV.styleById(doc.style) : null;
      if (st0 && st0.engine === 'skill' && doc.engine !== 'skill') {
        var up = CV.compose(doc.style, doc.layout, doc.content || CV.defaultContent(), doc.ratio);
        up.id = doc.id;
        doc = up;
        setTimeout(function () { App.toast('旧存档已升级成 skills 版式（文案保留）', 'ok'); }, 700);
      }
    } catch (e) { }
    if (!doc.ratio) doc.ratio = 'land';
    /* 版式升级：老存档按当前预设自动重排，避免看到过期布局 */
    var prevPv = doc.pv;
    if (doc.style && prevPv && prevPv !== CV.PRESET_VERSION && CV.styleById(doc.style)) {
      var cc = doc.content || CV.defaultContent();
      var fresh = CV.compose(doc.style, doc.layout || 'hero', cc, doc.ratio || 'land');
      fresh.brand = doc.brand;
      fresh.id = doc.id;
      doc = fresh;
      setTimeout(function () { App.toast('版式已升级到 ' + CV.PRESET_VERSION + '（text 内容保留）', 'ok'); }, 600);
    }
    doc.paper = Object.assign({ on: false, opacity: 80, noise: 60, scale: 260 }, doc.paper || {});
    if (doc.paper.on !== true) doc.paper.on = false;
    /* 这期默认跟今天：开机就把旧存档的日期/期号滚到当天（锁定了就不动） */
    (function () {
      var t = CV.todayStr();
      if (doc.skill) {
        if (!doc.skill.dateLock) {
          var cur = String(doc.skill.date || '').replace(/[.\/]/g, '-').slice(0, 10);
          if (cur !== t) {
            /* 只有「期号来源=跟随」才整版翻页；手动模式下把期号固化，别把用户写的期号/报头冲掉 */
            if (doc.skill.issueFollow === true) {
              doc.skill.issue = '';
              doc.skill.header = '';
            } else if (!doc.skill.issue) {
              doc.skill.issue = String(CV.issueFor(cur || t));
            }
            doc.skill.date = t;
          }
        }
      } else {
        if (!doc.content) doc.content = {};
        if (!doc.content.dateLock) {
          doc.content.date = t.replace(/-/g, '.');
          (doc.layers || []).forEach(function (l) {
            if (l && l.role === 'date' && l.type === 'text') l.text = t.replace(/-/g, '.');
          });
        }
      }
    })();
    App.doc = doc;
    App.hist = [JSON.stringify(doc)];
    App.hi = 0;
    App.apply();
    window.addEventListener('resize', function () { App.fitZoom(); drawSel(); });
    App.toast('就绪 · 左侧拖图标进画布，双击文字直接改', 'ok');
    if (App.loadShotHistory) App.loadShotHistory();
  };
  /* 跨零点也能自动翻期：每分钟看一眼 */
  setInterval(function () {
    try { if (window.App && App.doc && App.refreshIssueDate) App.refreshIssueDate(true); } catch (e) { }
  }, 60000);
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'visible') {
      try { if (window.App && App.doc) App.refreshIssueDate(true); } catch (e) { }
    }
  });

  window.addEventListener('DOMContentLoaded', function () {
    /* 缩放按钮 + 专注模式（收起两侧面板，把画布放到最大） */
    function zoomStep(f) {
      var wrap = $('#stageScroll'), wr = wrap.getBoundingClientRect();
      App.applyZoom((App.zoom || 1) * f, wr.left + wrap.clientWidth / 2, wr.top + wrap.clientHeight / 2);
      App.drawSel();
    }
    var zin = $('#btnZoomIn'), zout = $('#btnZoomOut'), fbtn = $('#btnFocus');
    if (zin) zin.addEventListener('click', function () { zoomStep(1.25); });
    if (zout) zout.addEventListener('click', function () { zoomStep(1 / 1.25); });
    if (fbtn) fbtn.addEventListener('click', function () {
      var on = document.body.classList.toggle('focus-canvas');
      fbtn.classList.toggle('on', on);
      requestAnimationFrame(function () {
        requestAnimationFrame(function () { App.fitZoom(); App.drawSel(); });
      });
    });

    /* 触控板/滚轮缩放：Ctrl 或 ⌘ + 滚轮，锚在指针处 */
    var sc = $('#stageScroll');
    if (sc) sc.addEventListener('wheel', function (e) {
      if (!(e.ctrlKey || e.metaKey)) return;
      e.preventDefault();
      App.applyZoom((App.zoom || 1) * (e.deltaY < 0 ? 1.1 : 1 / 1.1), e.clientX, e.clientY);
    }, { passive: false });
    if (window.Panels) Panels.init(App);
    App.boot();
    if (window.Panels) Panels.afterBoot();
  });

})();
