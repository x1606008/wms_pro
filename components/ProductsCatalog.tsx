'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { Product } from '@/types';
import {
  AlertTriangle,
  ArrowUpDown,
  Download,
  Edit2,
  Filter,
  Minus,
  Package,
  Plus,
  PlusCircle,
  QrCode,
  Search,
  Trash2,
} from 'lucide-react';

interface ProductsCatalogProps {
  onOpenAddProductModal: () => void;
  onEditProduct: (p: Product) => void;
  onViewQrCode: (p: Product) => void;
}

export const ProductsCatalog: React.FC<ProductsCatalogProps> = ({
  onOpenAddProductModal,
  onEditProduct,
  onViewQrCode,
}) => {
  const { products, categories, deleteProduct, adjustStock, currentUser, settings } = useApp();

  // Filters & Search
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [selectedWarehouse, setSelectedWarehouse] = useState<string>('all');

  // Sorting
  const [sortField, setSortField] = useState<'name' | 'price' | 'quantity'>('name');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');

  // Pagination
  const [pageSize, setPageSize] = useState<number>(10);
  const [currentPage, setCurrentPage] = useState<number>(1);

  // Delete modal state
  const [productToDelete, setProductToDelete] = useState<Product | null>(null);

  // Quick Stock Adjustment Modal state
  const [stockAdjustModal, setStockAdjustModal] = useState<{
    product: Product;
    type: 'IN' | 'OUT';
  } | null>(null);
  const [adjustAmount, setAdjustAmount] = useState<number>(1);
  const [adjustNote, setAdjustNote] = useState<string>('');

  // Filtering logic
  const filteredProducts = products.filter((p) => {
    const matchesSearch =
      p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.sku.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (p.barcode && p.barcode.includes(searchTerm));

    const matchesCategory = selectedCategory === 'all' || p.category === selectedCategory;
    const matchesStatus = selectedStatus === 'all' || p.status === selectedStatus;
    const matchesWarehouse =
      selectedWarehouse === 'all' || p.location.warehouse === selectedWarehouse;

    return matchesSearch && matchesCategory && matchesStatus && matchesWarehouse;
  });

  // Sorting logic
  const sortedProducts = [...filteredProducts].sort((a, b) => {
    let comparison = 0;
    if (sortField === 'name') {
      comparison = a.name.localeCompare(b.name);
    } else if (sortField === 'price') {
      comparison = a.price - b.price;
    } else if (sortField === 'quantity') {
      comparison = a.quantity - b.quantity;
    }
    return sortOrder === 'asc' ? comparison : -comparison;
  });

  // Pagination logic
  const totalPages = Math.ceil(sortedProducts.length / pageSize) || 1;
  const paginatedProducts = sortedProducts.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const toggleSort = (field: 'name' | 'price' | 'quantity') => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('asc');
    }
  };

  // CSV Export
  const handleExportCSV = () => {
    const headers = ['ID', 'Nomi', 'SKU', 'Barcode', 'Kategoriya', 'Miqdor', 'Min Miqdor', 'Narx ($)', 'Joylashuv', 'Status'];
    const rows = sortedProducts.map((p) => [
      p.id,
      `"${p.name.replace(/"/g, '""')}"`,
      p.sku,
      p.barcode || '',
      p.category,
      p.quantity,
      p.min_quantity,
      p.price,
      `"${p.location.warehouse} > ${p.location.section} > ${p.location.shelf}"`,
      p.status,
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Mahsulotlar_Omborxona_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleStockAdjustSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!stockAdjustModal || adjustAmount <= 0) return;
    const success = adjustStock(stockAdjustModal.product.id, stockAdjustModal.type, adjustAmount, adjustNote);
    if (success) {
      setStockAdjustModal(null);
      setAdjustAmount(1);
      setAdjustNote('');
    }
  };

  const formatPrice = (val: number) => {
    if (settings.currency === 'UZS') {
      return (val * settings.exchangeRateUZS).toLocaleString('uz-UZ') + " so'm";
    }
    return '$' + val.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Top Bar with Title, New Product, and Export      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white">Mahsulotlar Katalogi</h2>
          <p className="text-sm text-slate-400">
            Jami {products.length} ta turdagi tovar mavjud
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={handleExportCSV}
            className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-sm flex items-center gap-2 border border-slate-700/80 transition-colors"
          >
            <Download className="w-4 h-4" /> Eksport (CSV)
          </button>

          {currentUser?.role === 'admin' && (
            <button
              onClick={onOpenAddProductModal}
              className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-sm flex items-center gap-2 shadow-lg shadow-blue-600/20 transition-all"
            >
              <PlusCircle className="w-4 h-4" /> Yangi Tovar
            </button>
          )}
        </div>
      </div>

      {/* Search and Filters Bar */}
      <div className="p-5 rounded-3xl bg-slate-900 border border-slate-800 shadow-xl space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          {/* Realtime Search Input */}
          <div className="md:col-span-1 relative">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              placeholder="Tovar nomi yoki SKU bo'yicha..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-3 py-2 text-sm rounded-xl bg-slate-950 border border-slate-800 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>

          {/* Category Filter */}
          <div className="relative">
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full px-3.5 py-2 text-sm rounded-xl bg-slate-950 border border-slate-800 text-white focus:outline-none focus:ring-2 focus:ring-blue-600 cursor-pointer"
            >
              <option value="all">Kategoriya: Barchasi</option>
              {categories.map((c) => (
                <option key={c.id} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          {/* Status Filter */}
          <div className="relative">
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="w-full px-3.5 py-2 text-sm rounded-xl bg-slate-950 border border-slate-800 text-white focus:outline-none focus:ring-2 focus:ring-blue-600 cursor-pointer"
            >
              <option value="all">Holat: Barchasi</option>
              <option value="active">🟢 Faol</option>
              <option value="inactive">🔴 Faol emas</option>
            </select>
          </div>

          {/* Warehouse Filter */}
          <div className="relative">
            <select
              value={selectedWarehouse}
              onChange={(e) => setSelectedWarehouse(e.target.value)}
              className="w-full px-3.5 py-2 text-sm rounded-xl bg-slate-950 border border-slate-800 text-white focus:outline-none focus:ring-2 focus:ring-blue-600 cursor-pointer"
            >
              <option value="all">Ombor: Barchasi</option>
              {settings.warehouseList.map((wh) => (
                <option key={wh} value={wh}>
                  {wh}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Main Table */}
      <div className="bg-slate-900 rounded-3xl border border-slate-800 shadow-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-slate-800/60 text-slate-400 text-xs uppercase tracking-wider border-b border-slate-800">
              <tr>
                <th className="py-3.5 px-4">Rasm</th>
                <th
                  onClick={() => toggleSort('name')}
                  className="py-3.5 px-4 cursor-pointer hover:text-white"
                >
                  <div className="flex items-center gap-1">
                    Nomi & SKU <ArrowUpDown className="w-3 h-3" />
                  </div>
                </th>
                <th className="py-3.5 px-4">Kategoriya</th>
                <th
                  onClick={() => toggleSort('quantity')}
                  className="py-3.5 px-4 cursor-pointer hover:text-white"
                >
                  <div className="flex items-center gap-1">
                    Miqdor <ArrowUpDown className="w-3 h-3" />
                  </div>
                </th>
                <th
                  onClick={() => toggleSort('price')}
                  className="py-3.5 px-4 cursor-pointer hover:text-white"
                >
                  <div className="flex items-center gap-1">
                    Narxi <ArrowUpDown className="w-3 h-3" />
                  </div>
                </th>
                <th className="py-3.5 px-4">Joylashuv</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">Amallar</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 text-sm">
              {paginatedProducts.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-500">
                    <Package className="w-10 h-10 mx-auto mb-2 opacity-50" />
                    Bunday parametrlar bo&apos;yicha tovar topilmadi
                  </td>
                </tr>
              ) : (
                paginatedProducts.map((p) => {
                  const isLow = p.quantity <= p.min_quantity;
                  const catObj = categories.find((c) => c.name === p.category);

                  return (
                    <tr
                      key={p.id}
                      className="hover:bg-slate-800/40 transition-colors"
                    >
                      {/* Image Thumbnail */}
                      <td className="py-3.5 px-4">
                        <div className="w-12 h-12 rounded-xl bg-slate-800 overflow-hidden border border-slate-700 shrink-0">
                          {p.images && p.images[0] ? (
                            /* eslint-disable-next-line @next/next/no-img-element */
                            <img
                              src={p.images[0]}
                              alt={p.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-slate-500">
                              <Package className="w-6 h-6" />
                            </div>
                          )}
                        </div>
                      </td>

                      {/* Name & SKU */}
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-white line-clamp-1">
                          {p.name}
                        </div>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className="text-xs text-blue-400 font-mono bg-blue-500/10 border border-blue-500/20 px-2 py-0.5 rounded-md">
                            {p.sku}
                          </span>
                          {p.barcode && (
                            <span className="text-[11px] text-slate-500 font-mono">
                              {p.barcode}
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Category Badge */}
                      <td className="py-3.5 px-4">
                        <span
                          className="px-2.5 py-1 rounded-full text-xs font-medium inline-block text-white"
                          style={{ backgroundColor: catObj?.color || '#3B82F6' }}
                        >
                          {p.category}
                        </span>
                      </td>

                      {/* Quantity & Low Stock Badge */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2">
                          <span className={`font-bold ${isLow ? 'text-rose-400' : 'text-white'}`}>
                            {p.quantity} dona
                          </span>
                          {isLow && (
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-500/10 border border-rose-500/20 text-rose-400 animate-pulse">
                              <AlertTriangle className="w-3 h-3" /> Kam
                            </span>
                          )}
                        </div>
                        <span className="text-[11px] text-slate-500 block">Min: {p.min_quantity} dona</span>
                      </td>

                      {/* Price */}
                      <td className="py-3.5 px-4 font-bold text-white">
                        {formatPrice(p.price)}
                      </td>

                      {/* Location */}
                      <td className="py-3.5 px-4 text-xs text-slate-300">
                        <span className="font-medium text-white">{p.location.warehouse}</span>
                        <span className="block text-slate-500">{p.location.section} &gt; {p.location.shelf}</span>
                      </td>

                      {/* Status */}
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${
                            p.status === 'active'
                              ? 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-400'
                              : 'bg-slate-800 text-slate-400'
                          }`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              p.status === 'active' ? 'bg-emerald-400' : 'bg-slate-500'
                            }`}
                          />
                          {p.status === 'active' ? 'Faol' : 'Faol emas'}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {/* Quick Stock Adjustment buttons (+ / -) */}
                          <button
                            onClick={() => setStockAdjustModal({ product: p, type: 'IN' })}
                            className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 hover:bg-emerald-500/20 transition-colors"
                            title="Kirim qilish (+)"
                          >
                            <Plus className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => setStockAdjustModal({ product: p, type: 'OUT' })}
                            className="p-1.5 rounded-lg bg-rose-500/10 text-rose-400 border border-rose-500/20 hover:bg-rose-500/20 transition-colors"
                            title="Chiqim qilish (-)"
                          >
                            <Minus className="w-4 h-4" />
                          </button>

                          {/* Print / View QR Sticker */}
                          <button
                            onClick={() => onViewQrCode(p)}
                            className="p-1.5 rounded-lg bg-slate-800 text-slate-300 border border-slate-700/80 hover:bg-slate-700 transition-colors"
                            title="QR / Shtrix-kod stikerini ko'rish"
                          >
                            <QrCode className="w-4 h-4" />
                          </button>

                          {/* Admin Edit / Delete */}
                          {currentUser?.role === 'admin' && (
                            <>
                              <button
                                onClick={() => onEditProduct(p)}
                                className="p-1.5 rounded-lg bg-blue-500/10 text-blue-400 border border-blue-500/20 hover:bg-blue-500/20 transition-colors"
                                title="Tahrirlash"
                              >
                                <Edit2 className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => setProductToDelete(p)}
                                className="p-1.5 rounded-lg bg-rose-500/10 text-rose-400 border border-rose-500/20 hover:bg-rose-500/20 transition-colors"
                                title="O'chirish"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Bar */}
        <div className="p-4 bg-slate-800/40 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
          <div className="flex items-center gap-2">
            <span>Ko&apos;rsatish:</span>
            <select
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setCurrentPage(1);
              }}
              className="px-2 py-1 rounded-lg bg-slate-900 border border-slate-800 text-white"
            >
              <option value={10}>10 ta</option>
              <option value={25}>25 ta</option>
              <option value={50}>50 ta</option>
              <option value={100}>100 ta</option>
            </select>
            <span>Jami: {sortedProducts.length} ta tovar</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((p) => p - 1)}
              className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 disabled:opacity-40"
            >
              Oldingi
            </button>
            <span className="font-semibold text-white">
              {currentPage} / {totalPages}
            </span>
            <button
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage((p) => p + 1)}
              className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 disabled:opacity-40"
            >
              Keyingi
            </button>
          </div>
        </div>
      </div>

      {/* Quick Stock Adjustment Modal */}
      {stockAdjustModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-800">
            <h3 className="text-lg font-bold text-white mb-1">
              {stockAdjustModal.type === 'IN' ? '📥 Kirim Qilish (+)' : '📤 Chiqim Qilish (-)'}
            </h3>
            <p className="text-xs text-slate-400 mb-4">
              {stockAdjustModal.product.name} ({stockAdjustModal.product.sku})
            </p>

            <form onSubmit={handleStockAdjustSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Miqdor (dona) *
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min={1}
                    value={adjustAmount}
                    onChange={(e) => setAdjustAmount(Math.max(1, parseInt(e.target.value) || 1))}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 font-bold text-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Izoh (sabab)
                </label>
                <input
                  type="text"
                  placeholder={stockAdjustModal.type === 'IN' ? 'Masalan: Yangi partiya keldi' : 'Masalan: Sotuv yoki filialga uzatish'}
                  value={adjustNote}
                  onChange={(e) => setAdjustNote(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-slate-950 border border-slate-800 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setStockAdjustModal(null)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold bg-slate-800 text-slate-300 hover:bg-slate-700"
                >
                  Bekor qilish
                </button>
                <button
                  type="submit"
                  className={`px-4 py-2 rounded-xl text-xs font-semibold text-white shadow-lg ${
                    stockAdjustModal.type === 'IN' ? 'bg-emerald-600 hover:bg-emerald-500 shadow-emerald-600/20' : 'bg-rose-600 hover:bg-rose-500 shadow-rose-600/20'
                  }`}
                >
                  Tasdiqlash
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {productToDelete && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 rounded-3xl max-w-sm w-full p-6 shadow-2xl border border-slate-800 text-center">
            <div className="w-12 h-12 rounded-full bg-rose-500/10 border border-rose-500/20 text-rose-400 flex items-center justify-center mx-auto mb-3">
              <Trash2 className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-white">Tovarni o&apos;chirishni tasdiqlang</h3>
            <p className="text-xs text-slate-400 mt-1 mb-6">
              <span className="font-semibold text-white">{productToDelete.name}</span> ombordan va bazadan butunlay o&apos;chiriladi. Ushbu amalni ortga qaytarib bo&apos;lmaydi.
            </p>
            <div className="flex items-center justify-center gap-3">
              <button
                onClick={() => setProductToDelete(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-slate-800 text-slate-300 hover:bg-slate-700"
              >
                Bekor qilish
              </button>
              <button
                onClick={() => {
                  deleteProduct(productToDelete.id);
                  setProductToDelete(null);
                }}
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-rose-600 hover:bg-rose-500 text-white shadow-lg shadow-rose-600/20"
              >
                O&apos;chirish
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
