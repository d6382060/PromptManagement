import React, { useEffect, useState } from 'react';
import { ExternalLink, Plus, Sparkles } from 'lucide-react';
import * as promptDb from '../db';
import * as tagDb from '../db';
import * as versionDb from '../db';
import { TagBadge } from '../components/tags/TagBadge';
import { formatRelativeDate } from '../utils';
import zh from '../i18n/zh';
import type { Prompt, Tag } from '../types';
import toast, { Toaster } from 'react-hot-toast';

const PopupApp: React.FC = () => {
  const [recentPrompts, setRecentPrompts] = useState<Prompt[]>([]);
  const [promptTags, setPromptTags] = useState<Record<string, Tag[]>>({});
  const [captureTitle, setCaptureTitle] = useState('');
  const [captureContent, setCaptureContent] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const loadRecent = async () => {
      const all = await promptDb.getAllPrompts();
      const recent = all.slice(0, 5);
      setRecentPrompts(recent);

      const ptMap: Record<string, Tag[]> = {};
      for (const p of recent) {
        ptMap[p.id] = await tagDb.getTagsForPrompt(p.id);
      }
      setPromptTags(ptMap);
    };
    loadRecent();
  }, []);

  const getCurrentWindowId = async (): Promise<number> => {
    const win = await chrome.windows.getCurrent();
    return win.id!;
  };

  const handleQuickCapture = async () => {
    if (!captureTitle.trim() || !captureContent.trim()) return;

    setSaving(true);
    try {
      const promptId = await promptDb.createPrompt({
        title: captureTitle.trim(),
        description: '',
        isArchived: 0,
      });
      await versionDb.createVersion({
        promptId,
        versionNumber: 1,
        contentMd: captureContent,
        changeLog: '通过快速捕获创建',
      });
      setCaptureTitle('');
      setCaptureContent('');
      toast.success(zh.prompt.createSuccess);

      // Refresh recent list
      const all = await promptDb.getAllPrompts();
      setRecentPrompts(all.slice(0, 5));

      // Open side panel for the current window
      if (chrome.sidePanel) {
        const windowId = await getCurrentWindowId();
        await chrome.sidePanel.open({ windowId });
      }
      window.close();
    } catch {
      toast.error('保存失败');
    } finally {
      setSaving(false);
    }
  };

  const openSidePanel = async () => {
    if (chrome.sidePanel) {
      const windowId = await getCurrentWindowId();
      await chrome.sidePanel.open({ windowId });
    }
    window.close();
  };

  return (
    <div className="w-80 bg-white">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b bg-gradient-to-r from-blue-50 to-purple-50">
        <div className="flex items-center gap-2">
          <Sparkles size={18} className="text-blue-600" />
          <h1 className="text-sm font-bold text-gray-900">{zh.app.title}</h1>
        </div>
        <button
          onClick={openSidePanel}
          className="text-gray-400 hover:text-gray-600 transition-colors"
          title={zh.actions.openFullPanel}
        >
          <ExternalLink size={16} />
        </button>
      </div>

      {/* Quick Capture */}
      <div className="p-3 border-b bg-gray-50">
        <h2 className="text-xs font-semibold text-gray-500 uppercase mb-2">
          {zh.actions.quickCapture}
        </h2>
        <input
          type="text"
          value={captureTitle}
          onChange={(e) => setCaptureTitle(e.target.value)}
          placeholder="提示词标题..."
          className="w-full px-2.5 py-1.5 text-xs border border-gray-200 rounded-md focus:border-blue-400 focus:ring-1 focus:ring-blue-400 outline-none mb-2"
        />
        <textarea
          value={captureContent}
          onChange={(e) => setCaptureContent(e.target.value)}
          placeholder="粘贴提示词内容 (Markdown)..."
          rows={4}
          className="w-full px-2.5 py-1.5 text-xs border border-gray-200 rounded-md focus:border-blue-400 focus:ring-1 focus:ring-blue-400 outline-none resize-none"
        />
        <button
          onClick={handleQuickCapture}
          disabled={saving || !captureTitle.trim() || !captureContent.trim()}
          className="flex items-center gap-1 mt-2 px-3 py-1.5 text-xs font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          <Plus size={12} />
          {zh.actions.save}
        </button>
      </div>

      {/* Recent Prompts */}
      <div className="p-3">
        <h2 className="text-xs font-semibold text-gray-500 uppercase mb-2">
          最近提示词
        </h2>
        {recentPrompts.length === 0 ? (
          <p className="text-xs text-gray-400 py-2">{zh.common.empty}</p>
        ) : (
          <div className="space-y-1.5">
            {recentPrompts.map((p) => (
              <a
                key={p.id}
                href="#"
                onClick={(e) => {
                  e.preventDefault();
                  openSidePanel();
                }}
                className="block p-2 rounded-md hover:bg-gray-50 transition-colors border border-transparent hover:border-gray-200"
              >
                <div className="text-xs font-medium text-gray-800 truncate">{p.title}</div>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-xs text-gray-400">
                    {formatRelativeDate(p.updatedAt)}
                  </span>
                  {(promptTags[p.id] || []).slice(0, 2).map((tag) => (
                    <TagBadge key={tag.id} name={tag.name} color={tag.color} size="sm" />
                  ))}
                </div>
              </a>
            ))}
          </div>
        )}
      </div>

      <Toaster
        position="bottom-center"
        toastOptions={{
          duration: 2000,
          style: { fontSize: '12px', borderRadius: '6px' },
        }}
      />
    </div>
  );
};

export default PopupApp;
