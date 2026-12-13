# static/ 文件清单

> `static/` 只为每个公开 URL 保留一份实体文件。论文 PDF 和 `/favicon.ico` 使用根路径，其他图标放在 `icons/`，机构和项目图片放在 `img/`。

## 目录结构

```text
static/
├── *.pdf                        # 论文 PDF 正本，同时兼容旧站根路径
├── icde2020/paper_cr.pdf        # 唯一保留的旧站嵌套兼容路径
├── favicon.ico                  # 浏览器隐式请求的根路径图标
├── icons/
│   ├── favicon-16x16.png
│   ├── favicon-32x32.png
│   ├── apple-touch-icon.png
│   ├── android-chrome-192x192.png
│   └── android-chrome-512x512.png
├── img/
│   ├── orgs/                    # 机构、竞赛和岗位标识
│   └── brands/                  # 必要时的项目 logo
├── fonts/
│   ├── newsreader-500.woff2
│   └── noto-serif-700.woff2
└── site.webmanifest
```

## 论文 PDF

| 文件 | 大小 | 论文 |
|---|---:|---|
| `adc17demo.pdf` | 556KB | 论文页已删除，仅保留旧链接 |
| `icde2020.pdf` | 331KB | Finding the Best k in Core Decomposition |
| `icde2022.pdf` | 618KB | Hierarchical Core Decomposition in Parallel |
| `sigmod2024.pdf` | 981KB | Graph Summarization: Compactness Meets Efficiency |
| `tkde2024.pdf` | 2.0MB | Discovering and Maintaining the Best k |
| `vldb2024.pdf` | 1.9MB | Influence Maximization via Vertex Countering |
| `wwwj2021.pdf` | 498KB | 旧站链接，当前论文页未引用 |

页面数据直接引用根路径，例如 `/sigmod2024.pdf`。GitHub Pages 不支持静态文件 alias 或服务端重定向，因此不能把 `.pdf` 别名到另一个目录，也不能用 symlink 代替真实文件：Hugo 构建时会跳过 symlink，旧 URL 会静默失效。

`/icde2020.pdf` 和 `/icde2020/paper_cr.pdf` 是同一篇论文的两个历史 URL。除非改用支持服务端 301 的托管平台，否则这两个路径都必须保留实体文件。

## 图标

- `/favicon.ico` 是浏览器自动请求的根路径回退。
- `icons/` 保存页面显式引用的 16px、32px、Apple Touch 和 PWA 图标。
- `site.webmanifest` 的 PWA 图标指向 `/icons/android-chrome-*.png`。
- `layouts/partials/favicons.html` 引用 `/favicon.ico` 和 `/icons/` 下的其余尺寸。

主题自带的 `static/` 已由 `scripts/prune-theme.sh` 删除，不会产生第二套 favicon。

## 图片

`img/orgs/` 放机构、竞赛和岗位标识（Ant Group、ECNU、UNSW、ICPC），`img/brands/` 只保留 VSAG 项目 logo。数据库产品名使用正文链接，不再为每个产品加载品牌图。

引用位置：

- `config/_default/languages.*.toml`：hero 职位行的 `/img/orgs/ant-group.webp`
- `content/_index.md` 与 `_index.zh.md`：UNSW、ECNU 校徽和 VSAG 项目 logo
- `assets/home/misc.md`：UNSW 与 ICPC 标识

## 维护规则

1. 新论文 PDF 直接放 `static/` 根目录，并在 `data/publications.yaml` 使用 `/<name>.pdf`。
2. 只有确实存在的历史嵌套路径才在 `static/` 下建立子目录。
3. 常规 favicon 更新 `static/icons/`；更换 `.ico` 时同时更新 `static/favicon.ico`。
4. 不要把相同静态文件复制到两个目录。GitHub Pages 无法把文件路径重定向到另一份资源。
5. 修改静态文件后运行 `node scripts/check-site.mjs`，确认旧 URL、资源和内部链接仍然有效。
