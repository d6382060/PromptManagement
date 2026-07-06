# promt-management-web 本地数据同步优化

## Goal

优化 `promt-management-web` 的首次渲染体验：页面默认从本地缓存读取提示词数据，避免每次打开都等待后端数据库请求；在首次打开、用户手动点击同步、以及每天首次有网络时，将后端 MySQL 数据同步到浏览器本地副本。

## What I Already Know

- 用户希望改为“数据库与本地同步”的架构。
- 第一次打开需要进行一次同步。
- 页面增加同步按钮，用户可以手动同步。
- 有网络时，每天第一次打开都自动同步一次。
- 默认读取本地数据，减少页面等待加载时间。
- 前端是 Vite + React + TypeScript Chrome 扩展，源码位于 `promt-management-web/src`。
- 当前数据流是 `组件 -> hooks -> Zustand store -> src/db -> src/api/client.ts -> Spring Boot API -> MySQL`。
- 当前 hooks 在挂载时直接请求后端：`usePrompts`、`useTags`、`useVersions`、`useVariants`。
- 当前后端没有专用同步接口，只有分页提示词、标签、按 prompt 拉版本/变体等接口。
- 后端 `GET /api/prompts` 最大分页大小为 `100`，前端全量同步需要分页拉取。
- 当前 `getAllPrompts()` 实际只取第一页 20 条，不能直接作为全量同步来源。

## Assumptions

- 本地副本使用 IndexedDB，而不是 `localStorage` 或 `chrome.storage` 保存提示词全文数据。
- 后端 MySQL 仍是事实源；前端写操作仍先写后端，成功后更新或刷新本地缓存。
- “每天第一次”按用户本机日期判断，记录最近一次成功同步的本地日期。
- “有网络”先用 `navigator.onLine` 做轻量判断，真实同步仍以 API 调用成功为准。

## Requirements

- 新增本地缓存层，保存 prompts、tags、prompt versions、model variants 和同步元信息。
- 页面读取默认走本地缓存；缓存可用时不阻塞首屏渲染。
- 本地无缓存时触发首次同步，并显示初始化加载状态。
- 有缓存且当天未同步过时，如果检测到在线，打开侧边栏后自动在后台同步一次。
- 新增手动同步按钮，展示同步中、成功时间、失败反馈等状态。
- 手动同步成功后，当前列表、详情、标签、版本、变体数据应刷新到最新缓存。
- 提示词分页、搜索、标签筛选优先基于本地缓存完成。
- 创建、编辑、删除 prompt/tag/version/variant 后，后端成功才更新本地缓存和 store。
- MVP 明确只做在线写入；无网络或后端不可用时，新增、编辑、删除应失败并提示，不进入本地离线队列。
- 后端不可用或同步失败时，不清空本地缓存；页面继续展示最近一次缓存数据。
- Popup 最近提示词列表也应优先读取本地缓存。
- Background 右键保存仍以远端写入为准；成功后应尽量刷新或更新本地缓存。

## Acceptance Criteria

- [ ] 首次安装或无缓存时，打开页面会执行一次同步并落入本地缓存。
- [ ] 已有缓存时，打开页面先展示本地数据，不等待后端接口返回。
- [ ] 有网络且当天未成功同步过时，打开页面会自动后台同步一次。
- [ ] 同一天重复打开不会重复自动同步，除非用户手动点击同步。
- [ ] 点击同步按钮会强制从后端刷新本地缓存，并刷新当前 UI。
- [ ] 同步失败时展示错误反馈，保留并继续使用旧缓存。
- [ ] 搜索、标签筛选和分页在本地缓存数据上工作。
- [ ] 新增、编辑、删除成功后，本地缓存不会留下明显陈旧数据。
- [ ] 无网络或后端不可用时，写操作不会写入本地离线队列。
- [ ] `npm run typecheck` 通过。
- [ ] `npm run lint` 通过。

## Definition of Done

- Tests added or updated where current project tooling allows；若缺少测试基础设施，至少补充聚焦人工验证说明。
- TypeScript 类型检查通过。
- Oxlint 通过。
- 行为变更记录在任务文件中。
- 若形成新的前端缓存约定，评估是否更新 `.trellis/spec/frontend`。

## Technical Approach

推荐方案：新增 IndexedDB 本地缓存层，保留 `src/db/index.ts` 作为领域数据门面。

```text
React UI
  -> hooks
  -> Zustand store
  -> src/db/index.ts        # cache-first facade
      ├── local cache       # IndexedDB
      ├── remote API        # existing HTTP API
      └── sync coordinator  # first/manual/daily sync
  -> Spring Boot API
  -> MySQL
```

实现方向：

