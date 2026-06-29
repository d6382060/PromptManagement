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
- IndexedDB 操作以 `src/db/index.ts` 为持久化边界。
- Markdown 编辑/渲染、loading、empty state、确认框使用共享组件。
- 共享中文 UI 文案使用 `src/i18n/zh.ts`。

---

## 禁止模式

- 不要用 `any` 快速绕过类型问题。
- db 查询后不要跳过 missing entity 处理。
- 不要原地修改 Zustand state。
- 跨表删除或重写必须使用 Dexie transaction。
- 不要重复定义 `src/lib/constants.ts` 或 `src/types/models.ts` 中已有常量。
- 不要给核心数据流引入网络依赖；应用是离线优先。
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

人工检查应覆盖受影响界面：

- Side panel 路由使用 hash routing，并保持可访问。
- Popup 保持紧凑，快速捕获能保存。
- Background 右键菜单保存仍会创建 prompt 和初始 version。
- IndexedDB mutation 保留关联记录和清理行为。

---

## Code Review 清单

- 变更是否遵守现有目录和领域边界？
- 新组件是否使用局部 props interface？
- 共享领域类型是否放在 `src/types/` 并导出？
- db 写入是否集中，必要时是否使用 transaction？
- route params 和 missing db records 是否被安全处理？
- 用户可见文案是否与 `src/i18n/zh.ts` 保持一致？
- `npm run typecheck` 和 `npm run lint` 是否通过？
