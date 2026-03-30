import Dexie, { type Table } from 'dexie';
import { Product, Sale, SyncRecord } from '../types';

export class PrimeBMSDatabase extends Dexie {
  products!: Table<Product>;
  sales!: Table<Sale>;
  customers!: Table<any>;
  expenses!: Table<any>;
  suppliers!: Table<any>;
  syncQueue!: Table<SyncRecord>;

  constructor() {
    super('PrimeBMSDatabase');
    this.version(3).stores({
      products: 'id, tenantId, name, sku, barcode, category',
      sales: 'id, tenantId, branchId, reference, customerId, userId, status, createdAt',
      customers: 'id, tenantId, name, phone',
      expenses: 'id, tenantId, branchId, category, expenseDate',
      suppliers: 'id, tenantId, name, phone, category',
      syncQueue: '++id, table, action, status, createdAt'
    });
  }
}

export const localDb = new PrimeBMSDatabase();
