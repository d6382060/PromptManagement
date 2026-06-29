# Prompt Management API 数据库设计

## 结论

第一版后端不采用 `1.md` 中的通用 `document` 模型，而是采用当前前端已经落地的提示词领域模型：

```text
prompts ──< prompt_versions
   │              │
   │              └──< model_variants
   │
   └──< prompt_tags >── tags
```

## 为什么调整 `1.md`

`1.md` 的方向适合“通用文档库”，但当前前端是“提示词管理器”。直接套用 `document` 会带来这些问题：

* `document` 无法自然表达通用版本和模型变体之间的关系。
* `tag` 缺少前端需要的 `color` 字段。
* `document_version` 只有内容历史，不能表达“基于某个版本创建某个模型优化版”。
* `folder`、上传、导出、全文检索当前前端没有页面和 HTTP 调用，第一版做进去会扩大范围。

因此第一版后端先做稳定的提示词核心模型，后续如果要扩展为通用文档库，再新增文档/文件夹模型或迁移抽象。

## 设计原则

* ID 使用 UUID 字符串，对齐前端 IndexedDB 契约。
* 时间字段使用 epoch milliseconds，对齐前端 `createdAt` / `updatedAt` 数字时间戳。
* Markdown 内容使用 MySQL `LONGTEXT`。
* 业务唯一性由数据库约束兜底：
  * 标签名唯一。
  * 同一个提示词下版本号唯一。
  * 同一个基础版本下同一个模型只能有一个变体。
  * 同一个提示词和标签不能重复关联。
* 创建新版本时在事务内对对应 `prompts` 行执行 `FOR UPDATE` 锁定，再计算下一个 `version_number`。
* 外键只做引用约束，不使用级联删除；删除顺序由服务层事务控制，避免误删。

## 表说明

### prompts

提示词元数据，不直接保存版本正文。

核心字段：

* `title`: 标题。
* `description`: 简介。
* `is_archived`: 预留归档状态，当前删除接口仍按前端行为执行硬删除。
* `created_at` / `updated_at`: 毫秒时间戳。

### prompt_versions

通用提示词版本，`version_number` 在同一个 `prompt_id` 下从 1 递增。

核心字段：

* `content_md`: Markdown 正文。
* `change_log`: 变更说明。

### model_variants

面向具体模型的优化版本，必须基于某个 `prompt_versions.id`。

核心字段：

* `based_on_version_id`: 基础版本。
* `model_name`: 前端 `MODEL_REGISTRY` 中的模型 id。
* `content_md`: 模型优化后的 Markdown 正文。

### tags / prompt_tags

标签和提示词多对多关系。`tags.color` 是前端标签视觉展示的必要字段。

## 当前不做

* 登录、鉴权、多用户 `user_id`。
* 文件夹和通用文档模型。
* 后端导入/导出 API。
* MySQL FullText / Elasticsearch。
* 前端从 Dexie 迁移到 HTTP API。
