# 主页重建计划：Hugo + Blowfish

> 目标：把 `nedchu.github.io` 从 Wowchemy「Academic」旧址重建为 Hugo + Blowfish v3 的新主页，保留旧链接与 PDF，部署继续走 GitHub Pages。
> 版本基准（2026-12-11 落地）：Hugo **v0.169.0**（extended，Homebrew 实装）· Blowfish **v3.12.0**（手动安装；主题声明支持 0.169.0–0.172.0）。
> 进度：**阶段 A / B / C / D 已完成**（源码在 `main`，首个提交 `abd1497`）；E（SEO/性能）、F（部署切 Actions）待做。

## 1. 现状（已核实的事实）

| 项 | 事实 |
|---|---|
| 仓库 | `git@github.com:nedchu/nedchu.github.io.git`，分支 `master`，HEAD `0ac8ec2`，2024-12-07「rebuilding site」 |
| 仓库内容 | **只有构建产物**：`index.html`、`publication/*/index.html`、`css/academic.css`、`index.xml`、根目录 PDF……共 106 个文件 |
| 缺失 | 没有 `config.toml`、`content/`、`go.mod`、`themes/` → **旧 Hugo 源码不在本仓库** |
| 旧主题 | Wowchemy「Academic」（页脚 *Powered by the Academic theme*），已停止维护，官方后继是 Hugo Blox |
| 线上 | <https://nedchu.github.io> 正常：Biography / Interests / Education / Publications / Teaching / Awards / Service |
| 已有内容 | publication 7 篇（adc2017、ccfbigdata2019、chu-2020、icde2022、sigmod-2024、tkde2024、vldb-2024）；`/talk/` 为空列表；`/project/hw/` 1 个；`/post/` 为空 |
| 附件 | 根路径 PDF：`/sigmod2024.pdf`、`/tkde2024.pdf`、`/vldb2024.pdf`、`/icde2022.pdf`、`/icde2020/paper_cr.pdf`、`/adc17demo.pdf`、`/wwwj2021.pdf` |
| 本机 | `hugo` 未安装；Go / Node / npm / git 可用 |

**推论**：重建不需要「主题迁移」，只需要**内容重建 + 换主题骨架**。7 篇论文 + 几段个人介绍的内容量很小，直接从现有 HTML 里抄写比抢救旧源码更省事。

## 2. 目标与非目标

目标：
- 一屏讲清「我是谁、做什么、在哪」；publications 可枚举、可被 Google Scholar 收录（稳定 URL）。
- 保留 `/publication/<slug>/` 与根路径 PDF，不产生死链。
- 暗色模式、站内搜索、移动端良好、Lighthouse 性能 ≥ 95。
- 源码可版本化：一个分支 = 一份可复现的站点，CI 构建部署。

非目标（本轮不做）：
- 博客/笔记迁移（旧站本来没有文章）。
- 评论、统计埋点、多语言站点（先单语言英文 + 中文姓名，后续可加 `zh`）。
- 从学术数据库自动同步论文（手动维护 7 条足矣）。

## 3. 已定的 3 个决策

**结论：三项全部选 A（2026-12-11 定）。** 下面的 B 选项保留作决策记录，后续不再回退。

1. **部署方式：A ✅**
   - 源码放 `main`，GitHub Actions 构建 + 部署 Pages 产物；需要在仓库 Settings → Pages 把 Source 改成「GitHub Actions」，**一次性手动操作**。
   - ~~B：本地 `hugo` 构建后把 `public/` 推到 `master`。~~（零设置变更，但仓库里全是产物、无构建历史，容易再次「源码丢失」）
2. **内容来源：A ✅**
   - 按线上 HTML 重建 content（干净、可控）。
   - ~~B：找回旧 Hugo 源码。~~（Wowchemy 的 `content/` 结构对 Blowfish 意义有限，搬过来仍要逐篇改 front matter）
