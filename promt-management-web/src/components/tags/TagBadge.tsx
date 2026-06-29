import React from 'react';
import { X } from 'lucide-react';

interface TagBadgeProps {
  name: string;
  color: string;
  size?: 'sm' | 'md';
  removable?: boolean;
  onRemove?: () => void;
  onClick?: () => void;
  isActive?: boolean;
}

export const TagBadge: React.FC<TagBadgeProps> = ({
  name,
  color,
  size = 'sm',
  removable = false,
  onRemove,
  onClick,
  isActive = false,
}) => {
  const sizeClasses = size === 'sm' ? 'text-xs px-2 py-0.5' : 'text-sm px-3 py-1';

  return (
    <span
      onClick={onClick}
      className={`
        inline-flex items-center gap-1 rounded-full font-medium transition-all
        ${sizeClasses}
        ${onClick ? 'cursor-pointer hover:shadow-sm' : ''}
        ${isActive ? 'ring-2 ring-offset-1' : ''}
      `}
      style={{
        backgroundColor: `${color}18`,
        color: color,
        ...(isActive ? { ringColor: color } : {}),
      }}
    >
      <span
        className="w-1.5 h-1.5 rounded-full flex-shrink-0"
        style={{ backgroundColor: color }}
      />
      {name}
      {removable && onRemove && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            onRemove();
          }}
          className="ml-0.5 hover:opacity-70"
        >
          <X size={12} />
        </button>
      )}
    </span>
  );
};
