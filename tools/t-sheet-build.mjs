import fs from 'node:fs'; import path from 'node:path';
import { launch } from 'file:///C:/Users/35238/.agents/skills/ai-daily-video/scripts/chrome.mjs';
const DIR = path.resolve('out', 'styles');
const list = JSON.parse(fs.readFileSync(path.join(DIR, 'index.json'), 'utf8'));
const b = await launch();
const p = await b.newPage();
await p.setViewport({ width: 1700, height: 1120, deviceScaleFactor: 1 });
const per = 6;
for (let s = 0; s * per < list.length; s++) {
  const chunk = list.slice(s * per, s * per + per);
  const cells = chunk.map(it => {
    const f = path.join(DIR, it.id + '.png');
    const b64 = fs.existsSync(f) ? fs.readFileSync(f).toString('base64') : '';
    return '<figure><img src="data:image/png;base64,' + b64 + '"><figcaption>' + it.id + ' · ' + it.name + '</figcaption></figure>';
  }).join('');
  await p.setContent('<html><body style="margin:0;background:#0d0f12"><div class="g">' + cells + '</div>' +
    '<style>.g{display:grid;grid-template-columns:repeat(2,1fr);gap:12px;padding:12px}figure{margin:0}img{width:100%;display:block;border-radius:4px;background:#fff}figcaption{padding:5px 3px;color:#9fd;font:12px system-ui}</style></body></html>');
  await new Promise(r => setTimeout(r, 400));
  await p.screenshot({ path: path.join(DIR, 'sheet-' + (s + 1) + '.png') });
  console.log('sheet-' + (s + 1) + ' ' + chunk.map(c => c.id).join(','));
}
await b.close(); process.exit(0);