3. **URL 结构：A ✅**
   - `content/publication/<slug>/index.md`，URL 与旧站**完全一致**，零重定向。
   - ~~B：改成 `/publications/`。~~（更符合英语习惯，但得靠 `aliases` 打补丁）

## 4. 分阶段计划

### 阶段 A：备份与冻结（~30 分钟）
```bash
cd /Volumes/WD/Users/deming-chu/Documents/Code/nedchu.github.io
git fetch origin
git tag legacy-2024-12-07 origin/master
git push origin legacy-2024-12-07          # 远端留一个不可变快照
```
- 另外把线上站点抓一份离线快照（`wget --mirror`）到仓库外，PDF 一并保存。
- 验收：`git tag -l` 有 `legacy-2024-12-07`；旧站可从 tag 复活。

### 阶段 B：环境与骨架（~1 小时）✅ 已完成
```bash
brew install hugo            # Homebrew 的 hugo 是 extended 版（当前 0.169.0）
brew pin hugo                # 防止自动升级越过主题支持区间
hugo version                 # 期望 v0.169.x+extended（主题支持 0.169.0–0.172.0）
```
```bash
git checkout --orphan main   # 新分支，从空目录开始（旧站留在 master + tag）
hugo new site .
```

**主题安装：先试 Hugo Modules，最终改为「手动安装 + 镜像下载」。**

实测记录（避免下次重来）：

| 方式 | 结果 |
|---|---|
| `git submodule add` | Blowfish 仓库带完整历史约 **583MB**，跨境网络下跑到 80MB 后长时间无进展，放弃 |
| `hugo mod get` / `hugo --gc` | `GOPROXY` 换成 `goproxy.cn` 后仍卡住：Go 会解析整棵依赖图（缓存里出现 charmbracelet、spf13 等 Hugo 自身依赖），`GOSUMDB=off` 也没救回来 |
| **手动安装（采用）** | 从 goproxy.cn 取 v3.12.0 的 module zip（**104MB，约 10MB/s，十几秒**），只解出主题运行目录放进 `themes/blowfish`（**约 10MB**，随仓库提交），之后构建完全离线 |

```bash
# 只留主题核心目录，exampleSite（91MB）和 images（18MB）都不要
S=/tmp/bfmod/github.com/nunocoracao/blowfish/v3@v3.12.0
mkdir -p themes/blowfish
cp -R "$S"/{assets,layouts,i18n,static,data,config} themes/blowfish/
cp "$S"/{theme.toml,LICENSE,README.md} themes/blowfish/
printf 'v3.12.0\n' > themes/blowfish/VERSION
```

升级同样走镜像，已固化为 `scripts/update-theme.sh <tag>`（读 `GOPROXY_MIRROR`，默认 `https://goproxy.cn`）。

配置直接取官方 `config-default.zip`（含全部默认参数，比手写可靠）：

```bash
curl -sL -o /tmp/config-default.zip \
  https://github.com/nunocoracao/blowfish/releases/download/v3.12.0/config-default.zip
unzip -o -q /tmp/config-default.zip -d .    # 展开为 config/_default/*.toml
rm -f config/_default/module.toml           # 手动安装不需要 module.toml
```

在官方默认值上只改这几处（实际落地值）：
- `hugo.toml`：`theme = "blowfish"`、`baseURL = "https://nedchu.github.io/"`、`summaryLength = 30`、`hasCJKLanguage = true`。
- `params.toml`：`colorScheme = "burufugu"`、`defaultAppearance = "dark"`、`enableCodeCopy = true`；`[article]` 关掉日期/作者/阅读时长；`[list]` 打开 `showCards` / `cardView` / `orderByWeight`。
- `languages.en.toml`：`title` + `[params.author]`（name / image / headline / bio / links = GitHub、`google-scholar`、邮箱；图标 `assets/icons/google-scholar.svg` 存在，可直接用）。
- `menus.en.toml`：Home、Publications、Teaching & Service。
- `.gitignore`：`public/`、`resources/_gen/`、`.hugo_build.lock`、`.DS_Store`；`themes/blowfish` 进仓库，`public/` 不进。

