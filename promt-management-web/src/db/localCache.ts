import type {
  ModelVariant,
  Prompt,
  PromptListQuery,
  PromptPage,
  PromptVersion,
  Tag,
  TagWithCount,
} from '../types';
import { DEFAULT_PROMPT_PAGE_SIZE } from './remote';

const DB_NAME = 'promt-management-local-cache';
const DB_VERSION = 1;

const PROMPTS_STORE = 'prompts';
const TAGS_STORE = 'tags';
const VERSIONS_STORE = 'versions';
const VARIANTS_STORE = 'variants';
const METADATA_STORE = 'metadata';
const SYNC_METADATA_KEY = 'sync';

const CACHE_STORES = [
  PROMPTS_STORE,
  TAGS_STORE,
  VERSIONS_STORE,
  VARIANTS_STORE,
  METADATA_STORE,
] as const;

type CacheStoreName = (typeof CACHE_STORES)[number];
type EntityStoreName =
  | typeof PROMPTS_STORE
  | typeof TAGS_STORE
  | typeof VERSIONS_STORE
  | typeof VARIANTS_STORE;

interface MetadataRecord {
  key: string;
}

export interface SyncMetadata extends MetadataRecord {
  key: typeof SYNC_METADATA_KEY;
  lastSyncedAt: number;
  lastSyncedDate: string;
}

export interface CacheSnapshot {
  prompts: Prompt[];
  tags: Tag[];
  versions: PromptVersion[];
  variants: ModelVariant[];
}

let dbPromise: Promise<IDBDatabase> | null = null;

export function isLocalCacheSupported(): boolean {
  return typeof indexedDB !== 'undefined';
}

export async function hasCompletedSync(): Promise<boolean> {
  const metadata = await getSyncMetadata();
  return metadata !== undefined;
}

export async function getSyncMetadata(): Promise<SyncMetadata | undefined> {
  return getRecord<SyncMetadata>(METADATA_STORE, SYNC_METADATA_KEY);
}

export async function replaceCacheSnapshot(
  snapshot: CacheSnapshot,
  metadata: SyncMetadata
): Promise<void> {
  const db = await openCacheDb();
  const transaction = db.transaction([...CACHE_STORES], 'readwrite');

  for (const storeName of CACHE_STORES) {
    transaction.objectStore(storeName).clear();
  }
  putRecords(transaction.objectStore(PROMPTS_STORE), snapshot.prompts);
  putRecords(transaction.objectStore(TAGS_STORE), snapshot.tags);
  putRecords(transaction.objectStore(VERSIONS_STORE), snapshot.versions);
  putRecords(transaction.objectStore(VARIANTS_STORE), snapshot.variants);
  transaction.objectStore(METADATA_STORE).put(metadata);

  await waitForTransaction(transaction);
}

export async function getPromptPageFromCache(
  query: PromptListQuery = {}
): Promise<PromptPage> {
  const requestedPage = query.page ?? 1;
  const requestedSize = query.size ?? DEFAULT_PROMPT_PAGE_SIZE;
  const includeArchived = query.includeArchived ?? false;
  const keyword = query.keyword?.trim().toLowerCase();
  const tagIds = (query.tagIds ?? []).map((tagId) => tagId.trim()).filter(Boolean);

  let records = await getAllPromptsFromCache(includeArchived);
  if (keyword) {
    records = records.filter(
      (prompt) =>
        prompt.title.toLowerCase().includes(keyword) ||
        prompt.description.toLowerCase().includes(keyword)
    );
  }
  if (tagIds.length > 0) {
    records = records.filter((prompt) => {
      const promptTagIds = new Set(prompt.tags.map((tag) => tag.id));
      return tagIds.every((tagId) => promptTagIds.has(tagId));
    });
  }

  const total = records.length;
  const pages = total === 0 ? 0 : Math.ceil(total / requestedSize);
  const start = (requestedPage - 1) * requestedSize;
  return {
    records: records.slice(start, start + requestedSize),
    page: requestedPage,
    size: requestedSize,
    total,
    pages,
    hasPrevious: requestedPage > 1 && pages > 0,
    hasNext: pages > 0 && requestedPage < pages,
  };
}

export async function getAllPromptsFromCache(includeArchived = false): Promise<Prompt[]> {
  const prompts = await getAllRecords<Prompt>(PROMPTS_STORE);
  return prompts
    .filter((prompt) => includeArchived || prompt.isArchived === 0)
    .sort((a, b) => b.updatedAt - a.updatedAt);
}

export function getPromptByIdFromCache(id: string): Promise<Prompt | undefined> {
  return getRecord<Prompt>(PROMPTS_STORE, id);
}

export async function getAllTagsFromCache(): Promise<Tag[]> {
  const tags = await getAllRecords<Tag>(TAGS_STORE);
  return tags.sort((a, b) => a.createdAt - b.createdAt);
}

