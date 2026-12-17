/**
 * Authoritative Order Quote & Bill Split Engine
 * Operates strictly on integer minor units (paise).
 */

import { BillAllocation, OrderQuote, OrderTicketItem } from "@/types";
import {
  computeLineItemTotalPaise,
  computeTaxPaise,
  sumPaise,
  validatePaise,
} from "@/lib/money/paise";

export interface QuoteInput {
  restaurantId: string;
  branchId: string;
  tableToken: string;
  items: OrderTicketItem[];
  gstRatePercent: number;
  serviceChargePercent: number;
  discountPaise?: number;
  validityMs?: number;
  now?: number;
}

export function calculateOrderQuote(input: QuoteInput): OrderQuote {
  const now = input.now ?? Date.now();
  const validityMs = input.validityMs ?? 15 * 60 * 1000; // 15 minutes default

  const itemTotals = input.items.map((item) => {
    validatePaise(item.unitPricePaise);
    const modifierSum = sumPaise(item.modifiers.map((m) => m.pricePaise));
    const singleUnitTotal = item.unitPricePaise + modifierSum;
    return computeLineItemTotalPaise(singleUnitTotal, item.quantity);
  });

  const subtotalPaise = sumPaise(itemTotals);
  const rawDiscount = input.discountPaise ?? 0;
  validatePaise(rawDiscount);
  const discountPaise = Math.min(rawDiscount, subtotalPaise);
  const taxableBasePaise = subtotalPaise - discountPaise;

  const gstPaise = computeTaxPaise(taxableBasePaise, input.gstRatePercent);
  const serviceChargePaise = computeTaxPaise(
    taxableBasePaise,
    input.serviceChargePercent
  );
  const totalPaise = sumPaise([taxableBasePaise, gstPaise, serviceChargePaise]);

  return {
    quoteId: `qt_${now}_${Math.random().toString(36).slice(2, 8)}`,
    restaurantId: input.restaurantId,
    branchId: input.branchId,
    tableToken: input.tableToken,
    items: input.items,
    subtotalPaise,
    discountPaise,
    gstPaise,
    serviceChargePaise,
    totalPaise,
    currency: "INR",
    issuedAt: now,
    expiresAt: now + validityMs,
  };
}

export function isQuoteValid(quote: OrderQuote, now: number = Date.now()): boolean {
  return now <= quote.expiresAt;
}

/**
 * Splits a total integer paise bill across N guests deterministically
 * so the sum of all allocations equals totalPaise down to the exact paisa.
 */
export function splitBillEqually(
  totalPaise: number,
  guestCount: number
): BillAllocation[] {
  validatePaise(totalPaise);
  if (!Number.isInteger(guestCount) || guestCount < 1) {
    throw new Error("Guest count must be a positive integer.");
  }

  const baseShare = Math.floor(totalPaise / guestCount);
  const remainder = totalPaise % guestCount;

  return Array.from({ length: guestCount }, (_, index) => ({
    id: `split_${index + 1}`,
    label: `Guest ${index + 1}`,
    amountPaise: baseShare + (index < remainder ? 1 : 0),
    status: "pending",
  }));
}
