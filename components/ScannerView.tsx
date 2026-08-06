'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useApp } from '@/context/AppContext';
import { Product } from '@/types';
import { Html5Qrcode } from 'html5-qrcode';
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  Flashlight,
  Minus,
  Plus,
  QrCode,
  RotateCcw,
  Search,
  X,
} from 'lucide-react';

interface ScannerViewProps {
  onOpenAddProductModal: (prefilledSku?: string) => void;
  onSelectProduct: (product: Product) => void;
}

export const ScannerView: React.FC<ScannerViewProps> = ({ onOpenAddProductModal, onSelectProduct }) => {
  const { products, adjustStock, addToast } = useApp();

  const [cameraActive, setCameraActive] = useState(false);
  const [torchOn, setTorchOn] = useState(false);
  const [cameraFacing, setCameraFacing] = useState<'environment' | 'user'>('environment');

  const [manualSkuInput, setManualSkuInput] = useState('');
  const [scannedProduct, setScannedProduct] = useState<Product | null>(null);
  const [notFoundSku, setNotFoundSku] = useState<string | null>(null);

  const [deltaQty, setDeltaQty] = useState<number>(1);
  const [actionNote, setActionNote] = useState('');

  const [cameraError, setCameraError] = useState<string | null>(null);

  const html5QrCodeRef = useRef<Html5Qrcode | null>(null);
  const scannerContainerId = 'reader-viewport-div';

  const handleSearchSku = React.useCallback((querySku: string) => {
    const trimmed = querySku.trim().toLowerCase();
    if (!trimmed) return;

    const found = products.find(
      (p) =>
        p.sku.toLowerCase() === trimmed ||
        (p.barcode && p.barcode.toLowerCase() === trimmed) ||
        p.name.toLowerCase().includes(trimmed)
    );

    if (found) {
      setScannedProduct(found);
      setNotFoundSku(null);
      setDeltaQty(1);
      setActionNote('');
    } else {
      setScannedProduct(null);
      setNotFoundSku(querySku.trim());
    }
  }, [products]);

  const startCameraScanner = async () => {
    setCameraError(null);
    try {
      if (!html5QrCodeRef.current) {
        html5QrCodeRef.current = new Html5Qrcode(scannerContainerId);
      }

      await html5QrCodeRef.current.start(
        { facingMode: cameraFacing },
        {
          fps: 10,
          qrbox: { width: 220, height: 220 },
        },
        (decodedText) => {
          handleSearchSku(decodedText);
        },
        () => {
          // Ignore scanning error frames
        }
      );
      setCameraActive(true);
    } catch (err: any) {
      console.error('Camera access error:', err);
      setCameraError('Kameradan foydalanish imkoni bo\'lmadi. Brauzer ruxsatini va qurilma kamerasini tekshiring.');
      setCameraActive(false);
    }
  };

  const stopCameraScanner = async () => {
    if (html5QrCodeRef.current && cameraActive) {
      try {
        await html5QrCodeRef.current.stop();
        html5QrCodeRef.current.clear();
      } catch (e) {
        console.error('Stop error', e);
      }
      setCameraActive(false);
    }
  };

  useEffect(() => {
    let isMounted = true;
    const initCamera = async () => {
      try {
        if (!html5QrCodeRef.current) {
          html5QrCodeRef.current = new Html5Qrcode(scannerContainerId);
        }
        await html5QrCodeRef.current.start(
          { facingMode: cameraFacing },
          { fps: 10, qrbox: { width: 220, height: 220 } },
          (decodedText) => {
            handleSearchSku(decodedText);
          },
          () => {}
        );
        if (isMounted) setCameraActive(true);
      } catch (err) {
        if (isMounted) {
          setCameraActive(false);
        }
      }
    };

    initCamera();

    return () => {
      isMounted = false;
      if (html5QrCodeRef.current) {
        try {
          html5QrCodeRef.current.stop().catch(() => {});
        } catch (e) {}
      }
    };
  }, [cameraFacing, handleSearchSku]);

  const toggleTorch = async () => {
    if (html5QrCodeRef.current && cameraActive) {
      try {
        const newTorchState = !torchOn;
        await html5QrCodeRef.current.applyVideoConstraints({
          advanced: [{ torch: newTorchState } as any],
        });
        setTorchOn(newTorchState);
      } catch (e) {
        addToast('info', 'Chiroq qo\'llab-quvvatlanmaydi', 'Ushbu qurilmada chiroq mavjud emas');
      }
    }
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (manualSkuInput.trim()) {
      handleSearchSku(manualSkuInput);
    }
  };

  const handleQuickKirim = () => {
    if (!scannedProduct) return;
    const ok = adjustStock(scannedProduct.id, 'IN', deltaQty, actionNote || 'Skaner orqali kirim');
    if (ok) {
      const updated = products.find((p) => p.id === scannedProduct.id);
      if (updated) setScannedProduct({ ...updated, quantity: updated.quantity + deltaQty });
    }
  };

  const handleQuickChiqim = () => {
    if (!scannedProduct) return;
    const ok = adjustStock(scannedProduct.id, 'OUT', deltaQty, actionNote || 'Skaner orqali chiqim');
    if (ok) {
      const updated = products.find((p) => p.id === scannedProduct.id);
      if (updated) setScannedProduct({ ...updated, quantity: Math.max(0, updated.quantity - deltaQty) });
    }
  };

  return (
    <div className="space-y-6 pb-12 max-w-4xl mx-auto">
      {/* Title */}
      <div className="text-center sm:text-left">
        <h2 className="text-2xl font-bold text-white">QR / Shtrix-kod Skaneri</h2>
        <p className="text-sm text-slate-400">
          Kamera orqali tovarlarni tezkor izlash va kirim-chiqim qilish
        </p>
      </div>

      {/* Top Controls Bar */}
      <div className="p-4 rounded-3xl bg-slate-900 border border-slate-800 shadow-xl flex flex-col sm:flex-row items-center justify-between gap-4">
        {/* Status & Camera Toggles */}
        <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-start">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-300">
            <span>Kamera:</span>
            <span
              className={`px-2.5 py-1 rounded-full flex items-center gap-1.5 ${
                cameraActive
                  ? 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-400'
                  : 'bg-rose-500/10 border border-rose-500/20 text-rose-400'
              }`}
            >
              <span className={`w-2 h-2 rounded-full ${cameraActive ? 'bg-emerald-400 animate-ping' : 'bg-rose-500'}`} />
              {cameraActive ? 'Faol' : 'O\'chirilgan'}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                if (cameraActive) stopCameraScanner();
                else startCameraScanner();
              }}
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium flex items-center gap-1.5 transition-colors"
            >
              <Camera className="w-4 h-4" />
              {cameraActive ? 'Kamerani to\'xtatish' : 'Kamerani yoqish'}
            </button>

            <button
              onClick={() => setCameraFacing(cameraFacing === 'environment' ? 'user' : 'environment')}
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors"
              title="Kamerani almashtirish (Oldi/Orqa)"
            >
              <RotateCcw className="w-4 h-4" />
            </button>

            <button
              onClick={toggleTorch}
              className={`p-2 rounded-xl transition-colors ${
                torchOn
                  ? 'bg-amber-500 text-white shadow-lg shadow-amber-500/20'
                  : 'bg-slate-800 hover:bg-slate-700 text-slate-200'
              }`}
              title="Chiroq"
            >
              <Flashlight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Manual SKU Input Bar */}
        <form onSubmit={handleManualSubmit} className="w-full sm:w-72 relative">
          <input
            type="text"
            placeholder="⌨️ SKU yoki Shtrix-kod..."
            value={manualSkuInput}
            onChange={(e) => setManualSkuInput(e.target.value)}
            className="w-full pl-3.5 pr-10 py-2 text-sm rounded-xl bg-slate-950 border border-slate-800 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
          <button
            type="submit"
            className="absolute right-1.5 top-1/2 -translate-y-1/2 p-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white"
          >
            <Search className="w-3.5 h-3.5" />
          </button>
        </form>
      </div>

      {/* Main Scanner Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
        {/* Left: Camera Viewport Box */}
        <div className="p-5 rounded-3xl bg-slate-900 border border-slate-800 shadow-xl flex flex-col items-center justify-center text-center relative overflow-hidden min-h-[340px]">
          <div
            id={scannerContainerId}
            className="w-full max-w-[300px] h-[260px] rounded-2xl overflow-hidden border-2 border-blue-500/50 relative bg-slate-950 flex items-center justify-center shadow-inner"
          />

          <p className="text-xs text-slate-400 mt-4 flex items-center gap-1.5">
            <QrCode className="w-4 h-4 text-blue-400" />
            Shtrix-kodni yoki QR-kodni ramkaga joylashtiring
          </p>

          {cameraError && (
            <div className="mt-3 p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-300 text-xs">
              ⚠️ {cameraError}
            </div>
          )}
        </div>

        {/* Right: Scan Result Card or Preset Demo buttons */}
        <div>
          {/* Result 1: Found Product Card */}
          {scannedProduct && (
            <div className="p-6 rounded-3xl bg-emerald-500/10 border-2 border-emerald-500/30 shadow-2xl space-y-4 animate-in fade-in zoom-in-95">
              <div className="flex items-center justify-between pb-3 border-b border-emerald-500/20">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-400 uppercase tracking-wider">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" /> ✅ Tovar Topildi!
                </span>
                <span className="text-xs font-mono bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-2 py-0.5 rounded font-bold">
                  {scannedProduct.sku}
                </span>
              </div>

              {/* Product Info */}
              <div className="flex gap-4 items-center">
                <div className="w-20 h-20 rounded-2xl bg-slate-950 overflow-hidden border border-emerald-500/30 shrink-0">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={scannedProduct.images?.[0] || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=300'}
                    alt={scannedProduct.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div>
                  <h3 className="font-bold text-white text-base leading-tight">
                    {scannedProduct.name}
                  </h3>
                  <span className="text-xs text-blue-400 font-medium block mt-0.5">
                    📂 {scannedProduct.category}
                  </span>
                  <div className="flex items-center gap-3 mt-2 text-xs">
                    <span className="font-bold text-white">
                      📦 Mavjud: <span className="text-emerald-400 text-sm">{scannedProduct.quantity} dona</span>
                    </span>
                    <span className="text-slate-600">|</span>
                    <span className="text-slate-400">
                      📍 {scannedProduct.location.warehouse} ({scannedProduct.location.shelf})
                    </span>
                  </div>
                </div>
              </div>

              {/* Quick Actions (Kirim / Chiqim) */}
              <div className="pt-3 border-t border-emerald-500/20 space-y-3">
                <p className="text-xs font-semibold text-slate-300">
                  Tezkor amallar:
                </p>

                {/* Quantity selector buttons */}
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                  <span className="text-xs text-slate-400 mr-1">Miqdor:</span>
                  {[1, 5, 10, 50, 100].map((num) => (
                    <button
                      key={num}
                      type="button"
                      onClick={() => setDeltaQty(num)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${
                        deltaQty === num
                          ? 'bg-blue-600 text-white'
                          : 'bg-slate-900 border border-slate-800 text-slate-300 hover:bg-slate-800'
                      }`}
                    >
                      {num}
                    </button>
                  ))}
                  <input
                    type="number"
                    min={1}
                    value={deltaQty}
                    onChange={(e) => setDeltaQty(Math.max(1, parseInt(e.target.value) || 1))}
                    className="w-16 px-2 py-1 text-xs rounded-lg bg-slate-950 border border-slate-800 font-bold text-center text-white"
                  />
                </div>

                {/* Note input */}
                <input
                  type="text"
                  placeholder="📝 Izoh (masalan: Yetkazib berish, Sotuv)"
                  value={actionNote}
                  onChange={(e) => setActionNote(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl bg-slate-950 border border-emerald-500/30 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-600"
                />

                {/* Action Buttons (+ Kirim / - Chiqim) */}
                <div className="grid grid-cols-2 gap-3 pt-1">
                  <button
                    onClick={handleQuickChiqim}
                    className="py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-lg shadow-rose-600/20"
                  >
                    <Minus className="w-4 h-4" /> Chiqim (-{deltaQty})
                  </button>
                  <button
                    onClick={handleQuickKirim}
                    className="py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-lg shadow-emerald-600/20"
                  >
                    <Plus className="w-4 h-4" /> Kirim (+{deltaQty})
                  </button>
                </div>

                <div className="pt-2 text-center">
                  <button
                    onClick={() => onSelectProduct(scannedProduct)}
                    className="text-xs text-blue-400 font-semibold hover:underline"
                  >
                    📋 Tovar kartasini to&apos;liq ko&apos;rish
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Result 2: Product Not Found Card */}
          {!scannedProduct && notFoundSku && (
            <div className="p-6 rounded-3xl bg-amber-500/10 border-2 border-amber-500/30 text-center space-y-4 animate-in fade-in">
              <div className="w-12 h-12 rounded-full bg-amber-500/20 text-amber-400 flex items-center justify-center mx-auto">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-bold text-amber-300">
                  ⚠️ Tovar topilmadi!
                </h3>
                <p className="text-xs text-amber-200/80 mt-1">
                  SKU yoki kod: <span className="font-mono font-bold text-white">{notFoundSku}</span>
                </p>
              </div>

              <div className="flex items-center justify-center gap-3 pt-2">
                <button
                  onClick={() => onOpenAddProductModal(notFoundSku)}
                  className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs shadow-lg shadow-blue-600/20"
                >
                  ➕ Yangi tovar qo&apos;shish
                </button>
                <button
                  onClick={() => setNotFoundSku(null)}
                  className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold"
                >
                  🔄 Qayta skanerlash
                </button>
              </div>
            </div>
          )}

          {/* Default Placeholder & Quick Test Shortcuts */}
          {!scannedProduct && !notFoundSku && (
            <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 shadow-xl text-center space-y-4">
              <div className="w-16 h-16 rounded-2xl bg-blue-500/10 text-blue-400 flex items-center justify-center mx-auto border border-blue-500/20">
                <QrCode className="w-8 h-8" />
              </div>
              <div>
                <h3 className="font-bold text-base text-white">
                  Skaner Tayyor
                </h3>
                <p className="text-xs text-slate-400 mt-1 max-w-xs mx-auto">
                  Kamerani tovar shtrix-kodiga qarating yoki quyidagi mavjud tovarlar ustiga bosing
                </p>
              </div>

              {/* Quick Preset Buttons for testing */}
              <div className="pt-2 border-t border-slate-800">
                <p className="text-[11px] font-bold text-slate-500 mb-2 uppercase tracking-wider">
                  Tezkor Skaner Test (Mavjud SKU):
                </p>
                <div className="flex flex-wrap items-center justify-center gap-1.5">
                  {products.slice(0, 6).map((p) => (
                    <button
                      key={p.id}
                      onClick={() => handleSearchSku(p.sku)}
                      className="px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-blue-600/20 hover:text-blue-400 text-xs font-mono font-medium text-slate-300 transition-colors border border-slate-700/80"
                    >
                      {p.sku} ({p.name.slice(0, 12)}...)
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
