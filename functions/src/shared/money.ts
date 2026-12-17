export function assertIntegerPaise(amount: unknown, fieldName: string): number {
  if (typeof amount !== "number" || !Number.isInteger(amount) || amount < 0) {
    throw new Error(`${fieldName} must be a non-negative integer paise value.`);
  }
  return amount;
}

export function computeTaxPaise(netPaise: number, ratePercent: number): number {
  assertIntegerPaise(netPaise, "netPaise");
  return Math.round((netPaise * ratePercent) / 100);
}
