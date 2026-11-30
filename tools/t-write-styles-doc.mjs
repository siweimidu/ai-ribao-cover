import fs from 'node:fs';
const caps = JSON.parse(fs.readFileSync('out/style-caps.json', 'utf8'));
const lines = [];
lines.push('# 26 套风格能力表（自动生成）');
lines.push('');
lines.push('> 来源：`CV.styleCaps(id)`（从每套风格的配置推导，不手写）。改风格配置后重新跑 `node tools/t-stylecaps.mjs` 再更新本文件。');
lines.push('');
lines.push('| 风格 | 引擎 | 圆阵 | 纸纹 | 渐变底 | 雷达 | 允许叠放 | 属性面板专属区 |');
lines.push('| --- | --- | --- | --- | --- | --- | --- | --- |');
for (const c of caps) {
  const extra = [];
  if (c.matrix) extra.push('圆阵（数量/槽位/按枚数排布）');
  if (c.radar) extra.push('雷达数据（维度/数值）');
  if (c.paper) extra.push('纸纹强度');
  if (c.gradient) extra.push('自定义渐变');
  lines.push('| ' + c.id + ' · ' + c.name + ' | ' + c.engine + ' | ' + (c.matrix ? c.iconLayers + ' 枚' : '—') +
    ' | ' + (c.paper ? '✓' : '—') + ' | ' + (c.gradient ? '✓' : '—') + ' | ' + (c.radar ? '✓' : '—') +
    ' | ' + (c.allowOverlap ? '✓' : '—') + ' | ' + (extra.length ? extra.join(' · ') : '—') + ' |');
}
lines.push('');
lines.push('## 怎么用这张表');
lines.push('');
lines.push('- **圆阵** 一栏有枚数的风格：属性面板顶部会出现「图标数量（滑块 + −/＋）」与「圆阵图标槽位（点选/右键删/＋）」，与「极简圆阵」同一套参数；换枚数时圆环会成对增删。');
lines.push('- **雷达** 一栏为 ✓ 的风格（撕纸拼贴）：六维评分是真图层，选中后在面板里可改每维名称与数值、加减维度、调最大值/线色/填充/手绘质感。');
lines.push('- **纸纹** 为 ✓ 的风格：面板专属区有「纸纹强度」滑杆；画布页还有纸纤维/颗粒/褶皱三张贴图的开关。');
lines.push('- **允许叠放** 标记的是设计上就允许元素叠压的风格（如故障拼贴的重影、暗色杂志的圆环），几何体检会把它们排除在「重叠告警」之外。');
fs.writeFileSync('docs/styles.md', lines.join('\n') + '\n');
console.log('wrote docs/styles.md  rows=' + caps.length);
