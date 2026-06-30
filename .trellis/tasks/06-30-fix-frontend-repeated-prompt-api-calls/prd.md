# 修复前端提示词详情页循环调用接口

## Goal

修复前端打开提示词详情页后重复/循环调用提示词关联数据接口的问题，避免页面因为
React render、Zustand store 更新或组件重复挂载而不断请求：

- `/api/prompts/:promptId/versions`
- `/api/prompts/:promptId/variants`
- `/api/prompts/:promptId/tags`

## What I Already Know

- 前端项目位于 `promt-management-web`。
- `versions` 请求来自 `useVersions` 与 `VersionTimeline`。
- `variants` 请求来自 `useVariants` 与 `VariantList`。
- `tags` 请求来自 `PromptDetail` 加载详情时调用 `getTagsForPrompt`。
- `VersionTimeline` / `VariantList` 当前在组件层额外调用 `loadVersions` / `loadVariants`，
  而对应 Hook 内部已经在 `useEffect` 中加载一次。
- `PromptDetail` 使用 `useUIStore()` 解构整个 store，可能受到无关 UI 状态更新影响。

## Requirements

- 修复提示词详情页打开后相关接口循环调用问题。
- 保留页面原有功能：提示词详情、标签展示、版本列表、变体列表仍正常加载。
- 避免组件层和 Hook 层重复负责同一次初始数据加载。
- 避免无关 Zustand store 更新触发详情页重新加载。
- 对异步加载补充必要的卸载/过期保护，避免竞态下写入旧数据。

## Acceptance Criteria

- [x] 打开 `/prompts/:promptId` 时，`tags`、`versions`、`variants` 不再循环请求。
- [x] `VersionTimeline` 和 `VariantList` 不再对 Hook 已负责的初始加载做重复调用。
- [x] `PromptDetail` 不因 confirm dialog 等无关 UI store 变化重新执行详情加载。
- [x] 前端类型检查通过。
- [x] 前端 lint 通过，若存在既有问题需明确说明。

## Definition of Done

- 修复代码已实现。
- 相关前端规范已检查。
- 已执行可用的 lint/typecheck 验证。
- 如发现可复用的项目约定，再判断是否需要更新 `.trellis/spec/`。

## Technical Approach

- 让数据 Hook 继续作为版本/变体初始加载的唯一入口。
- 移除 `VersionTimeline`、`VariantList` 中重复的 `useEffect(load*)`。
- `PromptDetail` 改为只订阅 `showConfirm` action，减少 Zustand 全量订阅导致的无关重渲染。
- `PromptDetail` 的详情加载 effect 直接依赖稳定输入，并通过取消标记避免卸载后写 state。

## Out of Scope

- 不调整后端接口。
- 不改造全站数据请求库或缓存方案。
- 不重做页面 UI。

## Technical Notes

- 已检查文件：
  - `promt-management-web/src/hooks/useVersions.ts`
  - `promt-management-web/src/hooks/useVariants.ts`
  - `promt-management-web/src/components/versions/VersionTimeline.tsx`
  - `promt-management-web/src/components/variants/VariantList.tsx`
  - `promt-management-web/src/components/prompts/PromptDetail.tsx`
