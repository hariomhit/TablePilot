"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Wordmark } from "@/components/brand/Wordmark";
import { Button, Input } from "@/components/ui";
import { getClientAuth } from "@/lib/firebase/client";
import { validateClientEnv } from "@/lib/firebase/config";
import { sendPasswordResetEmail } from "firebase/auth";
import { ArrowLeft, KeyRound, AlertCircle, CheckCircle2 } from "lucide-react";

export default function ForgotPasswordPage() {
  const envInfo = validateClientEnv();
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [notice, setNotice] = useState<{ type: "success" | "info" | "error"; text: string } | null>(
    null
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(null);

    if (!email.includes("@")) {
      setNotice({ type: "error", text: "Please enter a valid email address." });
      return;
    }

    setIsLoading(true);
    try {
      if (envInfo.isDemoMode) {
        setNotice({
          type: "info",
          text: "UI Demo Mode: Password reset emails are not dispatched without connected Firebase credentials.",
        });
        return;
      }

      const auth = getClientAuth();
      if (!auth) throw new Error("Firebase Auth client unavailable.");

      await sendPasswordResetEmail(auth, email);
      setNotice({
        type: "success",
        text: "If an account exists for this email, a Firebase password reset link has been sent.",
      });
    } catch (err: any) {
      setNotice({
        type: "error",
        text: err.message || "Unable to initiate password reset.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-canvas flex flex-col justify-center items-center p-6">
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
          <div className="w-10 h-10 rounded-full bg-roseSurface text-burgundy flex items-center justify-center">
            <KeyRound className="w-5 h-5" />
          </div>
          <h1 className="font-serif text-3xl font-bold text-mainText">
            Reset your password
          </h1>
          <p className="text-sm text-mainText-muted">
            Enter your business email to receive a password recovery link.
          </p>
        </div>

        {notice && (
          <div
            role="status"
            className={`p-3.5 rounded-tp border text-xs flex items-start gap-2 leading-relaxed ${
              notice.type === "error"
                ? "bg-red-50 border-red-200 text-red-800"
                : notice.type === "success"
                ? "bg-emerald-50 border-emerald-200 text-emerald-900"
                : "bg-amber-50 border-amber-200 text-amber-950"
            }`}
          >
            {notice.type === "success" ? (
              <CheckCircle2 className="w-4 h-4 flex-shrink-0 mt-0.5" />
            ) : (
              <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
            )}
            <span>{notice.text}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Business Email"
            type="email"
            placeholder="owner@yourrestaurant.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            required
          />
          <Button type="submit" className="w-full h-11" isLoading={isLoading}>
            Send Reset Link
          </Button>
        </form>
      </div>
    </div>
  );
}
