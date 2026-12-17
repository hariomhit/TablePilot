/**
 * Engine F: Five-Visit Loyalty Stamps & Single-Use Reward Engine
 * - Prevents repeated QR scans from creating multiple qualifying visits.
 * - Enforces stock-aware and margin-verified reward candidacy (>65% default).
 * - Guarantees single-use redemption.
 */

import { LoyaltyAccount } from "@/types";

export interface StampCheckResult {
  eligible: boolean;
  reason: string;
}

export function canAwardQualifyingVisitStamp(
  account: LoyaltyAccount,
  qualifyingOrderTotalPaise: number,
  minOrderPaise: number = 25000, // ₹250 minimum order
  minHoursBetweenVisits: number = 4,
  now: number = Date.now()
): StampCheckResult {
  if (qualifyingOrderTotalPaise < minOrderPaise) {
    return {
      eligible: false,
      reason: `Order total must be at least ₹${Math.round(minOrderPaise / 100)} to earn a visit stamp.`,
    };
  }

  if (account.lastQualifyingVisitAt) {
    const elapsedMs = now - account.lastQualifyingVisitAt;
    const minMs = minHoursBetweenVisits * 60 * 60 * 1000;
    if (elapsedMs < minMs) {
      return {
        eligible: false,
        reason: `Repeated table scans within ${minHoursBetweenVisits} hours count as the same visit.`,
      };
    }
  }

  return {
    eligible: true,
    reason: "Qualifying visit verified.",
  };
}

export function isHighMarginRewardCandidate(params: {
  contributionMarginPercent: number | null;
  isCostConfirmed: boolean;
  availableStockUnits: number;
  thresholdPercent?: number;
}): boolean {
  const threshold = params.thresholdPercent ?? 65;
  if (!params.isCostConfirmed || params.contributionMarginPercent === null) {
    return false;
  }
  if (params.availableStockUnits <= 0) {
    return false;
  }
  return params.contributionMarginPercent > threshold;
}

export function redeemRewardSingleUse(
  account: LoyaltyAccount,
  rewardId: string,
  now: number = Date.now()
): { success: boolean; updatedAccount: LoyaltyAccount; message: string } {
  const target = account.availableRewards.find((r) => r.id === rewardId);
  if (!target) {
    return {
      success: false,
      updatedAccount: account,
      message: "Reward voucher not found.",
    };
  }
  if (target.redeemed) {
    return {
      success: false,
      updatedAccount: account,
      message: "This reward has already been redeemed.",
    };
  }
  if (now > target.expiresAt) {
    return {
      success: false,
      updatedAccount: account,
      message: "This reward has expired.",
    };
  }

  const updatedAccount: LoyaltyAccount = {
    ...account,
    availableRewards: account.availableRewards.map((r) =>
      r.id === rewardId ? { ...r, redeemed: true } : r
    ),
  };

  return {
    success: true,
    updatedAccount,
    message: `Reward "${target.title}" redeemed successfully.`,
  };
}
