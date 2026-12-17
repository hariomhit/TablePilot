import { describe, it, expect } from "vitest";
import { calculateCostDelta, detectDuplicateInvoice } from "@/lib/engines/costDelta";
import { evaluateDishMargin } from "@/lib/engines/marginGuard";
import {
  calculateOrderQuote,
  isQuoteValid,
  splitBillEqually,
} from "@/lib/engines/quoteEngine";
import {
  canAwardQualifyingVisitStamp,
  isHighMarginRewardCandidate,
  redeemRewardSingleUse,
} from "@/lib/engines/loyaltyEngine";
import {
  parseCravingPrompt,
  recommendDishesForCraving,
} from "@/lib/engines/cravingConcierge";
import { parseVoiceOrderTranscript } from "@/lib/engines/voiceParser";
import { InvoiceRecord, LoyaltyAccount, MenuItem } from "@/types";

const NOW = 1_760_000_000_000;
const DAY_MS = 24 * 60 * 60 * 1000;

const SAMPLE_MENU: MenuItem[] = [
  {
    id: "m1",
    restaurantId: "r1",
    categoryId: "c1",
    name: "Paneer Tikka",
    description: "Charred cottage cheese skewers",
    pricePaise: 38000,
    assetSource: "original",
    station: "tandoor",
    prepMinutes: 14,
    dietaryTags: ["veg"],
    allergens: ["dairy"],
    allergenReviewed: true,
    variants: [],
    modifierGroups: [],
    isAvailable: true,
    isPublished: true,
    tags: ["spicy", "tandoor"],
  },
  {
    id: "m2",
    restaurantId: "r1",
    categoryId: "c2",
    name: "Garlic Naan",
    description: "Tandoor flatbread with roasted garlic",
    pricePaise: 9000,
    assetSource: "original",
    station: "oven",
    prepMinutes: 6,
    dietaryTags: ["veg", "jain"],
    allergens: ["gluten", "dairy"],
    allergenReviewed: true,
    variants: [],
    modifierGroups: [],
    isAvailable: true,
    isPublished: true,
    tags: ["bread"],
  },
  {
    id: "m3",
    restaurantId: "r1",
    categoryId: "c1",
    name: "Unreviewed Secret Dish",
    description: "Pending allergen check",
    pricePaise: 25000,
    assetSource: "original",
    station: "hot_line",
    prepMinutes: 10,
    dietaryTags: ["veg"],
    allergens: ["nuts"],
    allergenReviewed: false,
    variants: [],
    modifierGroups: [],
    isAvailable: true,
    isPublished: false,
    tags: ["spicy"],
  },
];

describe("Cost Delta & Duplicate Invoice Engine", () => {
  it("returns insufficient_history when no prior 30d observations exist", () => {
    const res = calculateCostDelta(42000, [], NOW);
    expect(res.status).toBe("insufficient_history");
    expect(res.deltaPercent).toBeNull();
  });

  it("computes delta excluding current observation", () => {
    const history = [
      { id: "o1", unitCostPaise: 36000, observedAt: NOW - 10 * DAY_MS },
      { id: "o2", unitCostPaise: 40000, observedAt: NOW - 5 * DAY_MS },
      { id: "curr", unitCostPaise: 45600, observedAt: NOW, isCurrent: true },
    ];
    // Prev avg = (36000 + 40000)/2 = 38000. Delta = (45600 - 38000) / 38000 * 100 = +20%
    const res = calculateCostDelta(45600, history, NOW, "curr");
    expect(res.status).toBe("computed");
    expect(res.previous30dAveragePaise).toBe(38000);
    expect(res.deltaPercent).toBe(20);
    expect(res.isAnomaly).toBe(true);
  });

  it("detects duplicate supplier invoices", () => {
    const existing: InvoiceRecord[] = [
      {
        id: "inv1",
        restaurantId: "r1",
        supplierId: "sup1",
        supplierName: "Metro",
        invoiceNumber: "INV-9812",
        invoiceDate: "2026-11-18",
        status: "approved",
        totalPaise: 1845000,
        items: [],
        isDemo: true,
        uploadedAt: NOW - DAY_MS,
      },
    ];
    const check = detectDuplicateInvoice(
      {
        supplierId: "sup1",
        invoiceNumber: " inv-9812 ",
        invoiceDate: "2026-11-18",
        totalPaise: 1845000,
      },
      existing
    );
    expect(check.isDuplicate).toBe(true);
  });
});

