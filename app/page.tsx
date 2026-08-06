'use client';

import React, { useState } from 'react';
import { AppProvider, useApp } from '@/context/AppContext';
import { Dashboard } from '@/components/Dashboard';
import { HistoryView } from '@/components/HistoryView';
import { LoginView } from '@/components/LoginView';
import { Navbar } from '@/components/Navbar';
import { ProductModal } from '@/components/ProductModal';
import { ProductsCatalog } from '@/components/ProductsCatalog';
import { QrModal } from '@/components/QrModal';
import { ReportModal } from '@/components/ReportModal';
import { ScannerView } from '@/components/ScannerView';
import { SettingsModal } from '@/components/SettingsModal';
import { Sidebar } from '@/components/Sidebar';
import { ToastContainer } from '@/components/ToastContainer';
import { UsersView } from '@/components/UsersView';
import { Product } from '@/types';

function MainAppContent() {
  const { currentUser, activeTab, setActiveTab } = useApp();

  // Modals state
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [productToEdit, setProductToEdit] = useState<Product | null>(null);

  const [qrModalProduct, setQrModalProduct] = useState<Product | null>(null);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isReportOpen, setIsReportOpen] = useState(false);

  // Unauthenticated screen
  if (!currentUser) {
    return <LoginView />;
  }

  const handleOpenAddProduct = () => {
    setProductToEdit(null);
    setIsProductModalOpen(true);
  };

  const handleOpenEditProduct = (p: Product) => {
    setProductToEdit(p);
    setIsProductModalOpen(true);
  };

  const handleViewQrCode = (p: Product) => {
    setQrModalProduct(p);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans transition-colors duration-200">
      {/* Top Header */}
      <Navbar onOpenSettings={() => setIsSettingsOpen(true)} />

      {/* Main Body with Sidebar + Main Content */}
      <div className="flex-1 max-w-7xl w-full mx-auto flex">
        <Sidebar onOpenSettings={() => setIsSettingsOpen(true)} />

        {/* Dynamic View Area */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 min-w-0">
          {activeTab === 'dashboard' && (
            <Dashboard
              onOpenAddProductModal={handleOpenAddProduct}
              onOpenReportModal={() => setIsReportOpen(true)}
            />
          )}

          {activeTab === 'products' && (
            <ProductsCatalog
              onOpenAddProductModal={handleOpenAddProduct}
              onEditProduct={handleOpenEditProduct}
              onViewQrCode={handleViewQrCode}
            />
          )}

          {activeTab === 'scanner' && (
            <ScannerView
              onOpenAddProductModal={(prefilledSku) => {
                setProductToEdit(null);
                setIsProductModalOpen(true);
              }}
              onSelectProduct={(p) => {
                setProductToEdit(p);
                setIsProductModalOpen(true);
              }}
            />
          )}

          {activeTab === 'history' && <HistoryView />}

          {activeTab === 'users' && currentUser.role === 'admin' && <UsersView />}
        </main>
      </div>

      {/* Modals & Popups */}
      <ProductModal
        isOpen={isProductModalOpen}
        onClose={() => setIsProductModalOpen(false)}
        productToEdit={productToEdit}
      />

      <QrModal product={qrModalProduct} onClose={() => setQrModalProduct(null)} />

      <SettingsModal isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} />

      <ReportModal isOpen={isReportOpen} onClose={() => setIsReportOpen(false)} />

      <ToastContainer />
    </div>
  );
}

export default function Home() {
  return (
    <AppProvider>
      <MainAppContent />
    </AppProvider>
  );
}
