# Hero 改版计划：参考 Danqi Chen 主页

**状态：已实施**（2026-12-12）。实际实现与计划的差异见文末「实施记录」。

参考：<https://www.cs.princeton.edu/~danqic/>
抓取时间：2026-12-12。参考站是手写 HTML + 一张 146 行的 `site.css`，没有框架。

## 1. 参考站拆解

### 结构

```
.wrap (max-width 860px)
  .hero (flex row, gap 56px, align-items center)
    <div>                      ← 左栏：文字
      h1 "Danqi Chen" + 中文名图片(cn-img, height 34px)
      pronounce 链接（虚线下划线）
      .icons × 3（27px，opacity .55，灰度，hover 全亮）
      .role（18px，三行：职位 / 组 / 实验室，链接带 1px 下划线）
      .contact（16.5px muted，邮箱用 SF Mono 15.5px）
    <div class="photo">        ← 右栏：照片
      img.portrait (270×270, object-fit cover, object-position center top,
                    border-radius 14px)
```

### 字体

- 标题/名字：**Newsreader**（Google Fonts，opsz 6..72），weight 500，letter-spacing `-0.01em`，line-height 1.15
- 正文：**Inter**，17px / 1.65
- 邮箱：`SF Mono, Menlo, Consolas, monospace` 15.5px
- 名字 56px / 1.05（桌面），42px（≤720px）

### 颜色与间距

- 白底 `#fff`、正文 `#1a1a1a`、muted `#737373`、accent `#b5541c`（橙红，仅链接）
- 分隔线 `#e6e6e6`
- `.hero` padding-top 16px；role 下 margin 18px；icons 下 20px；hero 与 bio 间距 52px
- 响应式 ≤720px：单列，照片 `order: -1` 置顶、宽度 100%（max 320px），名字 42px

### 与本站的关键差异

| 维度 | Danqi Chen | 本站现状 |
|---|---|---|
| 布局 | 左文字 / 右照片，gap 56px，容器 860px | 左圆头像 / 右文字，gap 2.5rem，容器 56rem，整体居中 |
| 名字 | Newsreader serif 500，56px，ls -0.01em | system sans 800，2.75rem（row） |
| 中文名 | 图片（34px 高，内联在名字后） | Noto Serif SC 700，1.6rem，0.12em 字距，独立一行 |
| 职位 | role 三行（职位 / 组 / 实验室） | 无；只有 3 个 focus chips |
| 邮箱 | `.contact` 里用等宽字体 | 只在社交图标里（mailto 图标） |
| 社交图标 | 27px 灰度 opacity .55，无按钮底 | 16–18px 单色，44px 命中区 |
| 照片 | 270×270 圆角矩形 14px，无边框 | 200px 圆形 + 3px 主色环 + 10px halo |
| 装饰 | 无 | `.home-hero::before` 蓝色径向光晕 |
| 背景 | 纯白 | 白色 / `#161821` 深色 |

## 2. 三个需要拍板的决策

### D1：Newsreader 怎么引入

| 方案 | 做法 | 代价 |
|---|---|---|
| **A. 自托管子集（推荐）** | 下载 Newsreader woff2，pyftsubset 只留拉丁字母+数字+标点（约 20–30KB），放 `static/fonts/`，`@font-face` + `font-display: swap` + `<link rel=preload>` | 多一个文件，需要写一次子集脚本；无第三方请求 |
| B. Google Fonts CDN | `<link href="fonts.googleapis.com/css2?family=Newsreader...">` | 零配置，但多两个外部连接，隐私/可用性依赖 Google |
| C. 不引字体 | 用 `Georgia, "Times New Roman", serif` 系统栈 | 零成本，但不同系统字形差异大，和参考站气质差距明显 |

推荐 A。中文名继续用现有的 Noto Serif SC 子集（1.7KB，`scripts/fetch-cjk-subset.sh` 已有流程），不换成图片——可访问性和可维护性都更好，改名不用重新做图。

### D2：正文是否换 Inter

参考站正文是 Inter 17px。本站正文是 system sans 栈，且 DESIGN.md 明确写了「no webfont download for running text」。

