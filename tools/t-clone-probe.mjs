import { launch } from 'file:///C:/Users/35238/.agents/skills/ai-daily-video/scripts/chrome.mjs';
const b = await launch(); const p = await b.newPage();
await p.setViewport({ width: 1600, height: 1000 });
await p.evaluateOnNewDocument(() => { try { localStorage.clear(); } catch (e) {} });
await p.goto('http://127.0.0.1:7791/index.html', { waitUntil: 'domcontentloaded' });
await p.waitForFunction('!!(window.App && App.doc)');
await new Promise(r => setTimeout(r, 1500));
const out = await p.evaluate(async () => {
  const doc = CV.composeSkill(CV.styleById('duo'), CV.defaultContent(), '169');
  App.setDoc(doc);
  await new Promise(r => setTimeout(r, 800));
  const src = CV.skillEl('date');
  const srcRect = CV.skillRect(src);
  CV.skAddClone('date');
  await new Promise(r => setTimeout(r, 800));
  const cl = (App.doc.skill.clones || []).slice(-1)[0];
  const box = CV.skillEl('clone:' + cl.id);
  const br = CV.skillRect(box);
  const st = document.querySelector('.cv-skill');
  return { srcRect, snap: { w: cl.w, h: cl.h }, boxRect: br, stage: [st.offsetWidth, st.offsetHeight],
    doc: [App.doc.w, App.doc.h], inline: box.getAttribute('style'),
    centerX: +(br.x + br.w / 2).toFixed(1), wantX: App.doc.w / 2 };
});
console.log(JSON.stringify(out, null, 1));
await b.close(); process.exit(0);
