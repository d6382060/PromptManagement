import React from 'react';
import { FileText } from 'lucide-react';

interface EmptyStateProps {
  message: string;
  icon?: React.ReactNode;
}

export const EmptyState: React.FC<EmptyStateProps> = ({ message, icon }) => (
  <div className="flex flex-col items-center justify-center py-16 text-gray-400">
    <div className="mb-4">
      {icon || <FileText size={48} strokeWidth={1.5} />}
    </div>
    <p className="text-sm">{message}</p>
  </div>
);
