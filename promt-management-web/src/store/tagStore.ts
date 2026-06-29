import { create } from 'zustand';
import type { Tag } from '../types';

interface TagState {
  tags: Tag[];
  selectedIds: string[];

  setTags: (tags: Tag[]) => void;
  addTag: (tag: Tag) => void;
  updateTag: (id: string, updates: Partial<Tag>) => void;
  removeTag: (id: string) => void;
  toggleSelect: (tagId: string) => void;
  setSelectedIds: (ids: string[]) => void;
}

export const useTagStore = create<TagState>((set) => ({
  tags: [],
  selectedIds: [],

  setTags: (tags) => set({ tags }),
  addTag: (tag) => set((s) => ({ tags: [...s.tags, tag] })),
  updateTag: (id, updates) =>
    set((s) => ({
      tags: s.tags.map((t) => (t.id === id ? { ...t, ...updates } : t)),
    })),
  removeTag: (id) =>
    set((s) => ({
      tags: s.tags.filter((t) => t.id !== id),
      selectedIds: s.selectedIds.filter((sid) => sid !== id),
    })),
  toggleSelect: (tagId) =>
    set((s) => ({
      selectedIds: s.selectedIds.includes(tagId)
        ? s.selectedIds.filter((id) => id !== tagId)
        : [...s.selectedIds, tagId],
    })),
  setSelectedIds: (ids) => set({ selectedIds: ids }),
}));
