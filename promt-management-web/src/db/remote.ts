import { apiRequest, isNotFoundError } from '../api/client';
import type {
  ModelVariant,
  Prompt,
  PromptListQuery,
  PromptPage,
  PromptVersion,
  Tag,
  TagWithCount,
} from '../types';

interface CreatedIdResponse {
  id: string;
}

export interface CreatePromptPayload {
  title: string;
  description: string;
  isArchived?: number;
  tagIds?: string[];
  firstVersionContent: string;
  firstVersionChangeLog?: string;
}

export interface UpdatePromptPayload {
  title?: string;
  description?: string;
  tagIds?: string[];
  isArchived?: number;
}

export type CreateVersionPayload = Pick<PromptVersion, 'promptId' | 'contentMd' | 'changeLog'> &
  Partial<Pick<PromptVersion, 'versionNumber'>>;

export type CreateVariantPayload = Omit<ModelVariant, 'id' | 'createdAt' | 'updatedAt'>;

export type UpdateVariantPayload = Partial<Pick<ModelVariant, 'contentMd'>>;

export const DEFAULT_PROMPT_PAGE_SIZE = 20;
export const MAX_PROMPT_PAGE_SIZE = 100;

export async function getPromptPage(query: PromptListQuery = {}): Promise<PromptPage> {
  const requestedPage = query.page ?? 1;
  const requestedSize = query.size ?? DEFAULT_PROMPT_PAGE_SIZE;
  const params = new URLSearchParams({
    includeArchived: String(query.includeArchived ?? false),
    page: String(requestedPage),
    size: String(requestedSize),
  });

  const keyword = query.keyword?.trim();
  if (keyword) {
    params.set('keyword', keyword);
  }
  for (const tagId of query.tagIds ?? []) {
    if (tagId.trim()) {
      params.append('tagIds', tagId.trim());
    }
  }

  const response = await apiRequest<PromptPage | Prompt[]>(`/prompts?${params.toString()}`);
  return normalizePromptPage(response, requestedPage, requestedSize);
}

export async function getAllPrompts(includeArchived = false): Promise<Prompt[]> {
  const records: Prompt[] = [];
  let page = 1;

  while (true) {
    const result = await getPromptPage({
      includeArchived,
      page,
      size: MAX_PROMPT_PAGE_SIZE,
    });
    records.push(...result.records);
    if (!result.hasNext || page >= result.pages) {
      return records;
    }
    page += 1;
  }
}

export async function getPromptById(id: string): Promise<Prompt | undefined> {
  try {
    const prompt = await apiRequest<Prompt>(`/prompts/${encodeURIComponent(id)}`);
    return normalizePromptSummary(prompt);
  } catch (error) {
    if (isNotFoundError(error)) return undefined;
    throw error;
  }
}

export async function createPrompt(prompt: CreatePromptPayload): Promise<string> {
  const response = await apiRequest<CreatedIdResponse>('/prompts', {
    method: 'POST',
    body: {
      title: prompt.title,
      description: prompt.description,
      tagIds: prompt.tagIds || [],
      firstVersionContent: prompt.firstVersionContent,
      firstVersionChangeLog: prompt.firstVersionChangeLog,
    },
  });
  return response.id;
}

