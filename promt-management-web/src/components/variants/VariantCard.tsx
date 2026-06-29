import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Clock, ChevronRight } from 'lucide-react';
import { MODEL_REGISTRY } from '../../types';
import { formatRelativeDate } from '../../utils';
import type { ModelVariant } from '../../types';

interface VariantCardProps {
  variant: ModelVariant;
  promptId: string;
}

export const VariantCard: React.FC<VariantCardProps> = ({ variant, promptId }) => {
  const navigate = useNavigate();
  const modelInfo = MODEL_REGISTRY.find((m) => m.id === variant.modelName);

  return (
    <div
      onClick={() => navigate(`/prompts/${promptId}/variants/${variant.id}`)}
      className="bg-white border border-gray-200 rounded-lg p-4 hover:border-purple-300 hover:shadow-sm cursor-pointer transition-all group"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span
            className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-white text-xs font-bold"
            style={{ backgroundColor: modelInfo?.color || '#6B7280' }}
          >
            {modelInfo?.name?.charAt(0) || '?'}
          </span>
          <div>
            <div className="text-sm font-medium text-gray-900">
              {modelInfo?.name || variant.modelName}
            </div>
            <div className="flex items-center gap-2 text-xs text-gray-400">
              <Clock size={11} />
              {formatRelativeDate(variant.updatedAt)}
            </div>
          </div>
        </div>
        <ChevronRight
          size={16}
          className="text-gray-300 group-hover:text-purple-500 transition-colors"
        />
      </div>
    </div>
  );
};
