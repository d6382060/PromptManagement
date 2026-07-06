import React, { useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import { Header } from './Header';
import { Sidebar } from './Sidebar';
import { ConfirmDialog } from '../common/ConfirmDialog';
import { useLocalSync } from '../../hooks';
import { Toaster } from 'react-hot-toast';

export const MainLayout: React.FC = () => {
  const { syncIfNeeded } = useLocalSync();

  useEffect(() => {
    syncIfNeeded().catch(() => undefined);
  }, [syncIfNeeded]);

  return (
    <div className="h-screen flex flex-col bg-white">
      <Header />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar />
        <main className="flex-1 overflow-y-auto bg-white">
          <Outlet />
        </main>
      </div>
      <ConfirmDialog />
      <Toaster
        position="bottom-center"
        toastOptions={{
          duration: 2000,
          style: {
            fontSize: '14px',
            borderRadius: '8px',
          },
        }}
      />
    </div>
  );
};
