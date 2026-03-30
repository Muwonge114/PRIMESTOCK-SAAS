import { useState, useEffect } from 'react';
import { localDb } from '../services/db';
import { Customer } from '../types';
import { useAuthStore } from '../store/authStore';
import { db } from '../firebase';
import { doc, setDoc } from 'firebase/firestore';
import { handleFirestoreError, OperationType } from '../utils/errorHandlers';
import toast from 'react-hot-toast';

export function useCustomers() {
  const { tenant } = useAuthStore();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchCustomers = async () => {
    if (!tenant) return;
    setIsLoading(true);
    try {
      const allCustomers = await localDb.customers.where('tenantId').equals(tenant.id).toArray();
      setCustomers(allCustomers);
    } catch (error) {
      console.error("Fetch customers error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, [tenant]);

  const addCustomer = async (customerData: Omit<Customer, 'id' | 'tenantId' | 'createdAt' | 'loyaltyPoints' | 'currentBalance'>) => {
    if (!tenant) return;

    const newCustomer: Customer = {
      ...customerData,
      id: crypto.randomUUID(),
      tenantId: tenant.id,
      loyaltyPoints: 0,
      currentBalance: 0,
      createdAt: new Date().toISOString(),
    };

    try {
      await localDb.customers.add(newCustomer);
      await localDb.syncQueue.add({
        table: 'customers',
        action: 'create',
        data: newCustomer,
        status: 'pending',
        createdAt: Date.now()
      });

      if (navigator.onLine) {
        const path = `tenants/${tenant.id}/customers/${newCustomer.id}`;
        try {
          await setDoc(doc(db, `tenants/${tenant.id}/customers`, newCustomer.id), newCustomer);
          await localDb.syncQueue.where('data.id').equals(newCustomer.id).modify({ status: 'synced' });
        } catch (error) {
          handleFirestoreError(error, OperationType.WRITE, path);
        }
      }

      setCustomers(prev => [...prev, newCustomer]);
      toast.success("Customer added successfully");
      return newCustomer;
    } catch (error) {
      console.error("Add customer error:", error);
      toast.error("Failed to add customer");
    }
  };

  return { customers, isLoading, addCustomer, refresh: fetchCustomers };
}
