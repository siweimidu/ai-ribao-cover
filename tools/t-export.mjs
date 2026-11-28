import { launch } from 'file:///C:/Users/35238/.agents/skills/ai-daily-video/scripts/chrome.mjs';
const b = await launch(); const p = await b.newPage();
await p.setViewport({ width: 1400, height: 900 });
await p.evaluateOnNewDocument(() => { try { localStorage.clear(); } catch (e) {} });
await p.goto('http://127.0.0.1:7791/index.html', { waitUntil: 'networkidle2' });
await new Promise(r => setTimeout(r, 900));
for (const style of ['press', 'swiss2']) {
  await p.evaluate(s => App.recompose({ style: s }), style);
  await new Promise(r => setTimeout(r, 700));
  const res = await p.evaluate(async () => {
    const r = await fetch('api/render', { method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ doc: App.doc, name: 'skill-' + App.doc.skill.layout, scale: 1.5 }) });
    return { status: r.status, body: await r.json().catch(() => null) };
  });
  console.log(style + ' -> ' + JSON.stringify(res).slice(0, 300));
}
await b.close(); process.exit(0);
