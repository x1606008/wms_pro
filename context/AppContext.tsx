'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { Category, Product, StockMovement, SystemSettings, ToastMessage, User } from '@/types';
import { INITIAL_CATEGORIES, INITIAL_MOVEMENTS, INITIAL_PRODUCTS, INITIAL_USERS } from '@/lib/seedData';

interface AppContextType {
  // Auth
  currentUser: User | null;
  login: (email: string, pass: string) => boolean;
  logout: () => void;
  switchAccount: (userId: string) => void;

  // Navigation & Theme
  activeTab: string;
  setActiveTab: (tab: string) => void;
  darkMode: boolean;
  setDarkMode: (dark: boolean) => void;

  // Products
  products: Product[];
  addProduct: (product: Omit<Product, 'id' | 'created_at' | 'updated_at'>) => Product;
  updateProduct: (id: string, updates: Partial<Product>) => void;
  deleteProduct: (id: string) => void;
  adjustStock: (productId: string, type: 'IN' | 'OUT', deltaQuantity: number, note?: string) => boolean;

  // Categories
  categories: Category[];
  addCategory: (name: string, color: string) => Category;
  deleteCategory: (id: string) => void;

  // Movements / History
  movements: StockMovement[];

  // Users Management
  users: User[];
  addUser: (user: Omit<User, 'id' | 'created_at'>) => void;
  updateUser: (id: string, updates: Partial<User>) => void;
  deleteUser: (id: string) => void;

  // Settings
  settings: SystemSettings;
  updateSettings: (newSettings: Partial<SystemSettings>) => void;
  resetToDefaultData: () => void;

  // Toasts
  toasts: ToastMessage[];
  addToast: (type: 'success' | 'error' | 'info' | 'warning', title: string, message?: string) => void;
  removeToast: (id: string) => void;

  // Scanner modal state helper
  scannedSKU: string | null;
  setScannedSKU: (sku: string | null) => void;
}

const DEFAULT_SETTINGS: SystemSettings = {
  currency: 'USD',
  exchangeRateUZS: 12800,
  defaultMinQuantity: 5,
  autoRefreshSeconds: 30,
  warehouseList: ['Asosiy ombor', 'Kiyim ombori', 'Oziq-ovqat ombori', 'Mebel bo\'limi'],
  sectionList: ['A-seksiya', 'B-seksiya', 'C-seksiya', 'D-seksiya', 'E-seksiya', 'F-seksiya'],
};

const AppContext = createContext<AppContextType | undefined>(undefined);

