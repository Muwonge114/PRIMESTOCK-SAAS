export interface Supplier {
  id: string;
  tenantId: string;
  name: string;
  contactPerson?: string;
  phone: string;
  email?: string;
  address?: string;
  category: string;
  status: 'active' | 'inactive';
  createdAt: string;
}

export interface User {
  uid: string;
  name: string;
  email: string;
  phone?: string;
  role: 'admin' | 'manager' | 'cashier';
  tenantId: string;
  branchId?: string;
  status: 'active' | 'inactive';
  createdAt: string;
}

export interface Tenant {
  id: string;
  name: string;
  logo?: string;
  tin?: string;
  plan: 'micro' | 'starter' | 'business' | 'enterprise';
  status: 'active' | 'suspended' | 'trial';
  trialEndsAt: string;
  createdAt: string;
}

export interface Product {
  id: string;
  tenantId: string;
  name: string;
  sku?: string;
  barcode?: string;
  categoryId?: string;
  category: string;
  buyingPrice: number;
  sellingPrice: number;
  currentStock: number;
  minStockLevel: number;
  unit: string;
  status: 'active' | 'inactive';
  createdAt: string;
}

export interface SaleItem {
  productId: string;
  name: string;
  quantity: number;
  price: number;
  total: number;
}

export interface Sale {
  id: string;
  tenantId: string;
  branchId?: string;
  reference: string;
  customerId?: string;
  userId: string;
  items: SaleItem[];
  subtotal: number;
  discount: number;
  total: number;
  paymentMethod: string;
  status: 'completed' | 'pending' | 'refunded';
  createdAt: string;
}

export interface Customer {
  id: string;
  tenantId: string;
  name: string;
  phone: string;
  email?: string;
  address?: string;
  type: 'Individual' | 'Business' | 'Wholesale' | 'VIP';
  creditLimit: number;
  currentBalance: number;
  loyaltyPoints: number;
  createdAt: string;
}

export interface Expense {
  id: string;
  tenantId: string;
  branchId?: string;
  category: string;
  description: string;
  amount: number;
  paymentMethod: string;
  expenseDate: string;
  recordedBy: string;
  createdAt: string;
}

export interface SyncRecord {
  id?: number;
  table: string;
  action: 'create' | 'update' | 'delete';
  data: any;
  status: 'pending' | 'synced' | 'error';
  createdAt: number;
}
