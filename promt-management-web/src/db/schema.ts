import type { Prompt, PromptVersion, ModelVariant, Tag, PromptTag } from '../types';

export interface PromptDB {
  prompts: Prompt;
  tags: Tag;
  promptTags: PromptTag;
  promptVersions: PromptVersion;
  modelVariants: ModelVariant;
}

export const DB_NAME = 'prompt-manager';
export const DB_VERSION = 1;

export const TABLE_NAMES = {
  prompts: 'prompts',
  tags: 'tags',
  promptTags: 'promptTags',
  promptVersions: 'promptVersions',
  modelVariants: 'modelVariants',
} as const;
