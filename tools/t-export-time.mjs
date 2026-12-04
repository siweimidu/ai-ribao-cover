import { launch } from 'file:///C:/Users/35238/.agents/skills/ai-daily-video/scripts/chrome.mjs';
const b = await launch(); const p = await b.newPage();
await p.setCacheEnabled(false);
await p.setViewport({ width: 1600, height: 1000 });
await p.goto('http://127.0.0.1:7791/index.html?t=' + Date.now(), { waitUntil: 'domcontentloaded' });
await p.waitForFunction('!!(window.CV && CV.exportStatic)', { timeout: 30000 });
await new Promise(r => setTimeout(r, 1200));
for (const scale of [1, 2, 1]) {
  const r = await p.evaluate(async (sc) => {
    const doc = CV.composeSkill(CV.styleById('duo'), CV.defaultContent(), '169');
    doc.skill.a.lines = ['计时测试']; doc.skill.b.lines = ['第二组'];
    App.setDoc(doc); await new Promise(r2 => setTimeout(r2, 700));
    const t0 = performance.now();
    const blob = await CV.exportStatic(sc);
    const t = CV.__t;
    return { scale: sc, total: Math.round(performance.now() - t0), mb: CV.__svgMB, size: Math.round(blob.size / 1024) + 'KB',
      stamp: { assemble: Math.round(t.assembled - t.start), svgBuild: Math.round(t.svg - t.assembled),
        decode: Math.round(t.decoded - t.decodeStart), encode: Math.round(t.done - t.encoding) } };
  }, scale);
  console.log(JSON.stringify(r));
}
await b.close(); process.exit(0);
