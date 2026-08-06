'use client';

import React from 'react';
import { useApp } from '@/context/AppContext';
import { Download, FileText, Printer, X } from 'lucide-react';

interface ReportModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ReportModal: React.FC<ReportModalProps> = ({ isOpen, onClose }) => {
  const { products, movements, categories, settings } = useApp();
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    const timer = setTimeout(() => setMounted(true), 0);
    return () => clearTimeout(timer);
  }, []);

  if (!isOpen) return null;

  const totalValue = products.reduce((acc, p) => acc + p.price * p.quantity, 0);
  const lowStockCount = products.filter((p) => p.quantity <= p.min_quantity).length;
  const inMovements = movements.filter((m) => m.type === 'IN');
  const outMovements = movements.filter((m) => m.type === 'OUT');

  const formatPrice = (val: number) => {
    if (settings.currency === 'UZS') {
      return (val * settings.exchangeRateUZS).toLocaleString('uz-UZ') + " so'm";
    }
    return '$' + val.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  };

  const handlePrint = () => {
    window.print();
  };

  const handleExportProductsCSV = () => {
    const headers = ['ID', 'Nomi', 'SKU', 'Kategoriya', 'Miqdor', 'Min Miqdor', 'Narx ($)', 'Jami Qiymat ($)', 'Joylashuv'];
    const rows = products.map((p) => [
      p.id,
      `"${p.name.replace(/"/g, '""')}"`,
      p.sku,
      p.category,
      p.quantity,
      p.min_quantity,
      p.price,
      p.price * p.quantity,
      `"${p.location.warehouse} - ${p.location.shelf}"`,
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Hisobot_Ombor_Inventar_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white dark:bg-gray-800 rounded-2xl max-w-2xl w-full my-8 shadow-2xl border border-gray-200 dark:border-gray-700 overflow-hidden relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="p-6 border-b border-gray-100 dark:border-gray-700">
          <h3 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <FileText className="w-5 h-5 text-purple-600" /> Omborxona Analitik Hisoboti
          </h3>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            Hujjat tuzilgan sana: {mounted ? new Date().toLocaleDateString('uz-UZ') : ''}
          </p>
        </div>

        <div className="p-6 space-y-6 text-sm max-h-[75vh] overflow-y-auto" id="printable-report">
          {/* Executive Summary Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
            <div className="p-3 rounded-xl bg-gray-50 dark:bg-gray-700/50">
              <span className="text-[11px] text-gray-500">Jami Tovarlar</span>
              <p className="text-lg font-bold text-gray-900 dark:text-white mt-0.5">{products.length} tur</p>
            </div>
            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40">
              <span className="text-[11px] text-rose-600 font-semibold">Kam Qolgan</span>
              <p className="text-lg font-bold text-rose-700 dark:text-rose-300 mt-0.5">{lowStockCount} ta</p>
            </div>
            <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40">
              <span className="text-[11px] text-emerald-600 font-semibold">Ombor Qiymati</span>
              <p className="text-sm font-bold text-emerald-700 dark:text-emerald-300 mt-0.5 truncate">{formatPrice(totalValue)}</p>
            </div>
            <div className="p-3 rounded-xl bg-purple-50 dark:bg-purple-950/40">
              <span className="text-[11px] text-purple-600 font-semibold">Jami Kirim-Chiqim</span>
              <p className="text-lg font-bold text-purple-700 dark:text-purple-300 mt-0.5">{movements.length} ta</p>
            </div>
          </div>

          {/* Category breakdown table */}
          <div>
            <h4 className="font-bold text-xs uppercase tracking-wider text-gray-500 mb-2">
              Kategoriyalar Bo&apos;yicha Inventar
            </h4>
            <div className="border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden text-xs">
              <table className="w-full text-left">
                <thead className="bg-gray-50 dark:bg-gray-700/50 text-gray-500">
                  <tr>
                    <th className="py-2 px-3">Kategoriya</th>
                    <th className="py-2 px-3">Tovarlar turi</th>
                    <th className="py-2 px-3">Jami miqdor</th>
                    <th className="py-2 px-3 text-right">Kategoriya qiymati</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-700/50">
                  {categories.map((c) => {
                    const catProds = products.filter((p) => p.category === c.name);
                    const qty = catProds.reduce((acc, p) => acc + p.quantity, 0);
                    const val = catProds.reduce((acc, p) => acc + p.price * p.quantity, 0);

                    return (
                      <tr key={c.id}>
                        <td className="py-2 px-3 font-semibold text-gray-900 dark:text-white">{c.name}</td>
                        <td className="py-2 px-3">{catProds.length} tur</td>
                        <td className="py-2 px-3 font-bold">{qty} dona</td>
                        <td className="py-2 px-3 text-right font-bold">{formatPrice(val)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-100 dark:border-gray-700">
            <button
              onClick={handleExportProductsCSV}
              className="px-4 py-2 rounded-xl bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200 text-xs font-semibold flex items-center gap-1.5"
            >
              <Download className="w-4 h-4" /> CSV Yuklash
            </button>
            <button
              onClick={handlePrint}
              className="px-5 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-semibold flex items-center gap-1.5 shadow-md"
            >
              <Printer className="w-4 h-4" /> Chop etish (Print)
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
