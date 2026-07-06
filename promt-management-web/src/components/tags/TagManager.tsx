import React, { useState, useEffect, useCallback } from 'react';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { useTags } from '../../hooks';
import { useSyncStore, useUIStore } from '../../store';
import { DEFAULT_TAG_COLORS } from '../../lib/constants';
import zh from '../../i18n/zh';
import type { TagWithCount } from '../../types';
import toast from 'react-hot-toast';

export const TagManager: React.FC = () => {
  const { editTag, deleteTagById, createNewTag, getTagsWithCount } = useTags();
  const { showConfirm } = useUIStore();
  const syncRevision = useSyncStore((state) => state.revision);
  const [tagsWithCount, setTagsWithCount] = useState<TagWithCount[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editColor, setEditColor] = useState('');
  const [newName, setNewName] = useState('');
  const [newColor, setNewColor] = useState(DEFAULT_TAG_COLORS[0]);
  const [showNewForm, setShowNewForm] = useState(false);

  const loadTagsWithCount = useCallback(async () => {
    const data = await getTagsWithCount();
    setTagsWithCount(data);
  }, [getTagsWithCount]);

  useEffect(() => {
    loadTagsWithCount();
  }, [loadTagsWithCount, syncRevision]);

  const handleCreate = async () => {
    if (!newName.trim()) return;
    await createNewTag({ name: newName.trim(), color: newColor });
    setNewName('');
    setNewColor(DEFAULT_TAG_COLORS[0]);
    setShowNewForm(false);
    await loadTagsWithCount();
    toast.success(zh.tag.createSuccess);
  };

  const handleEdit = (tag: TagWithCount) => {
    setEditingId(tag.id);
    setEditName(tag.name);
    setEditColor(tag.color);
  };

  const handleSaveEdit = async () => {
    if (!editingId || !editName.trim()) return;
    await editTag(editingId, { name: editName.trim(), color: editColor });
    setEditingId(null);
    await loadTagsWithCount();
    toast.success(zh.tag.updateSuccess);
  };

  const handleDelete = (tag: TagWithCount) => {
    showConfirm({
      title: zh.tag.deleteTag,
      message: zh.tag.deleteConfirm.replace('{name}', tag.name),
      onConfirm: async () => {
        await deleteTagById(tag.id);
        await loadTagsWithCount();
        toast.success(zh.tag.deleteSuccess);
      },
    });
  };

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold text-gray-900">{zh.tag.title}</h2>
        <button
          onClick={() => setShowNewForm(true)}
          className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Plus size={16} />
          {zh.tag.createTag}
        </button>
      </div>

      {/* New Tag Form */}
      {showNewForm && (
        <div className="mb-4 p-4 border border-blue-200 rounded-lg bg-blue-50">
          <div className="flex items-end gap-3">
            <div className="flex-1">
              <label className="block text-xs text-gray-500 mb-1">{zh.tag.name}</label>
              <input
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="输入标签名称..."
                className="w-full px-3 py-2 text-sm border rounded-md focus:border-blue-400 focus:ring-1 focus:ring-blue-400 outline-none"
                onKeyDown={(e) => e.key === 'Enter' && handleCreate()}
                autoFocus
              />
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1">{zh.tag.color}</label>
              <div className="flex gap-1">
                {DEFAULT_TAG_COLORS.slice(0, 6).map((c) => (
                  <button
                    key={c}
                    onClick={() => setNewColor(c)}
                    className={`w-7 h-7 rounded-full border-2 transition-all ${
                      newColor === c ? 'border-gray-800 scale-110' : 'border-transparent'
                    }`}
                    style={{ backgroundColor: c }}
                  />
                ))}
              </div>
            </div>
            <div className="flex gap-2">
              <button
                onClick={handleCreate}
                disabled={!newName.trim()}
                className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {zh.actions.save}
              </button>
              <button
                onClick={() => setShowNewForm(false)}
                className="px-4 py-2 text-sm text-gray-600 bg-white border rounded-md hover:bg-gray-50 transition-colors"
              >
                {zh.actions.cancel}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Tag List */}
      <div className="bg-white border rounded-lg overflow-hidden">
        {tagsWithCount.length === 0 ? (
          <div className="p-8 text-center text-gray-400 text-sm">
            {zh.common.empty}
          </div>
        ) : (
          <table className="w-full">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500">标签</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500">使用数量</th>
                <th className="text-right px-4 py-3 text-xs font-medium text-gray-500">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {tagsWithCount.map((tag) => (
                <tr key={tag.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3">
                    {editingId === tag.id ? (
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          className="px-2 py-1 text-sm border rounded focus:border-blue-400 outline-none"
                          autoFocus
                        />
                        <div className="flex gap-1">
                          {DEFAULT_TAG_COLORS.map((c) => (
                            <button
                              key={c}
                              onClick={() => setEditColor(c)}
                              className={`w-5 h-5 rounded-full border-2 ${
                                editColor === c ? 'border-gray-800' : 'border-transparent'
                              }`}
                              style={{ backgroundColor: c }}
                            />
                          ))}
                        </div>
                      </div>
                    ) : (
                      <span
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium"
                        style={{ backgroundColor: `${tag.color}18`, color: tag.color }}
                      >
                        <span
                          className="w-2 h-2 rounded-full"
                          style={{ backgroundColor: tag.color }}
                        />
                        {tag.name}
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-500">
                    {zh.tag.usageCount.replace('{count}', String(tag.promptCount))}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-1">
                      {editingId === tag.id ? (
                        <>
                          <button
                            onClick={handleSaveEdit}
                            className="px-3 py-1 text-xs font-medium text-white bg-blue-600 rounded hover:bg-blue-700"
                          >
                            {zh.actions.save}
                          </button>
                          <button
                            onClick={() => setEditingId(null)}
                            className="px-3 py-1 text-xs text-gray-600 bg-gray-100 rounded hover:bg-gray-200"
                          >
                            {zh.actions.cancel}
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            onClick={() => handleEdit(tag)}
                            className="p-1.5 text-gray-400 hover:text-blue-600 rounded hover:bg-blue-50 transition-colors"
                            title={zh.actions.edit}
                          >
                            <Pencil size={14} />
                          </button>
                          <button
                            onClick={() => handleDelete(tag)}
                            className="p-1.5 text-gray-400 hover:text-red-600 rounded hover:bg-red-50 transition-colors"
                            title={zh.actions.delete}
                          >
                            <Trash2 size={14} />
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};
