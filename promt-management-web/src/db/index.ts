import { apiRequest, isNotFoundError } from '../api/client';
import type { Prompt, PromptVersion, ModelVariant, Tag, TagWithCount } from '../types';

interface CreatedIdResponse {
  id: string;
}

interface CreatePromptPayload {
  title: string;
  description: string;
  isArchived?: number;
  tagIds?: string[];
  firstVersionContent: string;
  firstVersionChangeLog?: string;
}

interface UpdatePromptPayload {
  title?: string;
  description?: string;
  tagIds?: string[];
  isArchived?: number;
}

type CreateVersionPayload = Pick<PromptVersion, 'promptId' | 'contentMd' | 'changeLog'> &
  Partial<Pick<PromptVersion, 'versionNumber'>>;

type CreateVariantPayload = Omit<ModelVariant, 'id' | 'createdAt' | 'updatedAt'>;

type UpdateVariantPayload = Partial<Pick<ModelVariant, 'contentMd'>>;

// --- Prompt CRUD ---

export async function getAllPrompts(includeArchived = false): Promise<Prompt[]> {
  return apiRequest<Prompt[]>(`/prompts?includeArchived=${String(includeArchived)}`);
}

export async function getPromptById(id: string): Promise<Prompt | undefined> {
  try {
    return await apiRequest<Prompt>(`/prompts/${encodeURIComponent(id)}`);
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
  const params = new URLSearchParams({
    includeArchived: 'false',
    keyword: query,
  });
  return apiRequest<Prompt[]>(`/prompts?${params.toString()}`);
}

// --- Tag CRUD ---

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

// --- PromptTag helpers ---

export async function getTagsForPrompt(promptId: string): Promise<Tag[]> {
  return apiRequest<Tag[]>(`/prompts/${encodeURIComponent(promptId)}/tags`);
}

export async function getPromptsForTag(tagId: string): Promise<Prompt[]> {
  const params = new URLSearchParams({
    includeArchived: 'false',
    tagIds: tagId,
  });
  return apiRequest<Prompt[]>(`/prompts?${params.toString()}`);
}

export async function setPromptTags(promptId: string, tagIds: string[]): Promise<void> {
  await updatePrompt(promptId, { tagIds });
}

export async function getTagUsageCount(tagId: string): Promise<number> {
  const tags = await getAllTagsWithCount();
  return tags.find((tag) => tag.id === tagId)?.promptCount || 0;
}

// --- PromptVersion CRUD ---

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

// --- ModelVariant CRUD ---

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
