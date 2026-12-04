import { launch } from 'file:///C:/Users/35238/.agents/skills/ai-daily-video/scripts/chrome.mjs';
const b = await launch(); const p = await b.newPage();
await p.setCacheEnabled(false);
await p.setViewport({ width: 1600, height: 1000 });
await p.goto('http://127.0.0.1:7791/index.html?t=' + Date.now(), { waitUntil: 'domcontentloaded' });
await p.waitForFunction('!!(window.App && window.CV)', { timeout: 30000 });
await new Promise(r => setTimeout(r, 1400));
const out = await p.evaluate(async () => {
  /* 切到左侧「元素」页签（文字元素库） */
  const tabs = Array.from(document.querySelectorAll('.panel.left .tab'));
  let tapped = [];
  for (const t of tabs) { t.click(); await new Promise(r => setTimeout(r, 250)); }
  /* 遍历所有页签，找包含预设名的按钮 */
  const found = new Set();
  for (const t of tabs) {
    t.click(); await new Promise(r => setTimeout(r, 300));
    document.querySelectorAll('button, .elitem, [data-el]').forEach(b => {
      const s = (b.textContent || '').trim();
      if (/白字黑边|黄字黑边|描边大字/.test(s)) found.add(s.slice(0, 12));
    });
  }
  return { tabs: tabs.map(x => x.textContent.trim()), found: [...found] };
});
console.log(JSON.stringify(out));
await b.close(); process.exit(0);
