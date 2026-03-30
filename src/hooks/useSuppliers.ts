import { useState, useEffect } from 'react';
import { localDb } from '../services/db';
import { Supplier } from '../types';
import { useAuthStore } from '../store/authStore';
import { db } from '../firebase';
import { doc, setDoc, collection } from 'firebase/firestore';
import { handleFirestoreError, OperationType } from '../utils/errorHandlers';
import { toast } from 'react-hot-toast';

export function useSuppliers() {
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuthStore();

  useEffect(() => {
    if (!user?.tenantId) return;

    const loadSuppliers = async () => {
      try {
        const data = await localDb.suppliers
          .where('tenantId')
          .equals(user.tenantId)
          .toArray();
        setSuppliers(data);
      } catch (error) {
        console.error('Failed to load suppliers:', error);
      } finally {
        setLoading(false);
      }
    };

    loadSuppliers();
  }, [user?.tenantId]);

  const addSupplier = async (supplierData: Omit<Supplier, 'id' | 'tenantId' | 'createdAt'>) => {
    if (!user?.tenantId) return;

    const newSupplier: Supplier = {
      ...supplierData,
      id: crypto.randomUUID(),
      tenantId: user.tenantId,
      createdAt: new Date().toISOString(),
    };

    try {
      // Save locally
      await localDb.suppliers.add(newSupplier);
      setSuppliers(prev => [newSupplier, ...prev]);

      // Sync to Firestore
      const supplierRef = doc(collection(db, 'tenants', user.tenantId, 'suppliers'), newSupplier.id);
      await setDoc(supplierRef, newSupplier);
      
      toast.success('Supplier added successfully');
      return newSupplier;
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `tenants/${user.tenantId}/suppliers/${newSupplier.id}`);
      toast.error('Failed to add supplier');
      throw error;
    }
  };

  return {
    suppliers,
    loading,
    addSupplier,
  };
}