建议：**hero 内也不引入 Inter**，role/contact 继续用系统栈；只有名字用 Newsreader。这样字体请求只增加一个 serif 子集，全站正文零变化。

### D3：focus chips 的去留

参考站没有 chips。三个选项：

- **保留但收小**：chips 字号从 0.8rem 降到 0.72rem，边框更淡，放在 role 下面一行（推荐——RAG / Agentic RAG / Evals 是有用的定位信息）
- 降级为一行 muted 文字：`RAG · Agentic RAG · Evals`
- 删除：role 行已经能表达方向

## 3. 目标结构

```html
<section class="home-hero">
  <div class="home-hero-text">
    <h1 class="home-name">Deming CHU <span class="home-name-cn">储德明</span></h1>
    <p class="home-role">Senior Software Engineer, <a href="...">Ant Group</a><br>
      <a href="...">RAG Platform</a> · <a href="...">VSAG</a></p>
    <ul class="interest-chips">…</ul>
    <p class="home-contact"><a href="mailto:...">ned.deming.chu@gmail.com</a></p>
    <div class="home-links">…</div>
  </div>
  <div class="home-photo">
    <img class="home-portrait" src="…" width="270" height="270" alt="Deming CHU">
  </div>
</section>
```

- 名字与中文名**同行**（参考站做法），中文名 `font-size: 0.55em`、`letter-spacing: 0.08em`、`vertical-align: baseline`、`margin-left: 0.35em`
- 中文名放在 `<span>` 里而不是 `<p>`，DESIGN.md 的 `native-name` token 从独立块改为同行
- 照片用 `<img>` 直接输出 270×270（`Fill "540x540 Center q90"` 2x），不再套 `home-avatar-wrap` 的发光逻辑
- 移除 `.home-hero::before` 光晕

## 4. 样式目标值

### 桌面（≥ 640px）

| 属性 | 值 |
|---|---|
| `.home-hero` | `display: flex; flex-direction: row; align-items: center; justify-content: space-between; gap: 3.5rem`（56px）；`text-align: left` |
| 容器 | 沿用 56rem 居中，hero 内左右各留 0 padding |
| `.home-name` | Newsreader 500，`3.5rem`（56px），`line-height: 1.05`，`letter-spacing: -0.01em` |
| `.home-name-cn` | Noto Serif SC 700，`0.55em`，`letter-spacing: 0.08em` |
| `.home-role` | `1.125rem` / 1.6，muted 色，链接用正文色 + `1px` 下边框，hover 转 accent |
| `.home-contact` | `0.9rem`，muted 色，邮箱 `font-family: ui-monospace, SFMono-Regular, Menlo, monospace` |
| `.home-photo` | 270×270，`border-radius: 12px`（复用 `rounded.lg`），`object-fit: cover`，`object-position: center top` |
| `.home-links` | 图标 24px，`opacity: .55`，`grayscale(100%)`，hover `opacity: 1`；命中区仍是 44×44 |
| 垂直间距 | 名字下 6px → role 下 18px → chips 下 16px → contact 下 16px → icons |
| 背景 | 无光晕；深色模式 `#161821` |

### 移动端（≤ 640px）

- `flex-direction: column`，照片 `order: -1` 置顶
- 名字 `2.625rem`（42px）；中文名 `0.5em`
- 照片 `width: 100%; max-width: 320px; height: auto; aspect-ratio: 1/1`
- 文字左对齐（不再居中）
- gap 1.5rem

## 5. DESIGN.md 需要先改的地方

按仓库约定「先改 DESIGN.md，再改 CSS」：

1. **Typography**
   - 新增 `name-serif`：Newsreader, 3.5rem, 500, 1.05, -0.01em
   - 新增 `name-serif-mobile`：2.625rem
   - 新增 `role`：1.125rem / 1.6
   - 新增 `contact-code`：0.9rem，mono 栈
   - 改 `native-name`：从独立块改为同行，fontSize 改为 `0.55em`（相对名），letterSpacing 0.08em
   - 删除/改名 `display`、`display-column`、`display-mobile`（名字不再用 sans 800）
   - Typography 正文补一段：Newsreader 只用于名字，子集范围与自托管位置
