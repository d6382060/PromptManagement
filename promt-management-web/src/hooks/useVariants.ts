import { useEffect, useCallback, useMemo } from 'react';
import { useSyncStore, useVariantStore } from '../store';
import * as variantDb from '../db';
import type { CreateVariantInput, UpdateVariantInput, ModelVariant } from '../types';

const EMPTY_VARIANTS: ModelVariant[] = [];

export function useVariants(promptId: string | undefined) {
  const variantsByPromptId = useVariantStore((state) => state.variantsByPromptId);
  const setVariants = useVariantStore((state) => state.setVariants);
  const addVariant = useVariantStore((state) => state.addVariant);
  const removeVariant = useVariantStore((state) => state.removeVariant);
  const syncRevision = useSyncStore((state) => state.revision);

  const variants = useMemo(
    () => (promptId ? variantsByPromptId[promptId] || EMPTY_VARIANTS : EMPTY_VARIANTS),
    [promptId, variantsByPromptId]
  );

  const loadVariants = useCallback(async () => {
    if (!promptId) return;
    const list = await variantDb.getVariantsForPrompt(promptId);
    setVariants(promptId, list);
  }, [promptId, setVariants]);

  useEffect(() => {
    if (promptId) {
      loadVariants();
    }
  }, [promptId, loadVariants, syncRevision]);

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
