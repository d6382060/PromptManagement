# 优化提示词列表接口聚合与分页

## Goal

优化提示词列表的数据加载方式，解决列表页大量请求 `tags`、`versions`、`variants` 的问题。列表需要的标签和数量信息由后端批量查询并组装返回；版本和变体详情只在进入提示词详情相关页面时按需拉取。

## What I already know

* 用户重新打包验证后，前端请求已不再循环，但列表页仍发起大量 `tags / versions / variants` 请求。
* 当前后端 `GET /api/prompts` 返回 `List<PromptResponse>`，但服务层对每个提示词单独查询标签、版本数、变体数，存在 N+1 查询。
* 当前前端 `PromptList` 还会遍历列表，对每个提示词调用 `getTagsForPrompt`、`getVersionCount`、`getVariantsForPrompt`。
* 后端 `PromptResponse` 已包含 `tags`、`versionCount`、`variantCount` 字段，适合作为列表卡片数据源。

## Requirements

* `GET /api/prompts` 改为分页接口，支持 `page`、`size`、`includeArchived`、`keyword`、`tagIds` 查询参数。
* `GET /api/prompts` 返回分页结构，列表项仍使用 `PromptResponse`，且每条记录包含后端批量组装好的 `tags`、`versionCount`、`variantCount`。
* 后端列表实现不能对每条提示词逐个查询标签、版本、变体；必须基于当前页提示词 ID 批量查询关联数据后组装。
* 前端列表页直接使用 `PromptResponse.tags`、`versionCount`、`variantCount` 渲染和筛选，不再为每条提示词并发请求 `tags / versions / variants`。
* 版本列表 `GET /api/prompts/{id}/versions` 与变体列表 `GET /api/prompts/{id}/variants` 保持详情页按需拉取，不在提示词列表页预加载。
* 搜索和标签筛选需要继续可用。

## Acceptance Criteria

* [ ] 打开提示词列表页时，不再按每个提示词触发 `/tags`、`/versions`、`/variants` 子请求。
* [ ] 提示词列表卡片仍能展示标签、版本数量、变体数量。
* [ ] 搜索关键词筛选仍能返回正确列表。
* [ ] 标签筛选仍按“包含所有选中标签”返回正确列表。
* [ ] 进入提示词详情页后，版本列表和变体列表才按需调用对应接口。
* [ ] 后端单元测试覆盖分页返回和批量组装标签/数量。
* [ ] 前端类型检查通过。
* [ ] 后端测试通过。

## Definition of Done

* 测试新增或更新到覆盖关键行为。
* 后端 Maven 测试通过，前端 TypeScript 检查通过。
* API 契约文档同步更新分页接口形状。
* 不引入无关重构，不保留旧的前端逐条列表请求逻辑。

## Technical Approach

* 新增通用分页响应 DTO，例如 `PageResponse<T>`。
* `PromptController.listPrompts` 接收 `page`、`size`，返回 `PageResponse<PromptResponse>`。
* `PromptService.listPrompts` 使用 MyBatis Plus 分页查询提示词主体，再对当前页 ID 批量查询：
  * `prompt_tags + tags` 组装 `Map<promptId, List<TagResponse>>`
  * `prompt_versions` 按 `prompt_id` 分组计数
  * `model_variants` 按 `prompt_id` 分组计数
* 标签筛选保持“包含所有选中标签”的语义；实现上先确定符合标签条件的提示词 ID，再进入分页查询。
* 前端 `getAllPrompts` 解包分页响应的 `records`；`PromptList` 移除逐条补充请求。

## Decision (ADR-lite)

**Context**: 前端列表页不应该为每条提示词额外请求标签、版本和变体详情；列表所需的是轻量摘要数据。

**Decision**: 后端列表接口改为分页聚合接口，统一返回卡片摘要字段；版本和变体详情接口继续保留，用于详情页懒加载。

**Consequences**: 列表页请求数量稳定为少量请求，后端承担列表摘要组装；客户端分页响应类型需要同步更新。

## Out of Scope

* 不新增鉴权、多用户隔离或服务端全文检索。
* 不改版本/变体详情接口的数据结构。
* 不做 UI 大改版。
* 不执行生产数据库迁移或生产 API 请求。

## Technical Notes

* 后端规范：`.trellis/spec/backend/prompt-api-contract.md`
* 前端规范：`.trellis/spec/frontend/hook-guidelines.md`、`.trellis/spec/frontend/state-management.md`、`.trellis/spec/frontend/type-safety.md`
* 关键代码：
  * `promt-management-api/src/main/java/com/promtmanagement/api/controller/PromptController.java`
  * `promt-management-api/src/main/java/com/promtmanagement/api/service/PromptService.java`
  * `promt-management-web/src/db/index.ts`
  * `promt-management-web/src/components/prompts/PromptList.tsx`
