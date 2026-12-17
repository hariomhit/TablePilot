/**
 * Engine D: Margin Guard Engine
 * Computes Ingredient Contribution Margin % and enforces safety guards:
 * - Never triggers automatic dish hiding on unverified OCR or guessed recipes.
 * - Explicitly distinguishes Ingredient Contribution Margin from Net Profit.
 */

import { validatePaise } from "@/lib/money/paise";

export interface MarginEvaluationInput {
  menuPricePaise: number;
  gstRatePercent: number;
  priceIncludesTax: boolean;
  confirmedRecipeCostPaise: number | null;
  isRecipeReviewed: boolean;
  isCostConfirmed: boolean;
  thresholdPercent?: number; // Default 35%
}

export interface MarginEvaluationResult {
  status: "healthy" | "below_threshold" | "unverified_inputs";
  netRevenuePaise: number;
  recipeCostPaise: number | null;
  contributionMarginPercent: number | null;
  thresholdPercent: number;
  canTriggerAutoAction: boolean;
  disclaimer: string;
  explanation: string;
}

/**
 * Formula:
 * Ingredient_Contribution_Margin % = ((Menu_Revenue_Net_Of_Tax - Confirmed_Recipe_Cost) / Menu_Revenue_Net_Of_Tax) * 100
 */
export function evaluateDishMargin(
  input: MarginEvaluationInput
): MarginEvaluationResult {
  validatePaise(input.menuPricePaise);
  const thresholdPercent = input.thresholdPercent ?? 35;

  const netRevenuePaise = input.priceIncludesTax
    ? Math.round(input.menuPricePaise / (1 + input.gstRatePercent / 100))
    : input.menuPricePaise;

  const disclaimer =
    "Ingredient contribution margin measures menu revenue net of tax minus direct recipe ingredient cost. It is not net operating profit.";

  if (
    input.confirmedRecipeCostPaise === null ||
    !input.isRecipeReviewed ||
    !input.isCostConfirmed
  ) {
    return {
      status: "unverified_inputs",
      netRevenuePaise,
      recipeCostPaise: input.confirmedRecipeCostPaise,
      contributionMarginPercent: null,
      thresholdPercent,
      canTriggerAutoAction: false,
      disclaimer,
      explanation:
        "Recipe BOM or supplier ingredient cost is unconfirmed. Automatic Margin Guard actions are disabled until owner review.",
    };
  }

  validatePaise(input.confirmedRecipeCostPaise);

  if (netRevenuePaise <= 0) {
    return {
      status: "unverified_inputs",
      netRevenuePaise,
      recipeCostPaise: input.confirmedRecipeCostPaise,
      contributionMarginPercent: null,
      thresholdPercent,
      canTriggerAutoAction: false,
      disclaimer,
      explanation: "Menu revenue net of tax must be greater than zero.",
    };
  }

  const rawMargin =
    ((netRevenuePaise - input.confirmedRecipeCostPaise) / netRevenuePaise) * 100;
  const contributionMarginPercent = Math.round(rawMargin * 10) / 10;

  const isBelowThreshold = contributionMarginPercent < thresholdPercent;

  return {
    status: isBelowThreshold ? "below_threshold" : "healthy",
    netRevenuePaise,
    recipeCostPaise: input.confirmedRecipeCostPaise,
    contributionMarginPercent,
    thresholdPercent,
    canTriggerAutoAction: isBelowThreshold,
    disclaimer,
    explanation: isBelowThreshold
      ? `Ingredient contribution margin (${contributionMarginPercent}%) is below the ${thresholdPercent}% alert threshold. Below ${thresholdPercent}% does not mean negative margin; review pricing or portioning before taking action.`
      : `Ingredient contribution margin (${contributionMarginPercent}%) meets or exceeds the ${thresholdPercent}% threshold.`,
  };
}
