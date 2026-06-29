# Migrate Frontend Storage To Backend API

## Goal

将 `promt-management-web` 前端从浏览器本地 IndexedDB/Dexie 存储迁移到刚完成的 `promt-management-api` 后端 API，让提示词、标签、版本和模型变体数据持久化到 MySQL，而不是浏览器本地存储。同时更新项目 README，说明前后端联调和存储方式变化。

## What I already know

* 用户要求“新开始一个任务”，将前端本地数据库存储替换为后端 API。
* 后端已在上一任务完成并提交，核心 API 覆盖 `Prompt / PromptVersion / ModelVariant / Tag / PromptTag`。
* 后端 API 使用统一响应：`{ code, message, data, timestamp }`。
* 前端当前使用 Dexie，核心文件是 `promt-management-web/src/db/index.ts`。
* 前端上层 hooks 和组件大量从 `../db` 或 `../../db` 导入函数。
* 直接使用 Dexie 实例的调用点包括：
  * `src/background/index.ts`
  * `src/popup/App.tsx`
  * `src/utils/export.ts`
  * `src/hooks/*.ts`
  * 部分 prompt/version/variant 组件
* 根目录 `README.md` 目前仍描述为“离线优先，IndexedDB 本地存储”。
* `promt-management-web/README.md` 当前不存在；用户说的 README 需要更新根目录 README，必要时可不新建前端 README。

## Assumptions

* 前端默认连接本地后端 `http://localhost:8080/api`，并允许通过 Vite 环境变量覆盖。
* 本次迁移以“后端为唯一数据源”为目标，不保留 IndexedDB 写入路径。
* 现有 IndexedDB 历史数据自动迁移到 MySQL 暂不做，除非用户明确要求。
* 前端仍保持现有 TypeScript 类型字段：`createdAt`、`updatedAt`、`contentMd`、`basedOnVersionId`。

## Open Questions

* None.

## Requirements

* 新增或改造前端 API client，封装后端统一响应和错误处理。
* 将 `src/db/index.ts` 对外暴露的业务函数改为调用后端 API，尽量保持现有函数签名，降低组件改动。
* 后端 API 是唯一数据源；旧 IndexedDB 数据不自动迁移，离线 fallback 不保留。
* 移除前端运行时对 Dexie 数据表的直接依赖，尤其是 `background`、`popup` 和 `utils/export`。
* 创建提示词时调用后端的“prompt + tags + first version”组合接口。
* 创建版本时由后端分配 `versionNumber`，前端不再本地计算下一个版本号。
* 标签使用统计改为调用 `/api/tags/with-count` 或后端聚合接口。
* 导出功能改为通过后端 API 拉取 prompt、tags、versions、variants 后组装导出数据。
* README 更新为 MySQL 后端存储、前后端启动步骤和环境变量说明。

## Acceptance Criteria

* [x] 前端不再在业务路径中写入 IndexedDB/Dexie。
* [x] 创建、编辑、删除提示词可通过后端 API 持久化到 MySQL。
* [x] 标签列表、标签使用统计、提示词标签关联通过后端读取。
* [x] 版本创建、查询、删除通过后端 API 完成。
* [x] 模型变体创建、编辑、查询、删除通过后端 API 完成。
* [x] Popup 快速捕获和 background 右键保存改为调用后端 API。
* [x] 导出 JSON/Markdown 能从后端数据组装。
* [x] `npm run typecheck` 通过。
* [x] 可用时运行 `npm run lint`，若项目既有 lint 基线失败需记录。
* [x] README 不再声明所有数据仅存储在本地 IndexedDB。

## Definition of Done

* 测试或静态检查已执行并记录结果。
* README 已更新。
* 前端和后端 API 契约一致。
* 不引入真实密钥或生产环境地址。
* 若存在无法覆盖的运行时验证，明确说明原因。

## Verification

* `promt-management-web`: `npm run typecheck` passed.
* `promt-management-web`: `npm run lint` passed.
* `promt-management-web`: `npm run build` passed; Vite reports only the existing large chunk warning.
* `promt-management-api`: `mvn test` passed, 3 tests run, 0 failures.

## Out of Scope

* 登录、鉴权、多用户。
* 后端新增复杂接口，除非前端迁移发现现有 API 明显缺口。
* IndexedDB 历史数据自动迁移到 MySQL。
* 离线优先能力和离线队列。
* 后端导入/导出文件下载接口。

## Technical Approach

* 保留 `src/db/index.ts` 作为“数据访问门面”，但内部从 Dexie 改为 HTTP API。
* 新增 `src/api/client.ts` 或相近模块，统一处理 base URL、`fetch`、响应解包和错误消息。
* 必要时新增 `src/api/promptApi.ts` 等分层文件，但避免过度拆分。
* 将直接使用 `db.prompts/db.promptVersions/...` 的代码改为调用门面函数。
* 使用 `VITE_API_BASE_URL` 作为 API base URL，默认 `http://localhost:8080/api`。

## Decision (ADR-lite)

**Context**: 前端现有组件已经围绕 `src/db/index.ts` 的业务函数组织，直接大规模改组件会扩大风险。

**Decision**: 保留 `src/db/index.ts` 的多数函数名作为兼容数据访问层，内部实现迁移到 HTTP API；同时移除对外导出的 Dexie 实例使用。

**Consequences**: 组件改动较小，迁移风险低。`src/db` 目录名称短期会保留但语义从“本地数据库”变为“数据访问层”，后续可再重命名为 `api` 或 `data`。

## Scope Confirmation

用户已确认本次按“后端 API 作为唯一数据源”实现：

* 不保留 IndexedDB 写入路径。
* 不做旧 IndexedDB 数据自动迁移。
* 不保留离线 fallback。
* 请求失败时直接暴露后端连接或业务错误。

## Technical Notes

* 需要读取 `.trellis/spec/frontend/*` 和 `.trellis/spec/backend/prompt-api-contract.md`。
* 后端 API 参考：
  * `GET /api/prompts`
  * `POST /api/prompts`
  * `PUT /api/prompts/{id}`
  * `DELETE /api/prompts/{id}`
  * `GET /api/prompts/{id}/tags`
  * `GET /api/prompts/{id}/versions`
  * `POST /api/prompts/{id}/versions`
  * `GET /api/versions/{id}`
  * `DELETE /api/versions/{id}`
  * `GET /api/prompts/{id}/variants`
  * `POST /api/prompts/{id}/variants`
  * `GET /api/variants/{id}`
  * `PUT /api/variants/{id}`
  * `DELETE /api/variants/{id}`
  * `GET /api/tags`
  * `GET /api/tags/with-count`
  * `POST /api/tags`
  * `PUT /api/tags/{id}`
  * `DELETE /api/tags/{id}`
* 已检查 `src/db/index.ts`、`src/hooks/usePrompts.ts`、`src/hooks/useTags.ts`、`src/hooks/useVersions.ts`、`src/hooks/useVariants.ts`、`src/background/index.ts`、`src/popup/App.tsx`、`src/utils/export.ts`、根 `README.md`。
