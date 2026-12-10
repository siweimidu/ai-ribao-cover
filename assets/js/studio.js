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