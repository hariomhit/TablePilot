/**
 * TablePilot Firebase Admin SDK Initialization
 * STRICTLY SERVER-ONLY. NEVER IMPORT IN CLIENT COMPONENTS.
 */

import { initializeApp, getApps, getApp, App, cert } from "firebase-admin/app";
import { getFirestore, Firestore } from "firebase-admin/firestore";
import { getAuth, Auth } from "firebase-admin/auth";
import { getStorage, Storage } from "firebase-admin/storage";

// Defensive check against client execution
if (typeof window !== "undefined") {
  throw new Error(
    "FATAL SECURITY VIOLATION: Firebase Admin SDK loaded into browser client context!"
  );
}

let adminApp: App | null = null;
let adminDb: Firestore | null = null;
let adminAuth: Auth | null = null;
let adminStorage: Storage | null = null;

export interface AdminInitResult {
  app: App | null;
  db: Firestore | null;
  auth: Auth | null;
  storage: Storage | null;
  isConfigured: boolean;
  mode: string;
}

export function getAdminApp(): App | null {
  if (adminApp) return adminApp;

  if (getApps().length > 0) {
    adminApp = getApp();
    return adminApp;
  }

  const appMode = process.env.NEXT_PUBLIC_APP_MODE || "demo";
  const isEmulator = appMode === "emulator" || Boolean(process.env.FIRESTORE_EMULATOR_HOST);

  if (isEmulator) {
    // In emulator mode, projectId is sufficient for admin authentication
    const projectId = process.env.FIREBASE_PROJECT_ID || process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "tablepilot-emulator";
    adminApp = initializeApp({ projectId });
    return adminApp;
  }

  const projectId = process.env.FIREBASE_PROJECT_ID;
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n");

  if (!projectId || !clientEmail || !privateKey) {
    if (appMode === "demo") {
      // In demo mode, admin SDK is not connected to live production
      return null;
    }
    console.warn(
      "[TablePilot Admin SDK Warning]: Missing required server credentials (FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, FIREBASE_PRIVATE_KEY)."
    );
    return null;
  }

  try {
    adminApp = initializeApp({
      credential: cert({
        projectId,
        clientEmail,
        privateKey,
      }),
      storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
    });
    return adminApp;
  } catch (error) {
    console.error("[TablePilot Admin SDK Init Error]:", error);
    return null;
  }
}

export function getAdminFirestore(): Firestore | null {
  if (adminDb) return adminDb;
  const app = getAdminApp();
  if (!app) return null;
  adminDb = getFirestore(app);
  return adminDb;
}

export function getAdminAuth(): Auth | null {
  if (adminAuth) return adminAuth;
  const app = getAdminApp();
  if (!app) return null;
  adminAuth = getAuth(app);
  return adminAuth;
}

export function getAdminStorage(): Storage | null {
  if (adminStorage) return adminStorage;
  const app = getAdminApp();
  if (!app) return null;
  adminStorage = getStorage(app);
  return adminStorage;
}

export function getAdminStatus(): { isConfigured: boolean; message: string } {
  const mode = process.env.NEXT_PUBLIC_APP_MODE || "demo";
  if (mode === "demo") {
    return {
      isConfigured: false,
      message: "Admin SDK running in Demo mode (no live Firebase connection required).",
    };
  }
  if (mode === "emulator") {
    return {
      isConfigured: true,
      message: "Admin SDK configured for local Firebase Emulator Suite.",
    };
  }
  const app = getAdminApp();
  return {
    isConfigured: Boolean(app),
    message: app
      ? "Admin SDK successfully authenticated with private service account."
      : "Admin SDK credentials unconfigured. Check server environment variables.",
  };
}