验收：`hugo --gc --minify` 通过（实测 0.2s / 54 pages / 16 个 alias）；`hugo server` 可打开 profile 首页。

### 阶段 C：内容迁移（~2–3 小时，主体工作）✅ 已完成

实测做法：3 个子代理并行写内容（首页 + about、2024 三篇、2024 之前四篇），每个代理只被允许写自己的文件，最后统一构建校验。落地结构：

1. **首页** `content/_index.md`：Biography（两段，保留 Ant Group / VSAG / OceanBase / TuGraph / GreptimeDB / UNSW / 两位导师的链接）、Interests、Education，末尾一句指向 `[Publications](/publication/)`。
2. **Publication 7 篇**：`content/publication/<slug>/index.md`，统一 front matter：
   ```yaml
   title / date / year / venue / venueFull / authors[] / pdf / code / slides / video / featured / weight / summary
   ```
   `weight` 决定排序（sigmod-2024 = 1 … adc2017 = 7）；`featured` 只给 2024 年三篇 + icde2022。
   - 列表页 `layouts/publication/list.html`：两列卡片（标题、作者、会议·年份、摘要、PDF/Code/Slides/Video）。
   - 卡片样式在 `assets/css/custom.css`（Blowfish 自动加载），类名不依赖 Tailwind 编译产物，避免「类没编进去」的坑。
   - 详情页：脚本给每篇正文插入统一元信息块（`<!-- pub-meta -->` 幂等标记）：`**SIGMOD 2024** · 作者列表` + 链接行。
3. **Teaching / Awards / Service**：`content/about/index.md`，菜单名 "Teaching & Service"。
4. **静态资源**：旧站 PDF 按原路径搬进 `static/`（`/sigmod2024.pdf`、`/icde2020/paper_cr.pdf`…），URL 保持不变；头像放 `assets/img/author.jpg` —— profile 布局用 `resources.Get` 取图，放 `static/` 不会生效。
5. 旧站 `/author/<name>/`、`/tags/` 等页面未迁移（低优先级），需要时再加 alias。

验收：`hugo --gc --minify` 无 WARN/ERROR；7 篇列表与详情页齐全；冒烟测试 `/`、`/publication/`、`/publication/<slug>/`、`/about/`、`/index.json`、`/sitemap.xml`、`/robots.txt`、`/sigmod2024.pdf` 全部 200。

> 待人工核对：SIGMOD 2024 / ICDE 2022 的旧页面只给到年月，`date` 的「日」是按月份补的；部分 `venueFull` 是按会议通用全称补的，页面上没有原文。

### 阶段 D：视觉与组件（~2 小时）✅ 已完成

**原来的问题**：主题自带 `home/profile.html` 把 `.Content` 整个包在 `items-center` + `text-center` 里，于是 Biography 两段、Interests/Education 列表全部居中，长文极难读；而且正文与下方内容没有任何「主页」该有的结构（没有 selected publications、没有明确的阅读宽度）。

**改法**（覆盖 `layouts/partials/home/profile.html`，站点优先于主题）：

- hero 区保持居中：160px 圆头像（CSS 环）、名字、headline、社交图标，加一层很淡的 sky 色径向光晕做层次。
- 正文区 `.home-body`：`max-width: 52rem`、左对齐、`margin: 0 auto`。
- 新增 Selected Publications 区块：取 `featured: true` 的 6 篇，`ByWeight` 排序；首页用紧凑列表（标题 + 会议·年份·PDF/Code 一行），卡片样式只留给 `/publication/` 列表页；右上角「All publications →」。
- `.home-section-head` 加 `flex-wrap` + 640px 断点竖排，避免窄屏标题与链接挤在一行溢出。
- 卡片：细边框 + `hover` 时边框变 sky 色并上移 2px；PDF/Code 改成胶囊按钮。
- 详情页：正文顶部插入统一的 `<!-- pub-meta -->` 块（venue 粗体、作者灰字、胶囊链接），替代原来挤在 Markdown 行里的写法。
- 宽度统一：正文与卡片区都用 52rem，左边缘对齐。
- hero 可选两种排法（`params.toml` 顶层两个键，不属于主题参数）：
  - `homeHeroLayout = "row"`：banner 式，头像在左、名字/中文名/headline/方向词在右，整体左对齐（当前采用）；
  - `homeHeroLayout = "column"`：传统居中头像在上。
  - `homeAvatarVariant`：`circle`（细灰环）/ `ring`（200px + 双色环，当前）/ `rounded`（圆角方形）/ `square`（细线框）/ `glow`（同图模糊背光）。