export async function getAllTagsWithCountFromCache(): Promise<TagWithCount[]> {
  const [tags, prompts] = await Promise.all([
    getAllTagsFromCache(),
    getAllPromptsFromCache(false),
  ]);
  return tags.map((tag) => ({
    ...tag,
    promptCount: prompts.filter((prompt) =>
      prompt.tags.some((promptTag) => promptTag.id === tag.id)
    ).length,
  }));
}

export async function getTagsForPromptFromCache(promptId: string): Promise<Tag[]> {
  const prompt = await getPromptByIdFromCache(promptId);
  return prompt?.tags ?? [];
}

export async function getPromptsForTagFromCache(tagId: string): Promise<Prompt[]> {
  const prompts = await getAllPromptsFromCache(false);
  return prompts.filter((prompt) => prompt.tags.some((tag) => tag.id === tagId));
}

export async function getTagUsageCountFromCache(tagId: string): Promise<number> {
  const prompts = await getPromptsForTagFromCache(tagId);
  return prompts.length;
}

export async function getVersionsForPromptFromCache(
  promptId: string
): Promise<PromptVersion[]> {
  const versions = await getAllByIndex<PromptVersion>(
    VERSIONS_STORE,
    'promptId',
    promptId
  );
  return versions.sort((a, b) => b.versionNumber - a.versionNumber);
}

export async function getLatestVersionFromCache(
  promptId: string
): Promise<PromptVersion | undefined> {
  const versions = await getVersionsForPromptFromCache(promptId);
  return versions[0];
}

export function getVersionByIdFromCache(id: string): Promise<PromptVersion | undefined> {
  return getRecord<PromptVersion>(VERSIONS_STORE, id);
}

export async function getVariantsForPromptFromCache(
  promptId: string
): Promise<ModelVariant[]> {
  const variants = await getAllByIndex<ModelVariant>(VARIANTS_STORE, 'promptId', promptId);
  return variants.sort((a, b) => b.updatedAt - a.updatedAt);
}

export async function getVariantsForVersionFromCache(
  versionId: string
): Promise<ModelVariant[]> {
  const variants = await getAllByIndex<ModelVariant>(
    VARIANTS_STORE,
    'basedOnVersionId',
    versionId
  );
  return variants.sort((a, b) => b.updatedAt - a.updatedAt);
}

export function getVariantByIdFromCache(id: string): Promise<ModelVariant | undefined> {
  return getRecord<ModelVariant>(VARIANTS_STORE, id);
}

export async function upsertPromptSnapshot(
  prompt: Prompt,
  versions: PromptVersion[],
  variants: ModelVariant[]
): Promise<void> {
  const [existingVersions, existingVariants] = await Promise.all([
    getVersionsForPromptFromCache(prompt.id),
    getVariantsForPromptFromCache(prompt.id),
  ]);
  const db = await openCacheDb();
  const transaction = db.transaction(
    [PROMPTS_STORE, VERSIONS_STORE, VARIANTS_STORE],
    'readwrite'
  );

  transaction.objectStore(PROMPTS_STORE).put(prompt);
  for (const version of existingVersions) {
    transaction.objectStore(VERSIONS_STORE).delete(version.id);
  }
  for (const variant of existingVariants) {
    transaction.objectStore(VARIANTS_STORE).delete(variant.id);
  }
  putRecords(transaction.objectStore(VERSIONS_STORE), versions);
  putRecords(transaction.objectStore(VARIANTS_STORE), variants);

  await waitForTransaction(transaction);
}

export async function deletePromptCascadeFromCache(promptId: string): Promise<void> {
  const [versions, variants] = await Promise.all([
    getVersionsForPromptFromCache(promptId),
    getVariantsForPromptFromCache(promptId),
  ]);
  const db = await openCacheDb();
  const transaction = db.transaction(
    [PROMPTS_STORE, VERSIONS_STORE, VARIANTS_STORE],
    'readwrite'
  );

  transaction.objectStore(PROMPTS_STORE).delete(promptId);
  for (const version of versions) {
    transaction.objectStore(VERSIONS_STORE).delete(version.id);
  }
  for (const variant of variants) {
    transaction.objectStore(VARIANTS_STORE).delete(variant.id);
  }

  await waitForTransaction(transaction);
}

export async function replaceTagsInCache(tags: Tag[]): Promise<void> {
  const db = await openCacheDb();
  const transaction = db.transaction(TAGS_STORE, 'readwrite');
  const store = transaction.objectStore(TAGS_STORE);
  store.clear();
  putRecords(store, tags);
  await waitForTransaction(transaction);
}

