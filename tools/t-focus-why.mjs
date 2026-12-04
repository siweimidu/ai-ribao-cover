import { launch } from 'file:///C:/Users/35238/.agents/skills/ai-daily-video/scripts/chrome.mjs';
const b = await launch(); const p = await b.newPage();
await p.setCacheEnabled(false);
await p.setViewport({ width: 1600, height: 1000 });
await p.goto('http://127.0.0.1:7791/index.html?t=' + Date.now(), { waitUntil: 'domcontentloaded' });
await p.waitForFunction('!!(window.App && window.CV)', { timeout: 30000 });
await new Promise(r => setTimeout(r, 1500));
const out = await p.evaluate(async () => {
  const doc = CV.composeSkill(CV.styleById('press'), CV.defaultContent(), '169');
  App.setDoc(doc); await new Promise(r => setTimeout(r, 900));
  const pane = document.querySelector('#paneProps');
  const hash = () => { let h = 0; const s = pane.innerHTML; for (let i = 0; i < s.length; i += 97) h = (h * 31 + s.charCodeAt(i)) | 0; return h + ':' + pane.children.length; };
  const inp = document.querySelector('#paneProps input[data-f="f:报头"]');
  const log = [];
  inp.focus();
  log.push({ step: 'focus', active: document.activeElement === inp, h: hash() });
  for (let i = 0; i < 3; i++) {
    inp.value = inp.value + 'Q';
    inp.dispatchEvent(new Event('input', { bubbles: true }));
    await new Promise(r => setTimeout(r, 200));
    log.push({ step: 'key' + i, active: document.activeElement === inp, inDom: document.body.contains(inp),
      h: hash(), activeTag: document.activeElement && (document.activeElement.tagName + '.' + (document.activeElement.dataset||{}).f) });
  }
  return log;
});
console.log(JSON.stringify(out, null, 1));
await b.close(); process.exit(0);
