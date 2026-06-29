import React from 'react';
import { Plus, Sparkles } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { usePromptStore } from '../../store';
import { SearchInput } from '../common/SearchInput';
import zh from '../../i18n/zh';

export const Header: React.FC = () => {
  const navigate = useNavigate();
  const { searchQuery, setSearchQuery } = usePromptStore();

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
  };

  return (
    <header className="h-14 border-b border-gray-200 bg-white flex items-center justify-between px-4 flex-shrink-0">
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2">
          <Sparkles size={20} className="text-blue-600" />
          <h1 className="text-lg font-bold text-gray-900">{zh.app.title}</h1>
        </div>
      </div>

      <div className="flex items-center gap-3 flex-1 max-w-md mx-4">
        <SearchInput value={searchQuery} onChange={handleSearchChange} />
      </div>

      <button
        onClick={() => navigate('/prompts/new')}
        className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors"
      >
        <Plus size={16} />
        <span>{zh.actions.newPrompt}</span>
      </button>
    </header>
  );
};
