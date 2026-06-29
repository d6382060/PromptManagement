# Scaffold Prompt Management API

## Goal

Create the backend project for prompt management using Spring Boot, MySQL, and MyBatis Plus. The backend should match the existing frontend requirements, validate or redesign the database schema from `promt-management-api/1.md`, and provide runnable API foundations for the frontend.

## What I already know

* `promt-management-web` is the frontend project.
* `promt-management-api` is currently empty except for the database design document `promt-management-api/1.md`.
* The requested backend stack is MySQL + MyBatis Plus + Spring Boot.
* The database design must be reviewed against frontend needs before implementation.
* The frontend is a Chrome extension using React, Vite, TypeScript, Dexie, Zustand, and IndexedDB.
* The frontend has no HTTP API client yet; current data operations call `promt-management-web/src/db/index.ts` directly.
* The frontend's real data model is `Prompt`, `PromptVersion`, `ModelVariant`, `Tag`, and `PromptTag`.
* Creating a prompt currently creates the prompt, assigns tags, and creates the first version in one logical operation.
* Prompt details need tags, version count, versions, variants, latest version lookup, export data, and hard delete behavior.
* Tags need color and usage count; `1.md` only includes tag name.
* Versions need `contentMd`, `changeLog`, auto-incrementing `versionNumber`, and deletion that removes variants based on the deleted version.
* Model variants need `promptId`, `basedOnVersionId`, `modelName`, `contentMd`, `createdAt`, and `updatedAt`.

## Assumptions

* The backend should be implemented inside `promt-management-api`.
* The backend should expose APIs that match the current frontend domain model even if frontend migration to HTTP is handled later.
* If the database design in `1.md` does not support frontend behavior cleanly, the backend implementation should use a revised schema and document the reasons.
* IDs can remain string UUIDs to preserve frontend compatibility and reduce migration friction from IndexedDB.
* API date fields should be epoch milliseconds to match the current frontend TypeScript contracts unless the frontend is explicitly migrated to ISO datetime strings.

## Open Questions

* Final confirmation from the user before implementation starts.

## Requirements

* Inspect `promt-management-api/1.md`.
* Inspect `promt-management-web` to derive pages, entities, API calls, and data contracts.
* Review the database design for correctness, maintainability, and fit with frontend behavior.
* Scaffold a Spring Boot backend with MySQL and MyBatis Plus.
* Implement backend modules and APIs needed by the current frontend MVP.
* Use a revised schema centered on prompt management: prompts, tags, prompt_tags, prompt_versions, and model_variants.
* Preserve transactional behavior for compound operations, especially prompt creation and tag replacement.
* Provide service-layer validation for required title/content/model fields and referential integrity.
* Implement the first backend as a single-user API with no login, no authentication, and no `user_id` ownership columns.
* Keep MVP limited to the current frontend core model: Prompt, PromptVersion, ModelVariant, Tag, and PromptTag.
* Keep API response field naming aligned with the frontend TypeScript fields: `createdAt`, `updatedAt`, `contentMd`, `basedOnVersionId`, etc.
* Use UUID string IDs and epoch millisecond timestamps to match the current IndexedDB contracts.
* Enforce one model variant per model per base version.
* Provide a database design document explaining why `1.md` was revised.

## Acceptance Criteria

* [ ] Backend project can compile and run with the selected Java/Spring Boot toolchain.
* [ ] MySQL schema is documented and aligned with implemented entities.
* [ ] MyBatis Plus mapper/entity/service/controller structure exists for MVP entities.
* [ ] Current frontend API needs are covered or explicitly documented as out of scope.
* [ ] Tests or focused verification commands validate core backend behavior.
* [ ] Database review records why the original `document` schema was changed.
* [ ] Prompt create API creates prompt + tags + first version consistently.
* [ ] Version number creation is safe under normal concurrent use.
* [ ] Deleting prompts/versions/tags/variants leaves no orphaned relation data.
* [ ] API response wrapper and error format are consistent across controllers.
* [ ] Project includes runnable local configuration examples without committing real secrets.

## Definition of Done (team quality bar)

* Tests added/updated where appropriate.
* Static checks/build commands pass or known blockers are documented.
* Database design decisions are recorded.
* Rollout/rollback considerations are noted if schema changes are risky.

## Out of Scope (explicit)

* Production deployment configuration unless required by the existing project.
* External OAuth/SSO integrations unless the frontend already requires them for MVP.
* Login, authentication, authorization, and multi-user ownership.
* Folder/document upload design from `1.md`.
* Backend import/export APIs from `1.md`.
* Frontend migration from Dexie to backend APIs unless explicitly included after scope confirmation.
* MySQL FullText / Elasticsearch search unless selected for the MVP.

## Decision (ADR-lite)

**Context**: The current frontend is a local-first Chrome extension backed by IndexedDB and has no user/session model. Adding users now would expand schema, API, validation, and frontend migration scope before the core backend exists.

**Decision**: MVP backend is single-user and unauthenticated.

**Consequences**: The first implementation is faster and aligns with current frontend behavior. Future multi-user support will require adding user ownership columns, authentication middleware, and data migration.

## Technical Approach

### Backend Stack

* Spring Boot 3.x Maven project in `promt-management-api`.
* Java target: stable LTS baseline, preferably Java 17 or 21.
* MyBatis Plus for CRUD mapper/service foundations.
* MySQL Connector/J for runtime database access.
* Bean Validation for request validation.

### Database Tables

* `prompts`: prompt metadata, archived flag, timestamps.
* `tags`: tag name, color, created timestamp.
* `prompt_tags`: many-to-many relation with a unique `(prompt_id, tag_id)`.
* `prompt_versions`: prompt version content, change log, and unique `(prompt_id, version_number)`.
* `model_variants`: model-specific content based on a version, with unique `(based_on_version_id, model_name)`.

### API Scope

* Prompt APIs: list/search, detail, create with first version, update metadata/tags, delete.
* Tag APIs: list, create, update, delete, usage count/list with count.
* Version APIs: list by prompt, detail, latest, create next version, delete.
* Variant APIs: list by prompt or base version, detail, create, update content, delete.
* Health API for local smoke checks.

### Original Database Design Review

`1.md` is directionally useful for storing text in MySQL `LONGTEXT`, but it models a generic document library. The current frontend already has a narrower prompt-management domain:

* `document` would collapse prompts, versions, and variants into one vague abstraction.
* `tag` lacks `color`, which the UI requires.
* `document_version` does not model model-specific variants.
* `folder`, upload, export, and full-text search are not in the current frontend MVP.

Decision: implement a prompt-domain schema now and leave the document-library model as a future expansion.

## Technical Notes

* Trellis task created at `.trellis/tasks/06-29-scaffold-prompt-management-api`.
* Read `promt-management-api/1.md`: good high-level storage principle, but too generic for current frontend and misses tag color, prompt versions, variants, export shape, and prompt-tag behavior.
* Read frontend data contract files: `src/types/*.ts`, `src/db/index.ts`, hooks, main prompt/version/variant/tag components, and root `README.md`.
* Relevant thinking guide: `.trellis/spec/guides/cross-layer-thinking-guide.md`.
* No backend package specs exist yet; Trellis currently lists only frontend specs.
* Local toolchain: Java 23.0.2 and Maven 3.9.9 are available. The backend should still target a stable Spring Boot baseline such as Java 17 or 21.
