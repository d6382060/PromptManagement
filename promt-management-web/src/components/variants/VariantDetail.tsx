import React, { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Pencil, Trash2, Clock, Eye, Code2 } from 'lucide-react';
import { VariantCompare } from './VariantCompare';
import { MarkdownRenderer } from '../common/MarkdownRenderer';
import { LoadingSpinner } from '../common/LoadingSpinner';
import { useSyncStore, useUIStore } from '../../store';
import { MODEL_REGISTRY } from '../../types';
import { formatDate } from '../../utils';
import * as variantDb from '../../db';
import * as versionDb from '../../db';
import zh from '../../i18n/zh';
import type { ModelVariant, PromptVersion } from '../../types';
import toast from 'react-hot-toast';

export const VariantDetail: React.FC = () => {
  const { promptId, variantId } = useParams<{ promptId: string; variantId: string }>();
  const navigate = useNavigate();
  const { showConfirm } = useUIStore();
  const syncRevision = useSyncStore((state) => state.revision);

  const [variant, setVariant] = useState<ModelVariant | null>(null);
  const [baseVersion, setBaseVersion] = useState<PromptVersion | null>(null);
  const [loading, setLoading] = useState(true);
  const [showSource, setShowSource] = useState(false);

  const loadData = useCallback(async () => {
    if (!variantId || !promptId) return;
    setLoading(true);
    try {
      const v = await variantDb.getVariantById(variantId);
      if (!v) {
        navigate(`/prompts/${promptId}`);
        return;
      }
      setVariant(v);
      const bv = await versionDb.getVersionById(v.basedOnVersionId);
      setBaseVersion(bv || null);
    } finally {
      setLoading(false);
    }
  }, [variantId, promptId, navigate]);

  useEffect(() => {
    loadData();
  }, [loadData, syncRevision]);

  const handleDelete = () => {
    showConfirm({
      title: zh.actions.delete,
      message: zh.variant.deleteConfirm,
      onConfirm: async () => {
        if (variantId) {
          await variantDb.deleteVariant(variantId);
          toast.success(zh.variant.deleteSuccess);
          navigate(`/prompts/${promptId}`);
        }
      },
    });
  };

  if (loading || !variant) return <LoadingSpinner />;

  const modelInfo = MODEL_REGISTRY.find((m) => m.id === variant.modelName);
  const modelDisplayName = modelInfo?.name || variant.modelName;
  const modelColor = modelInfo?.color || '#6B7280';

  return (
    <div className="p-6 max-w-6xl">
      {/* Back */}
      <button
        onClick={() => navigate(`/prompts/${promptId}`)}
        className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 mb-4 transition-colors"
      >
        <ArrowLeft size={16} />
        {zh.actions.back}
      </button>

      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <div className="flex items-center gap-3">
            <span
              className="inline-flex items-center justify-center w-10 h-10 rounded-lg text-white font-bold"
              style={{ backgroundColor: modelColor }}
            >
              {modelDisplayName.charAt(0)}
            </span>
            <div>
              <h2 className="text-xl font-bold text-gray-900">{modelDisplayName} 优化版本</h2>
              <div className="flex items-center gap-1 mt-1 text-sm text-gray-400">
                <Clock size={14} />
                {formatDate(variant.createdAt)}
                {variant.createdAt !== variant.updatedAt && (
                  <span> · 已编辑</span>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => navigate(`/prompts/${promptId}/variants/${variant.id}/edit`)}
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

      {/* Comparison View */}
      {baseVersion && (
        <div className="mb-8">
          <VariantCompare
            baseContent={baseVersion.contentMd}
            baseVersionNumber={baseVersion.versionNumber}
            variantContent={variant.contentMd}
            modelName={variant.modelName}
          />
        </div>
      )}

      {/* Variant content alone */}
      <div className="border-t pt-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider">
            {showSource ? 'Markdown 源码' : `${modelDisplayName} 优化版本内容`}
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
            {variant.contentMd}
          </pre>
        ) : (
          <div className="bg-white border rounded-lg p-6">
            <MarkdownRenderer content={variant.contentMd} />
          </div>
        )}
      </div>
    </div>
  );
};
