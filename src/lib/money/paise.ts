/**
 * Money Utility Module for TablePilot
 * Strict Integer Minor-Units (Paise) to prevent floating point inaccuracies.
 * 1 Rupee (INR) = 100 Paise.
 */

export class MoneyError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "MoneyError";
  }
}

/**
 * Validates that an amount is a safe, non-negative integer representing paise.
 */
export function validatePaise(amount: number): number {
  if (typeof amount !== "number" || !Number.isInteger(amount)) {
    throw new MoneyError(`Invalid paise amount: ${amount}. Must be an integer.`);
  }
  if (amount < 0) {
    throw new MoneyError(`Invalid negative paise amount: ${amount}.`);
  }
  if (!Number.isSafeInteger(amount)) {
    throw new MoneyError(`Paise amount exceeds safe integer range: ${amount}.`);
  }
  return amount;
}

/**
 * Converts whole or decimal rupees into integer paise, rounding to the nearest single paisa.
 */
export function rupeesToPaise(rupees: number): number {
  if (typeof rupees !== "number" || isNaN(rupees)) {
    throw new MoneyError(`Invalid rupee input: ${rupees}`);
  }
  return Math.round(rupees * 100);
}

/**
 * Converts integer paise into rupees number for display.
 */
export function paiseToRupees(paise: number): number {
  validatePaise(paise);
  return paise / 100;
}

/**
 * Adds multiple paise amounts safely without floating point drift.
 */
export function sumPaise(amounts: number[]): number {
  return amounts.reduce((acc, curr) => {
    validatePaise(curr);
    const sum = acc + curr;
    if (!Number.isSafeInteger(sum)) {
      throw new MoneyError("Integer overflow in paise calculation.");
    }
    return sum;
  }, 0);
}

/**
 * Formats integer paise as INR string (e.g. ₹1,299 or ₹1,299.50)
 */
export function formatPaise(
  paise: number,
  options?: { showZeroDecimals?: boolean }
): string {
  validatePaise(paise);
  const rupees = paise / 100;
  const hasDecimals = paise % 100 !== 0;

  const minDecimals = options?.showZeroDecimals ? 2 : hasDecimals ? 2 : 0;
  const maxDecimals = 2;

  const formattedNumber = new Intl.NumberFormat("en-IN", {
    minimumFractionDigits: minDecimals,
    maximumFractionDigits: maxDecimals,
  }).format(rupees);

  return `₹${formattedNumber}`;
}

/**
 * Computes tax amount in paise from net paise and percentage rate.
 * Uses Math.round to keep the minor-unit integer intact.
 */
export function computeTaxPaise(netPaise: number, taxRatePercent: number): number {
  validatePaise(netPaise);
  if (taxRatePercent < 0 || isNaN(taxRatePercent)) {
    throw new MoneyError(`Invalid tax rate percentage: ${taxRatePercent}`);
  }
  return Math.round((netPaise * taxRatePercent) / 100);
}

/**
 * Calculates item subtotal given unit price in paise and integer quantity.
 */
export function computeLineItemTotalPaise(unitPricePaise: number, quantity: number): number {
  validatePaise(unitPricePaise);
  if (!Number.isInteger(quantity) || quantity < 0) {
    throw new MoneyError(`Quantity must be a positive integer, received: ${quantity}`);
  }
  return unitPricePaise * quantity;
}
