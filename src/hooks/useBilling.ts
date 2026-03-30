import { useState, useEffect } from 'react';
import { db } from '../firebase';
import { collection, query, where, getDocs, orderBy } from 'firebase/firestore';
import { useAuthStore } from '../store/authStore';

export interface BillingHistory {
  id: string;
  tenantId: string;
  amount: number;
  status: string;
  reference: string;
  createdAt: string;
}

export function useBilling() {
  const { tenant } = useAuthStore();
  const [history, setHistory] = useState<BillingHistory[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!tenant) return;

    const fetchHistory = async () => {
      setIsLoading(true);
      try {
        const q = query(
          collection(db, `tenants/${tenant.id}/billingHistory`),
          orderBy('createdAt', 'desc')
        );
        const snapshot = await getDocs(q);
        const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as BillingHistory));
        setHistory(data);
      } catch (error) {
        console.error("Fetch billing history error:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchHistory();
  }, [tenant]);

  return { history, isLoading };
}
