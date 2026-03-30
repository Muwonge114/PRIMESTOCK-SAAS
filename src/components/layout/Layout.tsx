import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { TopBar } from './TopBar';
import { useSync } from '../../hooks/useSync';
import { Toaster } from 'react-hot-toast';

export function Layout() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  useSync();

  return (
    <div className="flex min-h-screen bg-[#F7F9FC]">
      <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />
      <div className="flex-1 flex flex-col min-w-0">
        <TopBar onMenuClick={() => setIsSidebarOpen(true)} />
        <main className="p-4 md:p-8 max-w-[1400px] mx-auto w-full">
          <Outlet />
        </main>
      </div>
      <Toaster position="top-right" />
    </div>
  );
}
