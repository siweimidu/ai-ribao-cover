import { launch } from 'file:///C:/Users/35238/.agents/skills/ai-daily-video/scripts/chrome.mjs';
const b = await launch(); const p = await b.newPage();
await p.setViewport({ width: 1500, height: 950 });
await p.evaluateOnNewDocument(() => { try { localStorage.clear(); } catch (e) {} });
await p.goto('http://127.0.0.1:7791/index.html', { waitUntil: 'domcontentloaded' });
await p.waitForFunction('!!(window.CV && window.App && App.doc)');
await new Promise(r => setTimeout(r, 1400));
for (const st of ['press', 'swiss2']) {
  const info = await p.evaluate(async (s) => {
    try {
      App.recompose({ style: s, layout: s === 'press' ? 'press' : 'swiss', ratio: '169' });
      await new Promise(r => setTimeout(r, 900));
      const stg = document.querySelector('.cv-skill') || document.querySelector('#cover .cv');
      if (!stg) return { err: 'no-stage' };
      return [...stg.querySelectorAll('[data-sk]')].map(e => {
        const r = e.getBoundingClientRect();
        return { key: e.getAttribute('data-sk'), cls: String(e.className).slice(0, 30), w: Math.round(r.width), h: Math.round(r.height) };
      });
    } catch (e) { return { err: String(e.message).slice(0, 120) }; }
  }, st);
  console.log('=== ' + st + ' ===');
  console.log(JSON.stringify(info));
}
await b.close(); process.exit(0);