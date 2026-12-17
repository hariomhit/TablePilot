/**
 * TablePilot Client-side Firebase Initialization
 * Browser-only SDK instance with emulator support and duplicate prevention.
 */

import { initializeApp, getApps, getApp, FirebaseApp } from "firebase/app";
import { getAuth, connectAuthEmulator, Auth } from "firebase/auth";
import {
  getFirestore,
  connectFirestoreEmulator,
  Firestore,
} from "firebase/firestore";
import {
  getStorage,
  connectStorageEmulator,
  FirebaseStorage,
} from "firebase/storage";
import { getClientFirebaseEnv } from "./config";

let clientApp: FirebaseApp | null = null;
let clientAuth: Auth | null = null;
let clientDb: Firestore | null = null;
let clientStorage: FirebaseStorage | null = null;

const env = getClientFirebaseEnv();

export function getClientApp(): FirebaseApp | null {
  if (typeof window === "undefined") {
    return null;
  }

  if (clientApp) {
    return clientApp;
  }

  if (getApps().length > 0) {
    clientApp = getApp();
    return clientApp;
  }

  // If in demo mode and no API key is set, use dummy config for browser preview
  const firebaseConfig = {
    apiKey: env.apiKey || "AIzaSyDemoDummyKeyForTablePilotLocal123456",
    authDomain: env.authDomain || "tablepilot-demo.firebaseapp.com",
    projectId: env.projectId || "tablepilot-demo",
    storageBucket: env.storageBucket || "tablepilot-demo.appspot.com",
    messagingSenderId: env.messagingSenderId || "1234567890",
    appId: env.appId || "1:1234567890:web:abcdef1234567890",
  };

  try {
    clientApp = initializeApp(firebaseConfig);

    // If emulator mode is requested, wire emulators
    if (env.mode === "emulator") {
      const auth = getAuth(clientApp);
      const db = getFirestore(clientApp);
      const storage = getStorage(clientApp);

      if (env.emulatorHosts.auth) {
        connectAuthEmulator(auth, `http://${env.emulatorHosts.auth}`, {
          disableWarnings: true,
        });
      }
      if (env.emulatorHosts.firestore) {
        const [host, port] = env.emulatorHosts.firestore.split(":");
        connectFirestoreEmulator(db, host, parseInt(port, 10));
      }
      if (env.emulatorHosts.storage) {
        const [host, port] = env.emulatorHosts.storage.split(":");
        connectStorageEmulator(storage, host, parseInt(port, 10));
      }
    }

    return clientApp;
  } catch (err) {
    console.warn("[TablePilot Firebase Client Init Warning]:", err);
    return null;
  }
}

export function getClientAuth(): Auth | null {
  if (clientAuth) return clientAuth;
  const app = getClientApp();
  if (!app) return null;
  clientAuth = getAuth(app);
  return clientAuth;
}

export function getClientFirestore(): Firestore | null {
  if (clientDb) return clientDb;
  const app = getClientApp();
  if (!app) return null;
  clientDb = getFirestore(app);
  return clientDb;
}

export function getClientStorage(): FirebaseStorage | null {
  if (clientStorage) return clientStorage;
  const app = getClientApp();
  if (!app) return null;
  clientStorage = getStorage(app);
  return clientStorage;
}
