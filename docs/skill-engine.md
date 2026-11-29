# skills 引擎（报纸头版 / 极简圆阵）

> 一句话：这两套版式**不复制设计，复制实现**。站点跑的就是 cover-studio skills 的渲染代码。

## 为什么这么做

站点原有 21 套风格是「看封面归纳出来的近似实现」（图层 + CSS），
和 skills 出图必然有出入：字号靠手感、描边用 16 向 text-shadow 近似、圆阵颜色靠取像素。

用户要求「做到和 skills 生成的一样」→ 唯一可靠的做法是**让 skills 成为真源**：
CSS、渲染器、色表全部从 skills 生成，站点只负责缩放、命中、拖拽、改字、出图。

## 数据流

```
skills 包 (template.html)
   │  node tools/sync-skill.mjs
   ├──> assets/css/skill.css          作用域化到 .cv-skill（#stage → .cv-skill）
   ├──> assets/js/skill.render.js     skills 的 <script> 原样搬入，只把 stage 换成注入元素
   ├──> assets/js/skill.spec.js       ICON_COLORS / ICON_PATTERNS / ICON_SIZES / RATIO_SIZES
   └──> assets/backgrounds/*.png + assets/font/MiSans-{Bold,Medium}.ttf
```

生成物头部都写着「生成文件，勿手改」。skills 更新后重跑一次 sync 即可。

## 运行时

`doc.engine === 'skill'` 时：

- `CV.render(doc, host)` → `CV.renderSkill()`（assets/js/skill.js）
- 常驻 stage 元素交给 skills 的 `window.renderCover(data)`（assets/js/skill.render.js）
- 原生尺寸按 `CV.SK.RATIO_SIZES`（169=1920×1080 …），缩放 = `doc.w / nativeW`，
  非 skills 画幅（如 1146×717）按 cover 比例裁切并居中
- skills 会把 `stage.className` 整个重写 → 类名在它跑完后补挂
- **字体必须先就绪**：skills 用 SVG `getBBox` 量字宽来定字号，字体晚到会量错 → 就绪后自动重排一次

## 命中与编辑

渲染完后给元素打 `data-sk`：

| key | 元素 | 可改 |
|---|---|---|
| date | .datebox | doc.skill.date |
| masthead | .masthead | doc.skill.header |
| hero | .hero-icon | 图标库单击 |
| title | .press-title | doc.skill.title（多行） |
| icons | .icon-pattern | 图标数量 / 主图标 |
| brand / product | .swiss-brand / .swiss-product | 同名 |
| rule / kicker | .swiss-rule / .swiss-kicker | kicker 可改 |

- 拖拽 = `el.style.translate`（与 rotate 等 transform 不冲突），落库到 `doc.skill.off[key]`，native px
- 双击（或 400ms 内连点）= 浮层 textarea，Enter 提交、Esc 取消
- 方向键 = 1 native px（Shift = 10）；Delete = 复位该块位移
- 图层面板列出可点选的块；属性面板直接改 skills 字段

## 验收

| 工具 | 作用 |
|---|---|
| `tools/sync-skill.mjs` | 从 skills 重新生成三份文件 + 资源 |
| `tools/parity.mjs` | 同一份数据两边出图，逐像素比对（第三方交付） |
| `tools/t-parity-matrix.mjs` | press/swiss × 7 画幅，14 例全部 0 差异 |
| `tools/t-drag-audit.mjs` | 62 项交互回归（拖拽/选择/缩放/框选/落位/撤销） |
| `tools/t-skillflow.mjs` `t-skilledit.mjs` | skills 模式：默认文档、旧档迁移、画幅切换、改字、位移 |

判定：像素不一致率 0%（阈值 16/255 的逐像素 MaxDiff）。

## 已知边界

- 只有 press / swiss 两套是 skills 真源；其余风格仍是站点自己的图层体系（互不影响）
- 主图标来自 skills 的图标包（`公司/名称/变体`），站点图标库同一套 1461 张 PNG
- skills 里 `.foot` 只有 CSS 没有元素，所以站点也不提供「底部行」字段
- 出图仍走本地服务（`api/render`）；GitHub Pages 静态托管只作预览，出图请本地跑
## 数据契约：直接吃 skills 的 review-*.json

站点现在**不用转换**就能吃 skills 包里的数据集（`assets/skills/*.json` 是 sync 时复制过来的）：

