CREATE DATABASE IF NOT EXISTS promt_management
    DEFAULT CHARACTER SET utf8mb4
    DEFAULT COLLATE utf8mb4_unicode_ci;

USE promt_management;

CREATE TABLE IF NOT EXISTS prompts
(
    id          VARCHAR(36)  NOT NULL COMMENT 'UUID string, aligned with frontend id contract',
    title       VARCHAR(255) NOT NULL COMMENT 'Prompt title',
    description VARCHAR(1000) NOT NULL DEFAULT '' COMMENT 'Prompt description',
    is_archived TINYINT      NOT NULL DEFAULT 0 COMMENT '0 active, 1 archived',
    created_at  BIGINT       NOT NULL COMMENT 'Epoch milliseconds',
    updated_at  BIGINT       NOT NULL COMMENT 'Epoch milliseconds',
    PRIMARY KEY (id),
    KEY idx_prompts_archived_updated (is_archived, updated_at),
    KEY idx_prompts_updated (updated_at)
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COLLATE = utf8mb4_unicode_ci
  COMMENT = 'Prompt metadata';

CREATE TABLE IF NOT EXISTS tags
(
    id         VARCHAR(36) NOT NULL COMMENT 'UUID string',
    name       VARCHAR(50) NOT NULL COMMENT 'Unique tag name',
    color      VARCHAR(20) NOT NULL COMMENT 'UI color such as #3B82F6',
    created_at BIGINT      NOT NULL COMMENT 'Epoch milliseconds',
    PRIMARY KEY (id),
    UNIQUE KEY uk_tags_name (name),
    KEY idx_tags_created (created_at)
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COLLATE = utf8mb4_unicode_ci
  COMMENT = 'Prompt tags';

CREATE TABLE IF NOT EXISTS prompt_tags
(
    id        VARCHAR(36) NOT NULL COMMENT 'UUID string',
    prompt_id VARCHAR(36) NOT NULL COMMENT 'Prompt id',
    tag_id    VARCHAR(36) NOT NULL COMMENT 'Tag id',
    PRIMARY KEY (id),
    UNIQUE KEY uk_prompt_tags_prompt_tag (prompt_id, tag_id),
    KEY idx_prompt_tags_prompt (prompt_id),
    KEY idx_prompt_tags_tag (tag_id),
    CONSTRAINT fk_prompt_tags_prompt FOREIGN KEY (prompt_id) REFERENCES prompts (id),
    CONSTRAINT fk_prompt_tags_tag FOREIGN KEY (tag_id) REFERENCES tags (id)
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COLLATE = utf8mb4_unicode_ci
  COMMENT = 'Many-to-many relation between prompts and tags';

CREATE TABLE IF NOT EXISTS prompt_versions
(
    id             VARCHAR(36) NOT NULL COMMENT 'UUID string',
    prompt_id      VARCHAR(36) NOT NULL COMMENT 'Prompt id',
    version_number INT         NOT NULL COMMENT 'Version number, starts at 1 per prompt',
    content_md     LONGTEXT    NOT NULL COMMENT 'Markdown content',
    change_log     VARCHAR(500) NOT NULL DEFAULT '' COMMENT 'Version change log',
    created_at     BIGINT      NOT NULL COMMENT 'Epoch milliseconds',
    PRIMARY KEY (id),
    UNIQUE KEY uk_prompt_versions_prompt_number (prompt_id, version_number),
    KEY idx_prompt_versions_prompt_created (prompt_id, created_at),
    CONSTRAINT fk_prompt_versions_prompt FOREIGN KEY (prompt_id) REFERENCES prompts (id)
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COLLATE = utf8mb4_unicode_ci
  COMMENT = 'General prompt versions';

CREATE TABLE IF NOT EXISTS model_variants
(
    id                  VARCHAR(36) NOT NULL COMMENT 'UUID string',
    prompt_id           VARCHAR(36) NOT NULL COMMENT 'Prompt id',
    based_on_version_id VARCHAR(36) NOT NULL COMMENT 'Base prompt version id',
    model_name          VARCHAR(100) NOT NULL COMMENT 'Model registry id from frontend',
    content_md          LONGTEXT     NOT NULL COMMENT 'Model-specific Markdown content',
    created_at          BIGINT       NOT NULL COMMENT 'Epoch milliseconds',
    updated_at          BIGINT       NOT NULL COMMENT 'Epoch milliseconds',
    PRIMARY KEY (id),
    UNIQUE KEY uk_model_variants_version_model (based_on_version_id, model_name),
    KEY idx_model_variants_prompt_updated (prompt_id, updated_at),
    KEY idx_model_variants_version (based_on_version_id),
    CONSTRAINT fk_model_variants_prompt FOREIGN KEY (prompt_id) REFERENCES prompts (id),
    CONSTRAINT fk_model_variants_version FOREIGN KEY (based_on_version_id) REFERENCES prompt_versions (id)
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COLLATE = utf8mb4_unicode_ci
  COMMENT = 'Model-specific optimized variants based on prompt versions';
