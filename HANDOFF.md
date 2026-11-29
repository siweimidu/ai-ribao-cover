# 交班说明（AI 自动收尾）

> 本项目的收尾由 AI 在夜间连续完成，最后按你的要求关机。以下是你醒来需要知道的全部。

## 一句话状态

21 套风格 × 6 种版式（4 横 + 2 原生竖版）× 17 种画幅，几何体检 **126/126 全绿**，已推送 GitHub，Pages 在线。

## 怎么用

1. 双击 `启动工作室.cmd`（或 `start.cmd`）→ 浏览器打开 http://127.0.0.1:7788
2. 左栏：内容 / 风格 / 图标；中间画布：点选、拖拽、双击改字；右栏：属性 / 图层 / 出图
3. 顶栏：插入图片 · 导入 JSON · 保存 JSON · 导出 HTML · 出图 PNG

## 关键能力清单

- **21 套风格**：swiss / broadsheet / newspaper / matrix / paperdoodle / cardlight / beigeRed / zine / sticker / candy / noir / data / pastel / editorial / constructivism / bauhaus / glitch / golden / ribbon / serifgrid / flat
- **6 种版式**：hero / poster / split / feature（横版 1160×720）+ stack / sheet（竖版 900×1200）
- **17 种画幅**：1:1 / 4:3 / 3:4 / 16:9 / 9:16 / 6:7 / 16:10 + B站/小红书/抖音/快手/视频号具体尺寸
- **方向自动换算**：换画幅时按方向自动替换等价版式，每种风格都有专属竖版装饰
- **图标库**：190 个模型一格、徽章标变体数、左键拖入画布、右键深色浮层看全部变体
- **图片图层**：拖图入画布、自动压 1600px、铺满/完整、压暗/模糊/黑白/圆角、一键设为背景
- **导出**：PNG（Playwright 2x/3x）、单文件 HTML（内联 CSS+纹理+图标）、JSON 工程文件

## 质检命令

    node tools/qa.mjs          # 126 组合几何体检（越界/溢出/穿模/贴边）
    node tools/qa.mjs --only zine
    node tools/dump.mjs glitch/hero   # 打印每层真实盒模型
    node tools/smoke.mjs       # 快速冒烟
    node tools/t-ratio.mjs     # 17 画幅 + 颜色选择器
    node tools/t-image.mjs     # 图片图层 + HTML 导出
    node tools/t-adapt.mjs     # 6 风格 × 7 比例适配截图
    node tools/t-icons.mjs     # 图标库 + 右键浮层 + 拖拽

## 已知不足（留给下一轮）

1. **像素级调校只做了一轮**：结构对齐了，但字号/字重/行距/留白与原图逐张比对还没做完。
2. **9:16 偏空**：竖版母版是 3:4（900×1200），9:16 靠内容带拉伸，底部留白偏多。
3. **glitch 重影**是整体偏移，不是按行切片。
4. **图片图层只支持居中裁切**，没有焦点位置。
5. **文字图层不支持逐字上色**，只有 [[高亮]] 整体一个强调色。

## 最终验收（AI 自测，全绿）

| 项目 | 结果 |
|---|---|
| 几何体检（越界 / 溢出 / 穿模 / 贴边） | **126 / 126 通过**（21 风格 × 4 横版 + 21 风格 × 2 竖版） |
| 冒烟（资源 / 字体 / 图标 / 重排） | PASS，无失败请求、无 JS 错误 |
| 17 种画幅 DOM 尺寸 | 逐一一致 |
| 颜色选择器 | 图层色落地、原生取色器不被重建 |
| 图片背景 + HTML 导出 | PASS（HTML 441KB 单文件，内联 CSS/纹理/图标） |
| 图标库拖拽 | 指针拖拽落位成功（1 → 2 图层） |
| UI 版式面板 | 横版 4 项 / 竖版 2 项，随方向自动切换 |
| GitHub Pages | built，站点 200 |

## 仓库

- 本地：`D:\Code\封面\ai-ribao-cover`
- 远程：https://github.com/siweimidu/ai-ribao-cover （HEAD `ff7bcea`）
- Pages：https://siweimidu.github.io/ai-ribao-cover/
- 备份：`D:\Code\封面\_backup\20261028-224333`

> `git push` 在本机 443 被拦，提交一律走 GitHub Contents API（内容一致，历史是多条 API commit）。

---

> 本机已按你的要求在此轮工作结束后关机。明日开机后双击 `启动工作室.cmd` 即可继续。

---

# 第二轮（skills 真源 + 交互修复）

## 一句话状态

报纸头版 / 极简圆阵 两套版式改成**直接跑 cover-studio skills 的渲染器**，
press/swiss × 7 画幅 = **14 例逐像素 0 差异**；拖拽/选择/缩放链路修完 10 个缺陷，
62 项交互回归 **61 PASS / 0 FAIL**（1 项是「多选整体缩放」本身不存在，不是 bug）。
自检 15 项全绿，出图 API 正常。

## 新增的入口

    node tools/sync-skill.mjs "<解包后的 skills 目录>"   # 从 skills 重新生成 CSS/渲染器/色表 + 复制底纹字体
    node tools/parity.mjs                                # 同一份数据：skills 出图 vs 站点出图，逐像素比
    node tools/t-parity-matrix.mjs                       # press/swiss × 7 画幅 矩阵对拍（应全 0）
    node tools/t-drag-audit.mjs                          # 62 项拖拽/选择/缩放/落点回归
    node tools/t-skillflow.mjs / t-skilledit.mjs         # skills 模式：默认档、旧档迁移、画幅、改字、位移

