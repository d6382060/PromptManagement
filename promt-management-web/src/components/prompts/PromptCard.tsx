import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Clock, Layers, GitBranch } from 'lucide-react';
import { TagBadge } from '../tags/TagBadge';
import { formatRelativeDate } from '../../utils';
import zh from '../../i18n/zh';
import type { Prompt, Tag } from '../../types';

interface PromptCardProps {
  prompt: Prompt;
  tags: Tag[];
  versionCount: number;
  variantCount: number;
}

export const PromptCard: React.FC<PromptCardProps> = ({
  prompt,
  tags,
  versionCount,
  variantCount,
}) => {
  const navigate = useNavigate();

  return (
    <div
      onClick={() => navigate(`/prompts/${prompt.id}`)}
      className="bg-white border border-gray-200 rounded-lg p-4 hover:border-blue-300 hover:shadow-md cursor-pointer transition-all group"
    >
      <div className="flex items-start justify-between mb-2">
        <h3 className="font-semibold text-gray-900 group-hover:text-blue-700 transition-colors line-clamp-1">
          {prompt.title}
        </h3>
      </div>

      {prompt.description && (
        <p className="text-sm text-gray-500 mb-3 line-clamp-2">{prompt.description}</p>
      )}

      <div className="flex flex-wrap gap-1 mb-3">
        {tags.map((tag) => (
          <TagBadge key={tag.id} name={tag.name} color={tag.color} size="sm" />
        ))}
      </div>

      <div className="flex items-center gap-4 text-xs text-gray-400">
        <span className="flex items-center gap-1">
          <Clock size={12} />
          {formatRelativeDate(prompt.updatedAt)}
        </span>
        <span className="flex items-center gap-1">
          <Layers size={12} />
          {zh.prompt.versionCount.replace('{count}', String(versionCount))}
        </span>
        {variantCount > 0 && (
          <span className="flex items-center gap-1">
            <GitBranch size={12} />
            {zh.prompt.variantCount.replace('{count}', String(variantCount))}
          </span>
        )}
      </div>
    </div>
  );
};
