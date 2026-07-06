import { create } from 'zustand';

interface SyncState {
  isSyncing: boolean;
  lastSyncedAt: number | null;
  lastError: string | null;
  revision: number;

  setSyncing: (isSyncing: boolean) => void;
  setLastSyncedAt: (lastSyncedAt: number | null) => void;
  setLastError: (lastError: string | null) => void;
  markSynced: (lastSyncedAt: number) => void;
}

export const useSyncStore = create<SyncState>((set) => ({
  isSyncing: false,
  lastSyncedAt: null,
  lastError: null,
  revision: 0,

  setSyncing: (isSyncing) => set({ isSyncing }),
  setLastSyncedAt: (lastSyncedAt) => set({ lastSyncedAt }),
  setLastError: (lastError) => set({ lastError }),
  markSynced: (lastSyncedAt) =>
    set((state) => ({
      lastSyncedAt,
      lastError: null,
      revision: state.revision + 1,
    })),
}));
