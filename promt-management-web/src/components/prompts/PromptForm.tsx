import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { MarkdownEditor } from '../common/MarkdownEditor';
import { TagSelector } from '../tags/TagSelector';
import { usePrompts, useTags } from '../../hooks';
import * as promptDb from '../../db';
import * as tagDb from '../../db';
import { getErrorMessage } from '../../utils';
import zh from '../../i18n/zh';
import toast from 'react-hot-toast';

export const PromptForm: React.FC = () => {
  const navigate = useNavigate();
  const { promptId } = useParams<{ promptId: string }>();
  const isEdit = !!promptId;

  const { createPromptWithVersion, editPrompt } = usePrompts();
  const { tags, loadTags } = useTags();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [content, setContent] = useState('');
  const [changeLog, setChangeLog] = useState('');
  const [selectedTagIds, setSelectedTagIds] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadTags();
  }, [loadTags]);

  // Load existing prompt data for edit mode
  useEffect(() => {
    if (isEdit && promptId) {
      const loadPrompt = async () => {
        const prompt = await promptDb.getPromptById(promptId);
        if (prompt) {
          setTitle(prompt.title);
          setDescription(prompt.description);
          const ptags = await tagDb.getTagsForPrompt(promptId);
          setSelectedTagIds(ptags.map((t) => t.id));
        }
      };
      loadPrompt();
    }
  }, [isEdit, promptId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    if (!isEdit && !content.trim()) return;

    setSaving(true);
    try {
      if (isEdit && promptId) {
        await editPrompt(promptId, {
          title: title.trim(),
          description: description.trim(),
          tagIds: selectedTagIds,
        });
        toast.success(zh.prompt.updateSuccess);
        navigate(`/prompts/${promptId}`);
      } else {
        const newId = await createPromptWithVersion({
          title: title.trim(),
          description: description.trim(),
          tagIds: selectedTagIds,
          firstVersionContent: content,
          firstVersionChangeLog: changeLog || undefined,
        });
        toast.success(zh.prompt.createSuccess);
        navigate(`/prompts/${newId}`);
      }
    } catch (error) {
      toast.error(getErrorMessage(error, '操作失败'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="p-6 max-w-4xl">
      {/* Back button */}
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 mb-4 transition-colors"
      >
        <ArrowLeft size={16} />
        {zh.actions.back}
      </button>

      <h2 className="text-xl font-bold text-gray-900 mb-6">
        {isEdit ? zh.actions.edit : zh.actions.newPrompt}
      </h2>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Title */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            {zh.prompt.title} <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="输入提示词标题..."
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:border-blue-400 focus:ring-1 focus:ring-blue-400 outline-none text-sm"
            required
          />
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            {zh.prompt.description}
          </label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="简短描述这个提示词的用途..."
            rows={2}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:border-blue-400 focus:ring-1 focus:ring-blue-400 outline-none text-sm resize-none"
          />
        </div>

        {/* Tags */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            {zh.prompt.tags}
          </label>
          <TagSelector
            tags={tags}
            selectedIds={selectedTagIds}
            onToggle={(tagId) =>
              setSelectedTagIds((prev) =>
                prev.includes(tagId)
                  ? prev.filter((id) => id !== tagId)
                  : [...prev, tagId]
              )
            }
          />
        </div>

        {/* Markdown Content (only for creating new prompt) */}
        {!isEdit && (
          <>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {zh.version.content} <span className="text-red-500">*</span>
              </label>
              <MarkdownEditor value={content} onChange={setContent} height={350} />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {zh.version.changeLog}
              </label>
              <input
                type="text"
                value={changeLog}
                onChange={(e) => setChangeLog(e.target.value)}
                placeholder={zh.version.changeLogPlaceholder}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:border-blue-400 focus:ring-1 focus:ring-blue-400 outline-none text-sm"
              />
            </div>
          </>
        )}

        {/* Submit */}
        <div className="flex items-center gap-3 pt-2">
          <button
            type="submit"
            disabled={saving || !title.trim() || (!isEdit && !content.trim())}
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
