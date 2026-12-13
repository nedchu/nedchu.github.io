# nedchu.github.io

Deming CHU（储德明）的个人主页。Hugo + [Blowfish](https://blowfish.page/) 主题，部署在 GitHub Pages。

- 线上地址：<https://nedchu.github.io>
- 旧站（Wowchemy Academic）快照：git tag `legacy-2024-12-07`，对应 `master` 分支
- 重建计划与决策记录：[docs/homepage-rebuild-plan.md](docs/homepage-rebuild-plan.md)
- 主页打磨计划：[docs/homepage-polish-plan.md](docs/homepage-polish-plan.md)
- `static/` 文件清单：[docs/static-files.md](docs/static-files.md)

## 本地开发

依赖：Hugo **extended** 0.169.x（Blowfish v3.12.0 支持 0.169.0–0.172.0）、Git。冒烟检查另需 Node.js 18+，生产构建仍不需要 Node。

```bash
hugo server            # http://localhost:1313
hugo --gc --minify     # 生产构建到 public/
node scripts/check-site.mjs  # 临时目录构建，检查 alias、资源、搜索数据和内部链接
```

Blowfish 要求 extended 版本；Homebrew 的 `hugo` 即是。构建不需要任何 Node 依赖，主题自带的 CSS 已随仓库提供。

## 目录结构

```
DESIGN.md                 # 设计规范（见下节）
config/_default/          # hugo / params / languages.en / languages.zh / menus.en / menus.zh / markup
content/
  _index.md               # 首页（默认，中文）
  _index.en.md            # 英文首页
  publication/_index.md   # 默认论文列表页；旧 /publication/<slug>/ 的 alias 也在这里
  publication/_index.en.md # 英文论文列表页
data/
  publications.yaml       # 7 篇论文数据源：年份列表、论文入口、Cite 的 BibTeX
i18n/                     # 站点文案：en.yaml / zh-CN.yaml（命名跟 locale，和主题一致）
assets/home/
  misc.md                 # 首页 Misc（英文）
  misc.zh.md              # 首页 Misc（中文）
layouts/
  404.html                # 自定义 404
  publication/list.html   # 按年份分组的论文列表（数据驱动，详情页已删除）
  partials/publication/   # authors / venue / links / bibtex
assets/
  css/custom.css          # 全站自定义样式（不依赖 Tailwind 编译）
  home/misc.md            # 首页 Misc（获奖与教学经历）
  js/cite.js              # BibTeX 复制
  js/search.js            # 无 Fuse 的轻量站内搜索
  img/author.jpg          # 头像（走 Hugo 图片处理）
static/                   # 根路径论文 PDF、icons/ 图标、img/ 图片；见 docs/static-files.md
themes/blowfish/          # 主题 v3.12.0，见 themes/blowfish/VERSION
```

## 多语言

- 默认语言是中文，发布在 `/`；英文版在 `/en/`（`defaultContentLanguage = "zh"`）。
- 语言配置：`config/_default/languages.en.toml` / `languages.zh.toml`；菜单：`menus.en.toml` / `menus.zh.toml`。
- 内容成对写：`content/_index.md` ↔ `_index.en.md`，`content/publication/_index.md` ↔ `_index.en.md`。
- 旧的 `/zh/`、`/zh/publication/` 与 `/about/` 由 alias 重定向到中文默认路径，已有外链不受影响。
- 首页 Misc 由模板按 `site.Language.Lang` 选择 `assets/home/misc.md` 或 `misc.zh.md`。
- 站点文案在 `i18n/`；文件名用 locale（`zh-CN.yaml`），因为主题的翻译文件也是这个命名。
- 右上角语言按钮在中文页显示「EN」、英文页显示「中文」，前提是当前页有翻译；论文列表页和首页都已成对。

## 字体

首页的名字用 Newsreader 500（英文），「储德明」用 Noto Serif SC 700（只子集化这三个字，约 1.7KB），两者都自托管在 `static/fonts/`，不依赖外部 CDN。Newsreader 只保留基本拉丁字符（约 37KB），只在首页 preload；正文仍是系统无衬线栈。

- 中文名改了要重新生成子集：`scripts/fetch-cjk-subset.sh 新的中文名`
- Newsreader 子集重新生成：取 Google Fonts 的 latin 分片，再用 `python3 -m fontTools.subset` 收窄到 ASCII，详见 `docs/hero-redesign-plan.md`
- 字体只作用于 hero 的名字（`.home-name` / `.home-name-cn`），正文中文仍走系统黑体栈（`PingFang SC` / `Hiragino` / `微软雅黑` / `Noto Sans SC`）
- 想换字体：改脚本里的 `FAMILY` / `SLUG`，再同步 `assets/css/custom.css` 里的 `@font-face` 和 `.home-name`

## 设计规范（DESIGN.md）

配色、字号、圆角、组件尺寸都记在 [DESIGN.md](DESIGN.md)，用的是 Google 的
[design.md](https://github.com/google-labs-code/design.md) 格式：YAML token 给机器读，正文说清为什么这么定。

仓库里只有这一个文件，没有 Node 依赖：`DESIGN.md` 本身只是文档，Hugo 不处理根目录的 markdown，也不会发布出去。

需要校验时用一次性的 npx，不落任何文件：

```bash
npx --yes @google/design.md lint DESIGN.md     # 结构 + token 引用 + WCAG 对比度，输出 JSON
npx --yes @google/design.md diff A.md B.md     # 两个版本之间的 token 差异
npx --yes @google/design.md export --format css-vars DESIGN.md   # 导出 CSS 变量
```

（npx 需要 Node，首次会下载到 npm 缓存，之后走缓存。目前校验结果是 **0 error / 0 warning**。）

改配色、徽标尺寸或新增组件时，先改 DESIGN.md 再改 CSS，避免文档和实现各说各话。

## 主题版本与升级

主题以「手动安装」方式放在 `themes/blowfish`（官方支持的三种方式之一），不在构建时联网。原因是 Hugo Modules 在本机会去解析整棵 Hugo 依赖图，跨境网络下长时间卡住；手动安装让构建只需要本地文件。

- 当前版本见 `themes/blowfish/VERSION`
- 升级：`scripts/update-theme.sh v3.13.0`（走 goproxy.cn 镜像下载对应 tag 的 module zip，只拷贝主题运行所需目录）
- 更新脚本会先裁剪未使用的可选库、重复 favicon、Fuse 搜索和主题自带的搜索脚本，再替换现有主题
- 升级后记得同步检查 `config/_default/` 是否需要新增参数

## 部署

源码在 `main`，由 [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) 构建并部署到 GitHub Pages。向 `main` 推送或手动运行 `Deploy Hugo site to GitHub Pages` 工作流即可发布；PR 会先运行同一套构建检查，但只有 `main` 会上传和部署 `public/`。

首次启用时，在仓库 Settings → Pages → Build and deployment 中把 Source 设为 **GitHub Actions**。旧站仍保留在 `master`，需要回滚时可把 Pages Source 改回 `master`。