2. **Shapes**
   - 新增 portrait：270×270，`rounded.lg`（12px），无边框
   - 改 avatar 段：`ring` 不再是默认；`portrait` 成为默认，`circle | rounded | square` 降为可选
3. **Layout**
   - hero 从「4 / 16 / 8 间距梯」改为「56px 两栏 + 6 / 18 / 16 / 16 垂直节奏」
   - 56rem 容器不变，hero 文字栏 `max-width: 32rem`
4. **Components**
   - 新 hero 组件描述（左文字 / 右照片）
   - Interest chip 尺寸调整（0.72rem，更淡边框）
   - Contact 行（邮箱 mono）
5. **Motion & Micro-interaction**
   - 删除「卡片 hover 上浮」相关表述（详情页已删，卡片已不可点，上一轮已清理，这里顺手确认）

## 6. 实施步骤（按顺序）

1. **DESIGN.md**：按第 5 节改 token 和散文，跑 `npx @google/design.md lint DESIGN.md`，保持 0 error / 0 warning
2. **字体**：写 `scripts/fetch-newsreader.sh`（curl + pyftsubset，子集覆盖 ASCII 可见字符 + 弯引号/破折号），产出 `static/fonts/newsreader-500.woff2`；`@font-face` 加 `font-display: swap`；在 `layouts/partials/head` 或 extend-head 里 preload
3. **配置**：`config/_default/languages.en.toml` 的 `[params.author]` 增加 `role`（数组或字符串）与 `office`/`contact` 字段；`params.toml` 的 `homeAvatarVariant` 默认值改为 `portrait`
4. **模板**：重写 `layouts/partials/home/profile.html` 的 hero 段（第 1–54 行），保留 `homeAvatarVariant` 分支或直接收敛到 `portrait`
5. **CSS**：重写 `.home-hero*`、`.home-name*`、`.home-native-name`、`.interest-chips*`、`.home-links*`；删除 `.home-hero::before`、`.home-avatar--ring/glow` 等不再用的规则
6. **收尾**：检查深色模式所有新增颜色都有 `/* {colors…} */` 或「非 token」注释；`hugo --gc --minify` 0 WARN/0 ERROR
7. **验收**：桌面 + 375px 截图、深色模式截图、Lighthouse 字体不阻塞、`DESIGN.md lint` 0/0

## 7. 风险与取舍

- **webfont 与 CLS**：Newsreader 用 `font-display: swap` 会先显示 fallback（Georgia），字宽差异可能让名字跳一下。缓解：`<link rel=preload>` + fallback 栈选 Georgia/`Times New Roman`，并把名字行高固定 1.05。
- **中文名同行**：英文 Newsreader 500 与中文 Noto Serif SC 700 字重不同，同行时中文会略重。缓解：中文名降到 600，或保留 700 但字号降到 0.5em；实施时两种各截一版看。
- **56rem 容器比参考站 860px 窄**：两栏后文字栏只有约 32rem，role 三行需要换行；可接受，必要时 hero 单独放宽到 60rem。
- **去掉光晕**：深色模式下 hero 可能显空，需要截图确认；如果太空，用 1px hairline 分隔 hero 与 bio 替代。
- **头像变体失效**：`params.toml` 的 `homeAvatarVariant` 如果还允许 ring，需要保留对应 CSS；建议收敛为 `portrait | ring` 两种，避免维护五种。

## 8. 验收清单

- [ ] `hugo --gc --minify` 0 WARN / 0 ERROR
- [ ] `npx --yes @google/design.md lint DESIGN.md` 0 error / 0 warning
- [ ] 桌面 1280px：名字 56px Newsreader、照片 270px 右侧、role 三行、邮箱 mono
- [ ] 375px：单列、照片置顶、名字 42px、无横向滚动
- [ ] 深色模式：名字/role/contact 对比度 ≥ 4.5:1，照片无边框
- [ ] 字体：只有 Newsreader 一个新增请求，`font-display: swap`，preload 生效
- [ ] 图标命中区仍为 44px（WCAG 2.5.8）
- [x] 旧 hero 类名（`home-avatar--ring` 等）无残留引用

