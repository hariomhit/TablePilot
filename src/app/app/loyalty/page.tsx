"use client";

import React from "react";
import { OwnerShell } from "@/components/layout/OwnerShell";
import { Badge, Card } from "@/components/ui";
import { useWorkspace } from "@/services/demo/WorkspaceContext";
import { formatPaise } from "@/lib/money/paise";
import { isHighMarginRewardCandidate } from "@/lib/engines/loyaltyEngine";
import { evaluateDishMargin } from "@/lib/engines/marginGuard";
import { Gift, ShieldCheck } from "lucide-react";

export default function OwnerLoyaltyPage() {
  const { menuItems, restaurant, dishPasses, loyaltyAccount } = useWorkspace();

  const rewardCandidates = menuItems.filter((item) => {
    const evalRes = evaluateDishMargin({
      menuPricePaise: item.pricePaise,
      gstRatePercent: restaurant.taxConfig.gstPercentage,
      priceIncludesTax: restaurant.taxConfig.displayInclusiveTaxes,
      confirmedRecipeCostPaise: item.confirmedCostPaise ?? null,
      isRecipeReviewed: Boolean(item.confirmedCostPaise),
      isCostConfirmed: Boolean(item.confirmedCostPaise),
    });
    return isHighMarginRewardCandidate({
      contributionMarginPercent: evalRes.contributionMarginPercent,
      isCostConfirmed: Boolean(item.confirmedCostPaise),
      availableStockUnits: item.isAvailable ? 10 : 0,
    });
  });

  return (
    <OwnerShell
      title="Loyalty Stamps, Scratch Cards & Dish Passes"
      subtitle="Margin-aware reward rules (>65% verified contribution margin) with single-use server redemption."
    >
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card padding="md" className="space-y-4">
          <div className="flex items-center justify-between border-b border-tpBorder pb-3">
            <h2 className="font-serif font-bold text-lg text-mainText">
              5-Visit Stamp Rules
            </h2>
            <Badge variant="success" size="sm">Active</Badge>
          </div>
          <ul className="space-y-2 text-xs text-mainText-muted">
            <li>• Qualifying minimum bill: ₹250</li>
            <li>• Duplicate-scan protection: 4-hour cooldown window per visit</li>
            <li>• Single-use server-verified redemption codes at checkout</li>
            <li>
              • Current demo account stamps: <strong>{loyaltyAccount.stampsCount} / 5</strong>
            </li>
          </ul>
        </Card>

        <Card padding="md" className="space-y-4">
          <div className="flex items-center justify-between border-b border-tpBorder pb-3">
            <h2 className="font-serif font-bold text-lg text-mainText">
              High-Margin Reward Candidates (&gt;65%)
            </h2>
            <Gift className="w-4 h-4 text-burgundy" />
          </div>
          <div className="space-y-2">
            {rewardCandidates.map((c) => (
              <div
                key={c.id}
                className="p-2.5 rounded bg-canvas-subtle border border-tpBorder flex items-center justify-between text-xs"
              >
                <span className="font-semibold text-mainText">{c.name}</span>
                <span className="font-mono text-emerald-700 font-bold">
                  {formatPaise(c.pricePaise)} (Cost {formatPaise(c.confirmedCostPaise || 0)})
                </span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <Card padding="md" className="space-y-4">
        <div className="flex items-center justify-between border-b border-tpBorder pb-3">
          <h2 className="font-serif font-bold text-lg text-mainText">
            Dish Pass Wallet Programs
          </h2>
          <div className="flex items-center gap-1.5 text-xs text-mainText-muted">
            <ShieldCheck className="w-4 h-4 text-emerald-700" />
            <span>Secondary trading/resale disabled</span>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {dishPasses.map((dp) => (
            <div key={dp.id} className="p-4 rounded-tp border border-tpBorder bg-canvas-subtle space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-sm text-mainText">{dp.title}</span>
                <span className="font-mono font-bold text-burgundy">
                  {formatPaise(dp.pricePaise)}
                </span>
              </div>
              <p className="text-xs text-mainText-muted">
                Credits: {dp.remainingCredits} / {dp.totalCredits} remaining • Single-use verification
              </p>
            </div>
          ))}
        </div>
      </Card>
    </OwnerShell>
  );
}
