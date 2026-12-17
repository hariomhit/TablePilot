"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { GoogleAuthProvider, signInWithPopup } from "firebase/auth";
import { getClientAuth } from "@/lib/firebase/client";
import { validateClientEnv } from "@/lib/firebase/config";
import { Button } from "@/components/ui";

interface GoogleSignInButtonProps {
  label?: string;
  redirectTo?: string;
  onError: (message: string) => void;
  disabled?: boolean;
}

export const GoogleSignInButton: React.FC<GoogleSignInButtonProps> = ({
  label = "Continue with Google",
  redirectTo = "/app",
  onError,
  disabled = false,
}) => {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const envInfo = validateClientEnv();

  const handleGoogleAuth = async () => {
    onError("");
    if (envInfo.isDemoMode) {
      onError(
        "UI Demo Mode: Google Sign-In requires Connected Firebase credentials. Please use the email/password demo form."
      );
      return;
    }

    const auth = getClientAuth();
    if (!auth) {
      onError("Firebase Auth client is not initialized.");
      return;
    }

    setIsLoading(true);
    try {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: "select_account" });
      await signInWithPopup(auth, provider);
      router.push(redirectTo);
    } catch (err: any) {
      console.error("Google auth error:", err);
      if (err.code === "auth/operation-not-allowed") {
        onError(
          "Google Sign-In is not enabled yet in Firebase Console. Enable Google under Authentication → Sign-in method."
        );
      } else if (err.code === "auth/popup-closed-by-user") {
        onError("Google sign-in popup was closed before completing.");
      } else if (err.code === "auth/popup-blocked") {
        onError("Popup was blocked by your browser. Please allow popups for this site.");
      } else if (err.code === "auth/unauthorized-domain") {
        onError("This domain is not authorized in Firebase Authentication settings.");
      } else {
        onError(err.message || "Google sign-in failed. Please try again.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Button
      type="button"
      variant="outline"
      className="w-full h-12 bg-white hover:bg-canvas-subtle border-tpBorder-strong text-mainText"
      onClick={handleGoogleAuth}
      isLoading={isLoading}
      disabled={disabled || isLoading}
      leftIcon={
        <svg
          className="w-4 h-4 flex-shrink-0"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path
            fill="#4285F4"
            d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
          />
          <path
            fill="#34A853"
            d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
          />
          <path
            fill="#FBBC05"
            d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
          />
          <path
            fill="#EA4335"
            d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
          />
        </svg>
      }
    >
      {label}
    </Button>
  );
};
