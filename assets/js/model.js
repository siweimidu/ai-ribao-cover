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
