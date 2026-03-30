import { useEffect } from 'react';
import { useSyncStore } from '../store/syncStore';
import { useAuthStore } from '../store/authStore';
import { localDb } from '../services/db';
import { db } from '../firebase';
import { collection, doc, setDoc, getDocs, query, onSnapshot } from 'firebase/firestore';
import { handleFirestoreError, OperationType } from '../utils/errorHandlers';
import toast from 'react-hot-toast';

export function useSync() {
  const { isOnline, setOnline, setPendingCount, setStatus, setLastSyncedAt } = useSyncStore();
  const { tenant, user } = useAuthStore();

  useEffect(() => {
    const handleOnline = () => setOnline(true);
    const handleOffline = () => setOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [setOnline]);

  // Initial Data Pull
  useEffect(() => {
    if (!isOnline || !tenant) return;

    const pullData = async () => {
      setStatus('syncing');
      try {
        // Pull Products
        const productsPath = `tenants/${tenant.id}/products`;
        const productsSnap = await getDocs(collection(db, productsPath));
        const remoteProducts = productsSnap.docs.map(doc => doc.data());
        for (const p of remoteProducts) {
          await localDb.products.put(p as any);
        }

        // Pull Sales
        const salesPath = `tenants/${tenant.id}/sales`;
        const salesSnap = await getDocs(collection(db, salesPath));
        const remoteSales = salesSnap.docs.map(doc => doc.data());
        for (const s of remoteSales) {
          await localDb.sales.put(s as any);
        }

        setLastSyncedAt(Date.now());
        setStatus('synced');
      } catch (error) {
        console.error("Initial pull error:", error);
        setStatus('error');
      }
    };

    pullData();
  }, [isOnline, tenant, setStatus, setLastSyncedAt]);

  // Real-time Listeners
  useEffect(() => {
    if (!isOnline || !tenant) return;

    const productsPath = `tenants/${tenant.id}/products`;
    const unsubscribeProducts = onSnapshot(collection(db, productsPath), (snapshot) => {
      snapshot.docChanges().forEach(async (change) => {
        if (change.type === 'added' || change.type === 'modified') {
          await localDb.products.put(change.doc.data() as any);
        } else if (change.type === 'removed') {
          await localDb.products.delete(change.doc.id);
        }
      });
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, productsPath);
    });

    return () => unsubscribeProducts();
  }, [isOnline, tenant]);

  useEffect(() => {
    const updatePendingCount = async () => {
      const count = await localDb.syncQueue.count();
      setPendingCount(count);
    };

    const interval = setInterval(updatePendingCount, 5000);
    updatePendingCount();

    return () => clearInterval(interval);
  }, [setPendingCount]);

  const syncData = async () => {
    if (!isOnline || !tenant) return;

    const pendingRecords = await localDb.syncQueue.where('status').equals('pending').toArray();
    if (pendingRecords.length === 0) return;

    setStatus('syncing');
    try {
      for (const record of pendingRecords) {
        const { table, action, data } = record;
        const path = `tenants/${tenant.id}/${table}`;
        
        try {
          await setDoc(doc(db, path, data.id), data);
          await localDb.syncQueue.update(record.id!, { status: 'synced' });
        } catch (error) {
          handleFirestoreError(error, OperationType.WRITE, `${path}/${data.id}`);
        }
      }
      
      setLastSyncedAt(Date.now());
      setStatus('synced');
    } catch (error) {
      console.error("Sync error:", error);
      setStatus('error');
    }
  };

  useEffect(() => {
    if (isOnline) {
      syncData();
    }
  }, [isOnline]);

  return { syncData };
}
