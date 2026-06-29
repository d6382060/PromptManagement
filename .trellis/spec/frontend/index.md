# 前端开发规范

> 本项目 Chrome 扩展前端开发规范索引。

---

## 概览

本目录记录项目真实采用的前端约定。未来 Trellis 任务会按需读取这些规范，让实现和检查
过程保持与当前代码库一致。

---

## 规范索引

| Guide | Description | Status |
|-------|-------------|--------|
| [目录结构](./directory-structure.md) | 模块组织和文件布局 | 已填写 |
| [组件规范](./component-guidelines.md) | 组件模式、props、组合方式 | 已填写 |
| [Hook 规范](./hook-guidelines.md) | 自定义 hooks、数据加载模式 | 已填写 |
| [状态管理](./state-management.md) | 局部状态、全局状态、持久化状态 | 已填写 |
| [质量规范](./quality-guidelines.md) | 代码标准、禁止模式、验证要求 | 已填写 |
| [类型安全](./type-safety.md) | 类型组织、校验、禁止模式 | 已填写 |

---

## 开发前检查清单

修改前端代码前，根据变更类型读取相关文件：

- 目录或功能放置：[目录结构](./directory-structure.md)
- React UI 组件：[组件规范](./component-guidelines.md)
- 自定义 hooks 或数据加载：[Hook 规范](./hook-guidelines.md)
- Zustand、IndexedDB 或派生状态：[状态管理](./state-management.md)
- 类型、db 契约或路由参数：[类型安全](./type-safety.md)
- 验证、lint 和 review：[质量规范](./quality-guidelines.md)

同时始终读取 `.trellis/spec/guides/index.md`。

---

## 维护说明

更新这些规范时：

1. 记录项目**真实约定**，不要写成理想化规范。
2. 引用代码库里的真实文件。
3. 写清禁止模式，以及为什么在本项目有风险。
4. 代码结构变化时，同步更新示例。

目标是帮助 AI 助手和新成员理解本项目实际如何工作。

---

**语言**：本项目规范文档使用**简体中文**书写。