- 内容面板 →「载入 skills 数据集」→ review-11 的 10 条一次进来，用上方下拉切换
- 也可以「导入 JSON」一个数组文件（或 `{items:[...]}`）
- 字段按真源：`layout / ratio / bg / titleLines / icon / heroIcon / brand / product / tone / gradientTone / kicker / icons / iconCount / date / issue / header`
- `date` 缺省 = 今天（Asia/Shanghai）；`issue` 缺省 = 按 2026-10-01 起算的期号，显示成 `第N期`；
  `header` 缺省 = `AI日报 | 第N期`（与 skills 的 attachDefaults 完全一致）
- `icons` 是**主图标之外**的图标，圆阵个数 = icons.length + 1（与真源一致）
- 「导出 skills JSON」反向导出成 `scripts/render.mjs` 能直接吃的格式

已验证：review-11 十条 → 站点出图 **10/10 与 skills 出图逐像素相同**
（`node tools/t-review11.mjs`、`node tools/t-export-parity.mjs`）。

## 编辑器：拖拽 / 居中 / 对齐

- **位移模型**：每块一个 `doc.skill.off[key] = {x,y}`（skills 原生像素），换版式时自动丢掉该版式里不存在的块。
- **拖拽**：半像素精度；吸附阈值 6 屏幕像素；按住 Shift 或 Alt 关吸附；拖动中显示洋红参考线；
  拖一次只进一条历史；Esc 取消；失焦/切窗口自动收尾。
- **吸附目标**：画布中线、画布边、其他块的四边与中线。
- **对齐按钮**（属性面板「对齐画布」）：水平居中 / 贴左 / 贴右 / 垂直居中 / 贴顶 / 贴底。
- **缩放**：适应窗口 · ± 按钮 · Ctrl/⌘+滚轮（锚在指针）· Ctrl+0 适应 · Ctrl+1 100%；
  「专注」按钮收起两侧面板（画布从 49% 涨到 72%）。
- **双击/连点改字**：浮层输入框正好压在块上，Enter/Ctrl+Enter 提交、Esc 取消；
  改完会回填左侧内容面板（skills 文档以 `doc.skill` 为准）。

## 图标与底纹

- **底纹**：10 张缩略图直接点选。
- **图标槽位**：`主图标` + `圆阵`（swiss）。点一个槽位 → 去左侧图标库单击 = 填进该槽；
  「+」自动补一个没用过的品牌；右键槽位删掉它。
- 站点图标树现在由 sync 逐张对齐 skills（之前少一张 `阿里通义/Qwen/symbol-color.png`，
  正是它让 review-11 的 swiss 有几张差了 0.2%）。
## 字体时序（这块最容易出「跟 skills 不一样」的假象）

skills 用 SVG `getBBox` **量字宽**来决定字号。字体没就绪时量出来的是回退字体的宽度，
于是整版字号都偏（masthead 103→108、title 137→142），看起来「排版不对」，其实是字体没到。三道保险：

1. `<link rel="preload" as="font">` 预加载 MiSans Heavy/Bold/Medium，抢在首绘之前开始下载；
2. 出图页 `render.html` 首绘前 `await CV.skEnsureFonts()`，**但最多等 8 秒**（网络差也不卡死）；
3. `document.fonts` 的 `loadingdone` 事件 → 字体晚到自动重排一次；编辑器则整屏重绘。

另外把外链 Google Fonts 改成**非阻塞**（`media="print" onload`），
它在国内网络下会挂住整页加载——那也是「线上看着不对」的元凶之一。

自查：`node tools/t-review11.mjs`（本地）、
`$env:SITE_BASE='https://siweimidu.github.io/ai-ribao-cover'; node tools/t-review11.mjs`（线上）。
### 线上复核结果（2026-11-30）

- 换 WOFF2 之前：线上量出 masthead 108 / title 142（回退字体），与真源 107 / 137 不同。
- 换 WOFF2 之后：线上 `document.fonts` 三个字重全部 `loaded`，量出 **masthead 107 / mastWidth 760 / title 137**，
  从 GitHub Pages 截图与 skills 同日参考图 **逐像素 0 差异**（`tools/t-liveshot-diff.mjs`）。
- 因此：线上直接用 `https://siweimidu.github.io/ai-ribao-cover/` 就是对的结果；
  出图（PNG）仍需本地服务（`api/render`），线上只能预览与导出 JSON/HTML。
