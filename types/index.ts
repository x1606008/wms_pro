export type UserRole = 'admin' | 'staff';

export interface User {
  id: string;
  email: string;
  full_name: string;
  role: UserRole;
  status: 'active' | 'inactive';
  last_active?: string;
  created_at: string;
  avatar_url?: string;
}

export interface LocationInfo {
  warehouse: string;
  section: string;
  shelf: string;
}

export interface Product {
  id: string;
  name: string;
  sku: string;
  barcode: string;
  category: string;
  description?: string;
  quantity: number;
  min_quantity: number;
  price: number;
  unit?: string;
  location: LocationInfo;
  supplier?: {
    name?: string;
    contact?: string;
  };
  images: string[];
  status: 'active' | 'inactive';
  created_by?: string;
  created_at: string;
  updated_at: string;
}

export type MovementType = 'IN' | 'OUT';

export interface StockMovement {
  id: string;
  product_id: string;
  product_name: string;
  product_sku: string;
  user_id: string;
  user_name: string;
  user_role: UserRole;
  type: MovementType;
  quantity: number;
  previous_quantity: number;
  new_quantity: number;
  note?: string;
  created_at: string;
}

export interface Category {
  id: string;
  name: string;
  color: string;
  created_at: string;
}

export interface SystemSettings {
  currency: 'USD' | 'UZS';
  exchangeRateUZS: number; // e.g. 12800 UZS per $1
  defaultMinQuantity: number;
  autoRefreshSeconds: number;
  warehouseList: string[];
  sectionList: string[];
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  title: string;
  message?: string;
}
