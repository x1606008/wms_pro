'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import {
  ArrowDownRight,
  ArrowUpRight,
  Download,
  History,
  Search,
} from 'lucide-react';

export const HistoryView: React.FC = () => {
  const { movements, users } = useApp();
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    const timer = setTimeout(() => setMounted(true), 0);
    return () => clearTimeout(timer);
  }, []);

  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedUser, setSelectedUser] = useState('all');
  const [selectedType, setSelectedType] = useState('all');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  // Filtering
  const filteredMovements = movements.filter((m) => {
    const matchesSearch =
      m.product_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.product_sku.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (m.note && m.note.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesUser = selectedUser === 'all' || m.user_id === selectedUser || m.user_name === selectedUser;
    const matchesType = selectedType === 'all' || m.type === selectedType;

    let matchesDate = true;
    if (startDate) {
      matchesDate = matchesDate && new Date(m.created_at) >= new Date(startDate);
    }
    if (endDate) {
      const endD = new Date(endDate);
      endD.setHours(23, 59, 59, 999);
      matchesDate = matchesDate && new Date(m.created_at) <= endD;
    }

    return matchesSearch && matchesUser && matchesType && matchesDate;
  });

  // Export CSV
  const handleExportCSV = () => {
    const headers = ['Vaqt', 'Tovar Nomi', 'SKU', 'Foydalanuvchi', 'Turi', 'Miqdor', 'Eski Zaxira', 'Yangi Zaxira', 'Izoh'];
    const rows = filteredMovements.map((m) => [
      `"${new Date(m.created_at).toLocaleString('uz-UZ')}"`,
      `"${m.product_name.replace(/"/g, '""')}"`,
      m.product_sku,
      `"${m.user_name}"`,
      m.type,
      m.quantity,
      m.previous_quantity,
      m.new_quantity,
      `"${(m.note || '').replace(/"/g, '""')}"`,
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Tarix_Kirim_Chiqim_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Stats Calculations
  const totalOps = filteredMovements.length;
  const inOpsCount = filteredMovements.filter((m) => m.type === 'IN').length;
  const outOpsCount = filteredMovements.filter((m) => m.type === 'OUT').length;
  const inPercentage = totalOps > 0 ? Math.round((inOpsCount / totalOps) * 100) : 0;
  const outPercentage = totalOps > 0 ? Math.round((outOpsCount / totalOps) * 100) : 0;

  // Most active user
  const userCounts: Record<string, number> = {};
  filteredMovements.forEach((m) => {
    userCounts[m.user_name] = (userCounts[m.user_name] || 0) + 1;
  });
  let mostActiveUser = '-';
  let maxOps = 0;
  Object.entries(userCounts).forEach(([name, count]) => {
    if (count > maxOps) {
      maxOps = count;
      mostActiveUser = name;
    }
  });

  return (
    <div className="space-y-6 pb-12">
      {/* Title & Export */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Harakatlar Tarixi (Audit Log)</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Barcha kirim-chiqim operatsiyalarining to&apos;liq jurnali
          </p>
        </div>
        <button
          onClick={handleExportCSV}
          className="px-4 py-2.5 rounded-xl bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700 text-gray-800 dark:text-gray-200 font-semibold text-sm flex items-center gap-2 transition-colors self-start sm:self-auto"
        >
          <Download className="w-4 h-4" /> Eksport (CSV)
        </button>
      </div>

      {/* Filter Bar */}
      <div className="p-4 rounded-2xl bg-white dark:bg-gray-800 border border-gray-200/80 dark:border-gray-700/80 shadow-sm space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-3 text-xs">
          {/* Search */}
          <div className="md:col-span-2 relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Tovar nomi, SKU yoki izoh bo'yicha..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-sm rounded-xl bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:border-blue-500"
            />
          </div>

          {/* User Filter */}
          <div>
            <select
              value={selectedUser}
              onChange={(e) => setSelectedUser(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-xl bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:border-blue-500 cursor-pointer"
            >
              <option value="all">Foydalanuvchilar: Barchasi</option>
              {users.map((u) => (
                <option key={u.id} value={u.full_name}>
                  {u.full_name} ({u.role})
                </option>
              ))}
            </select>
          </div>

          {/* Movement Type Filter */}
          <div>
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-xl bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:border-blue-500 cursor-pointer"
            >
              <option value="all">Turi: Barchasi</option>
              <option value="IN">📥 Kirim (IN)</option>
              <option value="OUT">📤 Chiqim (OUT)</option>
            </select>
          </div>

          {/* Date range inputs */}
          <div className="flex items-center gap-1.5">
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full px-2 py-2 text-xs rounded-xl bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-gray-100"
              title="Boshlanish sanasi"
            />
            <span className="text-gray-400">-</span>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full px-2 py-2 text-xs rounded-xl bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-gray-100"
              title="Tugash sanasi"
            />
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200/80 dark:border-gray-700/80 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-gray-50 dark:bg-gray-700/50 text-gray-500 dark:text-gray-400 text-xs uppercase tracking-wider border-b border-gray-200 dark:border-gray-700">
              <tr>
                <th className="py-3.5 px-4">Sana & Vaqt</th>
                <th className="py-3.5 px-4">Tovar</th>
                <th className="py-3.5 px-4">Foydalanuvchi</th>
                <th className="py-3.5 px-4">Turi</th>
                <th className="py-3.5 px-4">Miqdor</th>
                <th className="py-3.5 px-4">Eski Zaxira</th>
                <th className="py-3.5 px-4">Yangi Zaxira</th>
                <th className="py-3.5 px-4">Izoh</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-700/50 text-xs text-gray-800 dark:text-gray-200">
              {filteredMovements.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-gray-400">
                    <History className="w-10 h-10 mx-auto mb-2 opacity-50" />
                    Tarixda bunday harakatlar topilmadi
                  </td>
                </tr>
              ) : (
                filteredMovements.map((m) => (
                  <tr key={m.id} className="hover:bg-gray-50/80 dark:hover:bg-gray-700/30 transition-colors">
                    <td className="py-3 px-4 font-mono text-gray-500 whitespace-nowrap">
                      {mounted
                        ? new Date(m.created_at).toLocaleString('uz-UZ', {
                            month: 'short',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                          })
                        : ''}
                    </td>
                    <td className="py-3 px-4 font-semibold text-gray-900 dark:text-white">
                      {m.product_name}
                      <span className="block text-[10px] text-gray-400 font-mono font-normal">
                        {m.product_sku}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-medium text-gray-700 dark:text-gray-300 whitespace-nowrap">
                      {m.user_name}
                      <span className="block text-[10px] text-gray-400 font-normal">
                        ({m.user_role === 'admin' ? '👑 Admin' : '👤 Omborchi'})
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full font-bold text-[10px] ${
                          m.type === 'IN'
                            ? 'bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300'
                            : 'bg-rose-100 dark:bg-rose-900/40 text-rose-700 dark:text-rose-300'
                        }`}
                      >
                        {m.type === 'IN' ? (
                          <>
                            <ArrowUpRight className="w-3 h-3" /> KIRIM
                          </>
                        ) : (
                          <>
                            <ArrowDownRight className="w-3 h-3" /> CHIQIM
                          </>
                        )}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-bold text-sm">
                      {m.type === 'IN' ? '+' : '-'}{m.quantity}
                    </td>
                    <td className="py-3 px-4 font-mono text-gray-500">{m.previous_quantity}</td>
                    <td className="py-3 px-4 font-mono font-bold text-gray-900 dark:text-white">
                      {m.new_quantity}
                    </td>
                    <td className="py-3 px-4 text-gray-500 dark:text-gray-400 max-w-xs truncate">
                      {m.note || '-'}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Summary Statistics Footer Bar */}
      <div className="p-5 rounded-2xl bg-white dark:bg-gray-800 border border-gray-200/80 dark:border-gray-700/80 shadow-sm grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
        <div className="p-3 bg-gray-50 dark:bg-gray-700/30 rounded-xl">
          <p className="text-xs text-gray-500 dark:text-gray-400">📊 Jami Operatsiyalar</p>
          <p className="text-xl font-bold text-gray-900 dark:text-white mt-0.5">{totalOps} ta</p>
        </div>

        <div className="p-3 bg-emerald-50 dark:bg-emerald-950/30 rounded-xl">
          <p className="text-xs text-emerald-700 dark:text-emerald-400 font-semibold">📥 Kirim Ulushi</p>
          <p className="text-xl font-bold text-emerald-600 dark:text-emerald-300 mt-0.5">
            {inOpsCount} ta ({inPercentage}%)
          </p>
        </div>

        <div className="p-3 bg-rose-50 dark:bg-rose-950/30 rounded-xl">
          <p className="text-xs text-rose-700 dark:text-rose-400 font-semibold">📤 Chiqim Ulushi</p>
          <p className="text-xl font-bold text-rose-600 dark:text-rose-300 mt-0.5">
            {outOpsCount} ta ({outPercentage}%)
          </p>
        </div>

        <div className="p-3 bg-purple-50 dark:bg-purple-950/30 rounded-xl">
          <p className="text-xs text-purple-700 dark:text-purple-300 font-semibold">👨‍💼 Eng Faol Xodim</p>
          <p className="text-sm font-bold text-purple-900 dark:text-purple-200 mt-1 truncate">
            {mostActiveUser} ({maxOps} ta)
          </p>
        </div>
      </div>
    </div>
  );
};