const LOCAL_STORAGE_KEY = 'omborxona_wms_data_v1';

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(INITIAL_USERS[0]);
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [darkMode, setDarkMode] = useState<boolean>(true);

  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [categories, setCategories] = useState<Category[]>(INITIAL_CATEGORIES);
  const [movements, setMovements] = useState<StockMovement[]>(INITIAL_MOVEMENTS);
  const [users, setUsers] = useState<User[]>(INITIAL_USERS);
  const [settings, setSettings] = useState<SystemSettings>(DEFAULT_SETTINGS);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [scannedSKU, setScannedSKU] = useState<string | null>(null);

  const [isLoaded, setIsLoaded] = useState<boolean>(false);

  // Load from LocalStorage once on mount to prevent SSR hydration mismatch
  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        const savedData = localStorage.getItem(LOCAL_STORAGE_KEY);
        if (savedData) {
          const parsed = JSON.parse(savedData);
          if (parsed.products) setProducts(parsed.products);
          if (parsed.categories) setCategories(parsed.categories);
          if (parsed.movements) setMovements(parsed.movements);
          if (parsed.users) {
            setUsers(parsed.users);
            if (parsed.currentUserId) {
              const foundUser = parsed.users.find((u: User) => u.id === parsed.currentUserId);
              if (foundUser) setCurrentUser(foundUser);
            }
          }
          if (parsed.settings) setSettings(parsed.settings);
          if (parsed.darkMode !== undefined) setDarkMode(!!parsed.darkMode);
        }
      } catch (err) {
        console.error('Error reading localStorage on mount', err);
      } finally {
        setIsLoaded(true);
      }
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  // Sync dark class on HTML element
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  // Save to LocalStorage whenever state changes (only after initial load)
  useEffect(() => {
    if (!isLoaded) return;
    try {
      const payload = {
        products,
        categories,
        movements,
        users,
        settings,
        darkMode,
        currentUserId: currentUser?.id,
      };
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(payload));
    } catch (e) {
      console.error('Failed to save state to localStorage', e);
    }
  }, [products, categories, movements, users, settings, darkMode, currentUser, isLoaded]);

  // Toast handler
  const addToast = (type: 'success' | 'error' | 'info' | 'warning', title: string, message?: string) => {
    setToasts((prev) => {
      const newId = 't-' + prev.length + '-' + Math.floor(Math.random() * 10000);
      setTimeout(() => {
        removeToast(newId);
      }, 4000);
      return [...prev, { id: newId, type, title, message }];
    });
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Auth Functions
  const login = (email: string, pass: string): boolean => {
    const found = users.find((u) => u.email.toLowerCase() === email.toLowerCase());
    if (!found) {
      addToast('error', 'Kirish xatosi', 'Bunday email mavjud emas');
      return false;
    }
    if (pass.length < 8) {
      addToast('error', 'Xatolik', 'Parol kamida 8 ta belgidan iborat bo\'lishi kerak');
      return false;
    }
    if (found.status === 'inactive') {
      addToast('error', 'Xatolik', 'Bu hisob faol emas. Administratorga murojaat qiling.');
      return false;
    }

    const updatedUser = { ...found, last_active: new Date().toISOString() };
    setCurrentUser(updatedUser);
    setUsers((prev) => prev.map((u) => (u.id === found.id ? updatedUser : u)));
    addToast('success', 'Xush kelibsiz!', `${found.full_name} tizimga kirdi.`);
    return true;
  };

  const logout = () => {
    setCurrentUser(null);
    addToast('info', 'Tizimdan chiqildi', 'Xavfsiz vaqtda qayta kiring.');
  };

  const switchAccount = (userId: string) => {
    const target = users.find((u) => u.id === userId);
    if (target) {
      setCurrentUser(target);
      addToast('info', 'Hisob almashtirildi', `Hozirgi foydalanuvchi: ${target.full_name} (${target.role})`);
    }
  };

  // Products CRUD
  const addProduct = (prodData: Omit<Product, 'id' | 'created_at' | 'updated_at'>): Product => {
    const newId = 'prod-' + Date.now();
    const newProduct: Product = {
      ...prodData,
      id: newId,
      created_by: currentUser?.id || 'admin',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    setProducts((prev) => [newProduct, ...prev]);
    addToast('success', 'Tovar qo\'shildi', `${newProduct.name} omborga kiritildi.`);
    return newProduct;
  };

  const updateProduct = (id: string, updates: Partial<Product>) => {
    setProducts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, ...updates, updated_at: new Date().toISOString() } : p))
    );
    addToast('success', 'Yangilandi', 'Tovar ma\'lumotlari tahrirlandi.');
  };

  const deleteProduct = (id: string) => {
    const target = products.find((p) => p.id === id);
    setProducts((prev) => prev.filter((p) => p.id !== id));
    addToast('warning', 'O\'chirildi', `${target?.name || 'Tovar'} tizimdan o'chirildi.`);
  };

  // Stock Adjustment (Kirim + / Chiqim -)
  const adjustStock = (productId: string, type: 'IN' | 'OUT', deltaQuantity: number, note?: string): boolean => {
    const product = products.find((p) => p.id === productId);
    if (!product) {
      addToast('error', 'Xatolik', 'Tovar topilmadi');
      return false;
    }

    if (type === 'OUT' && product.quantity < deltaQuantity) {
      addToast('error', 'Yetarli zaxira yo\'q', `Mavjud: ${product.quantity} dona, so'ralgan: ${deltaQuantity} dona`);
      return false;
    }

    const prevQty = product.quantity;
    const newQty = type === 'IN' ? prevQty + deltaQuantity : prevQty - deltaQuantity;

    // Update Product Quantity
    setProducts((prev) =>
      prev.map((p) => (p.id === productId ? { ...p, quantity: newQty, updated_at: new Date().toISOString() } : p))
    );

    // Record Stock Movement
    const newMovement: StockMovement = {
      id: 'mov-' + Date.now(),
      product_id: product.id,
      product_name: product.name,
      product_sku: product.sku,
      user_id: currentUser?.id || 'unknown',
      user_name: currentUser?.full_name || 'Omborchi',
      user_role: currentUser?.role || 'staff',
      type,
      quantity: deltaQuantity,
      previous_quantity: prevQty,
      new_quantity: newQty,
      note: note || (type === 'IN' ? 'Kirim amali' : 'Chiqim amali'),
      created_at: new Date().toISOString(),
    };

    setMovements((prev) => [newMovement, ...prev]);

    const typeText = type === 'IN' ? 'Kirim' : 'Chiqim';
    addToast(
      type === 'IN' ? 'success' : 'info',
      `${typeText} muvaffaqiyatli`,
      `${product.name}: ${type === 'IN' ? '+' : '-'}${deltaQuantity} dona (${newQty} dona qoldi)`
    );

    return true;
  };

  // Categories CRUD
  const addCategory = (name: string, color: string): Category => {
    const newCat: Category = {
      id: 'cat-' + Date.now(),
      name,
      color: color || '#3B82F6',
      created_at: new Date().toISOString(),
    };
    setCategories((prev) => [...prev, newCat]);
    addToast('success', 'Kategoriya yaratildi', name);
    return newCat;
  };

  const deleteCategory = (id: string) => {
    setCategories((prev) => prev.filter((c) => c.id !== id));
    addToast('warning', 'Kategoriya o\'chirildi');
  };

  // Users CRUD
  const addUser = (userData: Omit<User, 'id' | 'created_at'>) => {
    const newUser: User = {
      ...userData,
      id: 'user-' + Date.now(),
      created_at: new Date().toISOString(),
      avatar_url: `https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80`,
    };
    setUsers((prev) => [...prev, newUser]);
    addToast('success', 'Foydalanuvchi qo\'shildi', newUser.full_name);
  };

  const updateUser = (id: string, updates: Partial<User>) => {
    setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, ...updates } : u)));
    if (currentUser?.id === id) {
      setCurrentUser((prev) => (prev ? { ...prev, ...updates } : null));
    }
    addToast('success', 'Foydalanuvchi yangilandi');
  };

  const deleteUser = (id: string) => {
    setUsers((prev) => prev.filter((u) => u.id !== id));
    addToast('warning', 'Foydalanuvchi o\'chirildi');
  };

  // Settings
  const updateSettings = (newSettings: Partial<SystemSettings>) => {
    setSettings((prev) => ({ ...prev, ...newSettings }));
    addToast('success', 'Sozlamalar saqlandi');
  };

  const resetToDefaultData = () => {
    setProducts(INITIAL_PRODUCTS);
    setCategories(INITIAL_CATEGORIES);
    setMovements(INITIAL_MOVEMENTS);
    setUsers(INITIAL_USERS);
    setSettings(DEFAULT_SETTINGS);
    setCurrentUser(INITIAL_USERS[0]);
    addToast('info', 'Boshlang\'ich holat', 'Ma\'lumotlar qayta tiklandi.');
  };

  return (
    <AppContext.Provider
      value={{
        currentUser,
        login,
        logout,
        switchAccount,
        activeTab,
        setActiveTab,
        darkMode,
        setDarkMode,
        products,
        addProduct,
        updateProduct,
        deleteProduct,
        adjustStock,
        categories,
        addCategory,
        deleteCategory,
        movements,
        users,
        addUser,
        updateUser,
        deleteUser,
        settings,
        updateSettings,
        resetToDefaultData,
        toasts,
        addToast,
        removeToast,
        scannedSKU,
        setScannedSKU,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
};