## 9. 实施记录（2026-12-12）

- Newsreader 取 Google Fonts 的 latin 分片，再用 `fontTools.subset` 收到 `U+0020-007E` 等常用字符，产物 37KB，落在 `static/fonts/newsreader-500.woff2`；重新生成用 `scripts/fetch-newsreader.sh`；首页 preload 走 `layouts/partials/extend-head-uncached.html`（主题的 `extend-head.html` 是 cached 且只传 `.Site`，拿不到 `.IsHome`）。
- 照片按原图 294×314 输出 270×270（1x），没有做 2x 540：原图分辨率不够，放大只会更糊。换高清头像后把 `Fill "270x270 Top q90"` 改成 `540x540`，`width/height` 同步改 540 即可。
- 中文名字重最终用 700，因为现有 Noto Serif SC 子集只有 700；与英文 Newsreader 500 同行时略重，但可接受。
- 图标 24px、`opacity: .6`，命中区仍是 44px；间距沿用主题的 `space-x-2`，视觉间距约 28px。
- `homeAvatarVariant` / `homeHeroLayout` 两个参数已删除，hero 固定两栏，移动端堆叠、照片置顶。
- 截图：`docs/hero-desktop.png`（深色，1280）、`docs/hero-light.png`（浅色，1280）、`docs/hero-mobile.png`（390 视口）。

## 10. 第二轮调整（2026-12-12，按反馈）

- 删除 hero 里的 `RAG Platform · VSAG` 第二行、三个 focus chips、邮箱行；`focus` 配置一并删除，`role` 只保留 Ant Group 一行（邮箱图标仍在 social row）。
- 中文名改为半角括号内联：`Deming CHU (储德明)`。
- 照片恢复「3px 主色边框 + 10px 同色 halo」的处理，但保持圆角矩形（`rounded.lg` 12px），即旧 `ring` 的边框逻辑套在方形照片上。
- 移动端名字字号从 `2.625rem` 降到 `2.25rem`，否则 `Deming CHU (储德明)` 会在 42px 下折成两行。

## 11. 第三轮调整（2026-12-12，按反馈）

- 去掉头像的浅色 halo，只保留 3px `brand.primary` 边框（深色为 `primary-light`）。
- 间距全部换成 `DESIGN.md` 的 spacing token：name → role `sm` (8px)、role → social `md` (16px)、名字与括号中文 `sm` (8px)、两栏间距 `xl` (32px)、移动端堆叠 `md` (16px)。
- hero 内容改为与正文同一条左基准线（`justify-content: flex-start`），不再居中；照片因此离文字 `xl` 一步，右侧留出内容结束后的空档。

## 12. 中文名位置（2026-12-12，按反馈）

- 按 Danqi Chen 的做法去掉括号，中文名直接跟在英文名后，作为双语签名。
- 字号从 0.55em 提到 0.6em（对应 Danqi 的 34px 图片 / 56px 名字），左间距 0.3em（视觉约 10px），字距 0.06em，基线对齐。
- `DESIGN.md` 的 `native-name` token、Typography 散文、Hero 组件描述同步。

## 13. Hero 居中（2026-12-12，按反馈）

- 桌面 hero 从 `flex-start` 改回 `justify-content: center`：文字与照片作为整体在 `56rem` 列里居中，两侧留白相等。
- 移动端照片加 `margin: 0 auto`，在 320px 上限内水平居中；文字仍左对齐。

## 14. 中文名独立成行（2026-12-12，按反馈）

- 中文名从英文名右侧移到下一行，`<p class="home-name-cn">`，左对齐，不再与名字共用一行。
- 字号回到 `1.6rem`（`native-name` token），字距 `0.12em`，与名字之间 `xs` (4px)。
- 文字列间距梯变为 `xs / sm / md`：中文名 4px、role 8px、社交行 16px。

## 15. 教育背景并入 Biography（2026-12-12，按反馈）

