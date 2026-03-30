import { useEffect } from 'react';
import { onAuthStateChanged, signInWithPopup, GoogleAuthProvider, signOut } from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { auth, db } from '../firebase';
import { useAuthStore } from '../store/authStore';
import { User, Tenant } from '../types';
import toast from 'react-hot-toast';

export function useAuth() {
  const { setUser, setTenant, setLoading, logout } = useAuthStore();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        try {
          const userDocRef = doc(db, 'users', firebaseUser.uid);
          const userDoc = await getDoc(userDocRef);
          
          if (userDoc.exists()) {
            const userData = userDoc.data() as User;
            setUser(userData);
            
            const tenantDoc = await getDoc(doc(db, 'tenants', userData.tenantId));
            if (tenantDoc.exists()) {
              setTenant(tenantDoc.data() as Tenant);
            }
          } else {
            // New user registration flow
            const newTenantId = crypto.randomUUID();
            const newTenant: Tenant = {
              id: newTenantId,
              name: `${firebaseUser.displayName || 'My'}'s Business`,
              plan: 'micro',
              status: 'trial',
              trialEndsAt: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
              createdAt: new Date().toISOString(),
            };

            const newUser: User = {
              uid: firebaseUser.uid,
              name: firebaseUser.displayName || 'New User',
              email: firebaseUser.email || '',
              role: 'admin',
              tenantId: newTenantId,
              status: 'active',
              createdAt: new Date().toISOString(),
            };

            await setDoc(doc(db, 'tenants', newTenantId), newTenant);
            await setDoc(userDocRef, newUser);
            
            setUser(newUser);
            setTenant(newTenant);
            toast.success("Welcome to PRIMESTOCK BMS!");
          }
        } catch (error) {
          console.error("Auth error:", error);
          toast.error("Failed to load user profile");
        }
      } else {
        logout();
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [setUser, setTenant, setLoading, logout]);

  const loginWithGoogle = async () => {
    setLoading(true);
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      // After login, the onAuthStateChanged listener will handle the rest
    } catch (error) {
      console.error("Login error:", error);
      toast.error("Login failed");
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      logout();
      toast.success("Logged out successfully");
    } catch (error) {
      console.error("Logout error:", error);
      toast.error("Logout failed");
    }
  };

  return { loginWithGoogle, handleLogout };
}
