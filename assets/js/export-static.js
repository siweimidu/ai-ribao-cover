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
