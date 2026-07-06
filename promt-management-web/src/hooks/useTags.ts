import { useEffect, useCallback } from 'react';
import { useSyncStore, useTagStore } from '../store';
import * as tagDb from '../db';
import type { CreateTagInput, UpdateTagInput, TagWithCount } from '../types';

export function useTags() {
  const { tags, selectedIds, setTags, addTag, updateTag, removeTag } = useTagStore();
  const syncRevision = useSyncStore((state) => state.revision);

  const loadTags = useCallback(async () => {
    const list = await tagDb.getAllTags();
    setTags(list);
  }, [setTags]);

  useEffect(() => {
    loadTags();
  }, [loadTags, syncRevision]);

  const createNewTag = useCallback(
    async (input: CreateTagInput) => {
      const id = await tagDb.createTag(input);
      const tags = await tagDb.getAllTags();
      const tag = tags.find((t) => t.id === id);
      if (tag) {
        addTag(tag);
      }
      return id;
    },
    [addTag]
  );

  const editTag = useCallback(
    async (id: string, input: UpdateTagInput) => {
      await tagDb.updateTag(id, input);
      updateTag(id, input);
    },
    [updateTag]
  );

  const deleteTagById = useCallback(
    async (id: string) => {
      await tagDb.deleteTag(id);
      removeTag(id);
    },
    [removeTag]
  );

  const getTagsWithCount = useCallback(async (): Promise<TagWithCount[]> => {
    return tagDb.getAllTagsWithCount();
  }, []);

  return {
    tags,
    selectedIds,
    loadTags,
    createNewTag,
    editTag,
    deleteTagById,
    getTagsWithCount,
  };
}
