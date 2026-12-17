/**
 * Engine R: Craving Concierge Engine
 * Ranks dishes strictly by dietary constraints, availability, budget,
 * kitchen feasibility, and relevance. Never hides suitable cheaper items.
 */

import { AllergenTag, DietaryTag, MenuItem } from "@/types";
import { rupeesToPaise } from "@/lib/money/paise";

export interface CravingFilterQuery {
  text: string;
  requiredDietary?: DietaryTag[];
  excludeAllergens?: AllergenTag[];
  maxBudgetPaise?: number;
}

export interface CravingRecommendation {
  item: MenuItem;
  matchReasons: string[];
  score: number;
}

export function parseCravingPrompt(prompt: string): CravingFilterQuery {
  const lower = prompt.toLowerCase();
  const requiredDietary: DietaryTag[] = [];
  const excludeAllergens: AllergenTag[] = [];
  let maxBudgetPaise: number | undefined;

  if (lower.includes("jain")) requiredDietary.push("jain");
  if (lower.includes("vegan")) requiredDietary.push("vegan");
  if (lower.includes("veg") && !lower.includes("non-veg") && !lower.includes("non veg")) {
    requiredDietary.push("veg");
  }
  if (lower.includes("gluten free") || lower.includes("gluten-free")) {
    requiredDietary.push("gluten_free");
    excludeAllergens.push("gluten");
  }
  if (lower.includes("nut free") || lower.includes("no nuts")) {
    excludeAllergens.push("nuts");
  }

  const budgetMatch = lower.match(/(?:under|below|max|within)\s*₹?\s*(\d+)/i);
  if (budgetMatch) {
    const rupees = parseInt(budgetMatch[1], 10);
    if (!isNaN(rupees) && rupees > 0) {
      maxBudgetPaise = rupeesToPaise(rupees);
    }
  }

  return {
    text: prompt,
    requiredDietary,
    excludeAllergens,
    maxBudgetPaise,
  };
}

export function recommendDishesForCraving(
  menuItems: MenuItem[],
  query: CravingFilterQuery
): CravingRecommendation[] {
  const lower = query.text.toLowerCase();

  const eligible = menuItems.filter((item) => {
    if (!item.isAvailable || !item.isPublished || !item.allergenReviewed) {
      return false;
    }

    if (query.maxBudgetPaise !== undefined && item.pricePaise > query.maxBudgetPaise) {
      return false;
    }

    if (query.requiredDietary && query.requiredDietary.length > 0) {
      for (const req of query.requiredDietary) {
        if (!item.dietaryTags.includes(req)) return false;
      }
    }

    if (query.excludeAllergens && query.excludeAllergens.length > 0) {
      for (const exc of query.excludeAllergens) {
        if (item.allergens.includes(exc)) return false;
      }
    }

    return true;
  });

  const scored: CravingRecommendation[] = eligible.map((item) => {
    let score = 10;
    const matchReasons: string[] = [];

    if (query.maxBudgetPaise !== undefined) {
      matchReasons.push(`Within budget (₹${Math.round(item.pricePaise / 100)})`);
    }

    const keywords = lower
      .split(/\s+/)
      .filter((w) => w.length > 2 && !["under", "below", "for", "with", "options"].includes(w));

    for (const kw of keywords) {
      const hay = `${item.name} ${item.description} ${(item.tags || []).join(" ")}`.toLowerCase();
      if (hay.includes(kw)) {
        score += 15;
        matchReasons.push(`Matches "${kw}"`);
      }
    }

    if (item.prepMinutes <= 15) {
      score += 5;
      matchReasons.push(`Quick prep (${item.prepMinutes}m)`);
    }

    return { item, matchReasons, score };
  });

  // Sort by score desc, then price asc so suitable cheaper items are never hidden
  return scored.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return a.item.pricePaise - b.item.pricePaise;
  });
}
