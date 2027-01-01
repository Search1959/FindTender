import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { onAuthStateChanged, type User } from "firebase/auth";
import {
  auth,
  checkIsAdmin,
  signInWithGoogle,
  signOutUser,
  testConnection,
} from "../lib/firebase";

export type AdminAuthSource = "env" | "setup" | "none";

interface AdminStatus {
  configured: boolean;
  source: AdminAuthSource;
}

interface AuthContextValue {
  // Firebase Google auth (for Firestore cloud sync)
  user: User | null;
  authReady: boolean;
  isGoogleAdmin: boolean;
  dbConnected: boolean;
  authError: string | null;
  signIn: () => Promise<User | null>;
  signOut: () => Promise<void>;

  // Custom server-verified System Admin ID & Password session (in-memory Bearer token only)
  adminToken: string | null;
  adminId: string | null;
  adminAuthSource: "env" | "setup" | null;
  isCustomAdmin: boolean;
  adminStatus: AdminStatus | null;
  adminStatusLoading: boolean;
  customAuthError: string | null;
  refreshAdminStatus: () => Promise<void>;
  setupCustomAdmin: (adminId: string, password: string) => Promise<boolean>;
  loginCustomAdmin: (adminId: string, password: string) => Promise<boolean>;
  logoutCustomAdmin: () => Promise<void>;
  updateCustomAdminCredentials: (
    currentPassword: string,
    newAdminId: string,
    newPassword: string
  ) => Promise<{ ok: boolean; error?: string }>;

  // Convenience flag: true when authenticated via either ID/Password OR verified Google Admin
  isAdmin: boolean;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isGoogleAdmin, setIsGoogleAdmin] = useState(false);
  const [dbConnected, setDbConnected] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);

  // In-memory custom admin session (never persisted to localStorage / sessionStorage)
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [adminId, setAdminId] = useState<string | null>(null);
  const [adminAuthSource, setAdminAuthSource] = useState<"env" | "setup" | null>(null);
  const [adminStatus, setAdminStatus] = useState<AdminStatus | null>(null);
  const [adminStatusLoading, setAdminStatusLoading] = useState(true);
  const [customAuthError, setCustomAuthError] = useState<string | null>(null);

  const refreshAdminStatus = useCallback(async () => {
    setAdminStatusLoading(true);
    try {
      const res = await fetch("/api/admin/status");
      if (res.ok) {
        const data = (await res.json()) as AdminStatus;
        setAdminStatus(data);
      }
    } catch {
      // Keep previous status cleanly
    } finally {
      setAdminStatusLoading(false);
    }
  }, []);

  useEffect(() => {
    void testConnection().then((ok) => setDbConnected(ok));
    void refreshAdminStatus();
    const unsubscribe = onAuthStateChanged(auth, async (current) => {
      setUser(current);
      if (current) {
        const adminStatusResult = await checkIsAdmin(current);
        setIsGoogleAdmin(adminStatusResult);
      } else {
        setIsGoogleAdmin(false);
      }
      setAuthReady(true);
    });
    return unsubscribe;
  }, [refreshAdminStatus]);

  const signIn = async (): Promise<User | null> => {
    setAuthError(null);
    try {
      const signedIn = await signInWithGoogle();
      const adminStatusResult = await checkIsAdmin(signedIn);
      setIsGoogleAdmin(adminStatusResult);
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
    setIsGoogleAdmin(false);
  };

  const setupCustomAdmin = async (id: string, password: string): Promise<boolean> => {
    setCustomAuthError(null);
    try {
      const res = await fetch("/api/admin/setup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ adminId: id.trim(), password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setCustomAuthError(data?.error || "Could not set up System Admin.");
        return false;
      }
      setAdminToken(data.token);
      setAdminId(data.adminId);
      setAdminAuthSource(data.source);
      setAdminStatus({ configured: true, source: data.source });
      return true;
    } catch {
      setCustomAuthError("Network error while saving System Admin credentials.");
      return false;
    }
  };

  const loginCustomAdmin = async (id: string, password: string): Promise<boolean> => {
    setCustomAuthError(null);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ adminId: id.trim(), password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setCustomAuthError(data?.error || "Invalid Admin ID or Password.");
        return false;
      }
      setAdminToken(data.token);
      setAdminId(data.adminId);
      setAdminAuthSource(data.source);
      return true;
    } catch {
      setCustomAuthError("Network error while signing in.");
      return false;
    }
  };

  const logoutCustomAdmin = async () => {
    if (adminToken) {
      try {
        await fetch("/api/admin/logout", {
          method: "POST",
          headers: { Authorization: `Bearer ${adminToken}` },
        });
      } catch {
        // Clear local memory session regardless
      }
    }
    setAdminToken(null);
    setAdminId(null);
    setAdminAuthSource(null);
    setCustomAuthError(null);
  };

  const updateCustomAdminCredentials = async (
    currentPassword: string,
    newAdminId: string,
    newPassword: string
  ): Promise<{ ok: boolean; error?: string }> => {
    if (!adminToken) return { ok: false, error: "Not signed in." };
    try {
      const res = await fetch("/api/admin/credentials", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({ currentPassword, newAdminId: newAdminId.trim(), newPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        return { ok: false, error: data?.error || "Could not update credentials." };
      }
      setAdminToken(data.token);
      setAdminId(data.adminId);
      setAdminAuthSource(data.source);
      return { ok: true };
    } catch {
      return { ok: false, error: "Network error while updating credentials." };
    }
  };

  const isCustomAdmin = Boolean(adminToken);
  const isAdmin = isCustomAdmin || isGoogleAdmin;

  return (
    <AuthContext.Provider
      value={{
        user,
        authReady,
        isGoogleAdmin,
        dbConnected,
        authError,
        signIn,
        signOut,
        adminToken,
        adminId,
        adminAuthSource,
        isCustomAdmin,
        adminStatus,
        adminStatusLoading,
        customAuthError,
        refreshAdminStatus,
        setupCustomAdmin,
        loginCustomAdmin,
        logoutCustomAdmin,
        updateCustomAdminCredentials,
        isAdmin,
      }}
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