- 删除 `## Education` 整个区块（`exp-list` 结构、校徽、年份列），页面顺序变为 Biography → Experience → Selected Publications → Misc。
- 教育背景写成 Biography 的第二段，参考 Danqi Chen 的叙事：先博士（UNSW，2024，两位导师链接），再本科（ECNU，M.Eng./B.Eng.，导师链接）。
- `.edu-advisor` 样式、DESIGN.md 的 Advisor line 组件、Overview / Layout 里的 Education 描述全部删除。

## 16. 教育段加校徽（2026-12-12，按反馈）

- Biography 教育段的两所学校改为行内校徽 + 链接：UNSW 橙盾、ECNU 圆章。
- 新增 `.org--crest`：`height: 1.5em`、宽度按原比例，竖版盾牌与圆章高度一致；不用底板，避免行内出现按钮感。
- DESIGN.md 加 **Inline crest** 组件条目。

## 17. ECNU 时间（2026-12-12，按反馈）

- 教育段补上 ECNU 的时间：「from 2013 to 2020」，与博士段的「in 2024」形成完整的学历时间线。

## 18. 中文版与语言切换（2026-12-12）

- 新增 `config/_default/languages.zh.toml`（locale `zh-CN`）与 `menus.zh.toml`，默认英文在 `/`，中文在 `/zh/`。
- 内容成对：`content/_index.zh.md`、`content/publication/_index.zh.md`；Misc 用 `assets/home/misc.zh.md`，模板按 `site.Language.Lang` 选择。
- 站点文案用 `i18n/en.yaml` / `i18n/zh-CN.yaml`（文件名跟 locale，和主题一致），首页「代表性论文 / 全部论文 →」由这里出。
- 右上角语言切换是主题自带的 `translations.html`，条件是当前页有翻译；首页与论文列表页都成对，所以两页都能切。
- 论文标题与摘要保持英文（`data/publications.yaml` 是全局数据），中文页只翻译页面骨架与叙事文案。

## 19. 教育段润色（2026-12-12）

- 英文：把 `studied ... where I earned ...` 的绕句改成 `earned my M.Eng. and B.Eng. in Software Engineering at ECNU`；第二处导师改用 `under the supervision of`，避免 `advised by` 连用两次。
- 中文：`我于 2024 年在 UNSW 获得...，导师为...。此前，我在 ECNU 攻读软件工程（2013–2020），获...，师从...`，避免两个「导师为」。

## 20. 语言切换改为点击（2026-12-12，按反馈）

- 覆盖主题 `header/components/translations.html`：去掉 `nested-menu` 的 hover/focus 下拉，只渲染「另一种语言」的直接链接，单击即跳转。
- 英文页显示「中文」（→ `/zh/`），中文页显示「EN」（→ `/`）；`aria-label` / `title` 同步。
- 移动端同一 partial，行为一致；`.IsTranslated` 为 false 的页面仍不显示。

## 21. Misc 排版（2026-12-12，按反馈）

- 英文 Teaching 第一条：去掉冒号后的 `<br>`，把叙事接成一句；`(中国福利会少年宫)` 用 `.nowrap` 包住，不再被 CJK 断行拆成两半。
- 顺带修中文首页标题图标缺失：`render-heading.html` 的 `iconMap` 补「个人简介 / 工作经历 / 其他」，中文页的 Misc 现在和英文一样有 layers 图标。
- 新增通用工具类 `.nowrap`（`white-space: nowrap`），给中英混排的专有名词用。

## 22. 中文 Misc 图标确认（2026-12-12）

- 用户截图里的「其他」缺少 layers 图标，是第 21 条补 `iconMap` 之前的版本；当前构建中文首页 4 个 h2 都有图标（个人简介 / 工作经历 / 代表性论文 / 其他）。
- 截图里「# 获奖」的 `#` 是标题锚点的 hover 态，鼠标移开即消失，不是排版错误。

## 23. 删除 Sports（2026-12-12）

