import { useState, useEffect } from 'react';
import { localDb } from '../services/db';
import { Product } from '../types';
import { useAuthStore } from '../store/authStore';
import { db } from '../firebase';
import { doc, setDoc } from 'firebase/firestore';
import { handleFirestoreError, OperationType } from '../utils/errorHandlers';
import toast from 'react-hot-toast';

export function useInventory() {
  const { tenant } = useAuthStore();
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchProducts = async () => {
    if (!tenant) return;
    setIsLoading(true);
    try {
      const allProducts = await localDb.products.where('tenantId').equals(tenant.id).toArray();
      setProducts(allProducts);
    } catch (error) {
      console.error("Fetch products error:", error);
      toast.error("Failed to load products");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [tenant]);

  const addProduct = async (productData: Omit<Product, 'id' | 'tenantId' | 'createdAt'>) => {
    if (!tenant) return;
    
    const newProduct: Product = {
      ...productData,
      id: crypto.randomUUID(),
      tenantId: tenant.id,
      createdAt: new Date().toISOString(),
    };

    try {
      // 1. Save locally
      await localDb.products.add(newProduct);
      
      // 2. Add to sync queue
      await localDb.syncQueue.add({
        table: 'products',
        action: 'create',
        data: newProduct,
        status: 'pending',
        createdAt: Date.now()
      });

      // 3. Attempt immediate sync if online
      if (navigator.onLine) {
        const path = `tenants/${tenant.id}/products/${newProduct.id}`;
        try {
          await setDoc(doc(db, `tenants/${tenant.id}/products`, newProduct.id), newProduct);
          await localDb.syncQueue.where('data.id').equals(newProduct.id).modify({ status: 'synced' });
        } catch (error) {
          handleFirestoreError(error, OperationType.WRITE, path);
        }
      }

      setProducts(prev => [newProduct, ...prev]);
      toast.success("Product added successfully");
      return newProduct;
    } catch (error) {
      console.error("Add product error:", error);
      toast.error("Failed to add product");
    }
  };

  const updateStock = async (productId: string, newStock: number) => {
    try {
      await localDb.products.update(productId, { currentStock: newStock });
      const product = await localDb.products.get(productId);
      if (product) {
        await localDb.syncQueue.add({
          table: 'products',
          action: 'update',
          data: product,
          status: 'pending',
          createdAt: Date.now()
        });
        setProducts(prev => prev.map(p => p.id === productId ? { ...p, currentStock: newStock } : p));
      }
    } catch (error) {
      console.error("Update stock error:", error);
      toast.error("Failed to update stock");
    }
  };

  return { products, isLoading, addProduct, updateStock, refresh: fetchProducts };
}
