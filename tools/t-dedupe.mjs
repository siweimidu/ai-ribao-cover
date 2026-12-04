import { launch } from 'file:///C:/Users/35238/.agents/skills/ai-daily-video/scripts/chrome.mjs';
const b = await launch(); const p = await b.newPage();
await p.setCacheEnabled(false);
await p.goto('http://127.0.0.1:7791/index.html?t=' + Date.now(), { waitUntil: 'domcontentloaded' });
await p.waitForFunction('!!(window.CV && CV.__uniqueName)', { timeout: 30000 });
const out = await p.evaluate(async () => {
  const mk = names => ({ name: 'F', getFileHandle: n => names.includes(n) ? Promise.resolve({}) : Promise.reject(new Error('nf')) });
  const a = await CV.__uniqueName(mk([]), 'cover.png');
  const b2 = await CV.__uniqueName(mk(['cover.png']), 'cover.png');
  const c = await CV.__uniqueName(mk(['cover.png', 'cover-2.png']), 'cover.png');
  const d = await CV.__uniqueName(mk(['x.jpg']), 'x.jpg');
  return { empty: a, one: b2, two: c, jpg: d };
});
console.log(JSON.stringify(out));
console.log((out.empty === 'cover.png' && out.one === 'cover-2.png' && out.two === 'cover-3.png') ? 'DEDUPE: 正确' : 'DEDUPE: 不对');
await b.close(); process.exit(0);
