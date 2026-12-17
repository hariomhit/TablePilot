"use client";

import React, { useState, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Wordmark } from "@/components/brand/Wordmark";
import { Button, PasswordInput } from "@/components/ui";
import { getClientAuth } from "@/lib/firebase/client";
import { validateClientEnv } from "@/lib/firebase/config";
import { confirmPasswordReset } from "firebase/auth";
import { ArrowLeft, CheckCircle2, AlertCircle } from "lucide-react";

function ResetPasswordForm() {
  const searchParams = useSearchParams();
  const oobCode = searchParams.get("oobCode") || "";
  const envInfo = validateClientEnv();

  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [status, setStatus] = useState<{ type: "success" | "error" | "info"; text: string } | null>(
    null
  );

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus(null);

    if (password.length < 8) {
      setStatus({ type: "error", text: "Password must be at least 8 characters." });
      return;
    }
    if (password !== confirm) {
      setStatus({ type: "error", text: "Passwords do not match." });
      return;
    }

    setIsLoading(true);
    try {
      if (envInfo.isDemoMode) {
        setStatus({
          type: "info",
          text: "UI Demo Mode: Password resets require connected Firebase Auth action links.",
        });
        return;
      }
      if (!oobCode) {
        setStatus({
          type: "error",
          text: "Missing or invalid reset action code in URL.",
        });
        return;
      }

      const auth = getClientAuth();
      if (!auth) throw new Error("Firebase Auth client unavailable.");
      await confirmPasswordReset(auth, oobCode, password);
      setStatus({
        type: "success",
        text: "Your password has been updated. You can now sign in.",
      });
    } catch (err: any) {
      setStatus({
        type: "error",
        text: err.message || "Failed to update password.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-md w-full bg-white rounded-tp-xl border border-tpBorder shadow-card p-8 space-y-6">
      <div className="flex items-center justify-between">
        <Wordmark size="sm" />
        <Link
          href="/login"
          className="inline-flex items-center gap-1 text-xs font-semibold text-mainText-muted hover:text-burgundy"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Sign In</span>
        </Link>
      </div>

      <div className="space-y-2">
        <h1 className="font-serif text-3xl font-bold text-mainText">
          Choose a new password
        </h1>
        <p className="text-sm text-mainText-muted">
          Set a strong password for your TablePilot restaurant account.
        </p>
      </div>

      {status && (
        <div
          role="alert"
          className={`p-3.5 rounded-tp border text-xs flex items-start gap-2 ${
            status.type === "error"
              ? "bg-red-50 border-red-200 text-red-800"
              : status.type === "success"
              ? "bg-emerald-50 border-emerald-200 text-emerald-900"
              : "bg-amber-50 border-amber-200 text-amber-950"
          }`}
        >
          {status.type === "success" ? (
            <CheckCircle2 className="w-4 h-4 flex-shrink-0 mt-0.5" />
          ) : (
            <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
          )}
          <span>{status.text}</span>
        </div>
      )}

      <form onSubmit={handleReset} className="space-y-4">
        <PasswordInput
          label="New Password"
          placeholder="At least 8 characters"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete="new-password"
          required
        />
        <PasswordInput
          label="Confirm Password"
          placeholder="Repeat new password"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          autoComplete="new-password"
          required
        />
        <Button type="submit" className="w-full h-11" isLoading={isLoading}>
          Update Password
        </Button>
      </form>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <div className="min-h-screen bg-canvas flex flex-col justify-center items-center p-6">
      <Suspense fallback={<div className="text-sm text-mainText-muted">Loading...</div>}>
        <ResetPasswordForm />
      </Suspense>
    </div>
  );
}
