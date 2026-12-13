# 主页打磨计划（2026-12）

> 目标：把 2026-12-12 全站审核发现的改进项落成可执行任务。先修阅读体验与可访问性，再补信息架构，最后做 SEO 与细节打磨。
> 基线：Hugo 0.169.0 / Blowfish v3.12.0；`hugo --gc --minify` 79 页；`design.md lint` 0 error / 0 warning。
> 关联：[主页重建计划](homepage-rebuild-plan.md)（阶段 A–D 已完成，E/F 待做）。本计划是它的后续。

## 1. 审核基线

以下数值来自 2026-12-12 的本地构建与浏览器实测（1440 / 768 / 390 三档，亮暗两套）。

| 项 | 现状 | 目标 |
|---|---|---|
| 正文行宽 | 776px，约 97 字符/行 | 672px（约 65–70 字符） |
| 论文列表卡片高度 | 317–434px 不等，按钮随摘要浮动 | 卡片等高，按钮贴底 |
| Hero 社交图标命中区 | 18×28px | ≥ 44×44px |
| 对比度 | 全部达标（正文 6.44、muted 5.22–6.44、链接 5.87/7.36） | 保持 |
| `citation_*` meta | 0 处 | 9 篇论文全部有 |
| JSON-LD | 仅 `WebSite` | 加 `Person` + `sameAs` |
| 404 | 主题默认（电影梗 + emoji） | 与站点风格一致 |
| 设计规范与实现 | 行宽、star-pill、meta 字号、spacing 均有漂移 | 两边一致 |

## 2. 原则

1. **先 DESIGN.md，后 CSS**。token 是规范值，改实现前先改文档（AGENTS.md 的约定）。
2. **不改内容事实**。venue、DOI、奖项年份、Service 条目等需要作者确认的，先留占位并在任务里标注。
3. **每阶段可独立上线**。阶段 0–1 只动 CSS 与 DESIGN.md，不碰内容结构；阶段 2 才动布局和 front matter。
4. **不引入 Node 构建依赖**。校验仍用一次性 `npx`，构建只依赖 Hugo。
5. **一阶段一 commit**。沿用仓库现有的 `style(home):` / `feat(home):` / `docs:` 前缀。

## 3. 阶段 0：规范对齐（约 0.5 天，A1 已完成）

先把「哪边是准」定下来，否则后面每次改 CSS 都在制造新的漂移。

- ✅ **A1 行宽**：`DESIGN.md` 的 Layout 段写 60–70 字符，实现是 97。已随 P0 改为 `42rem`，并写入 Experience 的 `20px` 列间距与 `10rem` 日期列。
- **A2 组件 token 对齐**：
  - `star-pill` 文档是 `#E5E7EB`，CSS 是 `rgba(neutral-200, .6)`。统一成文档值，改为色阶引用。
  - `meta` 文档是 `0.9rem/700`，`pub-authors` / `pub-venue` 是 `0.85rem/400`。拆成 `meta` 与 `label` 两个 token，或在文档里写清两种用法。
  - spacing 只有 5 档，但 CSS 里有 `9rem`、`9.5rem`、`6.4rem`、`6.6rem`、`0.55rem` 等。新增 `column-mark` / `column-period` 两个布局 token，其余任意值收敛。
- **A3 截图基线**：按 1440 / 768 / 390 × 亮暗各存一份到仓库外（`/tmp` 或本地 notes），作为阶段 3 的对照。
- **A4 工作区确认**：当前有未提交改动（README、custom.css、teaching.md、菜单、首页、png → webp）。先确认这批改动是否一起提交，避免和新改动混在一起。

验收：`npx --yes @google/design.md lint DESIGN.md` 仍是 0 error / 0 warning；`git diff DESIGN.md` 能看出每一处改动对应哪条基线。

## 4. 阶段 1：P0 可用性（约 1 天）✅ 已完成 2026-12-12

