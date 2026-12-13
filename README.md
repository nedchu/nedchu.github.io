# nedchu.github.io

Deming CHU（储德明）的个人主页，使用 Hugo 和 [Blowfish](https://blowfish.page/) 构建，部署在 GitHub Pages。

- 线上地址：<https://nedchu.github.io>
- 设计规范：[DESIGN.md](DESIGN.md)
- 旧站快照：git tag `legacy-2024-12-07`，对应 `master` 分支
- 重建、打磨和静态文件说明：[重建计划](docs/homepage-rebuild-plan.md)、[主页打磨](docs/homepage-polish-plan.md)、[静态文件](docs/static-files.md)

## 快速开始

本地开发需要 Hugo extended 0.169.x（Blowfish v3.12.0 支持 0.169.0 到 0.172.0）和 Git。

```bash
hugo server                   # http://localhost:1313
hugo --gc --minify            # 生产构建到 public/
node scripts/check-site.mjs   # 检查 alias、资源、搜索数据和内部链接
```

`hugo` 负责构建站点，常规构建不需要 Node。`check-site` 用来检查站内链接和资源，需要 Node.js 18+。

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

## 设计与样式

颜色、字体、间距和组件规则都记在 [DESIGN.md](DESIGN.md)，格式采用 Google 的 [design.md](https://github.com/google-labs-code/design.md)。

改设计时先更新 `DESIGN.md`，再改 CSS。CSS 里的每个颜色都要注明对应 token，token 之外不要再加新颜色。

```bash
npx --yes @google/design.md lint DESIGN.md
```

目前校验结果是 0 error / 0 warning。

## 主题

主题以手动安装方式放在 `themes/blowfish`，构建时不联网，也就不会因为 Hugo Modules 解析整套依赖而卡在跨境网络上。

- 当前版本记录在 `themes/blowfish/VERSION`。
- 升级主题时运行 `scripts/update-theme.sh v3.13.0`。脚本从 goproxy.cn 镜像下载对应版本，只复制主题运行所需的目录。
- 脚本会裁掉未使用的可选库、重复 favicon、Fuse 搜索和主题自带的搜索脚本，再替换现有主题。
- 升级后检查 `config/_default/` 是否需要补充新参数。

## 部署

源码位于 `main`，由 [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) 构建并部署到 GitHub Pages。向 `main` 推送或手动运行 `Deploy Hugo site to GitHub Pages` 工作流即可发布。PR 会运行同一套构建检查，但只有 `main` 会上传和部署 `public/`。

首次启用时，在仓库 Settings → Pages → Build and deployment 中把 Source 设为 GitHub Actions。旧站仍保留在 `master`；需要回滚时，把 Pages Source 改回 `master`。
