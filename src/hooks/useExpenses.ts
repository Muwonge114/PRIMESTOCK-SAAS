import { useState, useEffect } from 'react';
import { localDb } from '../services/db';
import { Expense } from '../types';
import { useAuthStore } from '../store/authStore';
import { db } from '../firebase';
import { doc, setDoc } from 'firebase/firestore';
import { handleFirestoreError, OperationType } from '../utils/errorHandlers';
import toast from 'react-hot-toast';

export function useExpenses() {
  const { tenant, user } = useAuthStore();
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchExpenses = async () => {
    if (!tenant) return;
    setIsLoading(true);
    try {
      const allExpenses = await localDb.expenses.where('tenantId').equals(tenant.id).toArray();
      setExpenses(allExpenses);
    } catch (error) {
      console.error("Fetch expenses error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchExpenses();
  }, [tenant]);

  const addExpense = async (expenseData: Omit<Expense, 'id' | 'tenantId' | 'recordedBy' | 'createdAt'>) => {
    if (!tenant || !user) return;

    const newExpense: Expense = {
      ...expenseData,
      id: crypto.randomUUID(),
      tenantId: tenant.id,
      recordedBy: user.uid,
      createdAt: new Date().toISOString(),
    };

    try {
      await localDb.expenses.add(newExpense);
      await localDb.syncQueue.add({
        table: 'expenses',
        action: 'create',
        data: newExpense,
        status: 'pending',
        createdAt: Date.now()
      });

      if (navigator.onLine) {
        const path = `tenants/${tenant.id}/expenses/${newExpense.id}`;
        try {
          await setDoc(doc(db, `tenants/${tenant.id}/expenses`, newExpense.id), newExpense);
          await localDb.syncQueue.where('data.id').equals(newExpense.id).modify({ status: 'synced' });
        } catch (error) {
          handleFirestoreError(error, OperationType.WRITE, path);
        }
      }

      setExpenses(prev => [...prev, newExpense]);
      toast.success("Expense recorded successfully");
      return newExpense;
    } catch (error) {
      console.error("Add expense error:", error);
      toast.error("Failed to record expense");
    }
  };

  return { expenses, isLoading, addExpense, refresh: fetchExpenses };
}
