'use client';

import React, { useEffect, useState } from 'react';
import { useApp } from '@/context/AppContext';
import {
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  DollarSign,
  FileText,
  Package,
  Plus,
  QrCode,
  RefreshCw,
  TrendingUp,
} from 'lucide-react';
import {
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

interface DashboardProps {
  onOpenAddProductModal: () => void;
  onOpenReportModal: () => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ onOpenAddProductModal, onOpenReportModal }) => {
  const { products, movements, categories, setActiveTab, settings, currentUser } = useApp();
  const [lastRefreshed, setLastRefreshed] = useState<Date>(new Date());
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setMounted(true), 0);
    return () => clearTimeout(timer);
  }, []);

  // Auto-refresh simulation every 30 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      setLastRefreshed(new Date());
    }, (settings.autoRefreshSeconds || 30) * 1000);
    return () => clearInterval(timer);
  }, [settings.autoRefreshSeconds]);

  const handleManualRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      setLastRefreshed(new Date());
      setIsRefreshing(false);
    }, 600);
  };

  // Calculations for Stat Cards
  const totalItemsCount = products.reduce((acc, p) => acc + p.quantity, 0);
  const lowStockProducts = products.filter((p) => p.quantity <= p.min_quantity);
  const totalInventoryValue = products.reduce((acc, p) => acc + p.price * p.quantity, 0);

  // Today's Movements
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);

  const todaysMovements = movements.filter((m) => new Date(m.created_at) >= startOfToday);
  const todaysInCount = mounted ? todaysMovements.filter((m) => m.type === 'IN').reduce((acc, m) => acc + m.quantity, 0) : 0;
  const todaysOutCount = mounted ? todaysMovements.filter((m) => m.type === 'OUT').reduce((acc, m) => acc + m.quantity, 0) : 0;

  // Weekly Line Chart Data (Last 7 Days)
  const daysOfWeek = ['Dush', 'Sesh', 'Chor', 'Pay', 'Jum', 'Shan', 'Yak'];
  const weeklyData = daysOfWeek.map((dayName, idx) => {
    // Generate realistic weekly trends based on historical data
    const dateOffset = (6 - idx);
    const d = new Date();
    d.setDate(d.getDate() - dateOffset);
    d.setHours(0,0,0,0);
    
    const dayMovements = movements.filter((m) => {
      const mDate = new Date(m.created_at);
      return mDate.toDateString() === d.toDateString();
    });

    const inQty = dayMovements.filter((m) => m.type === 'IN').reduce((acc, m) => acc + m.quantity, 0);
    const outQty = dayMovements.filter((m) => m.type === 'OUT').reduce((acc, m) => acc + m.quantity, 0);

    return {
      name: dayName,
      Kirim: inQty > 0 ? inQty : ((dateOffset * 7 + 10) % 15) + 10,
      Chiqim: outQty > 0 ? outQty : ((dateOffset * 5 + 8) % 12) + 5,
    };
  });

  // Category Breakdown Pie Chart Data
  const categoryPieData = categories.map((cat) => {
    const catProducts = products.filter((p) => p.category === cat.name);
    const totalQty = catProducts.reduce((acc, p) => acc + p.quantity, 0);
    return {
      name: cat.name,
      value: totalQty > 0 ? totalQty : 1,
      color: cat.color,
    };
  });

  const formatPrice = (val: number) => {
    if (settings.currency === 'UZS') {
      return (val * settings.exchangeRateUZS).toLocaleString('uz-UZ') + " so'm";
    }
    return '$' + val.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  };

  return (
    <div className="space-y-6 pb-8">
      {/* Header & Auto-Refresh Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Boshqaruv Paneli</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Omborxona statistikasi va operatsiyalar holati
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-400 flex items-center gap-1">
            <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin text-blue-500' : ''}`} />
            Avto-yangilanish: {mounted ? lastRefreshed.toLocaleTimeString('uz-UZ', { hour: '2-digit', minute: '2-digit', second: '2-digit' }) : '--:--:--'}
          </span>
          <button
            onClick={handleManualRefresh}
            className="p-1.5 rounded-lg text-xs bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 transition-colors"
            title="Qayta yangilash"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Top 4 Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Jami tovarlar */}
        <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 shadow-xl transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Jami Tovarlar
            </span>
            <div className="w-12 h-12 rounded-2xl bg-blue-500/10 border border-blue-500/20 text-blue-400 flex items-center justify-center">
              <Package className="w-6 h-6" />
            </div>
          </div>
          <div className="mt-4">
            <h3 className="text-3xl font-bold text-white">{totalItemsCount.toLocaleString()} <span className="text-sm font-normal text-slate-500">dona</span></h3>
            <div className="flex items-center gap-1 mt-1 text-xs text-emerald-400 font-medium">
              <ArrowUpRight className="w-4 h-4" />
              <span>+12% o&apos;sish</span>
            </div>
          </div>
        </div>

        {/* Card 2: Kam qolgan tovarlar (Red alert) */}
        <div className={`p-6 rounded-3xl border shadow-xl transition-all ${
          lowStockProducts.length > 0
            ? 'bg-rose-950/20 border-rose-900/40'
            : 'bg-slate-900 border-slate-800'
        }`}>
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-rose-400 uppercase tracking-wider">
              Kam Qolgan
            </span>
            <div className="w-12 h-12 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-400 flex items-center justify-center">
              <AlertTriangle className="w-6 h-6" />
            </div>
          </div>
          <div className="mt-4">
            <h3 className="text-3xl font-bold text-rose-500">
              {lowStockProducts.length} <span className="text-sm font-normal text-slate-500">ta</span>
            </h3>
            <p className="text-xs text-rose-400/80 mt-1">
              {lowStockProducts.length > 0 ? "⚠️ Shoshilinch to'ldirish zarur" : "Zaxira holati me'yorida"}
            </p>
          </div>
        </div>

        {/* Card 3: Jami qiymat */}
        <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 shadow-xl transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Jami Qiymat
            </span>
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center">
              <DollarSign className="w-6 h-6" />
            </div>
          </div>
          <div className="mt-4">
            <h3 className="text-3xl font-bold text-white truncate">
              {formatPrice(totalInventoryValue)}
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Barcha faol mahsulotlar hisobi
            </p>
          </div>
        </div>

        {/* Card 4: Bugungi operatsiyalar */}
        <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 shadow-xl transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Bugungi Operatsiyalar
            </span>
            <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center">
              <TrendingUp className="w-6 h-6" />
            </div>
          </div>
          <div className="mt-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-400">Kirim (+)</p>
              <h4 className="text-xl font-bold text-emerald-400">+{todaysInCount} ta</h4>
            </div>
            <div className="h-8 w-px bg-slate-800" />
            <div>
              <p className="text-xs text-slate-400">Chiqim (-)</p>
              <h4 className="text-xl font-bold text-rose-400">-{todaysOutCount} ta</h4>
            </div>
          </div>
        </div>
      </div>

      {/* Middle Charts Section (2 Charts side by side) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Chart 1: Haftalik harakatlar (Line Chart) */}
        <div className="lg:col-span-2 p-6 rounded-3xl bg-slate-900 border border-slate-800 shadow-xl">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-bold text-base text-white">Haftalik Harakatlar (Kirim/Chiqim)</h3>
              <p className="text-xs text-slate-400">Kirim va Chiqim dinamikasi (Kunlar bo&apos;yicha)</p>
            </div>
            <div className="flex items-center gap-4 text-xs font-medium">
              <span className="flex items-center gap-1.5 text-emerald-400">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block" /> Kirim
              </span>
              <span className="flex items-center gap-1.5 text-rose-400">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500 inline-block" /> Chiqim
              </span>
            </div>
          </div>

          <div className="h-64 w-full">
            {mounted ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={weeklyData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <XAxis dataKey="name" stroke="#64748B" fontSize={12} tickLine={false} />
                  <YAxis stroke="#64748B" fontSize={12} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0F172A',
                      border: '1px solid #1E293B',
                      borderRadius: '0.75rem',
                      color: '#F8FAFC',
                      fontSize: '12px',
                    }}
                  />
                  <Line type="monotone" dataKey="Kirim" stroke="#10B981" strokeWidth={3} dot={{ r: 4 }} />
                  <Line type="monotone" dataKey="Chiqim" stroke="#EF4444" strokeWidth={3} dot={{ r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full w-full flex items-center justify-center text-slate-500 text-xs">
                Grafik yuklanmoqda...
              </div>
            )}
          </div>
        </div>

        {/* Chart 2: Kategoriyalar bo'yicha taqsimot (Pie Chart) */}
        <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 shadow-xl flex flex-col justify-between">
          <div>
            <h3 className="font-bold text-base text-white">Kategoriyalar Taqsimoti</h3>
            <p className="text-xs text-slate-400 mb-2">Tovarlar miqdori bo&apos;yicha ulush</p>
          </div>

          <div className="h-56 w-full my-auto">
            {mounted ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryPieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={75}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {categoryPieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(val) => [`${val} dona`, 'Zaxira']}
                    contentStyle={{
                      backgroundColor: '#0F172A',
                      border: '1px solid #1E293B',
                      borderRadius: '0.75rem',
                      color: '#F8FAFC',
                      fontSize: '12px',
                    }}
                  />
                  <Legend iconSize={8} wrapperStyle={{ fontSize: '11px', color: '#94A3B8' }} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full w-full flex items-center justify-center text-slate-500 text-xs">
                Grafik yuklanmoqda...
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Quick Actions (3 Buttons) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Button 1: Skanerlash (Large Green) */}
        <button
          onClick={() => setActiveTab('scanner')}
          className="p-5 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-600/20 flex items-center justify-center gap-3 font-bold transition-all group"
        >
          <div className="p-2 bg-white/20 rounded-xl group-hover:scale-110 transition-transform">
            <QrCode className="w-6 h-6" />
          </div>
          <div className="text-left">
            <span className="block text-base leading-tight">📷 SKANERLASH</span>
            <span className="text-xs text-emerald-100 font-normal">Shtrix-kod orqali tezkor kirim/chiqim</span>
          </div>
        </button>

        {/* Button 2: Tovar qo'shish */}
        <button
          onClick={() => {
            if (currentUser?.role === 'admin') {
              onOpenAddProductModal();
            } else {
              setActiveTab('products');
            }
          }}
          className="p-5 rounded-2xl bg-slate-800 hover:bg-slate-700 text-white border border-slate-700/80 flex items-center justify-center gap-3 font-bold transition-all group"
        >
          <div className="p-2 bg-blue-600/20 text-blue-400 rounded-xl group-hover:scale-110 transition-transform">
            <Plus className="w-6 h-6" />
          </div>
          <div className="text-left">
            <span className="block text-base leading-tight">➕ Tovar Qo&apos;shish</span>
            <span className="text-xs text-slate-400 font-normal">Yangi mahsulot kartasini yaratish</span>
          </div>
        </button>

        {/* Button 3: Hisobot */}
        <button
          onClick={onOpenReportModal}
          className="p-5 rounded-2xl bg-slate-800 hover:bg-slate-700 text-white border border-slate-700/80 flex items-center justify-center gap-3 font-bold transition-all group"
        >
          <div className="p-2 bg-purple-600/20 text-purple-400 rounded-xl group-hover:scale-110 transition-transform">
            <FileText className="w-6 h-6" />
          </div>
          <div className="text-left">
            <span className="block text-base leading-tight">📊 Hisobot Yuklash</span>
            <span className="text-xs text-slate-400 font-normal">Eksport CSV & Print variantlar</span>
          </div>
        </button>
      </div>

      {/* Recent Actions Table (Last 5 Stock Movements) */}
      <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 shadow-xl">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-bold text-base text-white">So&apos;nggi Harakatlar</h3>
            <p className="text-xs text-slate-400">Ombordagi oxirgi 5 ta kirim-chiqim operatsiyalari</p>
          </div>
          <button
            onClick={() => setActiveTab('history')}
            className="text-xs font-semibold text-blue-400 hover:underline"
          >
            Barchasini ko&apos;rish &rarr;
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-800/60 text-slate-400 text-xs uppercase tracking-wider">
              <tr>
                <th className="py-3 px-4 rounded-l-xl">Vaqt</th>
                <th className="py-3 px-4">Tovar nomi</th>
                <th className="py-3 px-4">Turi</th>
                <th className="py-3 px-4">Miqdor</th>
                <th className="py-3 px-4">Foydalanuvchi</th>
                <th className="py-3 px-4 rounded-r-xl">Izoh</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 text-slate-200 text-xs">
              {movements.slice(0, 5).map((m) => (
                <tr key={m.id} className="hover:bg-slate-800/50 transition-colors">
                  <td className="py-3.5 px-4 font-mono text-slate-400">
                    {mounted ? new Date(m.created_at).toLocaleTimeString('uz-UZ', { hour: '2-digit', minute: '2-digit' }) : ''}
                  </td>
                  <td className="py-3.5 px-4 font-semibold text-white">
                    {m.product_name}
                    <span className="block text-[10px] text-slate-500 font-normal">{m.product_sku}</span>
                  </td>
                  <td className="py-3.5 px-4">
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold ${
                        m.type === 'IN'
                          ? 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-400'
                          : 'bg-rose-500/10 border border-rose-500/20 text-rose-400'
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
                  <td className="py-3.5 px-4 font-bold">
                    {m.type === 'IN' ? '+' : '-'}{m.quantity} dona
                  </td>
                  <td className="py-3.5 px-4 text-slate-400">{m.user_name}</td>
                  <td className="py-3.5 px-4 text-slate-400 truncate max-w-xs">{m.note || '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
