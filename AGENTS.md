# AGENTS.md

本仓库是 Deming CHU 的个人主页（Hugo + Blowfish，部署在 GitHub Pages）。
以下是与设计相关的仓库级约定，和 `~/.dsh/AGENTS.md` 里的个人偏好同时生效。

## 设计规范与来源

- 设计规范是 [DESIGN.md](DESIGN.md)。
- **格式**来自 Google 的 design.md 项目：<https://github.com/google-labs-code/design.md>
  （规范原文在仓库的 `docs/spec.md`，CLI 包名 `@google/design.md`）。
- **内容**是本站自有，不是上游示例的拷贝：
  - 色彩 token 取自 `themes/blowfish/assets/css/schemes/burufugu.css`，深色底与徽标板为本站覆盖；
  - 组件尺寸、间距、圆角取自 `assets/css/custom.css`。
- 章节必须按上游规定的十个顺序出现，且都用 `##`：
  Overview → Colors → Typography → Layout → Elevation & Depth → Shapes →
  Motion & Micro-interaction → Voice & Content Strategy → Components → Do's and Don'ts。
  改动章节结构前先对照上游 `docs/spec.md`。

## 改设计的顺序

1. **先改 DESIGN.md** 的 token 和说明文字，token 是规范值，散文负责解释为什么；
2. **再改 CSS**。颜色声明必须带令牌标注，例如：
   `color: rgb(var(--color-neutral-500)); /* {colors.text.muted-light} */`；
3. 不要在令牌之外新增颜色。需要分强弱时用 scheme 的层级步进
   （`--color-neutral-200/300/600/700`），并在注释里注明它不是 token；
4. 提交前跑校验，基线是 **0 error / 0 warning**：

   ```bash
   npx --yes @google/design.md lint DESIGN.md
   ```

## 构建

```bash
hugo server        # http://localhost:1313
hugo --gc --minify # 产物到 public/
```

构建不需要 Node；只有校验 DESIGN.md 时才会用到 npx。
