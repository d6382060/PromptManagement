import { create } from 'zustand';
import type { PromptVersion } from '../types';

interface VersionState {
  versionsByPromptId: Record<string, PromptVersion[]>;
  activeVersionId: string | null;

  setVersions: (promptId: string, versions: PromptVersion[]) => void;
  addVersion: (version: PromptVersion) => void;
  removeVersion: (id: string) => void;
  setActiveVersionId: (id: string | null) => void;
  getLatestVersion: (promptId: string) => PromptVersion | undefined;
}

export const useVersionStore = create<VersionState>((set, get) => ({
  versionsByPromptId: {},
  activeVersionId: null,

  setVersions: (promptId, versions) =>
    set((s) => ({
      versionsByPromptId: { ...s.versionsByPromptId, [promptId]: versions },
    })),
  addVersion: (version) =>
    set((s) => {
      const existing = s.versionsByPromptId[version.promptId] || [];
      return {
        versionsByPromptId: {
          ...s.versionsByPromptId,
          [version.promptId]: [version, ...existing],
        },
      };
    }),
  removeVersion: (id) =>
    set((s) => {
      const updated: Record<string, PromptVersion[]> = {};
      for (const [promptId, versions] of Object.entries(s.versionsByPromptId)) {
        updated[promptId] = versions.filter((v) => v.id !== id);
      }
      return {
        versionsByPromptId: updated,
        activeVersionId: s.activeVersionId === id ? null : s.activeVersionId,
      };
    }),
  setActiveVersionId: (id) => set({ activeVersionId: id }),
  getLatestVersion: (promptId) => {
    const versions = get().versionsByPromptId[promptId];
    if (!versions || versions.length === 0) return undefined;
    return versions.reduce((a, b) => (a.versionNumber > b.versionNumber ? a : b));
  },
}));
