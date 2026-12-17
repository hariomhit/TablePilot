"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Wordmark } from "@/components/brand/Wordmark";
import { Button } from "@/components/ui";
import { useAuth } from "@/lib/auth/AuthContext";
import { getClientAuth } from "@/lib/firebase/client";
import { sendEmailVerification } from "firebase/auth";
import { MailCheck, ArrowRight, ArrowLeft, AlertCircle } from "lucide-react";

export default function VerifyEmailPage() {
  const { session, mode } = useAuth();
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleResend = async () => {
    setIsLoading(true);
    setStatusMessage(null);

    try {
      if (mode === "demo") {
        setStatusMessage(
          "Demo Mode: Email verification dispatch is disabled in local demo mode. Your preview session is already active."
        );
        return;
      }
      const auth = getClientAuth();
      if (auth?.currentUser) {
        await sendEmailVerification(auth.currentUser);
        setStatusMessage("Verification email sent. Please check your inbox.");
      } else {
        setStatusMessage("No active unverified Firebase user session found.");
      }
    } catch (err: any) {
      setStatusMessage(err.message || "Unable to send verification email.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-canvas flex flex-col justify-center items-center p-6">
      <div className="max-w-md w-full bg-white rounded-tp-xl border border-tpBorder shadow-card p-8 space-y-6 text-center">
        <div className="flex justify-center">
          <Wordmark size="sm" />
        </div>

        <div className="w-14 h-14 rounded-full bg-roseSurface text-burgundy flex items-center justify-center mx-auto">
          <MailCheck className="w-7 h-7" />
        </div>

        <div className="space-y-2">
          <h1 className="font-serif text-3xl font-bold text-mainText">
            Verify your email
          </h1>
          <p className="text-sm text-mainText-muted leading-relaxed">
            {session?.email
              ? `We check verification for ${session.email} before activating connected restaurant billing and live publishing.`
              : "Confirm your business email address to unlock onboarding."}
          </p>
        </div>

        {statusMessage && (
          <div className="p-3.5 rounded bg-amber-50 border border-amber-200 text-xs text-amber-950 flex items-start gap-2 text-left">
            <AlertCircle className="w-4 h-4 text-amber-700 flex-shrink-0 mt-0.5" />
            <span>{statusMessage}</span>
          </div>
        )}

        <div className="space-y-3 pt-2">
          <Button
            onClick={handleResend}
            isLoading={isLoading}
            variant="outline"
            className="w-full h-11"
          >
            Resend Verification Email
          </Button>
          <Link
            href="/onboarding/1"
            className="w-full h-11 inline-flex items-center justify-center gap-2 text-sm font-semibold text-white bg-burgundy hover:bg-burgundy-hover rounded-tp"
          >
            <span>Continue to Onboarding</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <Link
          href="/login"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-mainText-muted hover:text-burgundy"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Sign In</span>
        </Link>
      </div>
    </div>
  );
}