export async function upsertTagInCache(tag: Tag): Promise<void> {
  const prompts = await getAllRecords<Prompt>(PROMPTS_STORE);
  const db = await openCacheDb();
  const transaction = db.transaction([TAGS_STORE, PROMPTS_STORE], 'readwrite');

  transaction.objectStore(TAGS_STORE).put(tag);
  for (const prompt of prompts) {
    if (prompt.tags.some((promptTag) => promptTag.id === tag.id)) {
      transaction.objectStore(PROMPTS_STORE).put({
        ...prompt,
        tags: prompt.tags.map((promptTag) => (promptTag.id === tag.id ? tag : promptTag)),
      });
    }
  }

  await waitForTransaction(transaction);
}

export async function deleteTagFromCache(tagId: string): Promise<void> {
  const prompts = await getAllRecords<Prompt>(PROMPTS_STORE);
  const db = await openCacheDb();
  const transaction = db.transaction([TAGS_STORE, PROMPTS_STORE], 'readwrite');

  transaction.objectStore(TAGS_STORE).delete(tagId);
  for (const prompt of prompts) {
    if (prompt.tags.some((tag) => tag.id === tagId)) {
      transaction.objectStore(PROMPTS_STORE).put({
        ...prompt,
        tags: prompt.tags.filter((tag) => tag.id !== tagId),
      });
    }
  }

  await waitForTransaction(transaction);
}

export async function upsertVariantInCache(variant: ModelVariant): Promise<void> {
  const db = await openCacheDb();
  const transaction = db.transaction(VARIANTS_STORE, 'readwrite');
  transaction.objectStore(VARIANTS_STORE).put(variant);
  await waitForTransaction(transaction);
}

async function openCacheDb(): Promise<IDBDatabase> {
  if (!isLocalCacheSupported()) {
    throw new Error('当前浏览器环境不支持本地缓存');
  }
  dbPromise ??= new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onerror = () => reject(request.error ?? new Error('打开本地缓存失败'));
    request.onupgradeneeded = () => {
      const db = request.result;
      const transaction = request.transaction;
      if (!transaction) {
        throw new Error('本地缓存升级事务不可用');
      }
      createEntityStore(db, transaction, PROMPTS_STORE);
      createEntityStore(db, transaction, TAGS_STORE);
      const versionStore = createEntityStore(db, transaction, VERSIONS_STORE);
      const variantStore = createEntityStore(db, transaction, VARIANTS_STORE);
      if (!versionStore.indexNames.contains('promptId')) {
        versionStore.createIndex('promptId', 'promptId', { unique: false });
      }
      if (!variantStore.indexNames.contains('promptId')) {
        variantStore.createIndex('promptId', 'promptId', { unique: false });
      }
      if (!variantStore.indexNames.contains('basedOnVersionId')) {
        variantStore.createIndex('basedOnVersionId', 'basedOnVersionId', {
          unique: false,
        });
      }
      if (!db.objectStoreNames.contains(METADATA_STORE)) {
        db.createObjectStore(METADATA_STORE, { keyPath: 'key' });
      }
    };
    request.onsuccess = () => resolve(request.result);
  });
  return dbPromise;
}

function createEntityStore(
  db: IDBDatabase,
  transaction: IDBTransaction,
  storeName: EntityStoreName
): IDBObjectStore {
  if (db.objectStoreNames.contains(storeName)) {
    return transaction.objectStore(storeName);
  }
  return db.createObjectStore(storeName, { keyPath: 'id' });
}

function getRecord<T>(storeName: CacheStoreName, key: IDBValidKey): Promise<T | undefined> {
  return withStore<T | undefined>(storeName, (store) =>
    store.get(key) as IDBRequest<T | undefined>
  );
}

function getAllRecords<T>(storeName: CacheStoreName): Promise<T[]> {
  return withStore<T[]>(storeName, (store) => store.getAll() as IDBRequest<T[]>);
}

function getAllByIndex<T>(
  storeName: CacheStoreName,
  indexName: string,
  key: IDBValidKey
): Promise<T[]> {
  return withStore<T[]>(storeName, (store) =>
    store.index(indexName).getAll(key) as IDBRequest<T[]>
  );
}

async function withStore<T>(
  storeName: CacheStoreName,
  createRequest: (store: IDBObjectStore) => IDBRequest<T>
): Promise<T> {
  const db = await openCacheDb();
  const transaction = db.transaction(storeName, 'readonly');
  const result = await waitForRequest(createRequest(transaction.objectStore(storeName)));
  await waitForTransaction(transaction);
  return result;
}

function putRecords<T>(store: IDBObjectStore, records: T[]): void {
  for (const record of records) {
    store.put(record);
  }
}

function waitForRequest<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('本地缓存读取失败'));
  });
}

function waitForTransaction(transaction: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    transaction.oncomplete = () => resolve();
    transaction.onerror = () =>
      reject(transaction.error ?? new Error('本地缓存事务失败'));
    transaction.onabort = () =>
      reject(transaction.error ?? new Error('本地缓存事务已中止'));
  });
}