- ✅ **B1 正文行宽**：首页 `.home-body` / `.home-pubs` / `.home-teaching` 三处 `52rem` → `42rem`（672px，约 65–70 字符）。详情页本来就走主题的 `max-w-prose`（65ch），实测 656px 已合规，未改。
- ✅ **B2 论文列表卡片**：`.pub-summary` 三行 `-webkit-line-clamp`；`.pub-links` 用 `margin-top: auto` + `padding-top: 1rem` 贴底。同一行卡片按钮底边对齐；行高仍随内容变化（408 / 317 / 342），但按钮位置不再浮动。
- ✅ **B3 Experience 行**：日期列 `9rem` → `10rem`，`column-gap` 16px → 20px；bullet `3px / .6em / .55` → `4px / .7em / .7`。
- ✅ **B4 链接可访问名与触控**：首页、列表页和 8 篇有链接的详情页，`PDF` / `Code` / `Slides` / `Video` 全部加 `aria-label="<类型>: <标题> (opens in a new tab)"`；Hero 社交链接 44×44；`★ 523` 加 `role="img"` + `aria-label`。详情页的链接仍是手写 HTML，C2 统一渲染时这段会被替换。
- ✅ **B5 Hero focus 行去蓝**：`.home-focus` 改用 `neutral-600`（亮）/ `neutral-300`（暗），注释注明是步进不是 token。
- ✅ **B6 列表页作者高亮**：作者循环里按 `site.Params.Author.name` 做大小写不敏感匹配，本人包 `<strong>`。

验收（已完成）：`hugo --gc --minify` 无 WARN；DESIGN.md lint 0 / 0；1440 / 768 / 390 亮暗截图通过；卡片按钮贴底；社交命中区 44×44；首页正文 672px。

## 5. 阶段 2：信息架构（约 1 天，C1/C2/C3/C5/C6 已完成）

- ✅ **C1 论文列表引言**：新增 `content/publication/_index.md`，一句研究方向 + Google Scholar 链接；列表页布局已有的 `.Content` 会渲染。
- ✅ **C2 详情页元信息统一渲染**：新增 `layouts/publication/single.html`，标题、`venue · year`、`venueFull`、作者（本人加粗）、PDF/Code/Slides/Video、DOI、Cite、上下篇全部从 front matter 生成；9 篇 md 里的 `<!-- pub-meta -->` 手写 HTML 已删除。Cite 用 `<details>` + 复制按钮，BibTeX 按 TKDE 用 `@article`、其余用 `@inproceedings`。`doi` 字段模板已支持，目前 9 篇都没填。
- ✅ **C3 详情页导航**：标题上方加「← All publications」；上下篇改两列左对齐，640px 以下单列。Hugo 的 `NextInSection` 实际指列表里更靠前的一篇，模板里已对调。
- ⏸ **C4 个人资料补全**：未做，等作者确认 CV / location / Service 内容。
- ✅ **C5 Awards / Teaching 拆分**：`assets/home/awards.md` 与 `assets/home/teaching.md` 分开，`profile.html` 在同一个 `.home-teaching` 容器里依次渲染，间距与拆分前一致。
- ✅ **C6 404 自定义**：新增 `layouts/404.html` + `.error-404` 样式，去掉电影梗和 emoji，保留 Home / Publications 两个入口。

验收（C1/C2/C3/C5/C6 已完成）：9 篇详情页的 venue、作者、链接由 front matter 生成；cite 可展开复制；上下篇顺序与列表一致；404 亮暗两套正常。

## 6. 阶段 3：打磨与 SEO（约 0.5 天，D4 已完成）

- **D1 学术 SEO**：
  - 新增站点覆盖 `layouts/partials/head.html`（复制主题同名文件，不改 `themes/`，避免升级丢改动），追加 `citation_title` / `citation_author` / `citation_publication_date` / `citation_pdf_url`，只在 `publication` 页输出；
  - 首页 JSON-LD 加 `Person` + `sameAs`（GitHub、Google Scholar、邮箱）。
