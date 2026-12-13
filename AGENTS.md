# AGENTS.md

本仓库是 Deming CHU 的个人主页（Hugo + Blowfish，部署在 GitHub Pages）。以下约定同时适用于开发、设计和文档修改，并与个人偏好一起生效。

## 设计规范

- 唯一规范文件是 [DESIGN.md](DESIGN.md)，格式遵循 Google 的 [design.md](https://github.com/google-labs-code/design.md)。
- 色彩 token 取自 `themes/blowfish/assets/css/schemes/burufugu.css`；深色底、徽标板、组件尺寸、间距和圆角由本站补充。
- 内容为本站自有，不复制上游示例。
- 章节必须保持以下十个 `##` 标题及顺序：

  Overview → Colors → Typography → Layout → Elevation & Depth → Shapes → Motion & Micro-interaction → Voice & Content Strategy → Components → Do's and Don'ts

  调整结构前先对照上游 `docs/spec.md`。

## 修改规则

1. **先改 `DESIGN.md`**：token 是规范值，说明文字负责解释原因。
2. **再改 CSS**，所有颜色声明都标注对应 token：

   ```css
   color: rgb(var(--color-neutral-500)); /* {colors.text.muted-light} */
   ```

3. **不要新增 token 之外的颜色**。需要层级变化时使用 scheme 的
   `--color-neutral-200/300/600/700`，并注明它不是 token。
4. 提交设计改动前必须通过校验，基线为 **0 error / 0 warning**：

   ```bash
   npx --yes @google/design.md lint DESIGN.md
   ```

## 构建

```bash
hugo server         # http://localhost:1313
hugo --gc --minify  # 产物到 public/
```

构建不依赖 Node；只有 `DESIGN.md` 校验使用 npx。
