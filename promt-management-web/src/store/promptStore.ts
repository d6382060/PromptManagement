import { create } from 'zustand';
import type { Prompt } from '../types';

interface PromptState {
  prompts: Prompt[];
  selectedId: string | null;
  searchQuery: string;
  filterTagIds: string[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
  isLoading: boolean;

  setPrompts: (prompts: Prompt[]) => void;
  setPromptPage: (prompts: Prompt[], total: number, totalPages: number, page: number) => void;
  addPrompt: (prompt: Prompt) => void;
  updatePrompt: (id: string, updates: Partial<Prompt>) => void;
  removePrompt: (id: string) => void;
  setSelectedId: (id: string | null) => void;
  setSearchQuery: (query: string) => void;
  setFilterTagIds: (tagIds: string[]) => void;
  toggleFilterTag: (tagId: string) => void;
  setPage: (page: number) => void;
  setPageSize: (pageSize: number) => void;
  setLoading: (loading: boolean) => void;
}

export const usePromptStore = create<PromptState>((set) => ({
  prompts: [],
  selectedId: null,
  searchQuery: '',
  filterTagIds: [],
  page: 1,
  pageSize: 20,
  total: 0,
  totalPages: 0,
  isLoading: false,

  setPrompts: (prompts) => set({ prompts }),
  setPromptPage: (prompts, total, totalPages, page) =>
    set({ prompts, total, totalPages, page }),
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
  setSearchQuery: (query) => set({ searchQuery: query, page: 1 }),
  setFilterTagIds: (tagIds) => set({ filterTagIds: tagIds, page: 1 }),
  toggleFilterTag: (tagId) =>
    set((s) => ({
      filterTagIds: s.filterTagIds.includes(tagId)
        ? s.filterTagIds.filter((id) => id !== tagId)
        : [...s.filterTagIds, tagId],
      page: 1,
    })),
  setPage: (page) => set({ page }),
  setPageSize: (pageSize) => set({ pageSize, page: 1 }),
  setLoading: (loading) => set({ isLoading: loading }),
}));
