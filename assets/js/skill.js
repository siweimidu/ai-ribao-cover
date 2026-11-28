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
  CV.skEnsureFonts = ensureFonts;
  ensureFonts();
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
    var i = String(s).indexOf('#');
    return i > -1 ? s.slice(0, i) + '/' + s.slice(i + 1) : String(s);
  };
  CV.fromSkillIcon = function (p) {
    if (!p) return '';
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

  /* ---------- 数据 ---------- */
  CV.skillDefaults = function (layout) {
    layout = layout || 'press';
    return {
      layout: layout, ratio: '169',
      title: 'GLM5.3\n灰度推送',
      brand: '智谱 AI', product: 'GLM5.3',
      kicker: 'AI 日报 · 新鲜事第一时间',
      date: '2026-11-20', issue: 561, header: '',
      icon: '智谱 AI/智谱 AI/symbol-color',
      icons: [
        'OpenAI/OpenAI/symbol-color', 'Anthropic/Claude/symbol-color', 'Google/Gemini/symbol-color',
        'DeepSeek/DeepSeek/symbol-color', '月之暗面/Kimi/symbol-color', '智谱 AI/智谱 AI/symbol-color',
        'MiniMax/MiniMax/symbol-color', '阿里通义/Qwen/appicon', 'xAI/Grok/symbol-color'
      ],
      iconCount: 9,
      bg: DEFAULT_BG[layout] || '17-skeuomorphism',
      tone: '', gradientTone: '', off: {}
    };
  };

  CV.composeSkill = function (style, content, ratio) {
    style = style || {};
    content = content || (CV.defaultContent ? CV.defaultContent() : {});
    var layout = style.sk || style.layout || 'press';
    var sk = CV.skillDefaults(layout);
    sk.ratio = CV.skillRatioOf(ratio);
    if (content.title) sk.title = content.title;
    if (content.kicker) sk.kicker = content.kicker;

    if (content.date) sk.date = String(content.date).replace(/[.\/]/g, '-');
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
      bg: layout === 'press' ? '#efe9dc' : '#ffffff',
      tokens: {}, rgb: 20, content: content, layers: [], skill: sk
    };
  };

  /* skills 契约数据 */
  CV.skillData = function (doc) {
    var sk = doc.skill || (doc.skill = CV.skillDefaults());
    var icons = (sk.icons || []).slice(0, Math.max(1, Math.min(9, sk.iconCount || (sk.icons || []).length || 9)));
    var lines = String(sk.title || '').split('\n').map(function (s) { return s.trim(); }).filter(Boolean);
    return {
      ratio: sk.ratio || doc.ratio,
      layout: sk.layout || 'press',
      bg: sk.bg || DEFAULT_BG[sk.layout || 'press'],
      __bgData: sk.__bgData,
      icon: sk.icon,
      icons: icons,
      iconCount: icons.length,
      heroIcon: sk.heroIcon,
      tone: sk.tone || '',
      gradientTone: sk.gradientTone || '',
      date: sk.date,
      issue: sk.issue,
      header: sk.header || ('AI日报 | 第 ' + (sk.issue || 1) + ' 期'),
      title: lines.join('\n'),
      titleLines: lines,
      brand: sk.brand,
      product: sk.product || lines[lines.length - 1] || '',
      kicker: sk.kicker
    };
  };

  /* ---------- 渲染 ---------- */
  CV.renderSkill = function (doc, host, opts) {
    opts = opts || {};
    CV.__doc = doc;
    host.innerHTML = '';
    var sk = doc.skill || (doc.skill = CV.skillDefaults());
    var R = CV.skRatioNative(sk.ratio || doc.ratio);
    var k = Math.max(doc.w / R[0], doc.h / R[1]);
    var ox = Math.round((doc.w - R[0] * k) / 2);
    var oy = Math.round((doc.h - R[1] * k) / 2);

    var root = document.createElement('div');
    root.className = 'cv cv-skill-root' + (opts.edit ? ' cv-edit' : '');
    root.style.cssText = 'position:relative;overflow:hidden;width:' + doc.w + 'px;height:' + doc.h + 'px;' +
      'background:' + (sk.layout === 'press' ? '#efe9dc' : '#ffffff');

    var st = STAGE;
    st.style.transformOrigin = '0 0';
    window.__SKSTAGE = st;
    root.appendChild(st);

    /* 真源会把 stage.className 整个重写，所以类名要在它跑完之后再挂 */
    window.renderCover(CV.skillData(doc));
    st.classList.add('cv-skill');
    st.style.transform = (k === 1 && !ox && !oy) ? '' :
      'translate(' + ox + 'px,' + oy + 'px) scale(' + k + ')';
    tagKeys(st);
    applyOffsets(st, sk.off || {});
    host.appendChild(root);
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
  }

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

  /* 元素在文档坐标里的框（已扣掉编辑器缩放） */
  CV.skillRect = function (el) {
    if (!el) return null;
    var root = document.querySelector('.cv-skill-root');
    if (!root) return null;
    var a = el.getBoundingClientRect(), b = root.getBoundingClientRect();
    if (!a.width && !a.height) return null;
    var sx = root.offsetWidth / (b.width || 1), sy = root.offsetHeight / (b.height || 1);
    return { x: (a.left - b.left) * sx, y: (a.top - b.top) * sy, w: a.width * sx, h: a.height * sy };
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

  /* ---------- 拖拽 ---------- */
  var drag = null;
  var lastTap = { key: null, at: 0 };

  CV.bindSkill = function (root, App) {
    var st = root.querySelector('.cv-skill');
    if (!st || st._skBound) return;
    st._skBound = true;

    st.addEventListener('pointerdown', function (e) {
      if (e.button !== 0 || App.editing) return;
      var pick = CV.skillPick(e.clientX, e.clientY);
      if (!pick) { CV.skSelect(null); return; }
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
        now: null
      };
      try { pick.el.setPointerCapture(e.pointerId); } catch (err) { }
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
    drag.now = { x: Math.round(drag.base.x + dx), y: Math.round(drag.base.y + dy) };
    drag.el.style.translate = drag.now.x + 'px ' + drag.now.y + 'px';
    var App = window.App;
    if (App && App.drawSel) App.drawSel();
  });

  document.addEventListener('pointerup', function () {
    if (!drag) return;
    var d = drag;
    drag = null;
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

  CV.skEdit = function (key) {
    var field = FIELD_OF[key];
    var App = window.App;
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
    ta.value = String(App.doc.skill[field] == null ? '' : App.doc.skill[field]);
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
    brand: '品牌名', product: '产品名', rule: '色条', kicker: '副标行'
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
    if (!App || !App.doc.skill || !App.doc.skill.off) return;
    delete App.doc.skill.off[key];
    var el = CV.skillEl(key);
    if (el) el.style.translate = '';
    if (App.drawSel) App.drawSel();
  };

  /* 面板改字段：写进 skill 数据后整页重排（真源每次都是全量渲染） */
  CV.skSet = function (field, value, commit) {
    var App = window.App;
    if (!App || !App.doc.skill) return;
    if (field === 'iconCount') App.doc.skill.iconCount = Math.max(1, Math.min(9, Number(value) || 1));
    else App.doc.skill[field] = value;
    if (App.apply) App.apply();
    if (commit) App.commit();
  };
})();