- **D2 细节**：头像 `Fill "320x320"` → `400x400`；`<meta name="theme-color">` 补值；页脚加 RSS 与最后更新时间；390px 下页脚 `flex-wrap`。
- 🔶 **D3 节奏与图标**（部分完成）：section 间距统一为区块间 `2.5rem`、区块内 `h2` `2rem`；RAG Platform 图标换成 Lucide bot；Teaching 图标确认已是 Lucide presentation；星标改成 `★ 523 · Dec 2026`。UNSW-CSC 的徽标仍是 UNSW 校徽，待作者决定换 CSC 标识还是去掉。
- ✅ **D4 清理**：删除 `.edu-badge` 的字体规则（徽章只放图片，规则从未生效）；删除未使用的 `.edu-advisors`（导师信息已在 Biography，Education 行只保留学位、学校、时间）；给 `.pub-venue`、`.pub-mini` 分隔线、`.exp-stars`、`.db` 链接、`.home-hero` 光晕、`.pub-cite` 代码块等 30 余处颜色补了令牌注释或“非 token：scheme 步进”说明；README 目录结构已同步（`content/publication/_index.md`、9 篇论文、`awards.md` / `teaching.md`、新增 layouts），并删掉了不存在的 `content/about/index.md`。`assets/home/teaching.md` 已按 C5 拆成两个文件。
- **D5 搜索提示**：`⌘K` 在非 Mac 平台显示为 `Ctrl K`（若主题不易改，接受现状并记录）。

验收：Lighthouse 移动端 Performance ≥ 95、Accessibility 100、SEO 100；Google Scholar 抓取测试（用 Search Console 的 URL 检查或 Rich Results Test）；`citation_*` 在 9 篇详情页都能取到。

## 7. 总验收清单

- [ ] `hugo --gc --minify` 无 WARN / ERROR
- [ ] `npx --yes @google/design.md lint DESIGN.md` 0 error / 0 warning
- [ ] 1440 / 768 / 390 × 亮暗六组截图通过
- [ ] 键盘 Tab 全页可达，焦点可见
- [ ] 所有外部链接 `rel="noopener"`，PDF / Code 链接有可区分名称
- [ ] 论文列表卡片等高、按钮贴底
- [ ] 9 篇论文详情页 front matter 一致，`venueFull` / DOI 渲染正确
- [ ] 404 与站点风格一致
- [ ] Lighthouse 三项达标
- [ ] 旧 URL（`/publication/*/`、`/*.pdf`、`/about/`）仍然 200

## 8. 风险与对策

| 风险 | 影响 | 对策 |
|---|---|---|
| Windows 字体回退更宽 | 日期列仍可能溢出 | B3 用 `max-content`，并在 Windows / 不同缩放比例下复测 |
| 主题升级覆盖 `header/basic.html` | 头部显示回退 | 该文件是主题副本，升级后按注释比对；本计划不改它 |
| venue / DOI / Service 事实不准 | 学术信息出错 | C2 / C4 标记 `TODO(author)`，合并前请作者核对 |
| 内容改动量大 | 阶段 2 拖期 | 先做 C1 / C2 / C3，C4–C6 可拆到下一轮 |
| 行宽收窄后 hero 比例失衡 | 视觉变「窄」 | 阶段 0 先定 42rem，B1 后看截图再微调 |

## 9. 顺序与工时

| 阶段 | 内容 | 工时 | 产出 |
|---|---|---|---|
| 0 | 规范对齐 + 截图基线 | 0.5 天 | DESIGN.md 修订 |
| 1 | P0 可用性 | 1 天 | CSS + 模板小改 |
| 2 | 信息架构 | 1 天 | 新布局 + front matter |
| 3 | 打磨与 SEO | 0.5 天 | head partial + 清理 |
| 合计 | | 约 3 天 | 可按阶段独立提交 |

建议顺序：0 → 1 → 2 → 3。阶段 0 和 1 可以合并成一次提交，阶段 2 按 C1/C2/C3 再拆一个 commit。
