'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { Eye, EyeOff, Lock, Mail, Package, ShieldCheck, UserCheck } from 'lucide-react';

export const LoginView: React.FC = () => {
  const { login, addToast } = useApp();

  const [email, setEmail] = useState('admin@example.com');
  const [password, setPassword] = useState('Admin123!');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (!email.trim()) {
      setErrorMessage('Email manzilini kiriting');
      return;
    }
    if (!password) {
      setErrorMessage('Parolni kiriting');
      return;
    }
    if (password.length < 8) {
      setErrorMessage('Parol kamida 8 ta belgidan iborat bo\'lishi kerak');
      return;
    }

    setIsLoading(true);
    setTimeout(() => {
      const success = login(email, password);
      setIsLoading(false);
      if (!success) {
        setErrorMessage('Email yoki parol noto\'g\'ri');
      }
    }, 500);
  };

  const handleQuickLogin = (emailPreset: string, passPreset: string) => {
    setEmail(emailPreset);
    setPassword(passPreset);
    setIsLoading(true);
    setTimeout(() => {
      login(emailPreset, passPreset);
      setIsLoading(false);
    }, 300);
  };

  const handleForgotPassword = () => {
    addToast(
      'info',
      'Parolni Tiklash',
      'Tizim administratoriga (admin@example.com) murojaat qiling yoki parolni qayta tiklash havolasidan foydalaning.'
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 flex items-center justify-center p-4 relative overflow-hidden font-sans">
      {/* Background Decorative Ripples */}
      <div className="absolute -top-40 -left-40 w-96 h-96 bg-blue-600/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-purple-600/20 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-md w-full bg-white/95 dark:bg-gray-900/95 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/20 p-8 relative z-10 space-y-6">
        {/* Logo & Header */}
        <div className="text-center space-y-2">
          <div className="w-16 h-16 rounded-2xl bg-blue-600 text-white flex items-center justify-center font-bold mx-auto shadow-lg shadow-blue-500/30">
            <Package className="w-9 h-9" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Omborxona <span className="text-blue-600 dark:text-blue-400">WMS</span>
          </h1>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            Savdo Markazi Omborxonasini Boshqarish Tizimi
          </p>
        </div>

        {/* Quick Demo Login Cards */}
        <div className="p-3 bg-blue-50/70 dark:bg-blue-950/40 rounded-2xl border border-blue-100 dark:border-blue-800/60 space-y-2">
          <p className="text-[11px] font-bold uppercase tracking-wider text-blue-700 dark:text-blue-300 text-center">
            ⚡ Tezkor Sinov Kirishi (Demo)
          </p>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <button
              type="button"
              onClick={() => handleQuickLogin('admin@example.com', 'Admin123!')}
              className="p-2 rounded-xl bg-white dark:bg-gray-800 border border-blue-200 dark:border-blue-700 text-blue-700 dark:text-blue-300 font-semibold hover:bg-blue-50 transition-colors flex items-center justify-center gap-1.5"
            >
              <ShieldCheck className="w-3.5 h-3.5" /> 👑 Admin
            </button>
            <button
              type="button"
              onClick={() => handleQuickLogin('staff@example.com', 'Staff123!')}
              className="p-2 rounded-xl bg-white dark:bg-gray-800 border border-blue-200 dark:border-blue-700 text-blue-700 dark:text-blue-300 font-semibold hover:bg-blue-50 transition-colors flex items-center justify-center gap-1.5"
            >
              <UserCheck className="w-3.5 h-3.5" /> 👤 Omborchi
            </button>
          </div>
        </div>

        {/* Error message */}
        {errorMessage && (
          <div className="p-3 rounded-xl bg-rose-50 text-rose-700 border border-rose-200 text-xs font-semibold text-center animate-shake">
            ⚠️ {errorMessage}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
              Email manzil *
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="email"
                required
                placeholder="admin@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-10 pr-4 py-3 text-sm rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
              Parol * (8+ belgi)
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-10 py-3 text-sm rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white focus:outline-none focus:border-blue-500"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs">
            <label className="flex items-center gap-2 cursor-pointer text-gray-600 dark:text-gray-300">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="rounded text-blue-600 focus:ring-blue-500"
              />
              <span>Eslab qolish</span>
            </label>

            <button
              type="button"
              onClick={handleForgotPassword}
              className="text-blue-600 dark:text-blue-400 font-semibold hover:underline"
            >
              Parolni unutdingizmi?
            </button>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-lg shadow-blue-600/30 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {isLoading ? (
              <span className="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              'Kirish'
            )}
          </button>
        </form>

        <div className="text-center text-[11px] text-gray-400 border-t border-gray-100 dark:border-gray-800 pt-4">
          Savdo Markazi Omborxona Tizimi &copy; 2026. Barcha huquqlar himoyalangan.
        </div>
      </div>
    </div>
  );
};
