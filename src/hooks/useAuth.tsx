import React, { createContext, useContext, useState, useEffect } from 'react';
import { auth, db } from '../lib/firebase';
import { onAuthStateChanged, signOut, signInWithEmailAndPassword } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';

interface User {
  uid: string;
  name: string;
  email: string;
  role: string;
}

interface AuthContextType {
  user: User | null;
  logout: () => Promise<void>;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
         try {
          // Fetch additional user data from Firestore
          const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
          if (userDoc.exists()) {
            const data = userDoc.data();
            console.log("User doc found for", firebaseUser.uid, data);
            setUser({
              uid: firebaseUser.uid,
              name: data.name || firebaseUser.email || 'مستخدم',
              email: firebaseUser.email || '',
              role: data.role || 'مستخدم'
            });
          } else {
            console.warn("User doc not found in Firestore for uid:", firebaseUser.uid);
            let fallbackRole = 'مستخدم';
            let fallbackName = firebaseUser.email || 'مستخدم النظام';
            if (firebaseUser.email?.includes('admin')) { fallbackRole = 'مدير النظام'; fallbackName = 'المدير العام'; }
            else if (firebaseUser.email?.includes('finance')) { fallbackRole = 'الإدارة المالية'; fallbackName = 'سامر المالي'; }
            else if (firebaseUser.email?.includes('merchant')) { fallbackRole = 'تاجر'; fallbackName = 'أحمد التاجر'; }
            
            setUser({
              uid: firebaseUser.uid,
              name: fallbackName,
              email: firebaseUser.email || '',
              role: fallbackRole
            });
          }
        } catch (err) {
          console.error("Error fetching user doc:", err);
          await signOut(auth);
          setUser(null);
        }
      } else {
        setUser(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const logout = async () => {
    await signOut(auth);
  };

  return (
    <AuthContext.Provider value={{ user, logout, loading }}>
      {!loading && children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
