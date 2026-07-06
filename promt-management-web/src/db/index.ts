import * as localCache from './localCache';
import * as remoteDb from './remote';
import type {
  ModelVariant,
  Prompt,
  PromptListQuery,
  PromptPage,
  PromptVersion,
  Tag,
  TagWithCount,
} from '../types';
import type {
  SyncMetadata,
} from './localCache';
import type {
  CreatePromptPayload,
  CreateVariantPayload,
  CreateVersionPayload,
  UpdatePromptPayload,
  UpdateVariantPayload,
} from './remote';

export type { SyncMetadata } from './localCache';

let activeSyncPromise: Promise<SyncMetadata> | null = null;

export function canAttemptRemoteSync(): boolean {
  return typeof navigator === 'undefined' || navigator.onLine;
}

export function getLocalDateKey(timestamp = Date.now()): string {
  const date = new Date(timestamp);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getSyncMetadata(): Promise<SyncMetadata | undefined> {
  return localCache.getSyncMetadata();
}

export function hasCompletedSync(): Promise<boolean> {
  return localCache.hasCompletedSync();
}

export async function syncLocalCache(): Promise<SyncMetadata> {
  activeSyncPromise ??= performSync().finally(() => {
    activeSyncPromise = null;
  });
  return activeSyncPromise;
}

export async function syncIfNeededToday(): Promise<SyncMetadata | undefined> {
  if (!canAttemptRemoteSync()) {
    return localCache.getSyncMetadata();
  }

  const metadata = await localCache.getSyncMetadata();
  if (metadata?.lastSyncedDate === getLocalDateKey()) {
    return metadata;
  }
  return syncLocalCache();
}

export async function getPromptPage(query: PromptListQuery = {}): Promise<PromptPage> {
  if (await canReadFromCache()) {
    return localCache.getPromptPageFromCache(query);
  }

  if (canAttemptRemoteSync()) {
    try {
      await syncLocalCache();
      return localCache.getPromptPageFromCache(query);
    } catch {
      return remoteDb.getPromptPage(query);
    }
  }

  return localCache.getPromptPageFromCache(query);
}

export async function getAllPrompts(includeArchived = false): Promise<Prompt[]> {
  if (await canReadFromCache()) {
    return localCache.getAllPromptsFromCache(includeArchived);
  }
  return remoteDb.getAllPrompts(includeArchived);
}

export async function getPromptById(id: string): Promise<Prompt | undefined> {
  if (await canReadFromCache()) {
    const cached = await localCache.getPromptByIdFromCache(id);
    if (cached) return cached;
  }
  if (!canAttemptRemoteSync()) return undefined;
  return remoteDb.getPromptById(id);
}

export async function createPrompt(prompt: CreatePromptPayload): Promise<string> {
  const id = await remoteDb.createPrompt(prompt);
  await updateCacheAfterMutation(() => refreshPromptSnapshot(id));
  return id;
}

export async function updatePrompt(
  id: string,
  updates: UpdatePromptPayload
): Promise<void> {
  await remoteDb.updatePrompt(id, updates);
  await updateCacheAfterMutation(() => refreshPromptSnapshot(id));
}

export async function deletePrompt(id: string): Promise<void> {
  await remoteDb.deletePrompt(id);
  await updateCacheAfterMutation(() => localCache.deletePromptCascadeFromCache(id));
}

export async function searchPrompts(query: string): Promise<Prompt[]> {
  const page = await getPromptPage({ includeArchived: false, keyword: query });
  return page.records;
}

export async function getAllTags(): Promise<Tag[]> {
  if (await canReadFromCache()) {
    return localCache.getAllTagsFromCache();
  }
  return remoteDb.getAllTags();
}

export async function getAllTagsWithCount(): Promise<TagWithCount[]> {
  if (await canReadFromCache()) {
    return localCache.getAllTagsWithCountFromCache();
  }
  return remoteDb.getAllTagsWithCount();
}

export async function createTag(tag: Omit<Tag, 'id' | 'createdAt'>): Promise<string> {
  const id = await remoteDb.createTag(tag);
  await updateCacheAfterMutation(async () => {
    const tags = await remoteDb.getAllTags();
    await localCache.replaceTagsInCache(tags);
  });
  return id;
}

export async function updateTag(
  id: string,
  updates: Partial<Pick<Tag, 'name' | 'color'>>
): Promise<void> {
  await remoteDb.updateTag(id, updates);
  await updateCacheAfterMutation(async () => {
    const tags = await remoteDb.getAllTags();
    const tag = tags.find((item) => item.id === id);
    if (tag) {
      await localCache.upsertTagInCache(tag);
    }
  });
}

export async function deleteTag(id: string): Promise<void> {
  await remoteDb.deleteTag(id);
  await updateCacheAfterMutation(() => localCache.deleteTagFromCache(id));
}

export async function getTagsForPrompt(promptId: string): Promise<Tag[]> {
  if (await canReadFromCache()) {
    return localCache.getTagsForPromptFromCache(promptId);
  }
  return remoteDb.getTagsForPrompt(promptId);
}

export async function getPromptsForTag(tagId: string): Promise<Prompt[]> {
  if (await canReadFromCache()) {
    return localCache.getPromptsForTagFromCache(tagId);
  }
  return remoteDb.getPromptsForTag(tagId);
}

export async function setPromptTags(promptId: string, tagIds: string[]): Promise<void> {
  await updatePrompt(promptId, { tagIds });
}

export async function getTagUsageCount(tagId: string): Promise<number> {
  if (await canReadFromCache()) {
    return localCache.getTagUsageCountFromCache(tagId);
  }
  return remoteDb.getTagUsageCount(tagId);
}

export async function getVersionsForPrompt(promptId: string): Promise<PromptVersion[]> {
  if (await canReadFromCache()) {
    return localCache.getVersionsForPromptFromCache(promptId);
  }
  return remoteDb.getVersionsForPrompt(promptId);
}

export async function getLatestVersion(
  promptId: string
): Promise<PromptVersion | undefined> {
  if (await canReadFromCache()) {
    const cached = await localCache.getLatestVersionFromCache(promptId);
    if (cached) return cached;
  }
  if (!canAttemptRemoteSync()) return undefined;
  return remoteDb.getLatestVersion(promptId);
}

export async function getVersionById(id: string): Promise<PromptVersion | undefined> {
  if (await canReadFromCache()) {
    const cached = await localCache.getVersionByIdFromCache(id);
    if (cached) return cached;
  }
  if (!canAttemptRemoteSync()) return undefined;
  return remoteDb.getVersionById(id);
}

export async function createVersion(version: CreateVersionPayload): Promise<string> {
  const id = await remoteDb.createVersion(version);
  await updateCacheAfterMutation(() => refreshPromptSnapshot(version.promptId));
  return id;
}

export async function deleteVersion(id: string): Promise<void> {
  const version = await getVersionById(id);
  await remoteDb.deleteVersion(id);
  if (version) {
    await updateCacheAfterMutation(() => refreshPromptSnapshot(version.promptId));
  }
}

export async function getVersionCount(promptId: string): Promise<number> {
  const versions = await getVersionsForPrompt(promptId);
  return versions.length;
}

export async function getVariantsForPrompt(promptId: string): Promise<ModelVariant[]> {
  if (await canReadFromCache()) {
    return localCache.getVariantsForPromptFromCache(promptId);
  }
  return remoteDb.getVariantsForPrompt(promptId);
}

export async function getVariantsForVersion(versionId: string): Promise<ModelVariant[]> {
  if (await canReadFromCache()) {
    return localCache.getVariantsForVersionFromCache(versionId);
  }
  return remoteDb.getVariantsForVersion(versionId);
}

export async function getVariantById(id: string): Promise<ModelVariant | undefined> {
  if (await canReadFromCache()) {
    const cached = await localCache.getVariantByIdFromCache(id);
    if (cached) return cached;
  }
  if (!canAttemptRemoteSync()) return undefined;
  return remoteDb.getVariantById(id);
}

export async function createVariant(variant: CreateVariantPayload): Promise<string> {
  const id = await remoteDb.createVariant(variant);
  await updateCacheAfterMutation(() => refreshPromptSnapshot(variant.promptId));
  return id;
}

export async function updateVariant(
  id: string,
  updates: UpdateVariantPayload
): Promise<void> {
  await remoteDb.updateVariant(id, updates);
  await updateCacheAfterMutation(async () => {
    const variant = await remoteDb.getVariantById(id);
    if (variant) {
      await localCache.upsertVariantInCache(variant);
    }
  });
}

export async function deleteVariant(id: string): Promise<void> {
  const variant = await getVariantById(id);
  await remoteDb.deleteVariant(id);
  if (variant) {
    await updateCacheAfterMutation(() => refreshPromptSnapshot(variant.promptId));
  }
}

async function performSync(): Promise<SyncMetadata> {
  const [prompts, tags] = await Promise.all([
    remoteDb.getAllPrompts(true),
    remoteDb.getAllTags(),
  ]);
  const promptChildren = await Promise.all(
    prompts.map(async (prompt) => {
      const [versions, variants] = await Promise.all([
        remoteDb.getVersionsForPrompt(prompt.id),
        remoteDb.getVariantsForPrompt(prompt.id),
      ]);
      return { versions, variants };
    })
  );
  const versions = promptChildren.flatMap((item) => item.versions);
  const variants = promptChildren.flatMap((item) => item.variants);
  const now = Date.now();
  const metadata: SyncMetadata = {
    key: 'sync',
    lastSyncedAt: now,
    lastSyncedDate: getLocalDateKey(now),
  };

  await localCache.replaceCacheSnapshot(
    {
      prompts,
      tags,
      versions,
      variants,
    },
    metadata
  );
  return metadata;
}

async function refreshPromptSnapshot(promptId: string): Promise<void> {
  const prompt = await remoteDb.getPromptById(promptId);
  if (!prompt) {
    await localCache.deletePromptCascadeFromCache(promptId);
    return;
  }
  const [versions, variants] = await Promise.all([
    remoteDb.getVersionsForPrompt(promptId),
    remoteDb.getVariantsForPrompt(promptId),
  ]);
  await localCache.upsertPromptSnapshot(prompt, versions, variants);
}

async function canReadFromCache(): Promise<boolean> {
  try {
    return await localCache.hasCompletedSync();
  } catch {
    return false;
  }
}

async function updateCacheAfterMutation(updateCache: () => Promise<void>): Promise<void> {
  if (!(await canReadFromCache())) {
    return;
  }
  try {
    await updateCache();
  } catch (error) {
    console.warn('Failed to update local prompt cache after remote mutation:', error);
  }
}
