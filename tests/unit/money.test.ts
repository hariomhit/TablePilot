import { describe, it, expect } from "vitest";
import {
  validatePaise,
  rupeesToPaise,
  paiseToRupees,
  sumPaise,
  formatPaise,
  computeTaxPaise,
  computeLineItemTotalPaise,
  MoneyError,
} from "@/lib/money/paise";

describe("Money & Paise Utilities", () => {
  describe("validatePaise", () => {
    it("accepts valid non-negative integer paise", () => {
      expect(validatePaise(0)).toBe(0);
      expect(validatePaise(5000)).toBe(5000);
      expect(validatePaise(99999900)).toBe(99999900);
    });

    it("rejects non-integer values", () => {
      expect(() => validatePaise(12.5)).toThrow(MoneyError);
      expect(() => validatePaise(NaN)).toThrow(MoneyError);
    });

    it("rejects negative amounts", () => {
      expect(() => validatePaise(-100)).toThrow(MoneyError);
    });
  });

  describe("rupeesToPaise and paiseToRupees", () => {
    it("converts rupees to paise accurately", () => {
      expect(rupeesToPaise(150)).toBe(15000);
      expect(rupeesToPaise(49.99)).toBe(4999);
      expect(rupeesToPaise(0)).toBe(0);
    });

    it("converts paise back to rupees", () => {
      expect(paiseToRupees(15000)).toBe(150);
      expect(paiseToRupees(4999)).toBe(49.99);
    });
  });

  describe("sumPaise", () => {
    it("sums integer arrays accurately", () => {
      expect(sumPaise([1000, 2500, 350])).toBe(3850);
      expect(sumPaise([])).toBe(0);
    });

    it("throws if any item is invalid", () => {
      expect(() => sumPaise([100, -50])).toThrow(MoneyError);
    });
  });

  describe("formatPaise", () => {
    it("formats Indian Rupee format correctly", () => {
      expect(formatPaise(15000)).toBe("₹150");
      expect(formatPaise(4999)).toBe("₹49.99");
      expect(formatPaise(10000000)).toBe("₹1,00,000");
    });
  });

  describe("computeTaxPaise and computeLineItemTotalPaise", () => {
    it("calculates 5% GST accurately in paise", () => {
      // ₹1,000 net (100000 paise) * 5% = 5000 paise (₹50)
      expect(computeTaxPaise(100000, 5)).toBe(5000);
      // ₹125 net (12500 paise) * 5% = 625 paise (₹6.25)
      expect(computeTaxPaise(12500, 5)).toBe(625);
    });

    it("calculates line item total correctly", () => {
      expect(computeLineItemTotalPaise(25000, 3)).toBe(75000);
      expect(computeLineItemTotalPaise(0, 5)).toBe(0);
    });
  });
});
