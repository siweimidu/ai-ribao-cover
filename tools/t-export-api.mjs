const doc = { v:1, pv:'p24', engine:'skill', w:1920, h:1080, ratio:'169', style:'press', layout:'press', bg:'#efe9dc',
  tokens:{}, content:{}, layers:[],
  skill:{ layout:'press', ratio:'169', title:'GLM5.3\n灰度推送', brand:'智谱 AI', product:'灰度推送',
    kicker:'AI 日报 · 新鲜事第一时间', date:'2026-11-20', issue:561, header:'AI日报 | 第 561 期',
    icon:'智谱 AI/智谱 AI/symbol-color',
    icons:['OpenAI/OpenAI/symbol-color','Anthropic/Claude/symbol-color','Google/Gemini/symbol-color','DeepSeek/DeepSeek/symbol-color','月之暗面/Kimi/symbol-color','智谱 AI/智谱 AI/symbol-color','MiniMax/MiniMax/symbol-color','阿里通义/Qwen/appicon','xAI/Grok/symbol-color'],
    iconCount:9, bg:'17-skeuomorphism', off:{} } };
for (const [name, d] of [['skill-press', doc], ['skill-swiss', Object.assign({}, doc, { style:'swiss2',
  skill: Object.assign({}, doc.skill, { layout:'swiss', bg:'16-flat' }) })]]) {
  const r = await fetch('http://127.0.0.1:7791/api/render', { method:'POST', headers:{'content-type':'application/json'},
    body: JSON.stringify({ doc: d, name, scale: 1.5 }) });
  console.log(name + ' ' + r.status + ' ' + (await r.text()).slice(0, 220));
}
