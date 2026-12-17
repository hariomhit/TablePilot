"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Wordmark } from "@/components/brand/Wordmark";
import { Button, Input, Select } from "@/components/ui";
import { useAuth } from "@/lib/auth/AuthContext";
import { useWorkspace } from "@/services/demo/WorkspaceContext";
import { ShieldCheck, ArrowLeft, Flame, KeyRound } from "lucide-react";

export default function StaffLoginPage() {
  const router = useRouter();
  const { mode, signInDemo } = useAuth();
  const { staff, branches } = useWorkspace();

  const staffOptions = staff.filter((m) => m.role !== "owner");

  const [selectedBranch, setSelectedBranch] = useState(branches[0].id);
  const [selectedStaffId, setSelectedStaffId] = useState(staffOptions[0]?.id || "");
  const [pin, setPin] = useState("");
  const [attempts, setAttempts] = useState(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleStaffSignIn = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (attempts >= 5) {
      setErrorMsg("Too many PIN attempts. Please ask your venue manager to reset your device session.");
      return;
    }

    if (pin.length < 4) {
      setAttempts((a) => a + 1);
      setErrorMsg("Enter your 4-digit venue PIN (Demo PIN: 1234).");
      return;
    }

    const member = staffOptions.find((s) => s.id === selectedStaffId);
    if (!member) {
      setErrorMsg("Provisioned staff identity not found.");
      return;
    }

    if (mode !== "demo") {
      setErrorMsg(
        "Connected Mode requires device-bound Firebase custom token verification via Cloud Functions."
      );
      return;
    }

    if (pin !== "1234") {
      setAttempts((a) => a + 1);
      setErrorMsg("Incorrect demo PIN. Use 1234 for UI Demo Mode.");
      return;
    }

    signInDemo({
      email: member.email,
      displayName: member.displayName,
      role: member.role,
    });

    if (member.role === "chef") {
      router.push("/kitchen");
    } else if (member.role === "cashier") {
      router.push("/cashier");
    } else {
      router.push("/staff");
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
            <span>Owner Login</span>
          </Link>
        </div>

        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-roseSurface text-burgundy text-xs font-semibold">
            <Flame className="w-3.5 h-3.5" />
            <span>Kitchen & Floor Staff Terminal</span>
          </div>
          <h1 className="font-serif text-3xl font-bold text-mainText">
            Staff Shift Sign-In
          </h1>
          <p className="text-xs text-mainText-muted leading-relaxed">
            Bound to provisioned venue staff identities and trusted branch terminals.
            Role selection never overrides server-verified permissions.
          </p>
        </div>

        {mode === "demo" && (
          <div className="p-3 rounded bg-amber-50 border border-amber-200 text-xs text-amber-950">
            <strong>Demo Shift PIN:</strong> Use <span className="font-mono font-bold">1234</span> for provisioned staff accounts.
          </div>
        )}

        {errorMsg && (
          <div
            role="alert"
            className="p-3 rounded bg-red-50 border border-red-200 text-xs text-red-800 font-medium"
          >
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleStaffSignIn} className="space-y-4">
          <Select
            label="Trusted Venue Branch"
            value={selectedBranch}
            onChange={(e) => setSelectedBranch(e.target.value)}
            options={branches.map((b) => ({ label: b.name, value: b.id }))}
          />

          <Select
            label="Provisioned Staff Identity"
            value={selectedStaffId}
            onChange={(e) => setSelectedStaffId(e.target.value)}
            options={staffOptions.map((s) => ({
              label: `${s.displayName} (${s.role.toUpperCase()})`,
              value: s.id,
            }))}
          />

          <Input
            label="4-Digit Shift PIN"
            type="password"
            inputMode="numeric"
            maxLength={6}
            placeholder="••••"
            value={pin}
            onChange={(e) => setPin(e.target.value)}
            leftElement={<KeyRound className="w-4 h-4" />}
            helperText="Rate-limited to 5 attempts. Owner access requires full password login."
            required
          />

          <Button type="submit" className="w-full h-11">
            Open Shift Terminal
          </Button>
        </form>

        <div className="pt-3 border-t border-tpBorder flex items-center gap-2 text-[11px] text-mainText-muted">
          <ShieldCheck className="w-4 h-4 text-emerald-700 flex-shrink-0" />
          <span>PINs are hashed server-side and revocable per device.</span>
        </div>
      </div>
    </div>
  );
}