describe("Margin Guard Engine", () => {
  it("blocks automatic triggers when recipe or OCR cost is unconfirmed", () => {
    const res = evaluateDishMargin({
      menuPricePaise: 40000,
      gstRatePercent: 5,
      priceIncludesTax: false,
      confirmedRecipeCostPaise: 30000,
      isRecipeReviewed: false,
      isCostConfirmed: true,
    });
    expect(res.status).toBe("unverified_inputs");
    expect(res.canTriggerAutoAction).toBe(false);
  });

  it("alerts below 35% threshold for verified recipes and confirmed costs", () => {
    const res = evaluateDishMargin({
      menuPricePaise: 40000,
      gstRatePercent: 5,
      priceIncludesTax: false,
      confirmedRecipeCostPaise: 28000,
      isRecipeReviewed: true,
      isCostConfirmed: true,
      thresholdPercent: 35,
    });
    // (40000 - 28000) / 40000 = 30%
    expect(res.contributionMarginPercent).toBe(30);
    expect(res.status).toBe("below_threshold");
    expect(res.canTriggerAutoAction).toBe(true);
  });
});

describe("Quote & Bill Split Engine", () => {
  it("computes integer paise quotes accurately with expiry", () => {
    const quote = calculateOrderQuote({
      restaurantId: "r1",
      branchId: "b1",
      tableToken: "tok_04",
      gstRatePercent: 5,
      serviceChargePercent: 5,
      now: NOW,
      items: [
        {
          id: "li1",
          menuItemId: "m1",
          name: "Paneer Tikka",
          quantity: 2,
          unitPricePaise: 38000,
          modifiers: [{ name: "Extra Mint", pricePaise: 2000 }],
          station: "tandoor",
        },
      ],
    });
    // Unit = 38000 + 2000 = 40000 * 2 = 80000. 5% GST = 4000, 5% SC = 4000 -> Total = 88000
    expect(quote.subtotalPaise).toBe(80000);
    expect(quote.gstPaise).toBe(4000);
    expect(quote.serviceChargePaise).toBe(4000);
    expect(quote.totalPaise).toBe(88000);
    expect(isQuoteValid(quote, NOW + 60_000)).toBe(true);
    expect(isQuoteValid(quote, NOW + 20 * 60_000)).toBe(false);
  });

  it("splits uneven bill totals without losing a single paisa", () => {
    const splits = splitBillEqually(10000, 3);
    expect(splits.map((s) => s.amountPaise)).toEqual([3334, 3333, 3333]);
    expect(splits.reduce((a, b) => a + b.amountPaise, 0)).toBe(10000);
  });
});

describe("Loyalty & Single-Use Reward Engine", () => {
  it("blocks duplicate stamps from repeated scans within visit window", () => {
    const account: LoyaltyAccount = {
      id: "l1",
      restaurantId: "r1",
      phone: "+919876543210",
      stampsCount: 2,
      totalVisits: 2,
      lastQualifyingVisitAt: NOW - 60 * 60 * 1000, // 1 hour ago
      availableRewards: [],
      scratchCardsAvailable: 0,
    };
    const res = canAwardQualifyingVisitStamp(account, 50000, 25000, 4, NOW);
    expect(res.eligible).toBe(false);
  });

  it("prevents double redemption of a single-use reward", () => {
    const account: LoyaltyAccount = {
      id: "l1",
      restaurantId: "r1",
      phone: "+919876543210",
      stampsCount: 5,
      totalVisits: 5,
      availableRewards: [
        {
          id: "rw1",
          title: "Free Dessert",
          code: "TP-DESSERT-01",
          discountPaise: 35000,
          redeemed: false,
          expiresAt: NOW + DAY_MS,
        },
      ],
      scratchCardsAvailable: 1,
    };

    const first = redeemRewardSingleUse(account, "rw1", NOW);
    expect(first.success).toBe(true);

    const second = redeemRewardSingleUse(first.updatedAccount, "rw1", NOW);
    expect(second.success).toBe(false);
    expect(isHighMarginRewardCandidate({ contributionMarginPercent: 70, isCostConfirmed: true, availableStockUnits: 5 })).toBe(true);
  });
});

describe("Craving Concierge & Hinglish Voice Parser", () => {
  it("excludes unreviewed/unpublished dishes and enforces budget", () => {
    const query = parseCravingPrompt("Spicy veg under ₹400");
    const recs = recommendDishesForCraving(SAMPLE_MENU, query);
    expect(recs.some((r) => r.item.id === "m1")).toBe(true);
    expect(recs.some((r) => r.item.id === "m3")).toBe(false);
  });

  it("parses Hinglish voice order into previewable cart lines", () => {
    const parsed = parseVoiceOrderTranscript(
      "Ek paneer tikka aur do garlic naan add karo, less spicy",
      SAMPLE_MENU
    );
    expect(parsed.lines.length).toBe(2);
    expect(parsed.lines[0].menuItem.id).toBe("m1");
    expect(parsed.lines[0].quantity).toBe(1);
    expect(parsed.lines[1].menuItem.id).toBe("m2");
    expect(parsed.lines[1].quantity).toBe(2);
    expect(parsed.lines[0].notes).toContain("Less spicy");
  });
});