- 抽出远端 API 访问函数，避免本地缓存逻辑和 HTTP 细节混在一个文件里。
- 新增 IndexedDB helper，封装打开数据库、对象仓库、事务、读写、清空替换。
- 同步时分页拉取全部 active prompts，使用后端最大 `size=100` 循环读取。
- 同步时拉取 tags，并按 prompt 拉取 versions / variants。
- 同步成功后用一个写事务替换本地快照，再更新 sync metadata。
- `getPromptPage()` 改为优先读本地并在本地执行 keyword/tag/page 过滤。
- detail、version、variant、export 相关读取优先走本地缓存；本地缺失时可回退远端。
- mutation 仍请求远端；成功后更新本地缓存，必要时触发局部或全量同步。
- 新增 sync hook/store 管理 `isSyncing`、`lastSyncedAt`、`lastError` 和手动同步动作。
- Header 增加同步按钮，使用 `lucide-react` 图标并复用中文文案。

## Decision (ADR-lite)

**Context**: 当前每次打开页面都直接请求后端，导致首屏等待明显。提示词、版本和变体是结构化数据，并且 Chrome 扩展有 popup、sidepanel、background 多入口。

**Decision**: 使用 IndexedDB 做结构化本地读缓存；MySQL/后端 API 继续作为事实源；MVP 不做离线写入队列。用户已确认选择“本地读缓存 + 在线写入”。

**Consequences**:

- 首屏读取会明显更快，已有缓存时无需等待后端。
- 同步实现需要处理分页、快照替换、失败保留旧数据和 UI 状态。
- MVP 不支持离线新增/编辑/删除，避免冲突合并和写入队列复杂度。
- 未来数据量变大时，可能需要后端提供批量 `/sync` 接口减少 N+1 拉取。

## Out of Scope

- 离线新增、编辑、删除以及恢复联网后的写入队列。
- 多设备冲突合并。
- 后端新增专用同步接口。
- 数据库结构变更。
- 引入 React Query / SWR。
- 引入 Dexie/idb 等 IndexedDB 第三方库，除非实现中证明原生封装成本过高。

## Implementation Plan

- PR1: 新增本地缓存与同步基础设施，包括 IndexedDB helper、远端 API 拆分、同步 metadata。
- PR2: 将 `src/db/index.ts` 改为 cache-first 门面，并接入 prompts/tags/versions/variants 读取。
- PR3: 更新 hooks、Header 同步按钮、popup/background 入口，完善失败反馈和验证。

## Research References

- `research/browser-storage.md` — IndexedDB / Web Storage / Chrome storage 官方资料对比。

## Technical Notes

- 读取过 `.trellis/spec/frontend/index.md`、`state-management.md`、`hook-guidelines.md`、`type-safety.md`、`directory-structure.md`、`quality-guidelines.md`、`component-guidelines.md`。
- 读取过 `.trellis/spec/guides/cross-layer-thinking-guide.md`。
- 读取过 `.trellis/spec/backend/prompt-api-contract.md` 和现有后端 Controller/Service。
- 重点代码入口：
  - `promt-management-web/src/db/index.ts`
  - `promt-management-web/src/hooks/usePrompts.ts`
  - `promt-management-web/src/hooks/useTags.ts`
  - `promt-management-web/src/hooks/useVersions.ts`
  - `promt-management-web/src/hooks/useVariants.ts`
  - `promt-management-web/src/components/layout/Header.tsx`
  - `promt-management-web/src/popup/App.tsx`
  - `promt-management-web/src/background/index.ts`

## Implementation Result

- 新增 `src/db/localCache.ts`，使用原生 IndexedDB 保存 prompts、tags、versions、variants 和同步元数据。
- 新增 `src/db/remote.ts`，把后端 API 访问从 `src/db/index.ts` 拆出。
- `src/db/index.ts` 改为 cache-first 门面：已有缓存时默认本地读取；无缓存且在线时触发同步；写操作仍先写后端，成功后更新本地缓存。
- 全量同步按后端分页拉取所有 prompt，包括归档数据，再由本地查询按 `includeArchived` 过滤。
- 新增 `useLocalSync` 和 `syncStore`，管理同步中、上次同步时间、错误和 revision。
- Header 新增手动同步按钮；MainLayout 挂载时执行首次/每日一次自动同步。
- prompts、tags、versions、variants 相关 hooks 和详情页监听同步 revision，同步成功后自动重读本地缓存。
- 更新 `.trellis/spec/frontend/state-management.md`，记录 IndexedDB 读缓存的实现边界。

## Verification

- `npm run typecheck` 通过。
- `npm run lint` 通过。
- `npm run build` 通过；仅保留 Vite chunk size warning，未阻断构建。
- `git diff --check` 通过；仅出现 Git 的 LF/CRLF 换行提示。
