import { launch } from 'file:///C:/Users/35238/.agents/skills/ai-daily-video/scripts/chrome.mjs';
const b = await launch();
const p = await b.newPage();
await p.setViewport({ width: 800, height: 600 });
// 在本地页里，把线上那份字体字节直接注册成 FontFace，量同一段文字
await p.goto('http://127.0.0.1:7791/render.html', { waitUntil: 'domcontentloaded' });
const res = await p.evaluate(async () => {
  function m(text, size, fam) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('width', '3200'); svg.setAttribute('height', String(Math.ceil(size * 2)));
    svg.style.cssText = 'position:absolute;left:-9999px;top:-9999px';
    const t = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    t.style.font = '900 ' + size + 'px ' + fam;
    t.setAttribute('font-size', size); t.setAttribute('x', '0'); t.setAttribute('y', size);
    t.textContent = text;
    svg.appendChild(t); document.body.appendChild(svg);
    const w = t.getBBox().width; svg.remove(); return Math.round(w * 10) / 10;
  }
  const out = { local: m('AI日报 | 第60期', 100, '"MiSans Heavy",sans-serif') };
  try {
    const r = await fetch('https://siweimidu.github.io/ai-ribao-cover/assets/font/MiSans-Heavy.ttf');
    const buf = await r.arrayBuffer();
    out.bytes = buf.byteLength;
    const ff = new FontFace('LiveHeavy', buf);
    await ff.load();
    document.fonts.add(ff);
    out.liveBytesAsFont = m('AI日报 | 第60期', 100, '"LiveHeavy",sans-serif');
  } catch (e) { out.err = String(e && e.message || e).slice(0, 120); }
  return out;
});
console.log(JSON.stringify(res));
await b.close(); process.exit(0);