- 作者信息里新增 `nativeName`（储德明）与 `focus`（研究方向一行），只在首页 hero 使用。
- 站点 `title` 采用逗号分隔的「Deming CHU, 储德明」，作用于浏览器标签与 RSS；header 左上角通过覆盖 `layouts/partials/header/basic.html` 只显示英文名，中文名仅在 hero 头像旁出现。
- 中文排版：`html body` 显式指定 PingFang SC / Hiragino / 微软雅黑 / Noto Sans SC 回退；正文行高 1.8；中文标题不吃西文负字距。
- 中文名用 Noto Serif SC（思源宋体）700 子集，Google Fonts `text=` 接口只取「储德明」三个字（约 1.7KB）自托管；重新生成脚本 `scripts/fetch-cjk-subset.sh`。

**图标与分享图**：
- favicon 换成「DC」圆角方块（512/192/180/32 + `.ico` + 16×16），覆盖主题自带的那套。
- OG/Twitter 分享图用 Pillow 生成 1200×630（头像 + 英文名 + 中文名 + 头衔 + 方向词）。
- 注意：主题用 `resources.Get` 读 `defaultSocialImage`，**图必须放 `assets/`**；放 `static/` 会静默不生效（第一次就是踩了这个）。

**踩坑**：`hugo --gc` 在首次生成处理图时曾把 `public/img/` 清空，导致头像 404；重跑一次即恢复，CI 里如果遇到同样现象，去掉 `--gc` 即可。

验收：桌面 1440 / 平板 768 / 窄屏 500 三档截图检查过，暗色为默认，浅色分支的 CSS 变量与自定义颜色均已覆盖（截图未入库）。

### 阶段 E：SEO / 性能 / 可访问性（~1 小时）
- `hugo --minify` 后跑 Lighthouse（移动端），目标：Performance ≥ 95、Accessibility 100、SEO 100。
- 检查 `sitemap.xml`、`robots.txt`、RSS、JSON-LD（Blowfish 自带 schema 模板）、404 页。
- 图片走 Hugo 的 `resources` 处理（`disableImageOptimization = false`），头像裁剪成方图。
- 论文页加 `<meta name="citation_*">`（可选，方便 Scholar 抓取）。

### 阶段 F：部署与切换（~1 小时）
`.github/workflows/deploy.yml`：
```yaml
on:
  push:
    branches: [main]
permissions: { contents: read, pages: write, id-token: write }
concurrency: { group: pages, cancel-in-progress: true }
jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: peaceiris/actions-hugo@v3
        with: { hugo-version: '0.169.0', extended: true }
      - run: hugo --gc --minify
      - uses: actions/upload-pages-artifact@v3
        with: { path: public }
  deploy:
    needs: build
    runs-on: ubuntu-latest
    environment: github-pages
    steps:
      - uses: actions/deploy-pages@v4
```
- 手动一步：GitHub 仓库 Settings → Pages → Source = **GitHub Actions**。
- 验收：push 后 Action 绿；<https://nedchu.github.io> 内容正确；旧 URL（`/publication/sigmod-2024/`、`/sigmod2024.pdf`）逐条 200。

