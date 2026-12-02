import fs from 'node:fs'; import path from 'node:path';
import { launch } from 'file:///C:/Users/35238/.agents/skills/ai-daily-video/scripts/chrome.mjs';
const DIR = path.resolve('out', 'accept-tall');
const styles = fs.readdirSync(DIR).filter(f => f.endsWith('-916.png')).map(f => f.replace('-916.png', '')).sort();
const GROUPS = [];
for (let i = 0; i < styles.length; i += 3) GROUPS.push(styles.slice(i, i + 3));
const b = await launch();
const p = await b.newPage();
await p.setViewport({ width: 1500, height: 1200, deviceScaleFactor: 1 });
for (let gi = 0; gi < GROUPS.length; gi++) {
  const g = GROUPS[gi];
  const rows = g.map(st => {
    const cells = ['916', '34', '67'].map(ra => {
      const f = path.join(DIR, st + '-' + ra + '.png');
      const b64 = fs.readFileSync(f).toString('base64');
      return '<div class=c><div class=t>' + st + ' · ' + ra + '</div><img src="data:image/png;base64,' + b64 + '"></div>';
    }).join('');
    return '<div class=r>' + cells + '</div>';
  }).join('');
  const html = '<style>body{margin:0;background:#0f1216;font:11px/1.25 system-ui;color:#cfd6e0}'
    + '.r{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;padding:6px;align-items:start}'
    + '.t{padding:2px 4px;color:#8fa0b8}.c{background:#161b22;border-radius:6px;overflow:hidden}'
    + 'img{width:100%;display:block}</style>' + rows;
  await p.setContent(html, { waitUntil: 'load' });
  await new Promise(r => setTimeout(r, 320));
  await p.screenshot({ path: path.join(DIR, 'tall-' + (gi + 1) + '.png'), fullPage: true });
}
console.log('tall grids ' + GROUPS.length);
await b.close(); process.exit(0);
