import { useState, useMemo, useEffect } from 'react';
import { Product, Sale } from '../types';
import { useAuthStore } from '../store/authStore';
import { localDb } from '../services/db';
import { db } from '../firebase';
import { doc, setDoc } from 'firebase/firestore';
import { handleFirestoreError, OperationType } from '../utils/errorHandlers';
import toast from 'react-hot-toast';

interface CartItem extends Product {
  quantity: number;
}

export function usePOS() {
  const { user, tenant } = useAuthStore();
  const [cart, setCart] = useState<CartItem[]>([]);
  const [discount, setDiscount] = useState(0);
  const [customerId, setCustomerId] = useState<string | null>(null);
  const [sales, setSales] = useState<Sale[]>([]);

  useEffect(() => {
    if (!tenant) return;
    const loadSales = async () => {
      const data = await localDb.sales.where('tenantId').equals(tenant.id).reverse().sortBy('createdAt');
      setSales(data);
    };
    loadSales();
  }, [tenant]);

  const addToCart = (product: Product) => {
    setCart(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        return prev.map(item => 
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { ...product, quantity: 1 }];
    });
  };

  const removeFromCart = (productId: string) => {
    setCart(prev => prev.filter(item => item.id !== productId));
  };

  const updateQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    setCart(prev => prev.map(item => 
      item.id === productId ? { ...item, quantity } : item
    ));
  };

  const subtotal = useMemo(() => 
    cart.reduce((acc, item) => acc + (item.sellingPrice * item.quantity), 0),
  [cart]);

  const total = useMemo(() => subtotal - discount, [subtotal, discount]);

  const clearCart = () => {
    setCart([]);
    setDiscount(0);
    setCustomerId(null);
  };

  const processSale = async (paymentMethod: string) => {
    if (!user || !tenant || cart.length === 0) return;

    const sale: Sale = {
      id: crypto.randomUUID(),
      tenantId: tenant.id,
      branchId: user.branchId,
      reference: `SALE-${Date.now()}`,
      customerId: customerId || undefined,
      userId: user.uid,
      items: cart.map(item => ({
        productId: item.id,
        name: item.name,
        quantity: item.quantity,
        price: item.sellingPrice,
        total: item.sellingPrice * item.quantity
      })),
      subtotal,
      discount,
      total,
      paymentMethod,
      status: 'completed',
      createdAt: new Date().toISOString(),
    };

    try {
      // 1. Save sale locally
      await localDb.sales.add(sale);
      
      // 2. Update stock locally
      for (const item of cart) {
        const product = await localDb.products.get(item.id);
        if (product) {
          const newStock = product.currentStock - item.quantity;
          await localDb.products.update(item.id, { currentStock: newStock });
          
          // Add product update to sync queue
          await localDb.syncQueue.add({
            table: 'products',
            action: 'update',
            data: { ...product, currentStock: newStock },
            status: 'pending',
            createdAt: Date.now()
          });
        }
      }

      // 3. Add sale to sync queue
      await localDb.syncQueue.add({
        table: 'sales',
        action: 'create',
        data: sale,
        status: 'pending',
        createdAt: Date.now()
      });

      // 4. Attempt immediate sync
      if (navigator.onLine) {
        const path = `tenants/${tenant.id}/sales/${sale.id}`;
        try {
          await setDoc(doc(db, `tenants/${tenant.id}/sales`, sale.id), sale);
          await localDb.syncQueue.where('data.id').equals(sale.id).modify({ status: 'synced' });
        } catch (error) {
          handleFirestoreError(error, OperationType.WRITE, path);
        }
      }

      clearCart();
      setSales(prev => [sale, ...prev]);
      toast.success("Sale completed successfully");
      return sale;
    } catch (error) {
      console.error("Process sale error:", error);
      toast.error("Failed to process sale");
    }
  };

  return { 
    cart, 
    addToCart, 
    removeFromCart, 
    updateQuantity, 
    subtotal, 
    total, 
    discount, 
    setDiscount, 
    processSale,
    clearCart,
    sales
  };
}