### 阶段 G：回归与回滚（~30 分钟）
- 用阶段 A 的离线快照做逐页对照清单（Biography、7 篇论文、PDF、导航）。
- 回滚：Settings → Pages 改回 `master`（旧产物仍在），或 `git checkout legacy-2024-12-07`。
- 收尾：README 写清「源码分支 main / 主题版本 / Hugo 版本 / 更新主题的命令」。

## 5. 目标目录结构

```
nedchu.github.io/
├── config/_default/{hugo,params,menus.en,languages.en,markup}.toml
├── content/
│   ├── _index.md                 # profile 首页（Biography/Interests/Education）
│   ├── about/index.md            # Teaching / Awards / Service
│   └── publication/<slug>/index.md   # ×7
├── layouts/publication/list.html # 论文列表卡片
├── assets/css/custom.css         # 卡片样式（自动加载）
├── assets/img/author.jpg         # 头像（走 resources 处理）
├── static/*.pdf                  # 旧站 PDF，保持根路径
├── themes/blowfish/              # 主题 v3.12.0（手动安装，见 VERSION）
├── scripts/update-theme.sh       # 升级主题（走 goproxy.cn 镜像）
├── README.md
├── .github/workflows/deploy.yml
└── docs/homepage-rebuild-plan.md # 本文件（不进构建）
```

## 6. 风险与对策

| 风险 | 影响 | 对策 |
|---|---|---|
| 旧源码找不到 | 需手工重建内容 | 内容量小（7 篇），按 HTML 抄写；顺手清理 2017–2019 的过时条目 |
| Blowfish 只支持窄 Hugo 区间（0.169–0.172） | brew 升级后构建告警/失败 | 本地 `brew pin hugo`，CI 固定 `0.169.0`，主题固定 `v3.12.0` |
| 主题下载慢 / 断 | 首次搭建或升级卡住 | 走 `goproxy.cn` 镜像（实测 10MB/s），脚本已固化；不要用 `git submodule`（583MB 全历史） |
| Hugo Modules 依赖图解析卡死（本机） | `hugo mod get` 长时间无进展 | 已改手动安装；`GOSUMDB=off` + 镜像也没救回来，不要重复尝试 |
| 网上 Blowfish 教程多为 v2 | 参数对不上 | 一切以 v3.12.0 的 `themes/blowfish/config/_default`、`exampleSite` 与官方 skill 为准 |
| Pages 切 Actions 需手动改设置 | 切换当天可能白屏几分钟 | 先在 `main` 上构建成功、旧 tag 可回滚，再切 |
| 中文字体过大 | 首屏变慢 | 系统字体栈，或对字体做子集化 |
| 旧站 `/author/*`、`/tags/*` 等链接失效 | 少量外链 404 | 低优先级；需要时统一 alias 到首页或 publications 列表 |
| 自定义布局用了主题没编译的 Tailwind 类 | 样式静默失效 | 自定义样式一律写在 `assets/css/custom.css`，用自有类名 |

## 7. 时间预估

| 阶段 | 工时 |
|---|---|
| A 备份 / B 骨架 | 1.5 h |
| C 内容迁移 | 2–3 h |
| D 视觉 / E 质量 | 3 h |
| F 部署 / G 回归 | 1.5 h |
| **合计** | **约 1 个工作日**（可拆成 3 次会话） |

## 8. 下一步（建议顺序）

1. ✅ 决策：**A / A / A**（见第 3 节）。
2. ✅ 阶段 A：tag `legacy-2024-12-07` 已推远端 + 线上快照；阶段 B：骨架、主题、配置；阶段 C：内容 + 列表页 + 详情页元信息。
3. ✅ 阶段 D：自定义首页布局、卡片/胶囊按钮、favicon、OG 图、详情页元信息块。
4. 待办 E：Lighthouse（移动端 ≥ 95）、`citation_*` meta、404/robots/sitemap 复核。
5. 待办 F：加 `.github/workflows/deploy.yml`，并把 Settings → Pages 的 Source 切到 GitHub Actions。