export async function updatePrompt(
  id: string,
  updates: UpdatePromptPayload
): Promise<void> {
  await apiRequest<void>(`/prompts/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: updates,
  });
}

export async function deletePrompt(id: string): Promise<void> {
  await apiRequest<void>(`/prompts/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}

export async function searchPrompts(query: string): Promise<Prompt[]> {
  const page = await getPromptPage({ includeArchived: false, keyword: query });
  return page.records;
}

export async function getAllTags(): Promise<Tag[]> {
  return apiRequest<Tag[]>('/tags');
}

export async function getAllTagsWithCount(): Promise<TagWithCount[]> {
  return apiRequest<TagWithCount[]>('/tags/with-count');
}

export async function createTag(tag: Omit<Tag, 'id' | 'createdAt'>): Promise<string> {
  const response = await apiRequest<CreatedIdResponse>('/tags', {
    method: 'POST',
    body: tag,
  });
  return response.id;
}

export async function updateTag(
  id: string,
  updates: Partial<Pick<Tag, 'name' | 'color'>>
): Promise<void> {
  await apiRequest<void>(`/tags/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: updates,
  });
}

export async function deleteTag(id: string): Promise<void> {
  await apiRequest<void>(`/tags/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}

export async function getTagsForPrompt(promptId: string): Promise<Tag[]> {
  return apiRequest<Tag[]>(`/prompts/${encodeURIComponent(promptId)}/tags`);
}

export async function getPromptsForTag(tagId: string): Promise<Prompt[]> {
  const page = await getPromptPage({ includeArchived: false, tagIds: [tagId] });
  return page.records;
}

export async function setPromptTags(promptId: string, tagIds: string[]): Promise<void> {
  await updatePrompt(promptId, { tagIds });
}

export async function getTagUsageCount(tagId: string): Promise<number> {
  const tags = await getAllTagsWithCount();
  return tags.find((tag) => tag.id === tagId)?.promptCount || 0;
}

export async function getVersionsForPrompt(promptId: string): Promise<PromptVersion[]> {
  return apiRequest<PromptVersion[]>(`/prompts/${encodeURIComponent(promptId)}/versions`);
}

export async function getLatestVersion(promptId: string): Promise<PromptVersion | undefined> {
  try {
    return await apiRequest<PromptVersion>(
      `/prompts/${encodeURIComponent(promptId)}/versions/latest`
    );
  } catch (error) {
    if (isNotFoundError(error)) return undefined;
    throw error;
  }
}

export async function getVersionById(id: string): Promise<PromptVersion | undefined> {
  try {
    return await apiRequest<PromptVersion>(`/versions/${encodeURIComponent(id)}`);
  } catch (error) {
    if (isNotFoundError(error)) return undefined;
    throw error;
  }
}

export async function createVersion(version: CreateVersionPayload): Promise<string> {
  const response = await apiRequest<CreatedIdResponse>(
    `/prompts/${encodeURIComponent(version.promptId)}/versions`,
    {
      method: 'POST',
      body: {
        contentMd: version.contentMd,
        changeLog: version.changeLog,
      },
    }
  );
  return response.id;
}

export async function deleteVersion(id: string): Promise<void> {
  await apiRequest<void>(`/versions/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}

export async function getVersionCount(promptId: string): Promise<number> {
  const versions = await getVersionsForPrompt(promptId);
  return versions.length;
}

export async function getVariantsForPrompt(promptId: string): Promise<ModelVariant[]> {
  return apiRequest<ModelVariant[]>(`/prompts/${encodeURIComponent(promptId)}/variants`);
}

export async function getVariantsForVersion(versionId: string): Promise<ModelVariant[]> {
  const version = await getVersionById(versionId);
  if (!version) return [];
  const params = new URLSearchParams({ basedOnVersionId: versionId });
  return apiRequest<ModelVariant[]>(
    `/prompts/${encodeURIComponent(version.promptId)}/variants?${params.toString()}`
  );
}

export async function getVariantById(id: string): Promise<ModelVariant | undefined> {
  try {
    return await apiRequest<ModelVariant>(`/variants/${encodeURIComponent(id)}`);
  } catch (error) {
    if (isNotFoundError(error)) return undefined;
    throw error;
  }
}

export async function createVariant(variant: CreateVariantPayload): Promise<string> {
  const response = await apiRequest<CreatedIdResponse>(
    `/prompts/${encodeURIComponent(variant.promptId)}/variants`,
    {
      method: 'POST',
      body: {
        basedOnVersionId: variant.basedOnVersionId,
        modelName: variant.modelName,
        contentMd: variant.contentMd,
      },
    }
  );
  return response.id;
}

export async function updateVariant(
  id: string,
  updates: UpdateVariantPayload
): Promise<void> {
  await apiRequest<void>(`/variants/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: {
      contentMd: updates.contentMd,
    },
  });
}

export async function deleteVariant(id: string): Promise<void> {
  await apiRequest<void>(`/variants/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}

function normalizePromptPage(
  response: PromptPage | Prompt[],
  requestedPage: number,
  requestedSize: number
): PromptPage {
  if (Array.isArray(response)) {
    const allRecords = response.map(normalizePromptSummary);
    const pages = allRecords.length === 0 ? 0 : Math.ceil(allRecords.length / requestedSize);
    const start = (requestedPage - 1) * requestedSize;
    const records = allRecords.slice(start, start + requestedSize);
    return {
      records,
      page: requestedPage,
      size: requestedSize,
      total: allRecords.length,
      pages,
      hasPrevious: requestedPage > 1 && pages > 0,
      hasNext: pages > 0 && requestedPage < pages,
    };
  }

  const records = Array.isArray(response.records)
    ? response.records.map(normalizePromptSummary)
    : [];
  return {
    records,
    page: response.page ?? requestedPage,
    size: response.size ?? requestedSize,
    total: response.total ?? records.length,
    pages: response.pages ?? (records.length === 0 ? 0 : Math.ceil(records.length / requestedSize)),
    hasPrevious: response.hasPrevious ?? false,
    hasNext: response.hasNext ?? false,
  };
}

function normalizePromptSummary(prompt: Prompt): Prompt {
  return {
    ...prompt,
    tags: Array.isArray(prompt.tags) ? prompt.tags : [],
    versionCount: prompt.versionCount ?? 0,
    variantCount: prompt.variantCount ?? 0,
  };
}
