import React, { createContext, useContext, useEffect, useState } from "react";
import { onAuthStateChanged, type User } from "firebase/auth";
import {
  auth,
  checkIsAdmin,
  signInWithGoogle,
  signOutUser,
  testConnection,
} from "../lib/firebase";

interface AuthContextValue {
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  dbConnected: boolean;
  authError: string | null;
  signIn: () => Promise<User | null>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [dbConnected, setDbConnected] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    void testConnection().then((ok) => setDbConnected(ok));
    const unsubscribe = onAuthStateChanged(auth, async (current) => {
      setUser(current);
      if (current) {
        const adminStatus = await checkIsAdmin(current);
        setIsAdmin(adminStatus);
      } else {
        setIsAdmin(false);
      }
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  const signIn = async (): Promise<User | null> => {
    setAuthError(null);
    try {
      const signedIn = await signInWithGoogle();
      const adminStatus = await checkIsAdmin(signedIn);
      setIsAdmin(adminStatus);
      return signedIn;
    } catch (error) {
      const msg =
        error instanceof Error ? error.message : "Could not sign in with Google.";
      setAuthError(msg);
      return null;
    }
  };

  const signOut = async () => {
    await signOutUser();
    setIsAdmin(false);
  };

  return (
    <AuthContext.Provider
      value={{ user, authReady, isAdmin, dbConnected, authError, signIn, signOut }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
