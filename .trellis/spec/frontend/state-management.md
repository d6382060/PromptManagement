# 状态管理

> 本项目状态的分层和使用规则。

---

## 概览

应用以 Spring Boot 后端 API 和 MySQL 为持久化事实源。Zustand store 保存 UI 状态、
已加载列表、选择状态和轻量客户端筛选。组件用 React local state 保存表单字段和临时
UI 状态。

主链路：

```text
组件局部状态
  -> 自定义 hook
  -> Zustand store 保存已加载/派生 UI 状态
  -> src/db 领域数据函数
  -> src/db/localCache.ts 读取 IndexedDB 缓存
  -> src/db/remote.ts
  -> src/api/client.ts
  -> Spring Boot API
  -> MySQL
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

- 从后端 API 加载出的共享列表。
- 当前筛选和搜索关键词。
- 多个组件可能需要的 selected IDs。
- `confirmDialog` 这类全局 UI overlay。
- Sidebar 折叠状态。

使用后端 API / MySQL 保存：

- Prompts、tags、prompt-tag 关联、versions、model variants。
- 需要事务保证一致性的跨表 mutation 由后端服务层处理。
- 基于索引字段的排序或筛选读取。

使用 IndexedDB 保存：

- 仅保存 `prompts`、`tags`、`versions`、`variants` 的本地读缓存和同步元数据。
- 本地缓存用于首屏读取和离线/弱网展示，不是业务事实源。
- 所有写入仍必须先经过后端 API；远端成功后才允许更新本地缓存。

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

所有持久化写入应经过 `src/db/index.ts`。跨表一致性由后端事务保证：

- 删除 prompt 时后端同步删除 versions、variants 和 prompt-tag rows。
- 删除 tag 时后端同步删除 prompt-tag associations。
- 设置 prompt tags 时通过 prompt update API 替换标签集合。

新 ID 和持久化时间戳由后端生成。归档状态沿用数字标记，使用 `isArchived: 0` 或
`isArchived: 1`。

## Scenario: IndexedDB 本地读缓存同步

### 1. Scope / Trigger

- Trigger: 前端需要避免每次打开都等待后端全量读取。
- Scope: `src/db/index.ts` 作为 cache-first 门面，`src/db/localCache.ts` 只封装
  IndexedDB，`src/db/remote.ts` 只封装后端 API。

### 2. Signatures

```ts
syncLocalCache(): Promise<SyncMetadata>
syncIfNeededToday(): Promise<SyncMetadata | undefined>
hasCompletedSync(): Promise<boolean>
getSyncMetadata(): Promise<SyncMetadata | undefined>
```

### 3. Contracts

- `SyncMetadata.lastSyncedAt`: 毫秒时间戳。
- `SyncMetadata.lastSyncedDate`: 本地日期 key，格式为 `YYYY-MM-DD`。
- 每天首次有网络时自动同步一次；用户也可以通过 Header 同步按钮手动触发。
- 首次没有本地缓存时，读函数可以触发一次远端同步；同步中必须复用同一个 promise，
  避免 StrictMode 或多组件初始化造成并发全量请求。
- CRUD mutation 不支持离线队列；离线或远端失败时应向调用方抛错，由组件显示失败。

### 4. Validation & Error Matrix

- IndexedDB 不可用 -> 读函数回退远端读取，写函数仍走远端 API。
- 离线且已有缓存 -> 直接读取本地缓存，不阻塞首屏。
- 离线且无缓存 -> 返回空列表或 `undefined`，不要伪造远端数据。
- 远端同步失败 -> 保留旧缓存，向同步 UI 暴露错误。
- 远端写入成功但缓存更新失败 -> 写入结果视为成功，记录 warning，下一次同步修复缓存。

### 5. Good/Base/Bad Cases

- Good: `getPromptPage` 默认读本地缓存，Header 手动同步后通过 sync revision 让 hooks
  重读缓存。
- Base: 首次打开无缓存且在线时执行一次全量同步，之后读本地数据。
- Bad: 组件绕过 `src/db/index.ts` 直接 `fetch` 后端，或把离线修改先写入 IndexedDB
  假装成功。

### 6. Tests Required

- 必须运行 `npm run typecheck` 和 `npm run lint`。
- 修改扩展入口、同步入口或打包链路时运行 `npm run build`。
- 人工验证点：有缓存时首屏不显示长时间全局 loading；手动同步按钮有 loading/成功/失败
  状态；同步成功后列表、详情、标签计数会刷新。

### 7. Wrong vs Correct

```ts
// Wrong: 组件直接读取远端，导致每次打开都等待数据库/API。
await apiClient.get('/api/prompts');

// Correct: 组件通过 hook -> src/db/index.ts 读取 cache-first 门面。
await promptDb.getPromptPage(query);
```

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
- 不要把持久化数据写入 localStorage 或 Chrome storage 作为第二事实源；IndexedDB 只能
  作为 `src/db/localCache.ts` 管理的读缓存。
- URL 已携带实体身份时，不要再用全局 selected state 复制 route params。
