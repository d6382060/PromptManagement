import React from 'react';
import { PromptCard } from './PromptCard';
import { EmptyState } from '../common/EmptyState';
import { LoadingSpinner } from '../common/LoadingSpinner';
import { usePrompts } from '../../hooks';
import { usePromptStore } from '../../store';
import zh from '../../i18n/zh';
import { ChevronLeft, ChevronRight, FileSearch } from 'lucide-react';

export const PromptList: React.FC = () => {
  const { prompts, isLoading, page, totalPages, total, setPage } = usePrompts();
  const searchQuery = usePromptStore((state) => state.searchQuery);
  const filterTagIds = usePromptStore((state) => state.filterTagIds);
  const hasActiveFilter = searchQuery.trim().length > 0 || filterTagIds.length > 0;

  if (isLoading) return <LoadingSpinner />;

  if (total === 0 && hasActiveFilter) {
    return (
      <EmptyState
        message={zh.prompt.noResults}
        icon={<FileSearch size={48} strokeWidth={1.5} />}
      />
    );
  }

  if (total === 0) {
    return <EmptyState message={zh.prompt.noPrompts} />;
  }

  return (
    <div className="p-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {prompts.map((prompt) => (
          <PromptCard
            key={prompt.id}
            prompt={prompt}
            tags={prompt.tags}
            versionCount={prompt.versionCount}
            variantCount={prompt.variantCount}
          />
        ))}
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-3 mt-6 text-sm text-gray-600">
          <button
            type="button"
            onClick={() => setPage(Math.max(1, page - 1))}
            disabled={page <= 1}
            className="inline-flex items-center gap-1 px-3 py-1.5 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <ChevronLeft size={14} />
            上一页
          </button>
          <span>
            第 {page} / {totalPages} 页，共 {total} 条
          </span>
          <button
            type="button"
            onClick={() => setPage(Math.min(totalPages, page + 1))}
            disabled={page >= totalPages}
            className="inline-flex items-center gap-1 px-3 py-1.5 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            下一页
            <ChevronRight size={14} />
          </button>
        </div>
      )}
    </div>
  );
};