- 英文 `assets/home/misc.md` 删 `### Sports` 整段，中文 `assets/home/misc.zh.md` 删 `### 运动`。
- 只给 Sports 用的 `.personal-list` 样式删除（`.personal-icon` 保留，Teaching 还在用）。
- DESIGN.md 的 **Sports list** 组件条目删除。Misc 现在只剩 Selected Awards / Teaching（获奖 / 教学）。

## 24. 中文文案润色（2026-12-12）

- 个人简介：`从事 AI 系统方向的工作` → `专注 AI 系统方向，主要做…`；评测闭环改成「定义指标、构建评测集、做错误归因，再据此迭代…」；结尾 `此前在蚂蚁的工作集中在…` → `在此之前，我在蚂蚁从事…相关的工作`。
- 教育段：`导师为` → `导师是`，`此前` → `在这之前`，`攻读` → `读`，`获` → `取得`。
- 工作经历：`实习，` → `实习：`；引擎描述改为「既支撑内部向量存储，也接入了…」；`我们获得了 T-Star 最高技术奖` → `团队获得了…`。
- Misc：`教授 AI Agent` → `讲授 AI Agent`；助教一条改为 `负责…的数据库与算法课程`。
- SEO description：`从事` → `专注`。

## 25. 教学条目两行结构（2026-12-12）

- 中文「讲师」这条改成「机构名一行 + 教学经历一行」，避免润色后最后一个短句「学奥林匹克。」孤零零占一行。
- 截图里出现的「目前教授 AI Agent」是第 24 条润色前的旧版本；当前源文件与产物均为「目前讲授 AI Agent」「负责…的数据库与算法课程」。

## 26. 中文页名字改为储德明（2026-12-12）

- `languages.zh.toml`：`name = "储德明"`、`title = "储德明的主页"`、description 去掉「（Deming CHU）」；删掉 `nativeName`，避免 h1 与中文名行重复。
- `content/_index.zh.md` 的 front matter `title` / `description` 同步改成储德明（og:title、meta description 都走页面 title/description）。
- `.home-name` 字体栈补 `"Noto Serif SC"`，中文 h1 用已有的思源宋体子集渲染，英文页仍命中 Newsreader。
- 论文作者列表与 BibTeX 保留英文署名（`Deming Chu`），因为那是论文的正式署名。
- 中文 Misc 的「助教」也改为两行结构，避免「程。」孤字。

## 27. 头像回到左侧圆形（2026-12-12，按反馈）

- 模板：照片块移到文字块前面，DOM 顺序即视觉顺序（照片左、文字右）。
- `.home-portrait`：200×200 圆形（`border-radius: 9999px`），保留 3px `brand.primary` 边框，无 halo；移动端 160px 圆形、水平居中。
- 图片输出尺寸从 400 改回原图宽 294（`Fill "294x294 Top q90"`），避免放大变糊；换高清头像后可改 400 做 2x。
- DESIGN.md 的 Layout / Shapes / Hero 描述同步为「200px 圆形左置」。

## 28. Misc 两块列宽对齐（2026-12-12）

- 问题：`.award-item` 用 `44px 6.4rem 1fr`、`.teach-item` 用 `1.1rem 9.5rem 1fr`，两块第三列起点差约 24px，Chrome 里看「获奖」和「教学」的文本左边缘是歪的。
- 统一为 `44px 9.5rem 1fr`（同一套徽标列 / 时间列 / 内容列），两块文本左边缘对齐；教学的小图标放在 44px 列里。
- 移动端断点不变（560px 以下各自塌成两列）。

## 29. RAG 平台（2026-12-12）

- 中文页 `RAG Platform` → `RAG 平台`；英文页保留 `RAG Platform`。

## 30. 英文页去中文（2026-12-12）

- 英文配置删 `nativeName`，hero 不再显示「储德明」这一行。
- 英文页 description（front matter 与 languages.en.toml）去掉「(储德明)」括注。
- 英文 Misc 的 Teaching 去掉机构中文名「（中国福利会少年宫）」，只留英文名。
- 英文页现在仅剩语言切换按钮的「中文」二字；这是切换入口，保留。

## 31. 中文 VSAG 要点（2026-12-12）

