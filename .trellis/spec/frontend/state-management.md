# 状态管理

> 本项目状态的分层和使用规则。

---

## 概览

应用是离线优先。持久化领域数据存储在 IndexedDB 中，并通过 Dexie 访问。Zustand
store 保存 UI 状态、已加载列表、选择状态和轻量客户端筛选。组件用 React local state
保存表单字段和临时 UI 状态。

主链路：

```text
组件局部状态
  -> 自定义 hook
  -> Zustand store 保存已加载/派生 UI 状态
  -> Dexie CRUD 函数
  -> IndexedDB
```

真实示例：

- 持久化数据：`src/db/index.ts`
- Store 状态：`src/store/promptStore.ts`、`src/store/uiStore.ts`
- Hook 编排：`src/hooks/usePrompts.ts`、`src/hooks/useVersions.ts`

---

## 状态分类

使用组件局部状态保存：

- 表单输入值，例如 `PromptForm`、`PopupApp`。
- 单一视图拥有的 loading 标记。
- `showSource`、`copied` 这类切换状态。
- `PromptList` 中 `Record<string, Tag[]>` 这类视图专属映射。

使用 Zustand 保存：

- 从 IndexedDB 加载出的共享列表。
- 当前筛选和搜索关键词。
- 多个组件可能需要的 selected IDs。
- `confirmDialog` 这类全局 UI overlay。
- Sidebar 折叠状态。

使用 Dexie/IndexedDB 保存：

- Prompts、tags、prompt-tag 关联、versions、model variants。
- 需要事务保证一致性的跨表 mutation。
- 基于索引字段的排序或筛选读取。

使用 React Router URL state 保存：

- 页面身份和实体 ID，例如 `promptId`、`versionId`、`variantId`。

---

## 何时使用全局状态

只有满足以下任一条件时，才把状态提升到 Zustand：

- 多个组件需要读取或更新。
- 状态控制应用外壳行为。
- 状态代表跨页面复用的已加载领域列表。
- 状态是当前组件之外也会使用的筛选或搜索条件。

表单状态默认保持局部。不要把每个输入框都放进 Zustand。

---

## 持久化和事务

所有持久化写入应经过 `src/db/index.ts`。跨表一致性必须用 Dexie transaction：

- 删除 prompt 时同步删除 versions、variants 和 prompt-tag rows。
- 删除 tag 时同步删除 prompt-tag associations。
- 设置 prompt tags 时先删除旧关联，再 bulk-add 新关联。

新 ID 使用 `crypto.randomUUID()`，时间戳使用 `Date.now()`。
归档状态沿用当前 IndexedDB schema 的数字标记，使用 `isArchived: 0` 或
`isArchived: 1`。

---

## 派生状态

视图专属派生状态靠近视图计算，使用 `useMemo`，例如 `PromptList` 按 search query
和选中 tags 过滤。

昂贵或多处复用的派生数据，优先新增 db helper 或 hook helper，不要把循环逻辑复制到
多个组件。

---

## 常见错误

- 不要原地修改 Zustand 数组或对象；使用 `map`、`filter` 和 spread 更新。
- mutation 触及多张表时，不要绕过 db transaction。
- 不要把持久化数据重复写入 localStorage 或 Chrome storage；IndexedDB 是当前事实源。
- URL 已携带实体身份时，不要再用全局 selected state 复制 route params。