## 结构变化

- `doc.engine = 'skill'` 的文档走新引擎：`CV.renderSkill()`（assets/js/skill.js）
- 真源代码生成物（勿手改）：assets/css/skill.css、assets/js/skill.render.js、assets/js/skill.spec.js
- 详情见 `docs/skill-engine.md`
- 默认新文档 = skills 报纸头版；老存档（pv < p24）打开时自动按 skills 重排，文案保留

## 这轮修掉的交互缺陷

| 编号 | 症状 | 根因 |
|---|---|---|
| D1 | 拽角手柄一拖图层塌成 0×0、w/h 变 NaN、存档写 null | `startResize` 把 screenToDoc 返回的 {x,y} 当标量 |
| D2 | Ctrl+Y / Ctrl+Shift+Z 永久无效 | redo 判断依赖从未赋值的 App.future |
| D3 | 方向键微移把设计单位当像素写，layers 跳动 | `App.nudge` 漏了 CV.metrics 换算 |
| D4 | 拖拽中切窗口/失焦，文档监听器泄漏、之后一直「拖不动」 | clearDragState 不摘监听 |
| D5 | 拖拽中按 Esc 只清选中、不回退位置 | 无取消通道 |
| D6 | 竖版拖图标落点整体偏上 | 用 (top差/200) 当每单位像素，而 y 轴是分段线性 |
| D7 | Shift 点唯一选中层无法取消选中 | `if (!App.multi.length) App.multi = [id]` |
| D8 | 旋转过的图层点四角空白也命中 | 命中用 getBoundingClientRect，没反算旋转 |
| D9 | 选择框尺寸标签两个维度单位不一致 | 一个用母版单位、一个用画布像素 |
| D10 | 框选一次弹两条 toast | 两处都提示 |

## 已知不足（留给下一轮）

1. 只有 press / swiss 是 skills 真源，其余 19 套仍是站点自己的图层体系。
2. 多选整体缩放没有实现（审计标 N/A）——要做得先决定「按联合框还是按主选缩放」。
3. GitHub Pages 是静态托管，出图（api/render）只有本地服务可用；线上只能预览与导出 JSON/HTML。
4. skills 的 `.foot` 只有 CSS 没有元素，所以「底部行」字段没做。

## 本机目录与 git

这台机器上的 `ai-ribao-cover` 是 **tar 解包目录（没有 .git）**：本仓库的每次推送都是走 GitHub Data API 直推的。
要正常用 git（pull / diff / 开分支），把仓库重新 clone 到别处：

    git clone https://github.com/siweimidu/ai-ribao-cover.git

改完再按 `docs/skill-engine.md` 跑 sync + 对拍，推回 main 后 Pages 会自动重建（约 1 分钟）。
# 第三轮（skills 数据集进站 + 交互重构）

## 一句话状态

站点能直接吃 skills 的 `review-11.json`，十条封面在站点里出图**与 skills 出图逐像素相同**；
编辑器重做了拖拽（吸附/参考线/半像素/撤销粒度）、居中（缩放锚点/专注模式）、对齐（6 个对齐命令 + 吸附）。

## 新增入口

    node tools/t-review11.mjs         # 十条：skills 真源 vs 站点渲染，逐像素比（应全 0）
    node tools/t-export-parity.mjs    # 十条：站点「出图」落地的 PNG vs skills PNG（应全 0）
    node tools/sync-skill.mjs <skills目录>   # 现在连图标树和 review-*.json 一起同步

## 这轮修的与做的

- 数据契约对齐真源（titleLines / heroIcon / icons+1 / issue 推导 / header 推导 / date 默认今天）
- 内容面板与 skills 文档双向同步；skills 文档里改文案不再丢
- 换版式保留 skills 字段（只换 layout），并清理不存在的块位移
- 图标槽位（主 + 圆阵）可点选、可增删；点图标库即填入选中槽
- 底纹 10 张缩略图
- 拖拽：吸附 + 洋红参考线（Shift/Alt 关）、半像素精度、拖动中光标、一次一历史
- 对齐：水平/垂直居中 + 贴四边
- 缩放：± / Ctrl+滚轮锚指针 / Ctrl+0 / Ctrl+1 / **专注模式**（收起面板，画布 49%→72%）
- 修：底纹图标 404（skills 图标树少一张 Qwen symbol-color，sync 现在逐张对齐）
- 修：顶部工具条在窄窗口换行错位

## 遗留

- 多选整体位移仍未做（skills 版式的块是版式算出来的，多选意义有限）
- 出图仍只在本机服务可用（GitHub Pages 静态托管）
## 第三轮补充：字体时序与线上

- 现象：线上（GitHub Pages）比本地偏大 5% 左右，masthead 108 / title 142（本地 103 / 137）。
- 根因：**首绘时 MiSans 还没到**，skills 的量字宽用的是回退字体，字号就整体偏了。
- 处理：预加载三个 MiSans；出图页首绘前等字体（上限 8 秒）；`loadingdone` 后自动重排；
  Google Fonts 外链改非阻塞；生成 CSS 里给 MiSans 挂 `CV-Heavy`/`CV-Noto` 同款兜底。
- 部署后已确认线上资源与本机 **字节一致**（MiSans-Heavy.ttf SHA1 相同、skill.css 相同）。
- 注意：本机到 GitHub Pages 的线路很不稳（出现过 ERR_CONNECTION_RESET / 导航 120s 超时），
  线上逐像素复验要看网络脸色；本地复验（同一份代码）始终是 10/10 零差异。
