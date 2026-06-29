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
  const { prompts: allPrompts, isLoading, loadPrompts } = usePrompts();
  const { searchQuery, filterTagIds } = usePromptStore();
  const [promptTags, setPromptTags] = useState<Record<string, Tag[]>>({});
  const [versionCounts, setVersionCounts] = useState<Record<string, number>>({});
  const [variantCounts, setVariantCounts] = useState<Record<string, number>>({});

  useEffect(() => {
    loadPrompts();
  }, [loadPrompts]);

  // Load tags and counts for each prompt
  useEffect(() => {
    const loadPromptData = async () => {
      const ptMap: Record<string, Tag[]> = {};
      const vcMap: Record<string, number> = {};
      const mcMap: Record<string, number> = {};

      for (const p of allPrompts) {
        const tags = await tagDb.getTagsForPrompt(p.id);
        ptMap[p.id] = tags;
        const vc = await promptDb.getVersionCount(p.id);
        vcMap[p.id] = vc;
        const variants = await promptDb.getVariantsForPrompt(p.id);
        mcMap[p.id] = variants.length;
      }

      setPromptTags(ptMap);
      setVersionCounts(vcMap);
      setVariantCounts(mcMap);
    };

    if (allPrompts.length > 0) {
      loadPromptData();
    }
  }, [allPrompts]);

  // Client-side filtering
  const filteredPrompts = useMemo(() => {
    return allPrompts.filter((p) => {
      if (p.isArchived) return false;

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
  }, [allPrompts, searchQuery, filterTagIds, promptTags]);

  if (isLoading) return <LoadingSpinner />;

  if (allPrompts.length === 0) {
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
