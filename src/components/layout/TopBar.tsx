import React from 'react';
import { Bell, Search, Wifi, WifiOff, RefreshCw, Menu } from 'lucide-react';
import { useSyncStore } from '../../store/syncStore';
import { useAuthStore } from '../../store/authStore';
import { usePOS } from '../../hooks/usePOS';
import { formatUGX } from '../../utils/format';
import { cn } from '../../lib/utils';

interface TopBarProps {
  onMenuClick: () => void;
}

export function TopBar({ onMenuClick }: TopBarProps) {
  const { isOnline, status, pendingCount } = useSyncStore();
  const { tenant } = useAuthStore();
  const { sales } = usePOS();

  const today = new Date().toISOString().split('T')[0];
  const todaySalesTotal = sales
    .filter(s => s.createdAt.startsWith(today))
    .reduce((acc, s) => acc + s.total, 0);

  return (
    <header className="h-16 bg-white border-b border-border flex items-center justify-between px-4 md:px-8 sticky top-0 z-10">
      <div className="flex items-center gap-4">
        <button 
          className="lg:hidden p-2 text-text-secondary hover:bg-surface-alt rounded-lg"
          onClick={onMenuClick}
        >
          <Menu size={24} />
        </button>
        <div className="relative hidden md:block">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" size={18} />
          <input 
            type="text" 
            placeholder="Search anything..." 
            className="pl-10 pr-4 py-2 bg-surface-alt border-none rounded-lg text-sm w-48 lg:w-64 focus:ring-2 focus:ring-accent/20 outline-none"
          />
        </div>
        <div className="hidden sm:block h-6 w-px bg-border mx-2" />
        <span className="font-semibold text-primary truncate max-w-[150px] sm:max-w-none">
          {tenant?.name || 'My Business'}
        </span>
      </div>

      <div className="flex items-center gap-3 md:gap-6">
        <div className="hidden xs:flex items-center gap-2 px-3 py-1.5 rounded-full bg-surface-alt text-[10px] md:text-xs font-medium">
          {status === 'syncing' ? (
            <RefreshCw size={14} className="animate-spin text-accent" />
          ) : isOnline ? (
            <Wifi size={14} className="text-accent" />
          ) : (
            <WifiOff size={14} className="text-danger" />
          )}
          <span className={cn(
            isOnline ? "text-accent" : "text-danger"
          )}>
            {status === 'syncing' ? 'Syncing...' : isOnline ? 'Online' : 'Offline'}
            {pendingCount > 0 && ` (${pendingCount})`}
          </span>
        </div>

        <button className="relative text-text-secondary hover:text-primary transition-colors">
          <Bell size={20} />
          <span className="absolute -top-1 -right-1 w-4 h-4 bg-danger text-white text-[10px] flex items-center justify-center rounded-full border-2 border-white">
            3
          </span>
        </button>

        <div className="flex items-center gap-3 pl-4 border-l border-border">
          <div className="text-right hidden sm:block">
            <p className="text-sm font-bold text-primary">{formatUGX(todaySalesTotal)}</p>
            <p className="text-[10px] text-text-muted uppercase tracking-wider font-bold">Today's Sales</p>
          </div>
        </div>
      </div>
    </header>
  );
}
