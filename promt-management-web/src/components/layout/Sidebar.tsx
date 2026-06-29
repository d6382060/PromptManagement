import React, { useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import { Tags, FileText } from 'lucide-react';
import { TagSelector } from '../tags/TagSelector';
import { useTags } from '../../hooks';
import { usePromptStore } from '../../store';
import zh from '../../i18n/zh';

export const Sidebar: React.FC = () => {
  const { tags, loadTags } = useTags();
  const { filterTagIds, toggleFilterTag } = usePromptStore();

  useEffect(() => {
    loadTags();
  }, [loadTags]);

  return (
    <aside className="w-60 border-r border-gray-200 bg-gray-50 flex flex-col flex-shrink-0 overflow-y-auto">
      <nav className="p-3 space-y-1">
        <NavLink
          to="/"
          end
          className={({ isActive }) =>
            `flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
              isActive
                ? 'bg-blue-50 text-blue-700'
                : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
            }`
          }
        >
          <FileText size={16} />
          {zh.nav.allPrompts}
        </NavLink>

        <NavLink
          to="/tags"
          className={({ isActive }) =>
            `flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
              isActive
                ? 'bg-blue-50 text-blue-700'
                : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
            }`
          }
        >
          <Tags size={16} />
          {zh.nav.tagManagement}
        </NavLink>
      </nav>

      <div className="px-3 py-2">
        <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2 px-1">
          标签筛选
        </h3>
        <TagSelector
          tags={tags}
          selectedIds={filterTagIds}
          onToggle={toggleFilterTag}
          compact
        />
      </div>
    </aside>
  );
};
