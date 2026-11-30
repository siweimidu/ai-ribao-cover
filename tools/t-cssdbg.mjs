import { launch } from 'file:///C:/Users/35238/.agents/skills/ai-daily-video/scripts/chrome.mjs';
const b = await launch(); const p = await b.newPage();
await p.setViewport({ width: 1400, height: 900 });
await p.evaluateOnNewDocument(() => { try { localStorage.clear(); } catch (e) {} });
await p.goto('http://127.0.0.1:7791/index.html', { waitUntil: 'domcontentloaded' });
await p.waitForFunction('!!(window.CV && window.App)');
await new Promise(r => setTimeout(r, 1000));
const out = await p.evaluate(async () => {
  App.recompose({ style: 'press', ratio: '169' });
  await new Promise(r => setTimeout(r, 600));
  function matched(el) {
    const res = [];
    for (const ss of document.styleSheets) {
      let rules; try { rules = ss.cssRules; } catch (e) { continue; }
      const name = (ss.href || 'inline').split('/').pop();
      for (const r of rules) {
        if (!r.selectorText) continue;
        try { if (el.matches(r.selectorText)) res.push(name + ' :: ' + r.selectorText + ' { ' + r.style.cssText.slice(0, 70) + ' }'); } catch (e) { }
      }
    }
    return res;
  }
  const bg = document.querySelector('.cv-skill .bg');
  const db = document.querySelector('.cv-skill .datebox');
  return { bg: bg ? matched(bg) : null, datebox: db ? matched(db) : null,
    skillCssRules: (() => { const ss = [...document.styleSheets].find(s => (s.href || '').indexOf('skill.css') > -1); return ss ? ss.cssRules.length : -1; })(),
    skillCssHasBg: (() => { const ss = [...document.styleSheets].find(s => (s.href || '').indexOf('skill.css') > -1); if (!ss) return false; for (const r of ss.cssRules) if (String(r.selectorText || '') === '.cv-skill .bg') return true; return false; })()
  };
});
console.log(JSON.stringify(out, null, 1).slice(0, 2600));
await b.close(); process.exit(0);
