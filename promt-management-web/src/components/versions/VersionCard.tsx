import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Clock, ChevronRight } from 'lucide-react';
import { formatRelativeDate } from '../../utils';
import type { PromptVersion } from '../../types';

interface VersionCardProps {
  version: PromptVersion;
  promptId: string;
}

export const VersionCard: React.FC<VersionCardProps> = ({ version, promptId }) => {
  const navigate = useNavigate();

  return (
    <div
      onClick={() => navigate(`/prompts/${promptId}/versions/${version.id}`)}
      className="bg-white border border-gray-200 rounded-lg p-4 hover:border-blue-300 hover:shadow-sm cursor-pointer transition-all group"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-blue-100 text-blue-700 text-sm font-bold">
            v{version.versionNumber}
          </span>
          <div>
            <div className="flex items-center gap-2 text-xs text-gray-400">
              <Clock size={12} />
              {formatRelativeDate(version.createdAt)}
            </div>
            {version.changeLog && (
              <p className="text-sm text-gray-600 mt-0.5 line-clamp-1">{version.changeLog}</p>
            )}
          </div>
        </div>
        <ChevronRight
          size={16}
          className="text-gray-300 group-hover:text-blue-500 transition-colors"
        />
      </div>
    </div>
  );
};