- 改为「万亿级向量引擎，支撑内部向量库及 Hologres、OceanBase、GreptimeDB、TuGraph、PolarDB 等外部数据库产品。团队获 T-Star 最高技术奖。」，保留各数据库链接与图标。

## 32. Misc 与论文列表错位：根因修复（2026-12-12）

- 用 Chrome headless + CDP 实测 1600px 视口：`.home-pubs` left 348 / width 896，`.home-teaching` left 284 / width 896，差 64px。
- 根因：`.home-teaching` 这个 section 同时带 `.prose`，Tailwind 的 `.prose` 把 `max-width` 设成 `65ch`、把 `margin` 设成 `0`，覆盖掉自定义的 `max-width: 56rem` 和 `margin: 2.5rem auto 3rem`；所以 Misc 贴着 main 左边缘，而论文列表是 56rem 居中。
- 修复：`.home-teaching.prose { max-width: 56rem; margin: 2.5rem auto 3rem; }`（双类特异性 0,2,0）。
- 复测：`.home-body` / `.home-pubs` / `.home-teaching` 三者 left 348、width 896、margin 64/64，完全一致；中英文页面都验证过。

## 33. 中文个人简介润色（2026-12-12）

- 第一段：合并首句为「加入蚂蚁集团，专注 RAG 评测与 Agentic RAG」；闭环描述改为「再依据评测结果持续优化，并用 LLM Agent 将整个流程自动化」；结尾「向量检索引擎相关的工作」→「向量检索引擎的研发」。
- 第二段：「导师是」→「导师为」，「和」→「与」；时间从括号移到句首「2013 至 2020 年」；「读软件工程」→「攻读软件工程」，「取得」→「获」。
- 目标：通顺、专业、简洁，去掉重复的「RAG 评测与 Agentic RAG」。

## 34. 中文导师名（2026-12-12）

- 中文页教育段：`Prof. Wenjie Zhang` → 张文杰教授、`Prof. Ying Zhang` → 张颖教授、`Prof. Xuemin Lin` → 林学民教授，IEEE Fellow 标注保留。
- 中文页导师名之前是纯文本，这次补上与英文页一致的导师主页链接。

## 35. 个人简介第一段改为指定文案（2026-12-12）

- 按给定内容替换为：「我于 2024 年 12 月加入蚂蚁集团。目前专注 AI 系统方向：RAG 评测与 Agentic RAG。我搭建了 RAG 评测闭环——定义指标、构建评测集、错误归因；利用闭环迭代 RAG 与 Agentic RAG 的效果；用 LLM Agent 自动化评测闭环。此前，我在蚂蚁研发向量引擎。」
- 保留开头的入职时间句，其余按原文。

## 36. 教学文案（2026-12-12）

- 中文 Misc 教学第一条第二行：`目前讲授 AI Agent，此前讲授信息学奥林匹克。` → `教 AI Agent，此前教信息学竞赛。`

## 37. 年份分隔符（2026-12-12）

- 中文 Misc 的年份列举从顿号改为半角逗号：`2016、2018` → `2016, 2018`；`2016–2019、2024–` → `2016–2019, 2024–`，与英文页一致。

## 38. 删除助教条目（2026-12-12）

- 中文 Misc 删除「助教 — 新南威尔士大学与华东师范大学」整条；英文页对应 TA 条目一并删除，保持两语言一致。
- 教学现在只剩「讲师 / Instructor」一条。

## 39. 教育段改为指定文案（2026-12-12）

- 改为：「2024 年获 新南威尔士大学 计算机科学与工程博士学位，师从张文杰教授（IEEE Fellow）与张颖教授。2013 至 2020 年，在 华东师范大学 攻读软件工程硕士与学士学位，师从林学民教授（IEEE Fellow）。」
- 「师从」与导师名之间不加空格，只保留校徽与校名之间的间隔。

## 40. 学历拆两行（2026-12-12）

- 教育段在两所学校之间加 `<br>`：第一行 UNSW 博士，第二行 ECNU 硕士与学士，仍属同一段落。

## 41. 简化 Misc（2026-12-12）

