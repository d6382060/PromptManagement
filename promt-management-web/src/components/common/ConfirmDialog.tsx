import React from 'react';
import { AlertTriangle, X } from 'lucide-react';
import { useUIStore } from '../../store';
import zh from '../../i18n/zh';

export const ConfirmDialog: React.FC = () => {
  const { confirmDialog, hideConfirm } = useUIStore();

  if (!confirmDialog) return null;

  const handleConfirm = () => {
    confirmDialog.onConfirm();
    hideConfirm();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-md mx-4">
        <div className="flex items-center justify-between p-4 border-b">
          <div className="flex items-center gap-2 text-amber-600">
            <AlertTriangle size={20} />
            <h3 className="font-semibold text-gray-900">{confirmDialog.title}</h3>
          </div>
          <button
            onClick={hideConfirm}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X size={18} />
          </button>
        </div>
        <div className="p-4 text-sm text-gray-600">{confirmDialog.message}</div>
        <div className="flex justify-end gap-2 p-4 border-t bg-gray-50">
          <button
            onClick={hideConfirm}
            className="px-4 py-2 text-sm text-gray-700 bg-white border rounded-md hover:bg-gray-50 transition-colors"
          >
            {zh.actions.cancel}
          </button>
          <button
            onClick={handleConfirm}
            className="px-4 py-2 text-sm text-white bg-red-600 rounded-md hover:bg-red-700 transition-colors"
          >
            {zh.actions.confirm}
          </button>
        </div>
      </div>
    </div>
  );
};
