import { launch } from 'file:///C:/Users/35238/.agents/skills/ai-daily-video/scripts/chrome.mjs';
const b = await launch();
const p = await b.newPage();
await p.setViewport({ width: 1080, height: 1080 });
const fonts = [];
p.on('response', async r => {
  const u = r.url();
  if (/\.ttf|\.woff2/.test(u)) fonts.push(u.split('/').pop() + ' ' + r.status() + ' len=' + (r.headers()['content-length'] || '?') + ' enc=' + (r.headers()['content-encoding'] || '-'));
});
p.on('requestfailed', r => { if (/\.ttf|\.woff2/.test(r.url())) fonts.push('FAILED ' + r.url().split('/').pop() + ' ' + (r.failure() || {}).errorText); });
await p.goto('https://siweimidu.github.io/ai-ribao-cover/render.html', { waitUntil: 'domcontentloaded', timeout: 90000 });
await new Promise(r => setTimeout(r, 12000));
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
    const w = t.getBBox().width; svg.remove();
    return Math.round(w * 10) / 10;
  }
  await document.fonts.ready;
  const faces = [];
  document.fonts.forEach(f => { if (/MiSans|CV-/.test(f.family)) faces.push(f.family + ' w' + f.weight + ' ' + f.status); });
  return {
    heavy: m('AI日报 | 第60期', 100, '"MiSans Heavy",sans-serif'),
    cvheavy: m('AI日报 | 第60期', 100, '"CV-Heavy",sans-serif'),
    sans: m('AI日报 | 第60期', 100, 'sans-serif'),
    faces,
    check: [document.fonts.check('900 100px "MiSans Heavy"'), document.fonts.check('900 100px "CV-Heavy"')]
  };
});
console.log('RES ' + JSON.stringify(res));
console.log('FONTS ' + JSON.stringify(fonts.slice(0, 8)));
await b.close(); process.exit(0);
