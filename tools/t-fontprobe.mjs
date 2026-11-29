import { launch } from 'file:///C:/Users/35238/.agents/skills/ai-daily-video/scripts/chrome.mjs';
const b = await launch();
async function measure(url, label) {
  const p = await b.newPage();
  await p.setViewport({ width: 1080, height: 1080 });
  await p.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await p.evaluate(() => (document.fonts ? document.fonts.ready : null));
  await p.waitForTimeout ? null : null;
  await new Promise(r => setTimeout(r, 2500));
  const res = await p.evaluate(() => {
    function m(text, size, fam) {
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('width', '3200'); svg.setAttribute('height', String(Math.ceil(size * 2)));
      svg.style.cssText = 'position:absolute;left:-9999px;top:-9999px';
      const t = document.createElementNS('http://www.w3.org/2000/svg', 'text');
      t.style.font = '900 ' + size + 'px ' + fam;
      t.setAttribute('font-size', size);
      t.setAttribute('x', '0'); t.setAttribute('y', size);
      t.textContent = text;
      svg.appendChild(t); document.body.appendChild(svg);
      const w = t.getBBox().width; svg.remove();
      return Math.round(w * 10) / 10;
    }
    const faces = [];
    document.fonts.forEach(f => faces.push(f.family + ' w' + f.weight + ' ' + f.status));
    return {
      heavy: m('AI日报 | 第60期', 100, '"MiSans Heavy",sans-serif'),
      heavyOnly: m('AI日报 | 第60期', 100, '"MiSans Heavy"'),
      sans: m('AI日报 | 第60期', 100, 'sans-serif'),
      yahei: m('AI日报 | 第60期', 100, '"Microsoft YaHei"'),
      faces: faces.slice(0, 12),
      check: document.fonts.check('900 100px "MiSans Heavy"')
    };
  });
  await p.close();
  return { label, ...res };
}
console.log(JSON.stringify(await measure('http://127.0.0.1:7791/render.html', 'LOCAL'), null, 1));
console.log(JSON.stringify(await measure('https://siweimidu.github.io/ai-ribao-cover/render.html', 'LIVE'), null, 1));
await b.close(); process.exit(0);
