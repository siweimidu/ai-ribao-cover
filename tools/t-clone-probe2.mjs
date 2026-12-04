import { launch } from 'file:///C:/Users/35238/.agents/skills/ai-daily-video/scripts/chrome.mjs';
const b = await launch(); const p = await b.newPage();
await p.setViewport({ width: 1600, height: 1000 });
await p.evaluateOnNewDocument(() => { try { localStorage.clear(); } catch (e) {} });
await p.goto('http://127.0.0.1:7791/index.html', { waitUntil: 'domcontentloaded' });
await p.waitForFunction('!!(window.App && App.doc)');
await new Promise(r => setTimeout(r, 1500));
const out = await p.evaluate(async () => {
  const doc = CV.composeSkill(CV.styleById('duo'), CV.defaultContent(), '169');
  App.setDoc(doc); await new Promise(r => setTimeout(r, 800));
  CV.skAddClone('date'); await new Promise(r => setTimeout(r, 800));
  const cl = (App.doc.skill.clones || []).slice(-1)[0];
  const box = CV.skillEl('clone:' + cl.id);
  const raw = box.getBoundingClientRect();
  const cs = getComputedStyle(box);
  const inner = box.firstElementChild;
  const ics = inner ? getComputedStyle(inner) : null;
  const ir = inner ? inner.getBoundingClientRect() : null;
  return {
    boxRaw: [raw.x, raw.y, raw.width, raw.height].map(n => +n.toFixed(1)),
    boxCS: { transform: cs.transform, scale: cs.scale, zoom: cs.zoom, w: cs.width, h: cs.height, display: cs.display },
    inner: inner ? { tag: inner.tagName, cls: inner.className, raw: [ir.x, ir.y, ir.width, ir.height].map(n => +n.toFixed(1)),
      cs: { w: ics.width, h: ics.height, transform: ics.transform, position: ics.position, fontSize: ics.fontSize } } : null,
    skillRect: CV.skillRect(box),
    scaleStore: (App.doc.skill.scale || {})['clone:' + cl.id] || null
  };
});
console.log(JSON.stringify(out, null, 1));
await b.close(); process.exit(0);
