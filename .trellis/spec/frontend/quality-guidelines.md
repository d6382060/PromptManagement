# 质量规范

> 本项目前端开发的质量标准。

---

## 概览

主要质量门禁是 TypeScript build mode 和 Oxlint：

```bash
npm run typecheck
npm run lint
```

`npm run build` 会执行 Vite 生产构建，适合发布 Chrome 扩展前运行。常规聚焦实现至少
需要通过 typecheck 和 lint。

项目目前没有自动化测试套件。修改关键数据流时，需要用聚焦的人工验证说明补足；如果
后续引入测试基础设施，再为重要流程补测试。

---

## 必须遵守的模式

- 按 `react/rules-of-hooks` 使用 React hooks。
- 保持 `react/only-export-components` 兼容；非组件常量必要时放到独立文件。
- 保持 `tsc -b` 干净。
- 类型专用导入使用 `import type`。
- 后端 API 操作以 `src/db/index.ts` 为领域数据边界，以 `src/api/client.ts` 为 HTTP 边界。
- Markdown 编辑/渲染、loading、empty state、确认框使用共享组件。
- 共享中文 UI 文案使用 `src/i18n/zh.ts`。

---

## 禁止模式

- 不要用 `any` 快速绕过类型问题。
- db 查询后不要跳过 missing entity 处理。
- 不要原地修改 Zustand state。
- 跨表删除或重写必须交给后端事务接口处理。
- 不要重复定义 `src/lib/constants.ts` 或 `src/types/models.ts` 中已有常量。
- 不要在组件或 hooks 中直接散落后端 URL 和 `fetch` 调用。
- 不要编辑 `dist/` 下的构建产物。

---

## 错误处理

用户触发的异步 mutation 使用 `try/catch/finally`：

- 操作前设置局部 saving/loading。
- 在组件中展示 `toast.success` 或 `toast.error`。
- 在 `finally` 中复位状态。

后台脚本没有稳定可见的 React UI，所以失败要 catch 并记录日志。`src/background/index.ts`
在右键菜单保存失败时使用 `console.error`。

---

## 测试和验证

结束修改前运行：

```bash
npm run typecheck
npm run lint
```

修改 Vite 配置、manifest、扩展入口或任何可能影响打包产物的内容时，再运行
`npm run build`。

### Scenario: Chrome 扩展 Manifest 构建校验

#### 1. Scope / Trigger

- Trigger: 修改 `vite.config.ts`、`src/manifest.json` 或扩展入口文件。
- Scope: `vite-plugin-web-extension` 负责生成最终 `dist/manifest.json`。

#### 2. Signatures

```ts
webExtension({
  manifest: path.resolve(__dirname, 'src/manifest.json'),
  skipManifestValidation: true,
})
```

#### 3. Contracts

- `src/manifest.json` 是源码 manifest。
- `dist/manifest.json` 只由 `npm run build` 生成，不手工编辑。
- `skipManifestValidation: true` 是本项目构建约定，避免插件在构建时访问远程
  SchemaStore 导致网络失败。

#### 4. Validation & Error Matrix

- manifest 语法错误 -> `npm run build` 失败。
- 缺少入口文件 -> `npm run build` 失败。
- 远程 schema 网络不可达 -> 不应阻断本项目构建。

#### 5. Good/Base/Bad Cases

- Good: 修改 manifest 后运行 `npm run build`，检查生成成功。
- Base: 普通业务代码修改至少运行 `npm run typecheck` 和 `npm run lint`。
- Bad: 为了通过构建去手改 `dist/manifest.json`。

#### 6. Tests Required

- 修改 Vite 配置、manifest、popup、sidepanel 或 background 入口时，必须运行
  `npm run build`。
- 若构建只出现 chunk size warning，可记录为非阻断警告。

#### 7. Wrong vs Correct

```ts
// Wrong: 构建依赖远程 schema 校验，网络抖动会让本地构建失败。
webExtension({ manifest: path.resolve(__dirname, 'src/manifest.json') })

// Correct: 本地构建只校验真实打包链路，不依赖外网 schema。
webExtension({
  manifest: path.resolve(__dirname, 'src/manifest.json'),
  skipManifestValidation: true,
})
```

人工检查应覆盖受影响界面：

- Side panel 路由使用 hash routing，并保持可访问。
- Popup 保持紧凑，快速捕获能保存。
- Background 右键菜单保存仍会通过后端创建 prompt 和初始 version。
- 删除 prompt/tag/version/variant 后，前端重新加载或更新 store，不能留下陈旧 UI 状态。

---

## Code Review 清单

- 变更是否遵守现有目录和领域边界？
- 新组件是否使用局部 props interface？
- 共享领域类型是否放在 `src/types/` 并导出？
- db 写入是否集中，必要时是否使用 transaction？
- route params 和 missing db records 是否被安全处理？
- 用户可见文案是否与 `src/i18n/zh.ts` 保持一致？
- `npm run typecheck` 和 `npm run lint` 是否通过？
