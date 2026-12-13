# Cite 浏览器回归测试计划

## 目标

为论文 Cite 增加真实浏览器回归测试，覆盖面板展开、剪贴板复制、屏幕阅读器通知和中英文文案。现有 Hugo 构建校验与 VM 单测继续保留；浏览器测试只验证真实页面中的用户流程，不重复检查 BibTeX 静态内容。

站点搜索已下线，不再纳入测试计划或 CI。

## 当前覆盖

- `scripts/check-site.mjs` 构建 Hugo，并检查页面、论文内容、资源、内部链接和 Cite 脚本发布情况。
- `scripts/test-publication-interaction.mjs` 使用模拟 DOM 测试 Cite 展开、收起、复制成功和文案恢复。
- `tests/e2e/cite.spec.mjs` 使用 Playwright Chromium 覆盖真实页面、Clipboard API、`aria-live`、中英文页面和复制失败 fallback。
- CI 的 `browser-test` job 与构建并行运行；部署依赖两者同时通过。

## 技术方案

- 浏览器：Playwright Chromium。
- 测试站点：通过 Playwright `webServer` 启动 `hugo server`。
- 服务地址：`http://127.0.0.1:4173`。
- 定位方式：使用角色、稳定 ID、`aria-controls` 和用户可见文本，不依赖样式类。
- 等待方式：使用 Playwright 自动等待和 `expect.poll`，不加入固定 `sleep`。
- 诊断方式：失败时保留 trace 和截图，首版不加入视觉快照。

## 测试用例

| 优先级 | 场景 | 关键断言 |
| --- | --- | --- |
| P0 | 点击 `bib` | BibTeX 面板展开，`aria-expanded="true"` |
| P0 | 读取真实剪贴板 | 剪贴板内容与页面 `code.textContent` 一致，并包含 `@article{vsag-2025,` |
| P0 | 屏幕阅读器通知 | `aria-live="polite"` 出现“BibTeX 已复制到剪贴板” |
| P0 | 收起并重新展开 | 面板状态正确，重新展开时仍可复制 |
| P0 | 展开 `abstract` | 只显示摘要，不写入剪贴板 |
| P1 | `/en/publication/` | 复制成功文案和面板行为使用英文数据 |
| P1 | Clipboard API 拒绝 | 验证 fallback 或失败文案，不能静默失败 |

Clipboard 成功路径使用 Chromium 的真实 API：

```js
permissions: ["clipboard-read", "clipboard-write"]
```

失败路径通过 `page.addInitScript` 确定性地模拟 `navigator.clipboard.writeText` 拒绝和 `document.execCommand` 失败，不依赖 headless 浏览器的浮动作业行为。

## 文件结构

```text
package.json
package-lock.json
playwright.config.mjs
tests/e2e/cite.spec.mjs
```

同时更新：

- `.gitignore`：忽略 `test-results/`、`playwright-report/` 和 `blob-report/`。
- `README.md`：记录安装和运行浏览器测试的命令。
- `.github/workflows/deploy.yml`：新增浏览器测试 job 和部署依赖。

## 实施阶段

### 阶段 1：搭建测试骨架

预计半天。

- 添加 Playwright 开发依赖和 lockfile。
- 创建 Chromium 配置和 Hugo `webServer`。
- 添加 `npm run test:e2e`。
- 配置失败截图、trace 和报告目录。
- 生产构建不依赖 Node，Playwright 仅作为开发与 CI 测试依赖。

### 阶段 2：实现 Cite 测试

预计半天至一天。

- 覆盖展开、收起、重新展开和 `aria-expanded` 状态。
- 验证真实剪贴板内容。
- 验证 `aria-live` 复制成功通知。
- 验证摘要独立展开且不复制。
- 覆盖中英文页面和复制失败路径。

### 阶段 3：接入 CI

预计半天。

- 新增独立的 `browser-test` job，与 `build` job 并行。
- 使用 Node.js 22、`npm ci` 和 `npx playwright install --with-deps chromium`。
- 部署 job 改为 `needs: [build, browser-test]`，任一门禁失败时不部署。
- 测试失败时上传 Playwright report、trace 和截图。

## 验收标准

- `node scripts/check-site.mjs` 继续通过。
- `npm run test:e2e` 可在本地一条命令复现。
- Cite 的展开、剪贴板、通知和中英文行为有真实浏览器覆盖。
- 浏览器测试在正常 CI 环境中稳定通过，初始设置 `retries: 0`。
- 新增测试完成后，整套 CI 仍控制在 5 分钟内。
- 测试失败时能从 trace 和截图中定位问题。

## 后续可选增强

- 扩展 VM 单测，覆盖 Clipboard API 拒绝后的 `execCommand` fallback。
- 为 Cite 面板增加视觉回归快照。
