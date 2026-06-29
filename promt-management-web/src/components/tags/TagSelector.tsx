import React from 'react';
import { TagBadge } from './TagBadge';
import type { Tag } from '../../types';

interface TagSelectorProps {
  tags: Tag[];
  selectedIds: string[];
  onToggle: (tagId: string) => void;
  compact?: boolean;
}

export const TagSelector: React.FC<TagSelectorProps> = ({
  tags,
  selectedIds,
  onToggle,
  compact = false,
}) => {
  if (tags.length === 0) {
    return (
      <p className={`text-xs text-gray-400 ${compact ? '' : 'py-2'}`}>
        暂无标签
      </p>
    );
  }

  return (
    <div className={`flex flex-wrap gap-1.5 ${compact ? '' : 'py-1'}`}>
      {tags.map((tag) => (
        <TagBadge
          key={tag.id}
          name={tag.name}
          color={tag.color}
          isActive={selectedIds.includes(tag.id)}
          onClick={() => onToggle(tag.id)}
        />
      ))}
    </div>
  );
};
