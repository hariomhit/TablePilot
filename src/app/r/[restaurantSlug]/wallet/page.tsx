"use client";

import React, { useState } from "react";
import { GuestShell } from "@/components/layout/GuestShell";
import { Badge, Button, Card, useToast } from "@/components/ui";
import { useWorkspace } from "@/services/demo/WorkspaceContext";
import { formatPaise } from "@/lib/money/paise";
import { CheckCircle2, Gift, ShieldCheck, Sparkles } from "lucide-react";

export default function GuestWalletPage({
  params,
}: {
  params: { restaurantSlug: string };
}) {
  const { showToast } = useToast();
  const { loyaltyAccount, dishPasses, scratchLoyaltyCard } = useWorkspace();
  const [revealedText, setRevealedText] = useState<string | null>(null);

  return (
    <GuestShell restaurantSlug={params.restaurantSlug} hideAssistantOrb>
      <div className="space-y-1">
        <span className="text-xs font-bold uppercase tracking-wider text-burgundy">
          Guest Rewards Wallet
        </span>
        <h1 className="font-serif text-2xl sm:text-3xl font-bold text-mainText">
          Stamps, Scratch Cards &amp; Dish Passes
        </h1>
      </div>

      {/* 5-Visit Digital Stamp Card */}
      <Card padding="md" className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-serif font-bold text-lg text-mainText">
              5-Visit Hospitality Stamp Card
            </h2>
            <p className="text-xs text-mainText-muted">
              Earned automatically on qualifying bills (&ge; ₹250). Repeated scans do not stack.
            </p>
          </div>
          <Badge variant="burgundy" size="sm">
            {loyaltyAccount.stampsCount} / 5 Stamps
          </Badge>
        </div>

        <div className="grid grid-cols-5 gap-2">
          {[1, 2, 3, 4, 5].map((idx) => {
            const earned = idx <= loyaltyAccount.stampsCount;
            return (
              <div
                key={idx}
                className={`h-16 rounded-tp border flex flex-col items-center justify-center gap-1 ${
                  earned
                    ? "bg-roseSurface border-burgundy text-burgundy font-bold"
                    : "bg-canvas-subtle border-tpBorder border-dashed text-mainText-muted"
                }`}
              >
                {earned ? (
                  <CheckCircle2 className="w-5 h-5" />
                ) : (
                  <Gift className="w-5 h-5 text-tpBorder-strong" />
                )}
                <span className="text-[10px]">Visit {idx}</span>
              </div>
            );
          })}
        </div>
      </Card>

      {/* Interactive Scratch Card */}
      <Card padding="md" className="space-y-4 bg-gradient-to-br from-roseSurface/40 to-white">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-burgundy" />
            <h2 className="font-serif font-bold text-lg text-mainText">
              Surprise Scratch Card
            </h2>
          </div>
          <Badge variant="champagne" size="sm">
            {loyaltyAccount.scratchCardsAvailable} Available
          </Badge>
        </div>

        {revealedText ? (
          <div className="p-4 rounded-tp bg-emerald-50 border border-emerald-200 text-center space-y-1">
            <span className="text-xs font-bold uppercase text-emerald-800">Unlocked!</span>
            <p className="font-serif text-lg font-bold text-mainText">{revealedText}</p>
            <p className="text-xs text-mainText-muted">
              Added to your single-use vouchers below.
            </p>
          </div>
        ) : (
          <Button
            className="w-full"
            disabled={loyaltyAccount.scratchCardsAvailable <= 0}
            onClick={() => {
              const res = scratchLoyaltyCard();
              if (res.success && res.rewardTitle) {
                setRevealedText(res.rewardTitle);
                showToast(`Revealed: ${res.rewardTitle}`, "success");
              }
            }}
          >
            {loyaltyAccount.scratchCardsAvailable > 0
              ? "Reveal Scratch Card Reward"
              : "No Unscratched Cards Remaining"}
          </Button>
        )}
      </Card>

      {/* Single-Use Reward Vouchers */}
      <Card padding="md" className="space-y-3">
        <h2 className="font-serif font-bold text-lg text-mainText">
          Single-Use Vouchers
        </h2>
        <div className="space-y-2.5">
          {loyaltyAccount.availableRewards.map((rw) => (
            <div
              key={rw.id}
              className="p-3.5 rounded-tp border border-tpBorder bg-canvas-subtle flex items-center justify-between text-xs"
            >
              <div>
                <span className="font-bold text-sm text-mainText block">{rw.title}</span>
                <span className="font-mono text-mainText-muted">
                  Code: {rw.code} • Value: {formatPaise(rw.discountPaise)}
                </span>
              </div>
              <Badge variant={rw.redeemed ? "default" : "success"} size="sm">
                {rw.redeemed ? "Redeemed" : "Ready at Checkout"}
              </Badge>
            </div>
          ))}
        </div>
      </Card>

      {/* Dish Pass Wallet */}
      <Card padding="md" className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-serif font-bold text-lg text-mainText">Dish Pass Wallet</h2>
          <span className="inline-flex items-center gap-1 text-[11px] text-mainText-muted">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" />
            Resale disabled
          </span>
        </div>
        {dishPasses.map((dp) => (
          <div
            key={dp.id}
            className="p-3.5 rounded-tp border border-tpBorder bg-white flex items-center justify-between text-xs"
          >
            <div>
              <span className="font-bold text-sm text-mainText block">{dp.title}</span>
              <span className="text-mainText-muted">
                {dp.remainingCredits} of {dp.totalCredits} credits remaining
              </span>
            </div>
            <Badge variant="burgundy" size="sm">
              {dp.remainingCredits} Left
            </Badge>
          </div>
        ))}
      </Card>
    </GuestShell>
  );
}
