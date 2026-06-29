import { useEffect, useCallback, useMemo } from 'react';
import { useVersionStore } from '../store';
import * as versionDb from '../db';
import type { CreateVersionInput } from '../types';

export function useVersions(promptId: string | undefined) {
  const { versionsByPromptId, setVersions, addVersion, removeVersion } = useVersionStore();

  const versions = useMemo(
    () => (promptId ? versionsByPromptId[promptId] || [] : []),
    [promptId, versionsByPromptId]
  );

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
      const id = await versionDb.createVersion(input);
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
