import fs from 'node:fs'; import path from 'node:path';
import { launch } from 'file:///C:/Users/35238/.agents/skills/ai-daily-video/scripts/chrome.mjs';
const DIR = path.resolve('out', 'accept');
const styles = (await import('node:fs')).readdirSync(DIR).filter(f => f.endsWith('-169.png')).map(f => f.replace('-169.png', '')).sort();
const GROUPS = [];
for (let i = 0; i < styles.length; i += 4) GROUPS.push(styles.slice(i, i + 4));
const b = await launch();
const p = await b.newPage();
await p.setViewport({ width: 1720, height: 1180, deviceScaleFactor: 1 });
for (let gi = 0; gi < GROUPS.length; gi++) {
  const g = GROUPS[gi];
  const cells = g.map(st => ['169', '43', 'square'].map(ra => {
    const f = path.join(DIR, st + '-' + ra + '.png');
    const b64 = fs.readFileSync(f).toString('base64');
    return '<div class=c><div class=t>' + st + ' · ' + ra + '</div><img src="data:image/png;base64,' + b64 + '"></div>';
  }).join('')).join('');
  const html = '<style>body{margin:0;background:#0f1216;font:12px/1.3 system-ui;color:#cfd6e0}'
    + '.row{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;padding:8px}'
    + '.g{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;padding:8px}'
    + '.t{padding:3px 4px;color:#8fa0b8}.c{background:#161b22;border-radius:6px;overflow:hidden}'
    + 'img{width:100%;display:block}</style><div class=g>' + cells + '</div>';
  await p.setContent(html, { waitUntil: 'load' });
  await new Promise(r => setTimeout(r, 350));
  await p.screenshot({ path: path.join(DIR, 'grid-' + (gi + 1) + '.png'), fullPage: true });
}
console.log('grids ' + GROUPS.length + ' for ' + styles.length + ' styles');
await b.close(); process.exit(0);
