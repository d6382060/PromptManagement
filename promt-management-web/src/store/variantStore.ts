import { create } from 'zustand';
import type { ModelVariant } from '../types';

interface VariantState {
  variantsByPromptId: Record<string, ModelVariant[]>;
  activeVariantId: string | null;

  setVariants: (promptId: string, variants: ModelVariant[]) => void;
  addVariant: (variant: ModelVariant) => void;
  updateVariant: (id: string, updates: Partial<ModelVariant>) => void;
  removeVariant: (id: string) => void;
  setActiveVariantId: (id: string | null) => void;
}

export const useVariantStore = create<VariantState>((set) => ({
  variantsByPromptId: {},
  activeVariantId: null,

  setVariants: (promptId, variants) =>
    set((s) => ({
      variantsByPromptId: { ...s.variantsByPromptId, [promptId]: variants },
    })),
  addVariant: (variant) =>
    set((s) => {
      const existing = s.variantsByPromptId[variant.promptId] || [];
      return {
        variantsByPromptId: {
          ...s.variantsByPromptId,
          [variant.promptId]: [variant, ...existing],
        },
      };
    }),
  updateVariant: (id, updates) =>
    set((s) => {
      const updated: Record<string, ModelVariant[]> = {};
      for (const [promptId, variants] of Object.entries(s.variantsByPromptId)) {
        updated[promptId] = variants.map((v) => (v.id === id ? { ...v, ...updates } : v));
      }
      return { variantsByPromptId: updated };
    }),
  removeVariant: (id) =>
    set((s) => {
      const updated: Record<string, ModelVariant[]> = {};
      for (const [promptId, variants] of Object.entries(s.variantsByPromptId)) {
        updated[promptId] = variants.filter((v) => v.id !== id);
      }
      return {
        variantsByPromptId: updated,
        activeVariantId: s.activeVariantId === id ? null : s.activeVariantId,
      };
    }),
  setActiveVariantId: (id) => set({ activeVariantId: id }),
}));
