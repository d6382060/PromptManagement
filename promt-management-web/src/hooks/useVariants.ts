import { useEffect, useCallback } from 'react';
import { useVariantStore } from '../store';
import * as variantDb from '../db';
import type { CreateVariantInput, UpdateVariantInput } from '../types';

export function useVariants(promptId: string | undefined) {
  const { variantsByPromptId, setVariants, addVariant, removeVariant } = useVariantStore();

  const variants = promptId ? variantsByPromptId[promptId] || [] : [];

  const loadVariants = useCallback(async () => {
    if (!promptId) return;
    const list = await variantDb.getVariantsForPrompt(promptId);
    setVariants(promptId, list);
  }, [promptId, setVariants]);

  useEffect(() => {
    if (promptId) {
      loadVariants();
    }
  }, [promptId, loadVariants]);

  const createNewVariant = useCallback(
    async (input: CreateVariantInput) => {
      const id = await variantDb.createVariant(input);
      const variant = await variantDb.getVariantById(id);
      if (variant) {
        addVariant(variant);
      }
      return id;
    },
    [addVariant]
  );

  const editVariant = useCallback(
    async (id: string, input: UpdateVariantInput) => {
      await variantDb.updateVariant(id, input);
      if (promptId) {
        await loadVariants();
      }
    },
    [promptId, loadVariants]
  );

  const deleteVariantById = useCallback(
    async (id: string) => {
      await variantDb.deleteVariant(id);
      removeVariant(id);
    },
    [removeVariant]
  );

  const getVariantsForVersion = useCallback(
    async (versionId: string) => {
      return variantDb.getVariantsForVersion(versionId);
    },
    []
  );

  return {
    variants,
    loadVariants,
    createNewVariant,
    editVariant,
    deleteVariantById,
    getVariantsForVersion,
    variantCount: variants.length,
  };
}
