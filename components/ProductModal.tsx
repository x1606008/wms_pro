'use client';

import React, { useEffect, useState } from 'react';
import { useApp } from '@/context/AppContext';
import { Product } from '@/types';
import { Plus, X } from 'lucide-react';

interface ProductModalProps {
  isOpen: boolean;
  onClose: () => void;
  productToEdit?: Product | null;
}

export const ProductModal: React.FC<ProductModalProps> = ({ isOpen, onClose, productToEdit }) => {
  const { addProduct, updateProduct, categories, addCategory, settings } = useApp();

  const [name, setName] = useState('');
  const [sku, setSku] = useState('');
  const [category, setCategory] = useState('');
  const [quantity, setQuantity] = useState<number>(0);
  const [minQuantity, setMinQuantity] = useState<number>(settings.defaultMinQuantity);
  const [price, setPrice] = useState<number>(0);
  const [unit, setUnit] = useState('dona');
  const [warehouse, setWarehouse] = useState(settings.warehouseList[0] || 'Asosiy ombor');
  const [shelf, setShelf] = useState(settings.sectionList[0] || 'A-seksiya');
  const [barcode, setBarcode] = useState('');
  const [supplierName, setSupplierName] = useState('');
  const [supplierContact, setSupplierContact] = useState('');
  const [description, setDescription] = useState('');

  // Inline new category creation
  const [isAddingCat, setIsAddingCat] = useState(false);
  const [newCatName, setNewCatName] = useState('');

  const [errorMsg, setErrorMsg] = useState('');

  const [prevEditId, setPrevEditId] = useState<string | null>(null);
  const [prevIsOpen, setPrevIsOpen] = useState<boolean>(false);

  if (isOpen !== prevIsOpen || (productToEdit ? productToEdit.id !== prevEditId : prevEditId !== null)) {
    setPrevIsOpen(isOpen);
    setPrevEditId(productToEdit?.id || null);

    if (productToEdit) {
      setName(productToEdit.name);
      setSku(productToEdit.sku);
      setCategory(productToEdit.category);
      setQuantity(productToEdit.quantity);
      setMinQuantity(productToEdit.min_quantity);
      setPrice(productToEdit.price);
      setUnit(productToEdit.unit || 'dona');
      setWarehouse(productToEdit.location.warehouse);
      setShelf(productToEdit.location.shelf);
      setBarcode(productToEdit.barcode || '');
      setSupplierName(productToEdit.supplier?.name || '');
      setSupplierContact(productToEdit.supplier?.contact || '');
      setDescription(productToEdit.description || '');
    } else {
      setName('');
      setSku('SKU-1001');
      setCategory(categories[0]?.name || 'Elektronika');
      setQuantity(0);
      setMinQuantity(settings.defaultMinQuantity);
      setPrice(0);
      setUnit('dona');
      setWarehouse(settings.warehouseList[0] || 'Asosiy ombor');
      setShelf(settings.sectionList[0] || 'A-seksiya');
      setBarcode('8801234567890');
      setSupplierName('');
      setSupplierContact('');
      setDescription('');
    }
    setErrorMsg('');
  }

  if (!isOpen) return null;

  const handleAddInlineCategory = () => {
    if (newCatName.trim()) {
      const created = addCategory(newCatName.trim(), '#3B82F6');
      setCategory(created.name);
      setNewCatName('');
      setIsAddingCat(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!name.trim()) {
      setErrorMsg("Tovar nomi kiritilishi shart");
      return;
    }
    if (!sku.trim()) {
      setErrorMsg("SKU kodi kiritilishi shart");
      return;
    }

    const payload = {
      name: name.trim(),
      sku: sku.trim(),
      category: category || categories[0]?.name || 'Boshqa',
      quantity: Number(quantity) || 0,
      min_quantity: Number(minQuantity) || 0,
      price: Number(price) || 0,
      unit,
      location: {
        warehouse,
        section: shelf,
        shelf,
      },
      barcode: barcode.trim(),
      supplier: {
        name: supplierName.trim(),
        contact: supplierContact.trim(),
      },
      description: description.trim(),
      images: productToEdit?.images || ['https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=300'],
      status: productToEdit?.status || ('active' as const),
    };

    if (productToEdit) {
      updateProduct(productToEdit.id, payload);
    } else {
      addProduct(payload);
    }

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-slate-900 rounded-3xl max-w-2xl w-full my-8 shadow-2xl border border-slate-800 overflow-hidden relative">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="p-6 border-b border-slate-800">
          <h3 className="text-lg font-bold text-white">
            {productToEdit ? '✏️ Tovarni Tahrirlash' : '📦 Yangi Tovar Qo\'shish'}
          </h3>
          <p className="text-xs text-slate-400">
            {productToEdit
              ? 'Mavjud tovar parametrlarini o\'zgartirish'
              : 'Omborxonaga yangi maxsulot kartochkasini kiritish'}
          </p>
        </div>

        {errorMsg && (
          <div className="mx-6 mt-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs font-semibold">
            ⚠️ {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs max-h-[70vh] overflow-y-auto">
          {/* Main Info */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold text-slate-300 mb-1">
                Tovar nomi *
              </label>
              <input
                type="text"
                required
                placeholder="Masalan: Samsung TV 55 Inch"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-slate-950 border border-slate-800 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-300 mb-1">
                SKU kodi * (Artikul)
              </label>
              <input
                type="text"
                required
                placeholder="SKU-1001"
                value={sku}
                onChange={(e) => setSku(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-slate-950 border border-slate-800 font-mono text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
          </div>

          {/* Category & Unit */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="font-semibold text-slate-300">
                  Kategoriya *
                </label>
                <button
                  type="button"
                  onClick={() => setIsAddingCat(!isAddingCat)}
                  className="text-[11px] text-blue-400 font-semibold flex items-center gap-0.5 hover:underline"
                >
                  <Plus className="w-3 h-3" /> Yangi
                </button>
              </div>

              {isAddingCat ? (
                <div className="flex gap-1.5">
                  <input
                    type="text"
                    placeholder="Kategoriya nomi"
                    value={newCatName}
                    onChange={(e) => setNewCatName(e.target.value)}
                    className="flex-1 px-3 py-2 text-xs rounded-xl bg-slate-950 border border-slate-800 text-white placeholder-slate-500"
                  />
                  <button
                    type="button"
                    onClick={handleAddInlineCategory}
                    className="px-3 py-2 rounded-xl bg-blue-600 text-white font-bold text-xs hover:bg-blue-500"
                  >
                    OK
                  </button>
                </div>
              ) : (
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-slate-950 border border-slate-800 text-white focus:outline-none focus:ring-2 focus:ring-blue-600 cursor-pointer"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                </select>
              )}
            </div>

            <div>
              <label className="block font-semibold text-slate-300 mb-1">
                O&apos;lchov birligi *
              </label>
              <select
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-slate-950 border border-slate-800 text-white focus:outline-none focus:ring-2 focus:ring-blue-600 cursor-pointer"
              >
                <option value="dona">dona (Pcs)</option>
                <option value="kg">kg (Kilogram)</option>
                <option value="metr">metr (Meter)</option>
                <option value="quti">quti (Box)</option>
                <option value="litr">litr (Liter)</option>
                <option value="juft">juft (Pair)</option>
              </select>
            </div>
          </div>

          {/* Quantities & Price */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block font-semibold text-slate-300 mb-1">
                Boshlang&apos;ich Miqdor
              </label>
              <input
                type="number"
                min="0"
                value={quantity}
                onChange={(e) => setQuantity(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-slate-950 border border-slate-800 font-bold text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-300 mb-1">
                Min. Zaxira Ogohlantirishi
              </label>
              <input
                type="number"
                min="1"
                value={minQuantity}
                onChange={(e) => setMinQuantity(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-slate-950 border border-slate-800 text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-300 mb-1">
                Birlik Narxi ($)
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={price}
                onChange={(e) => setPrice(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-slate-950 border border-slate-800 font-bold text-emerald-400 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
          </div>

          {/* Location */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold text-slate-300 mb-1">
                Ombor Binosi
              </label>
              <select
                value={warehouse}
                onChange={(e) => setWarehouse(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-slate-950 border border-slate-800 text-white focus:outline-none focus:ring-2 focus:ring-blue-600 cursor-pointer"
              >
                {settings.warehouseList.map((wh) => (
                  <option key={wh} value={wh}>
                    {wh}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-300 mb-1">
                Tokcha / Seksiya
              </label>
              <select
                value={shelf}
                onChange={(e) => setShelf(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-slate-950 border border-slate-800 text-white focus:outline-none focus:ring-2 focus:ring-blue-600 cursor-pointer"
              >
                {settings.sectionList.map((sec) => (
                  <option key={sec} value={sec}>
                    {sec}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Barcode & Supplier */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block font-semibold text-slate-300 mb-1">
                Shtrix-kod (EAN-13)
              </label>
              <input
                type="text"
                placeholder="8801234567890"
                value={barcode}
                onChange={(e) => setBarcode(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-slate-950 border border-slate-800 font-mono text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-300 mb-1">
                Yetkazib beruvchi Nomi
              </label>
              <input
                type="text"
                placeholder="Artel Trading LLC"
                value={supplierName}
                onChange={(e) => setSupplierName(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-slate-950 border border-slate-800 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-300 mb-1">
                Kontakt Telefon / Email
              </label>
              <input
                type="text"
                placeholder="+998 90 123 45 67"
                value={supplierContact}
                onChange={(e) => setSupplierContact(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-slate-950 border border-slate-800 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block font-semibold text-slate-300 mb-1">
              Tovar haqida izoh / Tavsif
            </label>
            <textarea
              rows={2}
              placeholder="Qo'shimcha kafolat muddati, texnik ko'rsatkichlar..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-slate-950 border border-slate-800 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>

          {/* Footer Actions */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl bg-slate-800 text-slate-300 font-semibold text-xs hover:bg-slate-700 transition-colors"
            >
              Bekor qilish
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs shadow-lg shadow-blue-600/20 transition-all"
            >
              {productToEdit ? '💾 O\'zgarishlarni Saqlash' : '✨ Tovarni Kiritish'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
