# nedchu.github.io

Deming CHU（储德明）的个人主页，使用 Hugo 和 [Blowfish](https://blowfish.page/) 构建，部署在 GitHub Pages。

- 线上地址：<https://nedchu.github.io>
- 设计规范：[DESIGN.md](DESIGN.md)
- 旧站快照：git tag `legacy-2024-12-07`，对应 `master` 分支
- `static/` 文件清单：[docs/static-files.md](docs/static-files.md)

## 快速开始

依赖：Hugo **extended** 0.169.x（Blowfish v3.12.0 支持 0.168.0–0.171.0）、Git。冒烟检查另需 Node.js 18+，生产构建仍不需要 Node。

```bash
hugo server                   # http://localhost:1313
hugo --gc --minify            # 生产构建到 public/
node scripts/check-site.mjs   # 检查 alias、资源、页面内容和内部链接
npm run test:e2e              # 运行交互与无障碍浏览器回归测试
```

`hugo` 负责构建站点，常规构建不需要 Node。`check-site` 用来检查站内链接和资源，需要 Node.js 18+；浏览器测试需要 Node.js 22 和 Playwright。

首次运行浏览器测试：

```bash
npm ci
npx playwright install chromium
npm run test:e2e
```

macOS 如果已经安装 Google Chrome，可以跳过浏览器下载并直接运行：

```bash
PLAYWRIGHT_CHANNEL=chrome npm run test:e2e
```

浏览器测试会启动本地 Hugo 服务，覆盖 Cite 的展开、直接复制、面板互斥、屏幕阅读器通知、中英文文案和复制失败 fallback，以及导航当前状态、44px 触控命中区与重叠、320px 英文页头、减少动画和 404 阅读列。CI 使用固定版本的 Playwright Chromium，并在失败时保存 trace 和截图。

## 主要目录

| 路径 | 用途 |
| --- | --- |
| `config/_default/` | Hugo、语言、菜单和 Markdown 配置 |
| `content/` | 中英文首页与论文列表 |
| `data/publications.yaml` | 论文列表、链接、官方英文摘要和 BibTeX 数据源 |
| `layouts/` | 404 页面、论文列表和相关 partials |
| `assets/` | 自定义 CSS、JavaScript、图片和首页 Misc 内容 |
| `static/` | 论文 PDF、字体、图标等原样发布文件 |
| `themes/blowfish/` | 本地安装的 Blowfish 主题 |

## 内容与国际化

- 中文是默认语言，站点根路径就是中文版；英文版位于 `/en/`。
- 中英文内容要成对维护：
  - `content/_index.md` ↔ `content/_index.en.md`
  - `content/publication/_index.md` ↔ `content/publication/_index.en.md`
- 语言和菜单配置在 `config/_default/`，界面文案在 `i18n/`。
- `/zh/`、`/zh/publication/` 和 `/about/` 通过 alias 保留，旧链接仍可访问。

## 字体

首页的名字用 Newsreader 500（英文），「储德明」用 Noto Serif SC 700（只子集化这三个字，约 1.7KB），两者都自托管在 `static/fonts/`，不依赖外部 CDN。Newsreader 只保留基本拉丁字符（约 37KB），只在首页 preload；正文仍是系统无衬线栈。

- 中文名改了要重新生成子集：`scripts/fetch-font.sh cjk 新的中文名`
- Newsreader 子集重新生成：运行 `scripts/fetch-font.sh newsreader`
- 字体只作用于 hero 的名字（`.home-name`），正文中文仍走系统黑体栈（`PingFang SC` / `Hiragino` / `微软雅黑` / `Noto Sans SC`）
- 想换字体：改脚本里的 `FAMILY` / `SLUG`，再同步 `assets/css/custom.css` 里的 `@font-face` 和 `.home-name`

## 设计与样式

配色、字号、间距和组件规则都记在 [DESIGN.md](DESIGN.md)，格式采用 Google 的 [design.md](https://github.com/google-labs-code/design.md)。改设计时先更新 `DESIGN.md`，再改 CSS。CSS 里的每个颜色都要注明对应 token，token 之外不要再加新颜色。

需要校验时使用与 CI 相同的固定版本：

```bash
npx --yes @google/design.md@0.5.0 lint DESIGN.md
```

目前校验结果是 0 error / 0 warning。

## 主题

主题以手动安装方式放在 `themes/blowfish`，构建时不联网，也就不会因为 Hugo Modules 解析整套依赖而卡在跨境网络上。

- 当前版本见 `themes/blowfish/VERSION`
- 升级：`scripts/theme/update.sh <tag>`（从 Blowfish Releases 选择已发布 tag；脚本走 goproxy.cn 镜像下载并裁剪主题）
- 更新脚本会先裁剪未使用的可选库、重复 favicon，以及搜索相关模板、图标和脚本，再替换现有主题
- `scripts/theme/blowfish.patch` 记录本站需要的主题小修；上游上下文变化时升级会停止
- `scripts/theme/overrides.json` 固定站点覆盖所依赖的主题源文件指纹；源文件变化时站点检查会提示人工合并
- 升级后记得同步检查 `config/_default/` 是否需要新增参数

## 部署

源码位于 `main`，由 [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) 构建并部署到 GitHub Pages。向 `main` 推送或手动运行 `Deploy Hugo site to GitHub Pages` 工作流即可发布。PR 会运行设计规范校验、构建检查和交互与无障碍浏览器回归，但只有 `main` 会上传和部署 `public/`。

首次启用时，在仓库 Settings → Pages → Build and deployment 中把 Source 设为 GitHub Actions。旧站仍保留在 `master`；需要回滚时，把 Pages Source 改回 `master`。
