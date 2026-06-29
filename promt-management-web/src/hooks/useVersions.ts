import { useEffect, useCallback } from 'react';
import { useVersionStore } from '../store';
import * as versionDb from '../db';
import type { CreateVersionInput } from '../types';

export function useVersions(promptId: string | undefined) {
  const { versionsByPromptId, setVersions, addVersion, removeVersion } = useVersionStore();

  const versions = promptId ? versionsByPromptId[promptId] || [] : [];

  const loadVersions = useCallback(async () => {
    if (!promptId) return;
    const list = await versionDb.getVersionsForPrompt(promptId);
    setVersions(promptId, list);
  }, [promptId, setVersions]);

  useEffect(() => {
    if (promptId) {
      loadVersions();
    }
  }, [promptId, loadVersions]);

  const createNewVersion = useCallback(
    async (input: CreateVersionInput) => {
      const nextNumber = await versionDb.getNextVersionNumber(input.promptId);
      const id = await versionDb.createVersion({
        ...input,
        versionNumber: nextNumber,
      });
      const version = await versionDb.getVersionById(id);
      if (version) {
        addVersion(version);
      }
      return id;
    },
    [addVersion]
  );

  const deleteVersionById = useCallback(
    async (id: string) => {
      await versionDb.deleteVersion(id);
      removeVersion(id);
    },
    [removeVersion]
  );

  const getLatest = useCallback(() => {
    if (versions.length === 0) return undefined;
    return versions.reduce((a, b) => (a.versionNumber > b.versionNumber ? a : b));
  }, [versions]);

  const getPreviousVersion = useCallback(
    (currentVersionNumber: number) => {
      return versions.find((v) => v.versionNumber === currentVersionNumber - 1);
    },
    [versions]
  );

  return {
    versions,
    loadVersions,
    createNewVersion,
    deleteVersionById,
    getLatest,
    getPreviousVersion,
    versionCount: versions.length,
    hasVersions: versions.length > 0,
  };
}
