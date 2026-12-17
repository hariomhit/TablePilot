"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Wordmark } from "@/components/brand/Wordmark";
import { Button, Input, PasswordInput } from "@/components/ui";
import { getClientAuth } from "@/lib/firebase/client";
import { signInWithEmailAndPassword } from "firebase/auth";
import { Sparkles, ArrowRight, ShieldCheck, ArrowLeft } from "lucide-react";
import { validateClientEnv } from "@/lib/firebase/config";
import { useAuth } from "@/lib/auth/AuthContext";
import { GoogleSignInButton } from "@/components/auth/GoogleSignInButton";

export default function LoginPage() {
  const router = useRouter();
  const { signInDemo } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const envInfo = validateClientEnv();

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!email || !password) {
      setErrorMessage("Please enter both email and password.");
      return;
    }

    setIsLoading(true);

    try {
      if (envInfo.isDemoMode) {
        signInDemo({ email, role: "owner" });
        setTimeout(() => {
          setIsLoading(false);
          router.push("/app");
        }, 450);
        return;
      }

      const auth = getClientAuth();
      if (!auth) {
        throw new Error("Firebase Auth client is not initialized.");
      }

      await signInWithEmailAndPassword(auth, email, password);
      router.push("/app");
    } catch (err: any) {
      console.error("Sign in error:", err);
      if (err.code === "auth/invalid-credential" || err.code === "auth/user-not-found") {
        setErrorMessage("Invalid email or password. Please try again.");
      } else if (err.code === "auth/too-many-requests") {
        setErrorMessage("Too many failed attempts. Please try again later.");
      } else {
        setErrorMessage(err.message || "Failed to sign in. Please check your credentials.");
      }
    } finally {
      if (!envInfo.isDemoMode) {
        setIsLoading(false);
      }
    }
  };

  return (
    <div className="min-h-screen bg-canvas flex flex-col lg:flex-row">
      {/* Left Column: Hospitality Visual (Desktop only) */}
      <div className="hidden lg:flex lg:w-1/2 relative bg-darkSurface text-white p-12 xl:p-16 flex-col justify-between overflow-hidden">
        <div className="absolute inset-0">
          <img
            src="https://images.unsplash.com/photo-1550966871-3ed3cdb5ed0c?auto=format&fit=crop&w=1200&q=80"
            alt="Atmospheric restaurant ambiance"
            className="w-full h-full object-cover opacity-35"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-darkSurface via-darkSurface/60 to-darkSurface/40" />
        </div>

        {/* Brand Header */}
        <div className="relative z-10">
          <Link href="/" className="inline-block">
            <Wordmark size="md" variant="light" />
          </Link>
        </div>

        {/* Editorial Quote */}
        <div className="relative z-10 space-y-4 max-w-lg">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-champagne/20 text-champagne text-xs font-semibold tracking-wide uppercase">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Owner & Manager Workspace</span>
          </div>
          <h2 className="font-serif text-3xl xl:text-4xl font-bold leading-snug">
            “The calmest hour in our kitchen is now the dinner rush.”
          </h2>
          <p className="text-sm text-[#D4C7BA] leading-relaxed">
            Real-time kitchen order tickets, automated margin tracking, and connected
            guest ordering from one central restaurant terminal.
          </p>
        </div>

        {/* Security Disclaimers */}
        <div className="relative z-10 text-xs text-[#968F8C] flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <span>Tenant-isolated Firebase session authorization</span>
        </div>
      </div>

      {/* Right Column: Ivory Form */}
      <div className="w-full lg:w-1/2 flex flex-col justify-between p-6 sm:p-10 lg:p-16">
        <div>
          {/* Top Navigation Back Link */}
          <div className="flex items-center justify-between mb-8">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-mainText-muted hover:text-burgundy transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to TablePilot</span>
            </Link>
            <div className="lg:hidden">
              <Wordmark size="sm" />
            </div>
          </div>

          <div className="max-w-md mx-auto space-y-8">
            {/* Form Header */}
            <div className="space-y-2">
              <h1 className="font-serif text-3xl sm:text-4xl font-bold text-mainText tracking-tight">
                Sign in to your restaurant
              </h1>
              <p className="text-sm text-mainText-muted leading-relaxed">
                Enter your registered credentials to open your venue workspace.
              </p>
            </div>

            {/* Error Message Alert */}
            {errorMessage && (
              <div
                role="alert"
                className="p-3.5 rounded-tp bg-red-50 border border-red-200 text-xs text-red-800 leading-relaxed font-medium"
              >
                {errorMessage}
              </div>
            )}

            {/* Demo Notice */}
            {envInfo.isDemoMode && (
              <div className="p-3.5 rounded-tp bg-amber-50 border border-amber-200 text-xs text-amber-900 leading-relaxed">
                <span className="font-bold">UI Demo Mode Active:</span> You can sign in with any email and password to explore the simulator.
              </div>
            )}

            {/* Google Sign-In */}
            <div className="space-y-4">
              <GoogleSignInButton
                label="Continue with Google"
                redirectTo="/app"
                onError={(msg) => setErrorMessage(msg || null)}
              />
              <div className="relative flex items-center justify-center">
                <div className="border-t border-tpBorder w-full" />
                <span className="bg-canvas px-3 text-[11px] font-semibold uppercase tracking-wider text-mainText-muted whitespace-nowrap">
                  or sign in with email
                </span>
                <div className="border-t border-tpBorder w-full" />
              </div>
            </div>

            {/* Form */}
            <form onSubmit={handleSignIn} className="space-y-4">
              <Input
                label="Email Address"
                type="email"
                placeholder="owner@yourrestaurant.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                required
              />

              <div className="space-y-1">
                <PasswordInput
                  label="Password"
                  placeholder="••••••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  required
                />
                <div className="flex justify-end pt-1">
                  <Link
                    href="/forgot-password"
                    className="text-xs font-semibold text-burgundy hover:underline"
                  >
                    Forgot your password?
                  </Link>
                </div>
              </div>

              <div className="pt-2">
                <Button
                  type="submit"
                  className="w-full h-12"
                  isLoading={isLoading}
                >
                  <span>Sign In</span>
                  <ArrowRight className="w-4 h-4 ml-1" />
                </Button>
              </div>
            </form>

            {/* Secondary Links */}
            <div className="pt-4 border-t border-tpBorder text-center space-y-3">
              <p className="text-xs text-mainText-muted">
                Don&apos;t have a restaurant account yet?{" "}
                <Link
                  href="/signup"
                  className="font-bold text-burgundy hover:underline ml-1"
                >
                  Start free trial
                </Link>
              </p>
              <p className="text-xs text-mainText-muted">
                Kitchen or floor staff?{" "}
                <Link
                  href="/staff-login"
                  className="font-semibold text-burgundy hover:underline ml-1"
                >
                  Open Staff Terminal
                </Link>
              </p>
              <p className="text-xs text-mainText-muted">
                Dining as a customer?{" "}
                <Link
                  href="/rewards"
                  className="font-semibold text-mainText hover:text-burgundy ml-1 underline"
                >
                  Check stamp card & rewards
                </Link>
              </p>
            </div>
          </div>
        </div>

        <div className="text-center text-xs text-mainText-muted pt-8">
          © 2026 TablePilot. Built for Indian & global hospitality venues.
        </div>
      </div>
    </div>
  );
}
