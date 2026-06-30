import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Pencil, Trash2, Plus, GitBranch, Download } from 'lucide-react';
import { TagBadge } from '../tags/TagBadge';
import { VersionTimeline } from '../versions/VersionTimeline';
import { VariantList } from '../variants/VariantList';
import { LoadingSpinner } from '../common/LoadingSpinner';
import { useUIStore } from '../../store';
import * as promptDb from '../../db';
import * as tagDb from '../../db';
import * as versionDb from '../../db';
import { buildExportData, exportAsMarkdown, exportAsJson, downloadFile } from '../../utils';
import zh from '../../i18n/zh';
import type { Prompt, Tag } from '../../types';
import toast from 'react-hot-toast';

export const PromptDetail: React.FC = () => {
  const { promptId } = useParams<{ promptId: string }>();
  const navigate = useNavigate();
  const showConfirm = useUIStore((state) => state.showConfirm);

  const [prompt, setPrompt] = useState<Prompt | null>(null);
  const [tags, setTags] = useState<Tag[]>([]);
  const [versionCount, setVersionCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [showExportMenu, setShowExportMenu] = useState(false);

  useEffect(() => {
    if (!promptId) {
      navigate('/');
      return;
    }

    let cancelled = false;

    const loadPrompt = async () => {
      setLoading(true);
      try {
        const p = await promptDb.getPromptById(promptId);
        if (cancelled) return;

        if (!p) {
          navigate('/');
          return;
        }

        const [ts, vc] = await Promise.all([
          tagDb.getTagsForPrompt(promptId),
          versionDb.getVersionCount(promptId),
        ]);

        if (cancelled) return;

        setTags(ts);
        setVersionCount(vc);
        setPrompt(p);
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadPrompt();

    return () => {
      cancelled = true;
    };
  }, [promptId, navigate]);

  const handleDelete = () => {
    showConfirm({
      title: zh.actions.delete,
      message: zh.prompt.deleteConfirm,
      onConfirm: async () => {
        if (promptId) {
          await promptDb.deletePrompt(promptId);
          toast.success(zh.prompt.deleteSuccess);
          navigate('/');
        }
      },
    });
  };

  const handleExportMarkdown = async () => {
    if (!promptId) return;
    try {
      const data = await buildExportData(promptId);
      const content = exportAsMarkdown(data);
      const filename = `${prompt?.title || 'prompt'}.md`;
      downloadFile(content, filename, 'text/markdown');
      toast.success(zh.export.success);
    } catch {
      toast.error('导出失败');
    }
    setShowExportMenu(false);
  };

  const handleExportJson = async () => {
    if (!promptId) return;
    try {
      const data = await buildExportData(promptId);
      const content = exportAsJson(data);
      const filename = `${prompt?.title || 'prompt'}.json`;
      downloadFile(content, filename, 'application/json');
      toast.success(zh.export.success);
    } catch {
      toast.error('导出失败');
    }
    setShowExportMenu(false);
  };

  if (loading || !prompt) return <LoadingSpinner />;

  return (
    <div className="p-6 max-w-5xl">
      {/* Header */}
      <div className="flex items-start justify-between mb-6">
        <div className="flex items-start gap-4">
          <button
            onClick={() => navigate('/')}
            className="mt-1 text-gray-400 hover:text-gray-600 transition-colors"
          >
            <ArrowLeft size={20} />
          </button>
          <div>
            <h2 className="text-xl font-bold text-gray-900 mb-1">{prompt.title}</h2>
            {prompt.description && (
              <p className="text-sm text-gray-500">{prompt.description}</p>
            )}
            <div className="flex flex-wrap gap-1 mt-2">
              {tags.map((tag) => (
                <TagBadge key={tag.id} name={tag.name} color={tag.color} size="sm" />
              ))}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Export dropdown */}
          <div className="relative">
            <button
              onClick={() => setShowExportMenu(!showExportMenu)}
              className="flex items-center gap-1.5 px-3 py-2 text-sm text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <Download size={14} />
              {zh.actions.export}
            </button>
            {showExportMenu && (
              <div className="absolute right-0 mt-1 w-44 bg-white border rounded-lg shadow-lg z-10 py-1">
                <button
                  onClick={handleExportMarkdown}
                  className="w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  {zh.actions.exportMarkdown}
                </button>
                <button
                  onClick={handleExportJson}
                  className="w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  {zh.actions.exportJson}
                </button>
              </div>
            )}
          </div>

          <button
            onClick={() => navigate(`/prompts/${prompt.id}/edit`)}
            className="flex items-center gap-1.5 px-3 py-2 text-sm text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <Pencil size={14} />
            {zh.actions.edit}
          </button>
          <button
            onClick={handleDelete}
            className="flex items-center gap-1.5 px-3 py-2 text-sm text-red-600 border border-red-200 rounded-lg hover:bg-red-50 transition-colors"
          >
            <Trash2 size={14} />
            {zh.actions.delete}
          </button>
        </div>
      </div>

      {/* Action bar */}
      <div className="flex items-center gap-3 mb-6 pb-4 border-b">
        <button
          onClick={() => navigate(`/prompts/${prompt.id}/versions/new`)}
          className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Plus size={16} />
          {zh.actions.newVersion}
        </button>
        <button
          onClick={() => {
            if (versionCount === 0) {
              toast.error(zh.variant.needGeneralVersion);
              return;
            }
            versionDb.getLatestVersion(prompt.id).then((latest) => {
              if (latest) {
                navigate(`/prompts/${prompt.id}/variants/new?basedOnVersion=${latest.id}`);
              }
            });
          }}
          className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
        >
          <GitBranch size={16} />
          {zh.actions.newVariant}
        </button>
      </div>

      {/* Versions Timeline */}
      <section className="mb-8">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          {zh.prompt.versionCount.replace('{count}', String(versionCount))}
        </h3>
        <VersionTimeline promptId={prompt.id} />
      </section>

      {/* Model Variants */}
      <section>
        <VariantList promptId={prompt.id} />
      </section>
    </div>
  );
};
