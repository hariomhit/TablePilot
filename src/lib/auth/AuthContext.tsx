"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { onAuthStateChanged, signOut as fbSignOut, User } from "firebase/auth";
import { getClientAuth } from "@/lib/firebase/client";
import { validateClientEnv } from "@/lib/firebase/config";
import { UserRole } from "@/types";

export interface AuthSession {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
  emailVerified: boolean;
  role: UserRole;
  orgId: string;
  isDemo: boolean;
}

interface AuthContextValue {
  session: AuthSession | null;
  isLoading: boolean;
  mode: "demo" | "emulator" | "connected";
  signInDemo: (params: { email: string; displayName?: string; role?: UserRole }) => void;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const DEMO_STORAGE_KEY = "tablepilot_demo_session_v1";

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const envInfo = validateClientEnv();
  const [session, setSession] = useState<AuthSession | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (envInfo.isDemoMode) {
      try {
        const raw = window.localStorage.getItem(DEMO_STORAGE_KEY);
        if (raw) {
          setSession(JSON.parse(raw));
        } else {
          // Provide a default non-privileged demo preview session so operational preview pages work seamlessly
          const defaultDemo: AuthSession = {
            uid: "demo_owner_01",
            email: "owner@junipercourtyard.demo",
            displayName: "Ananya Rao (Demo Owner)",
            photoURL: null,
            emailVerified: true,
            role: "owner",
            orgId: "org_demo_juniper",
            isDemo: true,
          };
          setSession(defaultDemo);
        }
      } catch {
        setSession(null);
      } finally {
        setIsLoading(false);
      }
      return;
    }

    const auth = getClientAuth();
    if (!auth) {
      setIsLoading(false);
      return;
    }

    const unsub = onAuthStateChanged(auth, (fbUser: User | null) => {
      if (fbUser) {
        setSession({
          uid: fbUser.uid,
          email: fbUser.email,
          displayName: fbUser.displayName || fbUser.email,
          photoURL: fbUser.photoURL,
          emailVerified: fbUser.emailVerified,
          role: "owner",
          orgId: "org_pending_lookup",
          isDemo: false,
        });
      } else {
        setSession(null);
      }
      setIsLoading(false);
    });

    return () => unsub();
  }, [envInfo.isDemoMode]);

  const signInDemo = (params: {
    email: string;
    displayName?: string;
    role?: UserRole;
  }) => {
    const newSession: AuthSession = {
      uid: `demo_${params.role || "owner"}_01`,
      email: params.email,
      displayName: params.displayName || params.email.split("@")[0],
      photoURL: null,
      emailVerified: true,
      role: params.role || "owner",
      orgId: "org_demo_juniper",
      isDemo: true,
    };
    setSession(newSession);
    try {
      window.localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(newSession));
    } catch {
      // ignore storage quota errors
    }
  };

  const signOut = async () => {
    if (envInfo.isDemoMode) {
      setSession(null);
      try {
        window.localStorage.removeItem(DEMO_STORAGE_KEY);
      } catch {
        // ignore
      }
      return;
    }

    const auth = getClientAuth();
    if (auth) {
      await fbSignOut(auth);
    }
    setSession(null);
  };

  return (
    <AuthContext.Provider
      value={{
        session,
        isLoading,
        mode: envInfo.mode,
        signInDemo,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return ctx;
}
