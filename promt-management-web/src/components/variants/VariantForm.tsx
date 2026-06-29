import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { MarkdownEditor } from '../common/MarkdownEditor';
import { useVariants } from '../../hooks';
import { MODEL_REGISTRY } from '../../types';
import * as versionDb from '../../db';
import * as variantDb from '../../db';
import { getErrorMessage } from '../../utils';
import zh from '../../i18n/zh';
import type { PromptVersion } from '../../types';
import toast from 'react-hot-toast';

export const VariantForm: React.FC = () => {
  const navigate = useNavigate();
  const { promptId, variantId } = useParams<{ promptId: string; variantId: string }>();
  const [searchParams] = useSearchParams();
  const isEdit = !!variantId;

  const { createNewVariant, editVariant } = useVariants(promptId);

  const [modelName, setModelName] = useState('');
  const [content, setContent] = useState('');
  const [basedOnVersionId, setBasedOnVersionId] = useState('');
  const [baseVersion, setBaseVersion] = useState<PromptVersion | null>(null);
  const [saving, setSaving] = useState(false);

  // Load existing variant data for edit mode
  useEffect(() => {
    if (isEdit && variantId) {
      const loadVariant = async () => {
        const v = await variantDb.getVariantById(variantId);
        if (v) {
          setModelName(v.modelName);
          setContent(v.contentMd);
          setBasedOnVersionId(v.basedOnVersionId);
          const bv = await versionDb.getVersionById(v.basedOnVersionId);
          setBaseVersion(bv || null);
        }
      };
      loadVariant();
    }
  }, [isEdit, variantId]);

  // Set basedOnVersionId from query param for new variant
  useEffect(() => {
    if (!isEdit) {
      const versionIdFromQuery = searchParams.get('basedOnVersion');
      if (versionIdFromQuery) {
        setBasedOnVersionId(versionIdFromQuery);
        versionDb.getVersionById(versionIdFromQuery).then((v) => {
          setBaseVersion(v || null);
        });
      }
    }
  }, [isEdit, searchParams]);

  // Filter models that aren't already used with this version
  const availableModels = useMemo(() => {
    return MODEL_REGISTRY;
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!promptId || !modelName || !content.trim()) return;

    setSaving(true);
    try {
      if (isEdit && variantId) {
        await editVariant(variantId, { contentMd: content });
        toast.success(zh.variant.updateSuccess);
        navigate(`/prompts/${promptId}/variants/${variantId}`);
      } else {
        if (!basedOnVersionId) {
          toast.error(zh.variant.needGeneralVersion);
          return;
        }
        const id = await createNewVariant({
          promptId,
          basedOnVersionId,
          modelName,
          contentMd: content,
        });
        toast.success(zh.variant.createSuccess);
        navigate(`/prompts/${promptId}/variants/${id}`);
      }
    } catch (error) {
      toast.error(getErrorMessage(error, '操作失败'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="p-6 max-w-4xl">
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 mb-4 transition-colors"
      >
        <ArrowLeft size={16} />
        {zh.actions.back}
      </button>

      <h2 className="text-xl font-bold text-gray-900 mb-6">
        {isEdit ? zh.actions.edit : zh.variant.newVariant}
      </h2>

      {baseVersion && (
        <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg text-sm text-blue-700">
          {zh.version.basedOn.replace('{number}', String(baseVersion.versionNumber))}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Model Selector */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            {zh.variant.model} <span className="text-red-500">*</span>
          </label>
          <select
            value={modelName}
            onChange={(e) => setModelName(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:border-blue-400 focus:ring-1 focus:ring-blue-400 outline-none text-sm"
            disabled={isEdit}
            required
          >
            <option value="">{zh.variant.selectModel}</option>
            {availableModels.map((model) => (
              <option key={model.id} value={model.id}>
                {model.vendor} — {model.name}
              </option>
            ))}
          </select>
        </div>

        {/* Content */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            {zh.variant.content} <span className="text-red-500">*</span>
          </label>
          <MarkdownEditor value={content} onChange={setContent} height={400} />
        </div>

        {/* Submit */}
        <div className="flex items-center gap-3 pt-2">
          <button
            type="submit"
            disabled={saving || !modelName || !content.trim()}
            className="px-6 py-2 text-sm font-medium text-white bg-purple-600 rounded-lg hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {saving ? zh.common.loading : zh.actions.save}
          </button>
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="px-6 py-2 text-sm text-gray-600 bg-white border rounded-lg hover:bg-gray-50 transition-colors"
          >
            {zh.actions.cancel}
          </button>
        </div>
      </form>
    </div>
  );
};
