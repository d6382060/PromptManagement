import { useEffect, useCallback } from 'react';
import { usePromptStore, useSyncStore } from '../store';
import * as promptDb from '../db';
import type { CreatePromptInput, UpdatePromptInput } from '../types';

export function usePrompts() {
  const prompts = usePromptStore((state) => state.prompts);
  const searchQuery = usePromptStore((state) => state.searchQuery);
  const filterTagIds = usePromptStore((state) => state.filterTagIds);
  const page = usePromptStore((state) => state.page);
  const pageSize = usePromptStore((state) => state.pageSize);
  const total = usePromptStore((state) => state.total);
  const totalPages = usePromptStore((state) => state.totalPages);
  const isLoading = usePromptStore((state) => state.isLoading);
  const setPromptPage = usePromptStore((state) => state.setPromptPage);
  const removePrompt = usePromptStore((state) => state.removePrompt);
  const setPage = usePromptStore((state) => state.setPage);
  const setPageSize = usePromptStore((state) => state.setPageSize);
  const setLoading = usePromptStore((state) => state.setLoading);
  const syncRevision = useSyncStore((state) => state.revision);

  const loadPrompts = useCallback(async () => {
    const hasCache = await promptDb.hasCompletedSync().catch(() => false);
    if (!hasCache) {
      setLoading(true);
    }
    try {
      const result = await promptDb.getPromptPage({
        includeArchived: false,
        keyword: searchQuery,
        tagIds: filterTagIds,
        page,
        size: pageSize,
      });
      setPromptPage(result.records, result.total, result.pages, result.page);
    } finally {
      setLoading(false);
    }
  }, [searchQuery, filterTagIds, page, pageSize, setPromptPage, setLoading]);

  useEffect(() => {
    loadPrompts();
  }, [loadPrompts, syncRevision]);

  const createPromptWithVersion = useCallback(
    async (input: CreatePromptInput): Promise<string> => {
      const promptId = await promptDb.createPrompt({
        title: input.title,
        description: input.description,
        isArchived: 0,
        tagIds: input.tagIds,
        firstVersionContent: input.firstVersionContent,
        firstVersionChangeLog: input.firstVersionChangeLog || '初始版本',
      });

      await loadPrompts();
      return promptId;
    },
    [loadPrompts]
  );

  const editPrompt = useCallback(
    async (id: string, input: UpdatePromptInput) => {
      await promptDb.updatePrompt(id, {
        title: input.title,
        description: input.description,
        tagIds: input.tagIds,
      });
      await loadPrompts();
    },
    [loadPrompts]
  );

  const removePromptById = useCallback(
    async (id: string) => {
      await promptDb.deletePrompt(id);
      removePrompt(id);
    },
    [removePrompt]
  );

  return {
    prompts,
    allPrompts: prompts,
    isLoading,
    page,
    pageSize,
    total,
    totalPages,
    setPage,
    setPageSize,
    loadPrompts,
    createPromptWithVersion,
    editPrompt,
    removePromptById,
  };
}
