import React, { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { LoadingSpinner } from '../common/LoadingSpinner';
import { useSyncStore } from '../../store';
import * as versionDb from '../../db';
import { computeDiff } from '../../utils';
import type { DiffLine } from '../../utils';
import zh from '../../i18n/zh';
import type { PromptVersion } from '../../types';

type DiffLineWithIndex = DiffLine & { key: number };

export const VersionDiff: React.FC = () => {
  const { promptId, versionId } = useParams<{ promptId: string; versionId: string }>();
  const navigate = useNavigate();
  const syncRevision = useSyncStore((state) => state.revision);

  const [currentVersion, setCurrentVersion] = useState<PromptVersion | null>(null);
  const [previousVersion, setPreviousVersion] = useState<PromptVersion | null>(null);
  const [diffLines, setDiffLines] = useState<DiffLineWithIndex[]>([]);
  const [loading, setLoading] = useState(true);

  const loadDiff = useCallback(async () => {
    if (!versionId || !promptId) return;
    setLoading(true);
    try {
      const current = await versionDb.getVersionById(versionId);
      if (!current) {
        navigate(`/prompts/${promptId}`);
        return;
      }
      setCurrentVersion(current);

      const allVersions = await versionDb.getVersionsForPrompt(promptId);
      const prev = allVersions.find((v) => v.versionNumber === current.versionNumber - 1);
      setPreviousVersion(prev || null);

      if (prev) {
        const diff = computeDiff(prev.contentMd, current.contentMd);
        setDiffLines(diff.map((line, i) => ({ ...line, key: i })));
      }
    } finally {
      setLoading(false);
    }
  }, [versionId, promptId, navigate]);

  useEffect(() => {
    loadDiff();
  }, [loadDiff, syncRevision]);

  if (loading) return <LoadingSpinner />;

  if (!previousVersion) {
    return (
      <div className="p-6 max-w-5xl">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 mb-4 transition-colors"
        >
          <ArrowLeft size={16} />
          {zh.actions.back}
        </button>
        <div className="text-center py-12 text-gray-400">
          <p>{zh.diff.noPreviousVersion}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl">
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 mb-4 transition-colors"
      >
        <ArrowLeft size={16} />
        {zh.actions.back}
      </button>

      <h2 className="text-xl font-bold text-gray-900 mb-4">
        {zh.diff.previousVersion.replace('{number}', String(previousVersion.versionNumber))}
        {' → '}
        {zh.diff.currentVersion.replace('{number}', String(currentVersion!.versionNumber))}
      </h2>

      <div className="border rounded-lg overflow-hidden bg-white">
        <div className="grid grid-cols-2">
          <div className="bg-gray-50 px-4 py-2 border-b border-r text-sm font-medium text-gray-600">
            通用版本 v{previousVersion.versionNumber}
          </div>
          <div className="bg-gray-50 px-4 py-2 border-b text-sm font-medium text-gray-600">
            通用版本 v{currentVersion!.versionNumber}
          </div>
        </div>
        <div className="divide-y" style={{ fontFamily: 'monospace', fontSize: '13px' }}>
          {diffLines.map((line) => (
            <div key={line.key} className="grid grid-cols-2">
              <div
                className={`px-4 py-0.5 border-r whitespace-pre-wrap break-all ${
                  line.type === 'removed'
                    ? 'bg-red-50 text-red-800'
                    : line.type === 'unchanged'
                    ? 'text-gray-600'
                    : 'text-gray-400'
                }`}
              >
                {line.type !== 'added' ? line.content : ''}
              </div>
              <div
                className={`px-4 py-0.5 whitespace-pre-wrap break-all ${
                  line.type === 'added'
                    ? 'bg-green-50 text-green-800'
                    : line.type === 'unchanged'
                    ? 'text-gray-600'
                    : 'text-gray-400'
                }`}
              >
                {line.type !== 'removed' ? line.content : ''}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
