import Dexie from 'dexie';
import type { Prompt, PromptVersion, ModelVariant, Tag, PromptTag } from '../types';
import { DB_NAME } from './schema';

class PromptDatabase extends Dexie {
  prompts!: Dexie.Table<Prompt, string>;
  tags!: Dexie.Table<Tag, string>;
  promptTags!: Dexie.Table<PromptTag, string>;
  promptVersions!: Dexie.Table<PromptVersion, string>;
  modelVariants!: Dexie.Table<ModelVariant, string>;

  constructor() {
    super(DB_NAME);

    this.version(1).stores({
      prompts: 'id, createdAt, updatedAt, isArchived',
      tags: 'id, &name, createdAt',
      promptTags: 'id, promptId, tagId, [promptId+tagId]',
      promptVersions: 'id, promptId, versionNumber, [promptId+versionNumber], createdAt',
      modelVariants: 'id, promptId, basedOnVersionId, modelName, createdAt',
    });
  }
}

export const db = new PromptDatabase();

// --- Prompt CRUD ---

export async function getAllPrompts(includeArchived = false): Promise<Prompt[]> {
  const collection = includeArchived
    ? db.prompts.orderBy('updatedAt')
    : db.prompts.where('isArchived').equals(0);
  return collection.reverse().toArray();
}

export async function getPromptById(id: string): Promise<Prompt | undefined> {
  return db.prompts.get(id);
}

export async function createPrompt(
  prompt: Omit<Prompt, 'id' | 'createdAt' | 'updatedAt'>
): Promise<string> {
  const id = crypto.randomUUID();
  const now = Date.now();
  await db.prompts.add({
    ...prompt,
    id,
    createdAt: now,
    updatedAt: now,
  });
  return id;
}

export async function updatePrompt(
  id: string,
  updates: Partial<Pick<Prompt, 'title' | 'description' | 'isArchived'>>
): Promise<void> {
  await db.prompts.update(id, {
    ...updates,
    updatedAt: Date.now(),
  });
}

export async function deletePrompt(id: string): Promise<void> {
  await db.transaction('rw', db.prompts, db.promptVersions, db.modelVariants, db.promptTags, async () => {
    await db.promptVersions.where('promptId').equals(id).delete();
    await db.modelVariants.where('promptId').equals(id).delete();
    await db.promptTags.where('promptId').equals(id).delete();
    await db.prompts.delete(id);
  });
}

export async function searchPrompts(query: string): Promise<Prompt[]> {
  const lower = query.toLowerCase();
  return db.prompts
    .filter(
      (p) =>
        !p.isArchived &&
        (p.title.toLowerCase().includes(lower) ||
          p.description.toLowerCase().includes(lower))
    )
    .toArray();
}

// --- Tag CRUD ---

export async function getAllTags(): Promise<Tag[]> {
  return db.tags.orderBy('createdAt').toArray();
}

export async function createTag(tag: Omit<Tag, 'id' | 'createdAt'>): Promise<string> {
  const id = crypto.randomUUID();
  await db.tags.add({
    ...tag,
    id,
    createdAt: Date.now(),
  });
  return id;
}

export async function updateTag(id: string, updates: Partial<Pick<Tag, 'name' | 'color'>>): Promise<void> {
  await db.tags.update(id, updates);
}

export async function deleteTag(id: string): Promise<void> {
  await db.transaction('rw', db.tags, db.promptTags, async () => {
    await db.promptTags.where('tagId').equals(id).delete();
    await db.tags.delete(id);
  });
}

// --- PromptTag CRUD ---

export async function getTagsForPrompt(promptId: string): Promise<Tag[]> {
  const ptRows = await db.promptTags.where('promptId').equals(promptId).toArray();
  if (ptRows.length === 0) return [];
  const tagIds = ptRows.map((pt) => pt.tagId);
  return db.tags.where('id').anyOf(tagIds).toArray();
}

export async function getPromptsForTag(tagId: string): Promise<Prompt[]> {
  const ptRows = await db.promptTags.where('tagId').equals(tagId).toArray();
  if (ptRows.length === 0) return [];
  const promptIds = ptRows.map((pt) => pt.promptId);
  return db.prompts.where('id').anyOf(promptIds).filter((p) => !p.isArchived).toArray();
}

export async function setPromptTags(promptId: string, tagIds: string[]): Promise<void> {
  await db.transaction('rw', db.promptTags, async () => {
    await db.promptTags.where('promptId').equals(promptId).delete();
    const rows: PromptTag[] = tagIds.map((tagId) => ({
      id: crypto.randomUUID(),
      promptId,
      tagId,
    }));
    await db.promptTags.bulkAdd(rows);
  });
}

export async function getTagUsageCount(tagId: string): Promise<number> {
  const ptRows = await db.promptTags.where('tagId').equals(tagId).toArray();
  if (ptRows.length === 0) return 0;
  const promptIds = ptRows.map((pt) => pt.promptId);
  const prompts = await db.prompts.where('id').anyOf(promptIds).toArray();
  return prompts.filter((p) => !p.isArchived).length;
}

// --- PromptVersion CRUD ---

export async function getVersionsForPrompt(promptId: string): Promise<PromptVersion[]> {
  return db.promptVersions
    .where('promptId')
    .equals(promptId)
    .reverse()
    .sortBy('versionNumber');
}

export async function getLatestVersion(promptId: string): Promise<PromptVersion | undefined> {
  return db.promptVersions
    .where('promptId')
    .equals(promptId)
    .reverse()
    .first();
}

export async function getVersionById(id: string): Promise<PromptVersion | undefined> {
  return db.promptVersions.get(id);
}

export async function getNextVersionNumber(promptId: string): Promise<number> {
  const count = await db.promptVersions.where('promptId').equals(promptId).count();
  return count + 1;
}

export async function createVersion(version: Omit<PromptVersion, 'id' | 'createdAt'>): Promise<string> {
  const id = crypto.randomUUID();
  await db.promptVersions.add({
    ...version,
    id,
    createdAt: Date.now(),
  });
  return id;
}

export async function deleteVersion(id: string): Promise<void> {
  await db.transaction('rw', db.promptVersions, db.modelVariants, async () => {
    await db.modelVariants.where('basedOnVersionId').equals(id).delete();
    await db.promptVersions.delete(id);
  });
}

export async function getVersionCount(promptId: string): Promise<number> {
  return db.promptVersions.where('promptId').equals(promptId).count();
}

// --- ModelVariant CRUD ---

export async function getVariantsForPrompt(promptId: string): Promise<ModelVariant[]> {
  return db.modelVariants
    .where('promptId')
    .equals(promptId)
    .reverse()
    .sortBy('updatedAt');
}

export async function getVariantsForVersion(versionId: string): Promise<ModelVariant[]> {
  return db.modelVariants
    .where('basedOnVersionId')
    .equals(versionId)
    .toArray();
}

export async function getVariantById(id: string): Promise<ModelVariant | undefined> {
  return db.modelVariants.get(id);
}

export async function createVariant(variant: Omit<ModelVariant, 'id' | 'createdAt' | 'updatedAt'>): Promise<string> {
  const id = crypto.randomUUID();
  const now = Date.now();
  await db.modelVariants.add({
    ...variant,
    id,
    createdAt: now,
    updatedAt: now,
  });
  return id;
}

export async function updateVariant(
  id: string,
  updates: Partial<Pick<ModelVariant, 'contentMd'>>
): Promise<void> {
  await db.modelVariants.update(id, {
    ...updates,
    updatedAt: Date.now(),
  });
}

export async function deleteVariant(id: string): Promise<void> {
  await db.modelVariants.delete(id);
}
