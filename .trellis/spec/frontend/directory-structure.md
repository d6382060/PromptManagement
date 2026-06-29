# 目录结构

> 本项目 Chrome 扩展前端代码的组织方式。

---

## 概览

本项目是单仓库的 Vite + React + TypeScript Chrome 扩展。源码统一放在
`src/` 下，并按运行入口、UI 领域、数据层、状态层、共享类型和工具函数拆分。

当绝对导入能提升可读性时，使用 `@/*` 指向 `src/*`。现有代码在相邻功能文件
之间也大量使用相对导入；修改已有文件时优先保持该文件附近的导入风格一致。

---

## 目录布局

```text
src/
├── background/        # Chrome 扩展 Service Worker 和浏览器 API 事件
├── sidepanel/         # 主侧边栏入口、路由和应用外壳
├── popup/             # 工具栏弹窗入口和快速捕获 UI
├── components/
│   ├── common/        # 通用 UI 组件和第三方组件封装
│   ├── layout/        # Header、Sidebar、MainLayout
│   ├── prompts/       # 提示词列表、卡片、详情和表单
│   ├── versions/      # 版本表单、时间线、详情和 Diff
│   ├── variants/      # 模型变体列表、详情、表单和对比视图
│   └── tags/          # 标签 Badge、选择器和管理器
├── api/               # HTTP API client 和统一响应处理
├── db/                # 数据访问门面，对上保持领域函数，对下调用后端 API
├── hooks/             # 组合 db + store 的自定义 React Hooks
├── store/             # Zustand 状态管理
├── types/             # 共享 TypeScript 领域模型和输入类型
├── utils/             # 日期、diff、导出、ID 等纯工具函数
├── i18n/              # 中文 UI 文案
├── lib/               # 常量和静态注册表
└── assets/styles/     # 全局 CSS 和第三方样式覆盖
```

真实示例：

- 路由和侧边栏外壳：`src/sidepanel/App.tsx`
- Popup 运行入口：`src/popup/App.tsx`
- Chrome 后台脚本：`src/background/index.ts`
- HTTP API client：`src/api/client.ts`
- 数据访问边界：`src/db/index.ts`
- 共享领域类型：`src/types/*.ts`

---

## 模块组织

新增 UI 时按业务领域放到 `src/components/<domain>/`。只有真正可复用的构件才
放进 `common/`，例如 `MarkdownEditor`、`MarkdownRenderer`、`ConfirmDialog`、
`LoadingSpinner`、`EmptyState`、`SearchInput`。

持久化逻辑通过后端 API 完成。`src/api/client.ts` 只处理 base URL、`fetch`、
统一响应解包和错误对象；`src/db/index.ts` 暴露领域级数据函数。UI 组件、hooks、
popup 和 background 都应调用 `src/db/` 导出的函数，不要直接 `fetch` 后端接口。

全局状态放在 `src/store/`，并从 `src/store/index.ts` 导出。共享领域模型放在
`src/types/`，并从 `src/types/index.ts` 导出。

常量放在 `src/lib/constants.ts`。如果常量本身是领域契约的一部分，可以放在对应
领域类型模块中；当前 `MODEL_REGISTRY` 和 `ModelInfo` 一起放在
`src/types/models.ts`。

---

## 命名约定

- React 组件使用 `PascalCase.tsx`，例如 `PromptCard.tsx`。
- Hooks 使用 `use<Name>.ts`，例如 `usePrompts.ts`。
- Zustand store 使用 `<domain>Store.ts`，例如 `promptStore.ts`。
- 类型模块使用小写领域名，例如 `prompt.ts`。
- 工具模块使用小写用途名，例如 `date.ts`。
- 持久化领域 ID 由后端生成，前端不要为 prompt/version/variant/tag 生成 ID。
- 时间戳使用数字类型的 epoch milliseconds，也就是 `Date.now()`。

---

## 入口边界

`sidepanel/` 是完整应用界面，负责 hash router。新增侧边栏页面时，在
`src/sidepanel/App.tsx` 中增加路由。

`popup/` 是紧凑的快速捕获和最近项目入口。保持轻量，不要把完整侧边栏流程搬到
popup。

`background/` 处理 Chrome 扩展事件，例如右键菜单、通知和打开 side panel。
Chrome 浏览器 API 应保留在运行入口文件或小型 helper 中，不要扩散到普通业务组件。
