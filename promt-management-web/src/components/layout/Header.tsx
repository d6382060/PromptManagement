import React from 'react';
import { Plus, RefreshCw, Sparkles } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { usePromptStore } from '../../store';
import { useLocalSync } from '../../hooks';
import { SearchInput } from '../common/SearchInput';
import { formatRelativeDate, getErrorMessage } from '../../utils';
import zh from '../../i18n/zh';
import toast from 'react-hot-toast';

export const Header: React.FC = () => {
  const navigate = useNavigate();
  const { searchQuery, setSearchQuery } = usePromptStore();
  const { isSyncing, lastSyncedAt, lastError, syncNow } = useLocalSync();

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
  };

  const handleSync = async () => {
    try {
      await syncNow();
      toast.success(zh.sync.success);
    } catch (error) {
      toast.error(getErrorMessage(error, zh.sync.failure));
    }
  };

  const syncTitle = lastError
    ? `${zh.sync.failure}：${lastError}`
    : lastSyncedAt
    ? zh.sync.lastSyncedAt.replace('{time}', formatRelativeDate(lastSyncedAt))
    : zh.sync.never;

  return (
    <header className="h-14 border-b border-gray-200 bg-white flex items-center justify-between px-4 flex-shrink-0">
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2">
          <Sparkles size={20} className="text-blue-600" />
          <h1 className="text-lg font-bold text-gray-900">{zh.app.title}</h1>
        </div>
      </div>

      <div className="flex items-center gap-3 flex-1 max-w-md mx-4">
        <SearchInput value={searchQuery} onChange={handleSearchChange} />
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={handleSync}
          disabled={isSyncing}
          title={syncTitle}
          className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
        >
          <RefreshCw size={16} className={isSyncing ? 'animate-spin' : ''} />
          <span>{isSyncing ? zh.sync.syncing : zh.actions.sync}</span>
        </button>
        <button
          onClick={() => navigate('/prompts/new')}
          className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Plus size={16} />
          <span>{zh.actions.newPrompt}</span>
        </button>
      </div>
    </header>
  );
};
