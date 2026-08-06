'use client';

import React from 'react';
import { useApp } from '@/context/AppContext';
import {
  History,
  Home,
  Package,
  QrCode,
  Settings,
  Users,
} from 'lucide-react';

interface SidebarProps {
  onOpenSettings?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ onOpenSettings }) => {
  const { activeTab, setActiveTab, currentUser } = useApp();

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: Home },
    { id: 'products', label: 'Mahsulotlar', icon: Package },
    { id: 'scanner', label: 'Skaner', icon: QrCode },
    { id: 'history', label: 'Tarix', icon: History },
  ];

  // Admin exclusive items
  if (currentUser?.role === 'admin') {
    navItems.push({ id: 'users', label: 'Foydalanuvchilar', icon: Users });
  }

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-64 bg-slate-900 border-r border-slate-800 p-4 shrink-0 min-h-[calc(100vh-4rem)]">
        <div className="space-y-1 flex-1">
          <p className="px-3 text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-3">
            Asosiy Menyu
          </p>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-sm transition-all ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/25 font-bold'
                    : 'text-slate-400 hover:bg-slate-800/80 hover:text-slate-200'
                }`}
              >
                <Icon className={`w-5 h-5 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* User Card & Settings in bottom of sidebar */}
        <div className="pt-4 border-t border-slate-800 space-y-2">
          {currentUser && (
            <div className="bg-slate-800/50 border border-slate-800/80 rounded-2xl p-3 flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-blue-500/20 border border-blue-500/30 flex items-center justify-center font-bold text-blue-400 text-xs shrink-0 overflow-hidden">
                {currentUser.avatar_url ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img src={currentUser.avatar_url} alt={currentUser.full_name} className="w-full h-full object-cover" />
                ) : (
                  currentUser.full_name.slice(0, 2).toUpperCase()
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold text-white truncate">{currentUser.full_name}</p>
                <p className="text-[10px] text-slate-400 truncate capitalize">{currentUser.role === 'admin' ? 'Administrator' : 'Omborchi'}</p>
              </div>
            </div>
          )}

          {currentUser?.role === 'admin' && onOpenSettings && (
            <button
              onClick={onOpenSettings}
              className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl font-medium text-xs text-slate-400 hover:bg-slate-800 hover:text-slate-200 transition-colors"
            >
              <Settings className="w-4 h-4 text-slate-400" />
              <span>Sozlamalar</span>
            </button>
          )}
        </div>
      </aside>

      {/* Mobile Bottom Navigation Bar (< 768px) */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-slate-900/95 backdrop-blur-lg border-t border-slate-800 z-40 px-2 py-2 flex items-center justify-around shadow-2xl">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center justify-center py-1 px-3 rounded-xl transition-all ${
                isActive ? 'text-blue-400 font-bold' : 'text-slate-400'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[10px] mt-0.5">{item.label}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
};
