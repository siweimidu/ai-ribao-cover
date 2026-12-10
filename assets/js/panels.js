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