- 去掉「获奖 / 教学」两个 h3 子标题，把两条内容合并成一个紧凑列表（`.misc-list` / `.misc-item`）。
- 每条仍是 44px 标记列 + 9.5rem 时间列 + 内容列；讲师条目改成单句，不再用 `<br>` 拆两行。
- 删除旧的 `.award-list` / `.teach-*` 样式，新增 `.misc-*`；移动端 560px 以下时间回到内容上方。

## 42. VSAG 并入个人简介（2026-12-12）

- 第一段结尾「此前，我在蚂蚁研发向量引擎。」后面接上 VSAG：`VSAG（开源向量检索引擎，C++），万亿级规模，支撑内部向量库及 Hologres、OceanBase、GreptimeDB、TuGraph、PolarDB 等外部数据库产品，团队获 T-Star 最高技术奖。`
- VSAG 名称链到 GitHub，数据库保留品牌小图标与链接。
- 工作经历里的 VSAG 项目随之移除，Experience 只剩 RAG 平台。

## 43. 学历文案再更新（2026-12-12）

- 第一行：`2020 至 2024 年，我在 新南威尔士大学 计算机科学与工程系取得博士学位，师从张文杰教授（IEEE Fellow）与张颖教授。`
- 第二行：`此前，2013 至 2020 年，于 华东师范大学 攻读软件工程硕士与学士学位，师从林学民教授（IEEE Fellow）。`
- 两行之间仍是 `<br>`，校徽与链接保留，中文之间不留多余空格。

## 44. 学历不强制换行（2026-12-12）

- 去掉教育段里 `张颖教授。` 之后的 `<br>`，两句话回到同一段，折行完全交给容器宽度。
- 1600px 下因为第一句正好占满一行，折行位置看起来和第二行相近，但不再是强制断行。

## 45. 删除中文页工作经历（2026-12-12）

- 中文页删除「工作经历」整个区块（蚂蚁集团 / RAG 平台），页面顺序变为：个人简介 → 代表性论文 → 其他。
- 英文页的 Experience 暂未删除，保持原样。

## 46. VSAG 句换行 + 图标（2026-12-12）

- 简介第一段在「用 LLM Agent 自动化评测闭环。」之后加 `<br>`，让「此前，我在蚂蚁研发开源向量引擎 VSAG…」另起一行。
- 措辞改为「开源向量引擎 VSAG」，去掉「（开源向量检索引擎，C++）」。
- VSAG 前加品牌图标 `vsag.svg`，与数据库品牌图标同一套 `.db` 内联样式。

## 47. 学历补地点（2026-12-12）

- `我在 新南威尔士大学` → `我在澳大利亚 新南威尔士大学`；`于 华东师范大学` → `于上海 华东师范大学`。
- 校徽仍在校名前，地点放在校徽前面。

## 48. VSAG 措辞（2026-12-12）

- 「万亿级规模」→「万亿级向量基座」，其余不变（图标、链接、数据库列表保留）。

## 49. 简介换行统一（2026-12-12）

- 简介原来混用 `<br>`（VSAG 句前）和自然折行（学历段），现在统一成段落：加入 + RAG 闭环 / VSAG / 学历各一段，段间空行。
- 页面内 `<br>` 归零，换行完全由段落与容器宽度决定。

## 50. 简介第一段更新（2026-12-12）

- 按给定文案：「2024 年 12 月加入蚂蚁集团，担任高级研发工程师。目前专注 AI 系统：RAG 评测与 Agentic RAG。我搭建了 RAG 评测闭环——定义指标、构建评测集、错误归因；闭环迭代 RAG 与 Agentic RAG 的效果；LLM Agent 自动化评测闭环。」
- 同时把 hero 的职位从「高级软件工程师」同步为「高级研发工程师」，避免同一页两处职位名不一致；英文页仍是 Senior Software Engineer。

## 51. 「运用 LLM Agent」（2026-12-12）

- 第一段结尾：`LLM Agent 自动化评测闭环` → `运用 LLM Agent 自动化评测闭环`。

## 52. 「2024 年 12 月我加入」（2026-12-13）

- 简介开头：`2024 年 12 月加入…` → `2024 年 12 月我加入…`。
