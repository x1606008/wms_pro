'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import {
  AlertTriangle,
  Bell,
  ChevronDown,
  LogOut,
  Moon,
  Package,
  Search,
  Sun,
  UserCheck,
  User as UserIcon,
} from 'lucide-react';

interface NavbarProps {
  onOpenSearchModal?: () => void;
  onOpenSettings?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onOpenSettings }) => {
  const { currentUser, logout, darkMode, setDarkMode, products, users, switchAccount, setActiveTab } = useApp();
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [globalSearch, setGlobalSearch] = useState('');
  const [mounted, setMounted] = useState(false);

  React.useEffect(() => {
    const timer = setTimeout(() => setMounted(true), 0);
    return () => clearTimeout(timer);
  }, []);

  const isDark = mounted ? darkMode : true;

  // Low stock items count for notification center
  const lowStockProducts = products.filter((p) => p.quantity <= p.min_quantity);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (globalSearch.trim()) {
      setActiveTab('products');
    }
  };

  return (
    <header className="sticky top-0 z-30 bg-slate-950/80 backdrop-blur-md border-b border-slate-800 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Brand / Logo */}
        <div className="flex items-center gap-3 shrink-0">
          <div className="w-9 h-9 bg-blue-600 rounded-lg flex items-center justify-center text-white shadow-lg shadow-blue-600/20">
            <Package className="w-5 h-5" />
          </div>
          <div className="hidden sm:block">
            <h1 className="font-bold text-white text-base leading-tight tracking-tight">
              WMS Pro
            </h1>
            <p className="text-[11px] text-slate-400">Omborxona Tizimi</p>
          </div>
        </div>

        {/* Global Search Bar */}
        <div className="flex-1 max-w-md mx-2">
          <form onSubmit={handleSearchSubmit} className="relative">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              placeholder="Qidiruv (nom, SKU, shtrix-kod)..."
              value={globalSearch}
              onChange={(e) => setGlobalSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 text-sm rounded-full bg-slate-900 border border-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-600 text-slate-200 placeholder-slate-500 transition-all"
            />
          </form>
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Notifications Dropdown */}
          <div className="relative">
            <button
              onClick={() => setShowNotifications(!showNotifications)}
              className="relative p-2 rounded-full text-slate-400 hover:text-white bg-slate-900 border border-slate-800 transition-colors"
              title="Bildirishnomalar"
            >
              <Bell className="w-5 h-5" />
              {lowStockProducts.length > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-rose-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center animate-pulse">
                  {lowStockProducts.length}
                </span>
              )}
            </button>

            {showNotifications && (
              <div className="absolute right-0 mt-2 w-80 bg-slate-900 rounded-2xl shadow-2xl border border-slate-800 py-2 z-50 animate-in fade-in slide-in-from-top-2">
                <div className="px-4 py-2 border-b border-slate-800 flex items-center justify-between">
                  <h3 className="font-semibold text-sm text-white flex items-center gap-1.5">
                    <AlertTriangle className="w-4 h-4 text-amber-400" />
                    Kam Qolgan Tovarlar
                  </h3>
                  <span className="text-xs bg-amber-500/10 border border-amber-500/20 text-amber-400 px-2 py-0.5 rounded-full font-bold">
                    {lowStockProducts.length} ta
                  </span>
                </div>
                <div className="max-h-64 overflow-y-auto divide-y divide-slate-800/60">
                  {lowStockProducts.length === 0 ? (
                    <div className="p-4 text-center text-xs text-slate-400">
                      Barcha tovarlar zaxirasi yetarli 👍
                    </div>
                  ) : (
                    lowStockProducts.map((p) => (
                      <div
                        key={p.id}
                        onClick={() => {
                          setActiveTab('products');
                          setShowNotifications(false);
                        }}
                        className="p-3 hover:bg-slate-800/60 cursor-pointer transition-colors flex items-center justify-between"
                      >
                        <div>
                          <p className="text-xs font-medium text-white line-clamp-1">{p.name}</p>
                          <p className="text-[11px] text-slate-400">
                            SKU: {p.sku} | Joylashuv: {p.location.shelf}
                          </p>
                        </div>
                        <div className="text-right shrink-0">
                          <span className="text-xs font-bold text-rose-400">
                            {p.quantity} / min {p.min_quantity}
                          </span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Theme Toggle Button */}
          <button
            onClick={() => setDarkMode(!darkMode)}
            className="p-2 rounded-full text-slate-400 hover:text-white bg-slate-900 border border-slate-800 transition-colors"
            title={isDark ? 'Yorug\' rejim' : 'Qorong\'u rejim'}
          >
            {isDark ? <Sun className="w-5 h-5 text-amber-400" /> : <Moon className="w-5 h-5" />}
          </button>

          {/* User Profile & Account Switcher */}
          <div className="relative">
            <button
              onClick={() => setShowUserMenu(!showUserMenu)}
              className="flex items-center gap-2.5 p-1.5 pl-2 rounded-2xl bg-slate-900 border border-slate-800 hover:bg-slate-800/80 transition-colors"
            >
              <div className="w-8 h-8 rounded-full bg-blue-500/20 border border-blue-500/30 text-blue-400 flex items-center justify-center font-bold text-xs overflow-hidden">
                {currentUser?.avatar_url ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img src={currentUser.avatar_url} alt={currentUser.full_name} className="w-full h-full object-cover" />
                ) : (
                  <UserIcon className="w-4 h-4" />
                )}
              </div>
              <div className="hidden lg:block text-left">
                <p className="text-xs font-semibold text-white leading-tight">
                  {currentUser?.full_name || 'Foydalanuvchi'}
                </p>
                <span
                  className={`text-[10px] font-medium px-1.5 py-0.5 rounded-full inline-block ${
                    currentUser?.role === 'admin'
                      ? 'bg-purple-500/10 text-purple-400 border border-purple-500/20'
                      : 'bg-blue-500/10 text-blue-400 border border-blue-500/20'
                  }`}
                >
                  {currentUser?.role === 'admin' ? 'Administrator' : 'Omborchi'}
                </span>
              </div>
              <ChevronDown className="w-4 h-4 text-slate-400" />
            </button>

            {/* Profile Dropdown */}
            {showUserMenu && (
              <div className="absolute right-0 mt-2 w-64 bg-slate-900 rounded-2xl shadow-2xl border border-slate-800 py-2 z-50">
                <div className="px-4 py-2 border-b border-slate-800">
                  <p className="text-[11px] text-slate-400">Tizimdagi foydalanuvchi:</p>
                  <p className="text-sm font-bold text-white">{currentUser?.full_name}</p>
                  <p className="text-xs text-slate-400 truncate">{currentUser?.email}</p>
                </div>

                {/* Switch Role Quick Tester */}
                <div className="px-3 py-2 border-b border-slate-800">
                  <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1 px-1">
                    Tezkor Rol Almashtirish
                  </p>
                  <div className="space-y-1">
                    {users.map((u) => (
                      <button
                        key={u.id}
                        onClick={() => {
                          switchAccount(u.id);
                          setShowUserMenu(false);
                        }}
                        className={`w-full text-left px-2.5 py-1.5 rounded-xl text-xs flex items-center justify-between transition-colors ${
                          u.id === currentUser?.id
                            ? 'bg-blue-600/20 text-blue-400 font-semibold border border-blue-500/30'
                            : 'hover:bg-slate-800 text-slate-300'
                        }`}
                      >
                        <span className="truncate">{u.full_name} ({u.role})</span>
                        {u.id === currentUser?.id && <UserCheck className="w-3.5 h-3.5 shrink-0" />}
                      </button>
                    ))}
                  </div>
                </div>

                {onOpenSettings && currentUser?.role === 'admin' && (
                  <button
                    onClick={() => {
                      onOpenSettings();
                      setShowUserMenu(false);
                    }}
                    className="w-full text-left px-4 py-2.5 text-xs text-slate-300 hover:bg-slate-800 flex items-center gap-2"
                  >
                    ⚙️ Tizim Sozlamalari
                  </button>
                )}

                <button
                  onClick={() => {
                    logout();
                    setShowUserMenu(false);
                  }}
                  className="w-full text-left px-4 py-2.5 text-xs text-rose-400 hover:bg-rose-500/10 flex items-center gap-2 font-medium"
                >
                  <LogOut className="w-4 h-4" /> Chiqish
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
