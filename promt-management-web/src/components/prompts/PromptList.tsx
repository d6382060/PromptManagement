import React, { useEffect, useState, useMemo } from 'react';
import { PromptCard } from './PromptCard';
import { EmptyState } from '../common/EmptyState';
import { LoadingSpinner } from '../common/LoadingSpinner';
import { usePrompts } from '../../hooks';
import { usePromptStore } from '../../store';
import * as promptDb from '../../db';
import * as tagDb from '../../db';
import zh from '../../i18n/zh';
import type { Tag } from '../../types';
import { FileSearch } from 'lucide-react';

export const PromptList: React.FC = () => {
  const { allPrompts, isLoading } = usePrompts();
  const searchQuery = usePromptStore((state) => state.searchQuery);
  const filterTagIds = usePromptStore((state) => state.filterTagIds);
  const [promptTags, setPromptTags] = useState<Record<string, Tag[]>>({});
  const [versionCounts, setVersionCounts] = useState<Record<string, number>>({});
  const [variantCounts, setVariantCounts] = useState<Record<string, number>>({});

  const activePrompts = useMemo(
    () => allPrompts.filter((prompt) => !prompt.isArchived),
    [allPrompts]
  );

  // Load tags and counts for each prompt
  useEffect(() => {
    let cancelled = false;

    const loadPromptData = async () => {
      const ptMap: Record<string, Tag[]> = {};
      const vcMap: Record<string, number> = {};
      const mcMap: Record<string, number> = {};

      for (const p of activePrompts) {
        const [tags, vc, variants] = await Promise.all([
          tagDb.getTagsForPrompt(p.id),
          promptDb.getVersionCount(p.id),
          promptDb.getVariantsForPrompt(p.id),
        ]);

        if (cancelled) return;

        ptMap[p.id] = tags;
        vcMap[p.id] = vc;
        mcMap[p.id] = variants.length;
      }

      setPromptTags(ptMap);
      setVersionCounts(vcMap);
      setVariantCounts(mcMap);
    };

    if (activePrompts.length > 0) {
      loadPromptData();
    } else {
      setPromptTags({});
      setVersionCounts({});
      setVariantCounts({});
    }

    return () => {
      cancelled = true;
    };
  }, [activePrompts]);

  // Client-side filtering
  const filteredPrompts = useMemo(() => {
    return activePrompts.filter((p) => {
      // Search query filter
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        if (!p.title.toLowerCase().includes(query) && !p.description.toLowerCase().includes(query)) {
          return false;
        }
      }

      // Tag filter: prompt must have ALL selected tags
      if (filterTagIds.length > 0) {
        const promptTagIds = (promptTags[p.id] || []).map((t) => t.id);
        if (!filterTagIds.every((tid) => promptTagIds.includes(tid))) {
          return false;
        }
      }

      return true;
    });
  }, [activePrompts, searchQuery, filterTagIds, promptTags]);

  if (isLoading) return <LoadingSpinner />;

  if (activePrompts.length === 0) {
    return <EmptyState message={zh.prompt.noPrompts} />;
  }

  if (filteredPrompts.length === 0) {
    return (
      <EmptyState
        message={zh.prompt.noResults}
        icon={<FileSearch size={48} strokeWidth={1.5} />}
      />
    );
  }

  return (
    <div className="p-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredPrompts.map((prompt) => (
          <PromptCard
            key={prompt.id}
            prompt={prompt}
            tags={promptTags[prompt.id] || []}
            versionCount={versionCounts[prompt.id] || 0}
            variantCount={variantCounts[prompt.id] || 0}
          />
        ))}
      </div>
    </div>
  );
};
