import { useEffect, useCallback, useMemo } from 'react';
import { useSyncStore, useVersionStore } from '../store';
import * as versionDb from '../db';
import type { CreateVersionInput, PromptVersion } from '../types';

const EMPTY_VERSIONS: PromptVersion[] = [];

export function useVersions(promptId: string | undefined) {
  const versionsByPromptId = useVersionStore((state) => state.versionsByPromptId);
  const setVersions = useVersionStore((state) => state.setVersions);
  const addVersion = useVersionStore((state) => state.addVersion);
  const removeVersion = useVersionStore((state) => state.removeVersion);
  const syncRevision = useSyncStore((state) => state.revision);

  const versions = useMemo(
    () => (promptId ? versionsByPromptId[promptId] || EMPTY_VERSIONS : EMPTY_VERSIONS),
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
  }, [promptId, loadVersions, syncRevision]);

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
