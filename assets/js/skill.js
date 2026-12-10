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
