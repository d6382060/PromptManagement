import React, { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, GitCompare, GitBranch, Clock, Copy, Check, Eye, Code2 } from 'lucide-react';
import { MarkdownRenderer } from '../common/MarkdownRenderer';
import { VariantList } from '../variants/VariantList';
import { LoadingSpinner } from '../common/LoadingSpinner';
import { useSyncStore } from '../../store';
import * as versionDb from '../../db';
import { formatDate } from '../../utils';
import zh from '../../i18n/zh';
import type { PromptVersion } from '../../types';
import toast from 'react-hot-toast';

export const VersionDetail: React.FC = () => {
  const { promptId, versionId } = useParams<{ promptId: string; versionId: string }>();
  const navigate = useNavigate();
  const syncRevision = useSyncStore((state) => state.revision);

  const [version, setVersion] = useState<PromptVersion | null>(null);
  const [hasPrevious, setHasPrevious] = useState(false);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [showSource, setShowSource] = useState(false);

  const handleCopy = async () => {
    if (!version) return;
    try {
      await navigator.clipboard.writeText(version.contentMd);
      setCopied(true);
      toast.success(zh.actions.copied);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error('复制失败');
    }
  };

  const loadVersion = useCallback(async () => {
    if (!versionId || !promptId) return;
    setLoading(true);
    try {
      const v = await versionDb.getVersionById(versionId);
      if (!v) {
        navigate(`/prompts/${promptId}`);
        return;
      }
      setVersion(v);
      // Check if there's a previous version
      const allVersions = await versionDb.getVersionsForPrompt(promptId);
      setHasPrevious(allVersions.some((av) => av.versionNumber === v.versionNumber - 1));
    } finally {
      setLoading(false);
    }
  }, [versionId, promptId, navigate]);

  useEffect(() => {
    loadVersion();
  }, [loadVersion, syncRevision]);

  if (loading || !version) return <LoadingSpinner />;

  return (
    <div className="p-6 max-w-4xl">
      {/* Back + Header */}
      <button
        onClick={() => navigate(`/prompts/${promptId}`)}
        className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 mb-4 transition-colors"
      >
        <ArrowLeft size={16} />
        {zh.actions.back}
      </button>

      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-bold text-gray-900">
            {zh.version.title.replace('{number}', String(version.versionNumber))}
          </h2>
          <div className="flex items-center gap-1 mt-1 text-sm text-gray-400">
            <Clock size={14} />
            {formatDate(version.createdAt)}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleCopy}
            className={`flex items-center gap-1.5 px-3 py-2 text-sm border rounded-lg transition-colors ${
              copied
                ? 'text-green-700 border-green-300 bg-green-50'
                : 'text-gray-600 border-gray-300 hover:bg-gray-50'
            }`}
          >
            {copied ? <Check size={14} /> : <Copy size={14} />}
            {copied ? zh.actions.copied : zh.actions.copy}
          </button>
          {hasPrevious && (
            <button
              onClick={() =>
                navigate(`/prompts/${promptId}/versions/${version.id}/diff`)
              }
              className="flex items-center gap-1.5 px-3 py-2 text-sm text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <GitCompare size={14} />
              {zh.actions.compareWithPrevious}
            </button>
          )}
          <button
            onClick={() =>
              navigate(`/prompts/${promptId}/variants/new?basedOnVersion=${version.id}`)
            }
            className="flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors"
          >
            <GitBranch size={14} />
            {zh.actions.createVariantForVersion}
          </button>
        </div>
      </div>

      {/* Change Log */}
      {version.changeLog && (
        <div className="mb-6 p-4 bg-amber-50 border border-amber-200 rounded-lg">
          <h3 className="text-sm font-semibold text-amber-800 mb-1">
            {zh.version.changeLog}
          </h3>
          <p className="text-sm text-amber-700">{version.changeLog}</p>
        </div>
      )}

      {/* Content */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider">
            {showSource ? 'Markdown 源码' : '渲染预览'}
          </h3>
          <button
            onClick={() => setShowSource(!showSource)}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-md transition-colors ${
              showSource
                ? 'text-blue-700 bg-blue-50 border border-blue-200'
                : 'text-gray-500 border border-gray-200 hover:bg-gray-50'
            }`}
          >
            {showSource ? <Eye size={13} /> : <Code2 size={13} />}
            {showSource ? '查看渲染' : '查看源码'}
          </button>
        </div>

        {showSource ? (
          <pre className="bg-gray-50 border border-gray-200 rounded-lg p-4 text-sm text-gray-800 whitespace-pre-wrap break-words font-mono leading-relaxed max-h-[600px] overflow-y-auto">
            {version.contentMd}
          </pre>
        ) : (
          <MarkdownRenderer content={version.contentMd} />
        )}
      </div>

      {/* Variants based on this version */}
      <section className="border-t pt-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-3">
          {zh.version.basedOn.replace('{number}', String(version.versionNumber))}
        </h3>
        <VariantList promptId={promptId!} versionId={version.id} />
      </section>
    </div>
  );
};
