'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { Download, RefreshCw, Save, Trash2, Upload, X } from 'lucide-react';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({ isOpen, onClose }) => {
  const {
    settings,
    updateSettings,
    categories,
    addCategory,
    deleteCategory,
    resetToDefaultData,
    products,
    movements,
    users,
    addToast,
  } = useApp();

  const [currency, setCurrency] = useState<'USD' | 'UZS'>(settings.currency);
  const [exchangeRate, setExchangeRate] = useState<number>(settings.exchangeRateUZS);
  const [defaultMinQty, setDefaultMinQty] = useState<number>(settings.defaultMinQuantity);

  // New category inline
  const [newCatName, setNewCatName] = useState('');
  const [newCatColor, setNewCatColor] = useState('#3B82F6');

  if (!isOpen) return null;

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings({
      currency,
      exchangeRateUZS: Number(exchangeRate) || 12800,
      defaultMinQuantity: Number(defaultMinQty) || 5,
    });
    onClose();
  };

  const handleAddCat = (e: React.FormEvent) => {
    e.preventDefault();
    if (newCatName.trim()) {
      addCategory(newCatName.trim(), newCatColor);
      setNewCatName('');
    }
  };

  // Full JSON Backup Export
  const handleExportBackup = () => {
    const backupData = {
      version: '1.0',
      exportedAt: new Date().toISOString(),
      products,
      categories,
      movements,
      users,
      settings,
    };

    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(backupData, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `Omborxona_Backup_${new Date().toISOString().slice(0, 10)}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    addToast('success', 'Zaxira nusxa yuklandi', 'JSON formatidagi fayl saqlandi.');
  };

  // Full JSON Restore
  const handleImportBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        if (parsed.products && parsed.categories) {
          localStorage.setItem('omborxona_wms_data_v1', JSON.stringify(parsed));
          window.location.reload();
        } else {
          addToast('error', "Fayl formati noto'g'ri", "To'g'ri JSON zaxira faylini tanlang.");
        }
      } catch (err) {
        addToast('error', "Faylni o'qishda xatolik");
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white dark:bg-gray-800 rounded-2xl max-w-xl w-full my-8 shadow-2xl border border-gray-200 dark:border-gray-700 overflow-hidden relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="p-6 border-b border-gray-100 dark:border-gray-700">
          <h3 className="text-lg font-bold text-gray-900 dark:text-white">⚙️ Tizim Sozlamalari</h3>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            Valyuta, kategoriyalar va ma&apos;lumotlar zaxirasini boshqarish
          </p>
        </div>

        <div className="p-6 space-y-6 text-sm max-h-[75vh] overflow-y-auto">
          {/* General Form */}
          <form onSubmit={handleSaveSettings} className="space-y-4">
            <h4 className="font-bold text-xs uppercase tracking-wider text-blue-600 dark:text-blue-400">
              1. Asosiy Parmetrlar
            </h4>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                  Valyuta formati
                </label>
                <select
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value as 'USD' | 'UZS')}
                  className="w-full px-3 py-2 text-xs rounded-xl bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white"
                >
                  <option value="USD">USD ($ AQSh Dollari)</option>
                  <option value="UZS">UZS (so&apos;m O&apos;zbekiston)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                  USD/UZS Kursi (1$ = so&apos;m)
                </label>
                <input
                  type="number"
                  value={exchangeRate}
                  onChange={(e) => setExchangeRate(Number(e.target.value))}
                  className="w-full px-3 py-2 text-xs rounded-xl bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white font-bold"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                  Boshlang&apos;ich Min. Zaxira Chegarasi
                </label>
                <input
                  type="number"
                  value={defaultMinQty}
                  onChange={(e) => setDefaultMinQty(Number(e.target.value))}
                  className="w-full px-3 py-2 text-xs rounded-xl bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white font-bold"
                />
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs flex items-center gap-1.5 shadow-md"
              >
                <Save className="w-3.5 h-3.5" /> Sozlamalarni Saqlash
              </button>
            </div>
          </form>

          {/* Categories Management */}
          <div className="pt-4 border-t border-gray-100 dark:border-gray-700 space-y-3">
            <h4 className="font-bold text-xs uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
              2. Kategoriyalarni Boshqarish
            </h4>

            <form onSubmit={handleAddCat} className="flex gap-2">
              <input
                type="text"
                placeholder="Yangi kategoriya nomi"
                value={newCatName}
                onChange={(e) => setNewCatName(e.target.value)}
                className="flex-1 px-3 py-1.5 text-xs rounded-xl bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white"
              />
              <input
                type="color"
                value={newCatColor}
                onChange={(e) => setNewCatColor(e.target.value)}
                className="w-8 h-8 rounded-lg cursor-pointer bg-transparent border-none"
              />
              <button
                type="submit"
                className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-xl"
              >
                Qo&apos;shish
              </button>
            </form>

            <div className="flex flex-wrap gap-2 pt-2">
              {categories.map((cat) => (
                <div
                  key={cat.id}
                  className="px-3 py-1.5 rounded-xl text-xs font-semibold text-white flex items-center gap-2"
                  style={{ backgroundColor: cat.color }}
                >
                  <span>{cat.name}</span>
                  {categories.length > 1 && (
                    <button
                      type="button"
                      onClick={() => deleteCategory(cat.id)}
                      className="opacity-70 hover:opacity-100 p-0.5"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Backup & Data Reset */}
          <div className="pt-4 border-t border-gray-100 dark:border-gray-700 space-y-3">
            <h4 className="font-bold text-xs uppercase tracking-wider text-purple-600 dark:text-purple-400">
              3. Zaxira va Tiklash
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                onClick={handleExportBackup}
                className="p-3 rounded-xl bg-purple-50 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-800 text-purple-800 dark:text-purple-200 font-semibold text-xs flex items-center justify-center gap-2 hover:bg-purple-100 transition-colors"
              >
                <Download className="w-4 h-4" /> To&apos;liq Zaxira (JSON Export)
              </button>

              <label className="p-3 rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 text-blue-800 dark:text-blue-200 font-semibold text-xs flex items-center justify-center gap-2 cursor-pointer hover:bg-blue-100 transition-colors">
                <Upload className="w-4 h-4" /> Zaxirani Tiklash (JSON Import)
                <input type="file" accept=".json" onChange={handleImportBackup} className="hidden" />
              </label>
            </div>

            <div className="pt-2 text-center">
              <button
                onClick={() => {
                  if (confirm("Barcha ma'lumotlar dastlabki Uzbek namuna holatiga qaytarilsinmi?")) {
                    resetToDefaultData();
                    onClose();
                  }
                }}
                className="text-xs font-semibold text-rose-600 dark:text-rose-400 hover:underline flex items-center justify-center gap-1 mx-auto"
              >
                <RefreshCw className="w-3.5 h-3.5" /> Boshlang&apos;ich Namunaviy Ma&apos;lumotlarga Qaytish
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
