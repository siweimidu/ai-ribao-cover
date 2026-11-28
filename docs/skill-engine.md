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
