'use client';

import React from 'react';
import { Product } from '@/types';
import { Download, Printer, QrCode, X } from 'lucide-react';

interface QrModalProps {
  product: Product | null;
  onClose: () => void;
}

export const QrModal: React.FC<QrModalProps> = ({ product, onClose }) => {
  if (!product) return null;

  const handlePrint = () => {
    window.print();
  };

  // Generate SVG QR Code representation using standard SVG matrix
  const qrMatrixSize = 21;
  // Deterministic seed matrix from SKU
  const hash = product.sku.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white dark:bg-gray-800 rounded-2xl max-w-sm w-full p-6 shadow-2xl border border-gray-200 dark:border-gray-700 text-center relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
        >
          <X className="w-5 h-5" />
        </button>

        <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-1">
          Shtrix-kod & QR Stiker
        </h3>
        <p className="text-xs text-gray-500 dark:text-gray-400 mb-6">
          Ombor javonlari yoki tovar qutisiga yopishtirish uchun stiker
        </p>

        {/* Printable Sticker Tag Box */}
        <div id="printable-sticker" className="p-6 bg-white border-2 border-dashed border-gray-300 rounded-xl text-gray-900 shadow-inner space-y-4 mx-auto max-w-[280px]">
          <div>
            <span className="text-[10px] font-bold tracking-widest text-gray-400 uppercase block">
              OMBORXONA WMS
            </span>
            <h4 className="font-bold text-base leading-tight text-gray-900 mt-0.5 line-clamp-2">
              {product.name}
            </h4>
          </div>

          {/* QR Code Canvas Representation */}
          <div className="w-36 h-36 mx-auto bg-white p-2 border border-gray-200 rounded-lg flex items-center justify-center">
            <svg viewBox="0 0 100 100" className="w-full h-full">
              {/* Corner Position Detection Patterns */}
              <rect x="5" y="5" width="25" height="25" fill="#000" />
              <rect x="9" y="9" width="17" height="17" fill="#fff" />
              <rect x="13" y="13" width="9" height="9" fill="#000" />

              <rect x="70" y="5" width="25" height="25" fill="#000" />
              <rect x="74" y="9" width="17" height="17" fill="#fff" />
              <rect x="78" y="13" width="9" height="9" fill="#000" />

              <rect x="5" y="70" width="25" height="25" fill="#000" />
              <rect x="9" y="74" width="17" height="17" fill="#fff" />
              <rect x="13" y="78" width="9" height="9" fill="#000" />

              {/* Data module simulation based on SKU hash */}
              {Array.from({ length: 12 }).map((_, r) =>
                Array.from({ length: 12 }).map((_, c) => {
                  const show = (r * 12 + c + hash) % 3 === 0;
                  if (!show) return null;
                  const x = 35 + (c % 6) * 6;
                  const y = 35 + (r % 6) * 6;
                  return <rect key={`${r}-${c}`} x={x} y={y} width="5" height="5" fill="#000" />;
                })
              )}
            </svg>
          </div>

          {/* Simulated Barcode */}
          <div className="space-y-1">
            <div className="h-10 w-full flex items-center justify-center gap-[2px] bg-white overflow-hidden px-2">
              {Array.from({ length: 32 }).map((_, i) => (
                <div
                  key={i}
                  className="h-full bg-black"
                  style={{ width: `${((i + hash) % 3) + 1}px` }}
                />
              ))}
            </div>
            <p className="font-mono text-xs font-bold tracking-widest">{product.sku}</p>
            {product.barcode && (
              <p className="font-mono text-[10px] text-gray-500">{product.barcode}</p>
            )}
          </div>

          <div className="text-[11px] font-semibold text-gray-600 border-t border-gray-200 pt-2">
            📍 {product.location.warehouse} &gt; {product.location.shelf}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-6 flex items-center justify-center gap-3">
          <button
            onClick={handlePrint}
            className="px-4 py-2 rounded-xl text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white flex items-center gap-2 shadow-md"
          >
            <Printer className="w-4 h-4" /> Chop etish (Print)
          </button>
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-semibold bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300"
          >
            Yopish
          </button>
        </div>
      </div>
    </div>
  );
};
