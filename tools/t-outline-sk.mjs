import { launch } from 'file:///C:/Users/35238/.agents/skills/ai-daily-video/scripts/chrome.mjs';
const b = await launch(); const p = await b.newPage();
const errs = []; p.on('pageerror', e => errs.push(e.message));
await p.setCacheEnabled(false);
await p.setViewport({ width: 1600, height: 1000 });
await p.goto('http://127.0.0.1:7791/index.html?t=' + Date.now(), { waitUntil: 'domcontentloaded' });
await p.waitForFunction('!!(window.App && window.CV)', { timeout: 30000 });
await new Promise(r => setTimeout(r, 1400));
const out = await p.evaluate(async () => {
  /* 用 press（skills 版式）——就是用户截图那套 */
  App.setDoc(CV.composeSkill(CV.styleById('press'), CV.defaultContent(), '169'));
  await new Promise(r => setTimeout(r, 800));
  const tab = Array.from(document.querySelectorAll('.panel.left .tab')).find(t => /文字/.test(t.textContent));
  tab && tab.click(); await new Promise(r => setTimeout(r, 600));
  const names = Array.from(document.querySelectorAll('.panel.left button')).map(b => (b.textContent || '').trim()).filter(s => /描边文字/.test(s));
  /* 点「描边文字 · 黄字黑边」 */
  const btn = Array.from(document.querySelectorAll('.panel.left button')).find(b => /黄字黑边/.test(b.textContent || ''));
  let rec = null, shadow = '', panelStroke = false;
  if (btn) {
    btn.click(); await new Promise(r => setTimeout(r, 800));
    rec = (App.doc.skill.extra || []).slice(-1)[0] || null;
    const el2 = document.querySelector('.cv-skill [data-sk="extra:' + (rec && rec.id) + '"]');
    shadow = el2 ? (el2.style.textShadow || '') : '';
    await new Promise(r => setTimeout(r, 400));
    panelStroke = Array.from(document.querySelectorAll('.panel.left *')).some(n => n.children.length === 0 && /描边/.test((n.textContent || '').trim()) && (n.textContent || '').length < 6);
  }
  return { menu: names, rec: rec && { kind: rec.kind, color: rec.color, stroke: rec.stroke, strokeColor: rec.strokeColor, stroke2: rec.stroke2 },
    hasShadow: /px/.test(shadow), shadowLayers: (shadow.match(/rgba|#|rgb/g) || []).length, panelStroke };
});
console.log(JSON.stringify(out, null, 1));
if (errs.length) console.log('JS ' + [...new Set(errs)].slice(0,3).join(' | '));
await b.close(); process.exit(0);
