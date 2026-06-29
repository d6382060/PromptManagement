import { useEffect, useCallback } from 'react';
import { usePromptStore } from '../store';
import * as promptDb from '../db';
import type { CreatePromptInput, UpdatePromptInput } from '../types';

export function usePrompts() {
  const {
    prompts,
    searchQuery,
    isLoading,
    setPrompts,
    removePrompt,
    setLoading,
  } = usePromptStore();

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
      });

      await promptDb.setPromptTags(promptId, input.tagIds);

      await promptDb.createVersion({
        promptId,
        versionNumber: 1,
        contentMd: input.firstVersionContent,
        changeLog: input.firstVersionChangeLog || '初始版本',
      });

      // Reload prompts to get the updated list
      await loadPrompts();
      return promptId;
    },
    [loadPrompts]
  );

  const editPrompt = useCallback(
    async (id: string, input: UpdatePromptInput) => {
      if (input.title !== undefined || input.description !== undefined) {
        await promptDb.updatePrompt(id, {
          title: input.title,
          description: input.description,
        });
      }
      if (input.tagIds !== undefined) {
        await promptDb.setPromptTags(id, input.tagIds);
      }
      // Reload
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
  const filteredPrompts = prompts.filter((p) => {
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
  });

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
