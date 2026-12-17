/**
 * TablePilot Firebase Environment & Client Configuration
 * Strictly validates environment settings and reports accurate setup state.
 */

import { AppExecutionMode } from "@/types";

export interface FirebaseClientEnv {
  mode: AppExecutionMode;
  apiKey?: string;
  authDomain?: string;
  projectId?: string;
  storageBucket?: string;
  messagingSenderId?: string;
  appId?: string;
  emulatorHosts: {
    auth?: string;
    firestore?: string;
    storage?: string;
  };
}

export interface EnvValidationResult {
  isValid: boolean;
  mode: AppExecutionMode;
  missingKeys: string[];
  isDemoMode: boolean;
  isEmulatorMode: boolean;
  isConnectedMode: boolean;
  diagnosticMessage: string;
}

export function getClientFirebaseEnv(): FirebaseClientEnv {
  const mode = (process.env.NEXT_PUBLIC_APP_MODE as AppExecutionMode) || "demo";

  return {
    mode,
    apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
    authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
    storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
    appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
    emulatorHosts: {
      auth: process.env.NEXT_PUBLIC_FIREBASE_AUTH_EMULATOR_HOST || "127.0.0.1:9099",
      firestore: process.env.NEXT_PUBLIC_FIRESTORE_EMULATOR_HOST || "127.0.0.1:8080",
      storage: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_EMULATOR_HOST || "127.0.0.1:9199",
    },
  };
}

export function validateClientEnv(): EnvValidationResult {
  const env = getClientFirebaseEnv();
  const missingKeys: string[] = [];

  const isDemoMode = env.mode === "demo";
  const isEmulatorMode = env.mode === "emulator";
  const isConnectedMode = env.mode === "connected";

  if (isConnectedMode) {
    if (!env.apiKey) missingKeys.push("NEXT_PUBLIC_FIREBASE_API_KEY");
    if (!env.authDomain) missingKeys.push("NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN");
    if (!env.projectId) missingKeys.push("NEXT_PUBLIC_FIREBASE_PROJECT_ID");
    if (!env.appId) missingKeys.push("NEXT_PUBLIC_FIREBASE_APP_ID");
  }

  const isValid = isDemoMode || isEmulatorMode || missingKeys.length === 0;

  let diagnosticMessage = "";
  if (isDemoMode) {
    diagnosticMessage =
      "Running in UI Demo Mode. Synthetic restaurant data is active. No real writes, messages, or payments are processed.";
  } else if (isEmulatorMode) {
    diagnosticMessage =
      "Running against Local Firebase Emulator Suite (Firestore: 8080, Auth: 9099, Storage: 9199).";
  } else if (isConnectedMode && isValid) {
    diagnosticMessage = `Connected to Firebase live project: ${env.projectId}.`;
  } else {
    diagnosticMessage = `Configuration required: Missing [${missingKeys.join(
      ", "
    )}] in environment.`;
  }

  return {
    isValid,
    mode: env.mode,
    missingKeys,
    isDemoMode,
    isEmulatorMode,
    isConnectedMode,
    diagnosticMessage,
  };
}
