import { create } from 'zustand';
import type { Prompt } from '../types';

interface PromptState {
  prompts: Prompt[];
  selectedId: string | null;
  searchQuery: string;
  filterTagIds: string[];
  isLoading: boolean;

  setPrompts: (prompts: Prompt[]) => void;
  addPrompt: (prompt: Prompt) => void;
  updatePrompt: (id: string, updates: Partial<Prompt>) => void;
  removePrompt: (id: string) => void;
  setSelectedId: (id: string | null) => void;
  setSearchQuery: (query: string) => void;
  setFilterTagIds: (tagIds: string[]) => void;
  toggleFilterTag: (tagId: string) => void;
  setLoading: (loading: boolean) => void;
}

export const usePromptStore = create<PromptState>((set) => ({
  prompts: [],
  selectedId: null,
  searchQuery: '',
  filterTagIds: [],
  isLoading: false,

  setPrompts: (prompts) => set({ prompts }),
  addPrompt: (prompt) => set((s) => ({ prompts: [prompt, ...s.prompts] })),
  updatePrompt: (id, updates) =>
    set((s) => ({
      prompts: s.prompts.map((p) => (p.id === id ? { ...p, ...updates } : p)),
    })),
  removePrompt: (id) =>
    set((s) => ({
      prompts: s.prompts.filter((p) => p.id !== id),
      selectedId: s.selectedId === id ? null : s.selectedId,
    })),
  setSelectedId: (id) => set({ selectedId: id }),
  setSearchQuery: (query) => set({ searchQuery: query }),
  setFilterTagIds: (tagIds) => set({ filterTagIds: tagIds }),
  toggleFilterTag: (tagId) =>
    set((s) => ({
      filterTagIds: s.filterTagIds.includes(tagId)
        ? s.filterTagIds.filter((id) => id !== tagId)
        : [...s.filterTagIds, tagId],
    })),
  setLoading: (loading) => set({ isLoading: loading }),
}));
