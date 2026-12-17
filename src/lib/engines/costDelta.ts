/**
 * Engine A: Invoice OCR & Cost Delta Engine
 * Computes unit cost changes strictly excluding the current observation,
 * documents averaging methodology, and detects duplicate invoices.
 */

import { InvoiceRecord } from "@/types";
import { validatePaise } from "@/lib/money/paise";

export interface CostObservationInput {
  id: string;
  unitCostPaise: number;
  observedAt: number;
  isCurrent?: boolean;
}

export interface CostDeltaResult {
  status: "computed" | "insufficient_history";
  todayUnitCostPaise: number;
  previous30dAveragePaise: number | null;
  deltaPercent: number | null;
  isAnomaly: boolean;
  observationCount: number;
  methodology: string;
}

/**
 * Formula:
 * Delta % = ((Today_Unit_Cost - Previous_30d_Average) / Previous_30d_Average) * 100
 * Excludes current observation. Returns "insufficient_history" if baseline is absent or zero.
 */
export function calculateCostDelta(
  todayUnitCostPaise: number,
  historicalObservations: CostObservationInput[],
  referenceTimestamp: number = Date.now(),
  currentObservationId?: string,
  anomalyThresholdPercent: number = 15
): CostDeltaResult {
  validatePaise(todayUnitCostPaise);

  const thirtyDaysMs = 30 * 24 * 60 * 60 * 1000;
  const windowStart = referenceTimestamp - thirtyDaysMs;

  const eligibleBaseline = historicalObservations.filter(
    (obs) =>
      !obs.isCurrent &&
      obs.id !== currentObservationId &&
      obs.observedAt >= windowStart &&
      obs.observedAt < referenceTimestamp &&
      obs.unitCostPaise > 0
  );

  if (eligibleBaseline.length === 0) {
    return {
      status: "insufficient_history",
      todayUnitCostPaise,
      previous30dAveragePaise: null,
      deltaPercent: null,
      isAnomaly: false,
      observationCount: 0,
      methodology:
        "Arithmetic mean of verified observations in the preceding 30 days (excluding current invoice). Insufficient baseline history available.",
    };
  }

  const totalHistoricalPaise = eligibleBaseline.reduce(
    (sum, obs) => sum + validatePaise(obs.unitCostPaise),
    0
  );
  const previous30dAveragePaise = Math.round(
    totalHistoricalPaise / eligibleBaseline.length
  );

  if (previous30dAveragePaise <= 0) {
    return {
      status: "insufficient_history",
      todayUnitCostPaise,
      previous30dAveragePaise: null,
      deltaPercent: null,
      isAnomaly: false,
      observationCount: eligibleBaseline.length,
      methodology: "Baseline average is zero; cannot compute percentage delta.",
    };
  }

  const rawDelta =
    ((todayUnitCostPaise - previous30dAveragePaise) / previous30dAveragePaise) *
    100;
  const deltaPercent = Math.round(rawDelta * 10) / 10;

  return {
    status: "computed",
    todayUnitCostPaise,
    previous30dAveragePaise,
    deltaPercent,
    isAnomaly: Math.abs(deltaPercent) >= anomalyThresholdPercent,
    observationCount: eligibleBaseline.length,
    methodology:
      "Arithmetic mean of verified unit-cost observations from the preceding 30-day window (excluding current observation).",
  };
}

export interface DuplicateInvoiceCheck {
  isDuplicate: boolean;
  matchedInvoiceId?: string;
  reason?: string;
}

/**
 * Checks whether an incoming supplier invoice duplicates an existing non-rejected record.
 */
export function detectDuplicateInvoice(
  candidate: Pick<
    InvoiceRecord,
    "supplierId" | "invoiceNumber" | "invoiceDate" | "totalPaise"
  >,
  existingInvoices: InvoiceRecord[]
): DuplicateInvoiceCheck {
  const normalizedNumber = candidate.invoiceNumber.trim().toLowerCase();

  for (const existing of existingInvoices) {
    if (existing.status === "rejected") continue;

    const sameSupplier = existing.supplierId === candidate.supplierId;
    const sameNumber =
      existing.invoiceNumber.trim().toLowerCase() === normalizedNumber;

    if (sameSupplier && sameNumber) {
      return {
        isDuplicate: true,
        matchedInvoiceId: existing.id,
        reason: `Duplicate invoice number "${candidate.invoiceNumber}" already recorded for this supplier.`,
      };
    }

    if (
      sameSupplier &&
      existing.invoiceDate === candidate.invoiceDate &&
      existing.totalPaise === candidate.totalPaise
    ) {
      return {
        isDuplicate: true,
        matchedInvoiceId: existing.id,
        reason: `Potential duplicate: same supplier, date (${candidate.invoiceDate}), and exact total.`,
      };
    }
  }

  return { isDuplicate: false };
}
