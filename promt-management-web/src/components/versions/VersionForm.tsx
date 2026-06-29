import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { MarkdownEditor } from '../common/MarkdownEditor';
import { useVersions } from '../../hooks';
import { getErrorMessage } from '../../utils';
import zh from '../../i18n/zh';
import toast from 'react-hot-toast';

export const VersionForm: React.FC = () => {
  const navigate = useNavigate();
  const { promptId } = useParams<{ promptId: string }>();
  const { createNewVersion } = useVersions(promptId);

  const [content, setContent] = useState('');
  const [changeLog, setChangeLog] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!promptId || !content.trim()) return;

    setSaving(true);
    try {
      const id = await createNewVersion({
        promptId,
        contentMd: content,
        changeLog: changeLog || '无变更说明',
      });
      toast.success(zh.version.createSuccess);
      navigate(`/prompts/${promptId}/versions/${id}`);
    } catch (error) {
      toast.error(getErrorMessage(error, '创建版本失败'));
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

      <h2 className="text-xl font-bold text-gray-900 mb-6">{zh.version.newVersion}</h2>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            {zh.version.content} <span className="text-red-500">*</span>
          </label>
          <MarkdownEditor value={content} onChange={setContent} height={400} />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            {zh.version.changeLog}
          </label>
          <textarea
            value={changeLog}
            onChange={(e) => setChangeLog(e.target.value)}
            placeholder={zh.version.changeLogPlaceholder}
            rows={3}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:border-blue-400 focus:ring-1 focus:ring-blue-400 outline-none text-sm resize-none"
          />
        </div>

        <div className="flex items-center gap-3 pt-2">
          <button
            type="submit"
            disabled={saving || !content.trim()}
            className="px-6 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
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
