import { useEffect, useCallback, useMemo } from 'react';
import { usePromptStore } from '../store';
import * as promptDb from '../db';
import type { CreatePromptInput, UpdatePromptInput } from '../types';

export function usePrompts() {
  const prompts = usePromptStore((state) => state.prompts);
  const searchQuery = usePromptStore((state) => state.searchQuery);
  const isLoading = usePromptStore((state) => state.isLoading);
  const setPrompts = usePromptStore((state) => state.setPrompts);
  const removePrompt = usePromptStore((state) => state.removePrompt);
  const setLoading = usePromptStore((state) => state.setLoading);

  const loadPrompts = useCallback(async () => {
    setLoading(true);
    try {
      const all = await promptDb.getAllPrompts();
      setPrompts(all);
    } finally {
      setLoading(false);
    }
  }, [setPrompts, setLoading]);

  useEffect(() => {
    loadPrompts();
  }, [loadPrompts]);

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

  // Client-side filtering
  const filteredPrompts = useMemo(() => prompts.filter((p) => {
    if (p.isArchived) return false;
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      if (!p.title.toLowerCase().includes(query) && !p.description.toLowerCase().includes(query)) {
        return false;
      }
    }
    // Tag filtering is done via prompt-tag associations
    // We'll do a simple client-side pass: if filterTagIds is set,
    // we filter prompts that have at least one of those tags.
    // This is handled in the component via getTagsForPrompt, but here we return all
    // and the component will refine.
    return true;
  }), [prompts, searchQuery]);

  return {
    prompts: filteredPrompts,
    allPrompts: prompts,
    isLoading,
    loadPrompts,
    createPromptWithVersion,
    editPrompt,
    removePromptById,
  };
}
