import { create } from 'zustand';

export interface ConfirmDialogState {
  title: string;
  message: string;
  onConfirm: () => void;
}

interface UIState {
  sidebarCollapsed: boolean;
  confirmDialog: ConfirmDialogState | null;

  toggleSidebar: () => void;
  showConfirm: (dialog: ConfirmDialogState) => void;
  hideConfirm: () => void;
}

export const useUIStore = create<UIState>((set) => ({
  sidebarCollapsed: false,
  confirmDialog: null,

  toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),
  showConfirm: (dialog) => set({ confirmDialog: dialog }),
  hideConfirm: () => set({ confirmDialog: null }),
}));
