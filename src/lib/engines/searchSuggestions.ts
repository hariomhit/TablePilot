/**
 * TablePilot Google-Style Search & Autocomplete Suggestion Engine
 * Provides instant matches from the active menu, Hinglish/synonym matching,
 * and dynamic "New Item" suggestions as the guest types.
 */

import { KitchenStation, MenuItem } from "@/types";

export interface SuggestedNewDish {
  name: string;
  categoryLabel: string;
  pricePaise: number;
  station: KitchenStation;
  keywords: string[];
}

const POPULAR_DISH_CATALOG: SuggestedNewDish[] = [
  {
    name: "Masala Chaas",
    categoryLabel: "Beverages",
    pricePaise: 9000,
    station: "beverage",
    keywords: ["chaas", "buttermilk", "thanda", "drink", "cold", "lassi", "masala"],
  },
  {
    name: "Classic Cold Coffee with Ice Cream",
    categoryLabel: "Beverages",
    pricePaise: 18000,
    station: "beverage",
    keywords: ["coffee", "cold", "shake", "drink", "cafe", "thanda"],
  },
  {
    name: "Adrak Masala Chai",
    categoryLabel: "Beverages",
    pricePaise: 7000,
    station: "beverage",
    keywords: ["chai", "tea", "adrak", "masala", "hot", "garam"],
  },
  {
    name: "Chilli Paneer Dry",
    categoryLabel: "Starters",
    pricePaise: 29000,
    station: "hot_line",
    keywords: ["paneer", "chilli", "starter", "spicy", "chinese", "crispy"],
  },
  {
    name: "Steamed Veg Momos (8 pcs)",
    categoryLabel: "Starters",
    pricePaise: 18000,
    station: "hot_line",
    keywords: ["momos", "dumpling", "starter", "chutney", "spicy", "nashta"],
  },
  {
    name: "Cheese Garlic Bread (4 pcs)",
    categoryLabel: "Starters",
    pricePaise: 19000,
    station: "oven",
    keywords: ["cheese", "garlic", "bread", "starter", "pizza", "crispy"],
  },
  {
    name: "Roasted Masala Papad",
    categoryLabel: "Starters",
    pricePaise: 7000,
    station: "cold",
    keywords: ["papad", "masala", "starter", "crunchy", "jain"],
  },
  {
    name: "Paneer Butter Masala",
    categoryLabel: "Main Course",
    pricePaise: 35000,
    station: "hot_line",
    keywords: ["paneer", "butter", "masala", "curry", "main", "sabzi", "gravy"],
  },
  {
    name: "Dal Tadka",
    categoryLabel: "Main Course",
    pricePaise: 24000,
    station: "hot_line",
    keywords: ["dal", "tadka", "fry", "main", "yellow", "jain"],
  },
  {
    name: "Veg Hakka Noodles",
    categoryLabel: "Main Course",
    pricePaise: 25000,
    station: "hot_line",
    keywords: ["noodles", "hakka", "chowmein", "chinese", "spicy", "main"],
  },
  {
    name: "Hyderabadi Veg Dum Biryani",
    categoryLabel: "Breads & Rice",
    pricePaise: 32000,
    station: "hot_line",
    keywords: ["biryani", "rice", "pulao", "chawal", "raita", "main"],
  },
  {
    name: "Butter Tandoori Roti",
    categoryLabel: "Breads & Rice",
    pricePaise: 4500,
    station: "tandoor",
    keywords: ["roti", "chapati", "tandoori", "bread", "butter", "wheat"],
  },
  {
    name: "Jeera Rice",
    categoryLabel: "Breads & Rice",
    pricePaise: 18000,
    station: "hot_line",
    keywords: ["rice", "jeera", "chawal", "jain"],
  },
  {
    name: "Hot Gulab Jamun (2 pcs)",
    categoryLabel: "Desserts",
    pricePaise: 12000,
    station: "dessert",
    keywords: ["gulab", "jamun", "sweet", "meetha", "dessert", "garam"],
  },
  {
    name: "Sizzling Chocolate Brownie",
    categoryLabel: "Desserts",
    pricePaise: 24000,
    station: "dessert",
    keywords: ["brownie", "chocolate", "cake", "sweet", "meetha", "ice cream", "dessert"],
  },
  {
    name: "Jain Pav Bhaji",
    categoryLabel: "Main Course",
    pricePaise: 22000,
    station: "hot_line",
    keywords: ["pav", "bhaji", "jain", "butter", "spicy", "nashta"],
  },
];

const SYNONYMS: Record<string, string[]> = {
  thanda: ["cold", "soda", "lassi", "juice", "ice", "cooler"],
  meetha: ["sweet", "dessert", "tart", "cake", "jamun", "brownie", "mango"],
  nashta: ["starter", "snack", "momos", "bread", "tikka"],
  sabzi: ["curry", "paneer", "dal", "masala"],
  chawal: ["rice", "biryani", "pulao"],
  roti: ["naan", "bread", "kulcha", "roti"],
  garam: ["hot", "chai", "soup", "tikka"],
};

export const TRENDING_SEARCH_TERMS = [
  "Paneer",
  "Starters",
  "Biryani",
  "Cold Coffee",
  "Momos",
  "Brownie",
  "Jain",
];

export function getGoogleStyleSearchSuggestions(
  rawQuery: string,
  activeMenu: MenuItem[]
): {
  menuMatches: MenuItem[];
  newItemSuggestions: SuggestedNewDish[];
} {
  const q = rawQuery.trim().toLowerCase();
  if (!q) {
    return {
      menuMatches: [],
      newItemSuggestions: POPULAR_DISH_CATALOG.filter(
        (cand) =>
          !activeMenu.some((m) => m.name.toLowerCase() === cand.name.toLowerCase())
      ).slice(0, 4),
    };
  }

  const tokens = q.split(/\s+/).filter(Boolean);
  const expandedTokens = new Set<string>(tokens);
  for (const t of tokens) {
    const syns = SYNONYMS[t];
    if (syns) {
      syns.forEach((s) => expandedTokens.add(s));
    }
  }
  const expanded = Array.from(expandedTokens);

  const menuMatches = activeMenu
    .filter((item) => {
      const hay = `${item.name} ${item.description} ${(item.tags || []).join(" ")} ${item.dietaryTags.join(" ")}`.toLowerCase();
      return expanded.some((tok) => hay.includes(tok));
    })
    .sort((a, b) => {
      const aStarts = a.name.toLowerCase().startsWith(q) ? 0 : 1;
      const bStarts = b.name.toLowerCase().startsWith(q) ? 0 : 1;
      return aStarts - bStarts;
    })
    .slice(0, 5);

  const newItemSuggestions = POPULAR_DISH_CATALOG.filter((cand) => {
    const alreadyOnMenu = activeMenu.some(
      (m) =>
        m.name.toLowerCase() === cand.name.toLowerCase() ||
        m.name.toLowerCase().includes(cand.name.toLowerCase())
    );
    if (alreadyOnMenu) return false;
    const hay = `${cand.name} ${cand.categoryLabel} ${cand.keywords.join(" ")}`.toLowerCase();
    return expanded.some((tok) => hay.includes(tok));
  }).slice(0, 5);

  return { menuMatches, newItemSuggestions };
}
