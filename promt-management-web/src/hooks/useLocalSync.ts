import { useCallback, useEffect } from 'react';
import * as promptDb from '../db';
import { useSyncStore } from '../store';
import { getErrorMessage } from '../utils';
import type { SyncMetadata } from '../db';

export function useLocalSync() {
  const isSyncing = useSyncStore((state) => state.isSyncing);
  const lastSyncedAt = useSyncStore((state) => state.lastSyncedAt);
  const lastError = useSyncStore((state) => state.lastError);
  const setSyncing = useSyncStore((state) => state.setSyncing);
  const setLastSyncedAt = useSyncStore((state) => state.setLastSyncedAt);
  const setLastError = useSyncStore((state) => state.setLastError);
  const markSynced = useSyncStore((state) => state.markSynced);

  const refreshSyncMetadata = useCallback(async () => {
    const metadata = await promptDb.getSyncMetadata();
    setLastSyncedAt(metadata?.lastSyncedAt ?? null);
  }, [setLastSyncedAt]);

  useEffect(() => {
    refreshSyncMetadata();
  }, [refreshSyncMetadata]);

  const runSync = useCallback(
    async (syncAction: () => Promise<SyncMetadata | undefined>) => {
      setSyncing(true);
      setLastError(null);
      try {
        const metadata = await syncAction();
        if (metadata) {
          markSynced(metadata.lastSyncedAt);
        }
        return metadata;
      } catch (error) {
        const message = getErrorMessage(error, '同步失败');
        setLastError(message);
        throw error;
      } finally {
        setSyncing(false);
      }
    },
    [markSynced, setLastError, setSyncing]
  );

  const syncNow = useCallback(() => {
    return runSync(() => promptDb.syncLocalCache());
  }, [runSync]);

  const syncIfNeeded = useCallback(async () => {
    const metadata = await promptDb.getSyncMetadata();
    if (
      !promptDb.canAttemptRemoteSync() ||
      metadata?.lastSyncedDate === promptDb.getLocalDateKey()
    ) {
      return metadata;
    }
    return runSync(() => promptDb.syncIfNeededToday());
  }, [runSync]);

  return {
    isSyncing,
    lastSyncedAt,
    lastError,
    refreshSyncMetadata,
    syncNow,
    syncIfNeeded,
  };
}
