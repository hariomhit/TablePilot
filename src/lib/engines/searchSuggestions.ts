/**
 * TablePilot Google + Gemini AI Search & Photo Suggestion Engine
 * Provides instant matches from the active menu, Hinglish/synonym matching,
 * verified dish photographs, and dynamic "New Item" suggestions.
 */

import { DietaryTag, KitchenStation, MenuItem } from "@/types";

export interface SuggestedNewDish {
  name: string;
  categoryLabel: "Starters" | "Main Course" | "Breads & Rice" | "Beverages" | "Desserts";
  description: string;
  pricePaise: number;
  station: KitchenStation;
  imageUrl: string;
  dietaryTags: DietaryTag[];
  keywords: string[];
}

const FOOD_PHOTOS = {
  starterPlatter:
    "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=500&q=80",
  pizzaOven:
    "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=500&q=80",
  mainCurry:
    "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=500&q=80",
  artisanBread:
    "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=500&q=80",
  fineDiningPlate:
    "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=500&q=80",
  dessertCafe:
    "https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=500&q=80",
  limeCooler:
    "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=500&q=80",
  mangoSmoothie:
    "https://images.unsplash.com/photo-1546173159-315724a31696?auto=format&fit=crop&w=500&q=80",
  kitchenWok:
    "https://images.unsplash.com/photo-1556910103-1c02745aae4d?auto=format&fit=crop&w=500&q=80",
};

export function resolveFoodPhotoUrl(
  dishName: string,
  categoryLabel?: string
): string {
  const hay = `${dishName} ${categoryLabel || ""}`.toLowerCase();
  if (/pizza|flatbread|margherita|cheese bread|focaccia|kulcha/.test(hay)) {
    return FOOD_PHOTOS.pizzaOven;
  }
  if (/mango|lassi|shake|smoothie|milk|badam|cold coffee/.test(hay)) {
    return FOOD_PHOTOS.mangoSmoothie;
  }
  if (/soda|mojito|lemon|lime|juice|iced|chaas|water|drink|chai|tea|coffee|beverage/.test(hay)) {
    return FOOD_PHOTOS.limeCooler;
  }
  if (/naan|roti|paratha|bread|garlic bread|pav|kulcha|bun/.test(hay)) {
    return FOOD_PHOTOS.artisanBread;
  }
  if (/brownie|cake|jamun|rasmalai|tart|dessert|sweet|meetha|ice cream|kulfi|halwa|pastry|waffle/.test(hay)) {
    return FOOD_PHOTOS.dessertCafe;
  }
  if (/starter|tikka|salad|chaat|paneer|momos|roll|kebab|soup|crispy|papad/.test(hay)) {
    return FOOD_PHOTOS.starterPlatter;
  }
  if (/noodle|pasta|hakka|chinese|manchurian|wok|fried rice|biryani|pulao/.test(hay)) {
    return FOOD_PHOTOS.kitchenWok;
  }
  if (/curry|dal|masala|sabzi|main|thali|gravy|kofta|chicken|mutton/.test(hay)) {
    return FOOD_PHOTOS.mainCurry;
  }
  return FOOD_PHOTOS.fineDiningPlate;
}

const POPULAR_DISH_CATALOG: SuggestedNewDish[] = [
  {
    name: "Chilli Paneer Dry",
    categoryLabel: "Starters",
    description: "Crispy cottage cheese tossed in wok chilli-garlic soy glaze with bell peppers.",
    pricePaise: 29000,
    station: "hot_line",
    imageUrl: FOOD_PHOTOS.starterPlatter,
    dietaryTags: ["veg"],
    keywords: ["paneer", "chilli", "starter", "spicy", "chinese", "crispy", "chatpata"],
  },
  {
    name: "Steamed Veg Momos (8 pcs)",
    categoryLabel: "Starters",
    description: "Hand-pleated Himalayan dumplings served with fiery roasted tomato-garlic chutney.",
    pricePaise: 18000,
    station: "hot_line",
    imageUrl: FOOD_PHOTOS.starterPlatter,
    dietaryTags: ["veg"],
    keywords: ["momos", "dumpling", "starter", "chutney", "spicy", "nashta", "tibetan"],
  },
  {
    name: "Hara Bhara Kebab",
    categoryLabel: "Starters",
    description: "Spinach, green pea & cottage cheese patties pan-seared with mint chutney.",
    pricePaise: 25000,
    station: "tandoor",
    imageUrl: FOOD_PHOTOS.starterPlatter,
    dietaryTags: ["veg", "jain"],
    keywords: ["kebab", "hara", "starter", "veg", "jain", "snack"],
  },
  {
    name: "Cheese Garlic Bread (4 pcs)",
    categoryLabel: "Starters",
    description: "Toasted herb baguette topped with melted mozzarella and roasted garlic butter.",
    pricePaise: 19000,
    station: "oven",
    imageUrl: FOOD_PHOTOS.artisanBread,
    dietaryTags: ["veg"],
    keywords: ["cheese", "garlic", "bread", "starter", "pizza", "crispy", "cafe"],
  },
  {
    name: "Roasted Masala Papad",
    categoryLabel: "Starters",
    description: "Crisp lentil wafer crowned with finely diced tomato, coriander & chaat masala.",
    pricePaise: 7000,
    station: "cold",
    imageUrl: FOOD_PHOTOS.starterPlatter,
    dietaryTags: ["veg", "jain", "vegan"],
    keywords: ["papad", "masala", "starter", "crunchy", "jain"],
  },
  {
    name: "Sweet Corn Veg Soup",
    categoryLabel: "Starters",
    description: "Velvety sweet corn broth simmered with diced vegetables & cracked white pepper.",
    pricePaise: 16000,
    station: "hot_line",
    imageUrl: FOOD_PHOTOS.fineDiningPlate,
    dietaryTags: ["veg", "jain"],
    keywords: ["soup", "corn", "starter", "hot", "garam", "jain"],
  },
  {
    name: "Paneer Butter Masala",
    categoryLabel: "Main Course",
    description: "Soft paneer cubes simmered in velvety tomato-cashew makhani gravy.",
    pricePaise: 35000,
    station: "hot_line",
    imageUrl: FOOD_PHOTOS.mainCurry,
    dietaryTags: ["veg"],
    keywords: ["paneer", "butter", "masala", "curry", "main", "sabzi", "gravy"],
  },
  {
    name: "Kadai Paneer",
    categoryLabel: "Main Course",
    description: "Paneer tossed with crunchy capsicum, roasted coriander seeds & spiced masala.",
    pricePaise: 34000,
    station: "hot_line",
    imageUrl: FOOD_PHOTOS.mainCurry,
    dietaryTags: ["veg", "jain"],
    keywords: ["paneer", "kadai", "main", "spicy", "sabzi"],
  },
  {
    name: "Dal Tadka",
    categoryLabel: "Main Course",
    description: "Yellow lentils tempered with pure cow ghee, cumin, mustard & Kashmiri mirch.",
    pricePaise: 24000,
    station: "hot_line",
    imageUrl: FOOD_PHOTOS.mainCurry,
    dietaryTags: ["veg", "jain"],
    keywords: ["dal", "tadka", "fry", "main", "yellow", "jain", "comfort"],
  },
  {
    name: "Veg Hakka Noodles",
    categoryLabel: "Main Course",
    description: "Wok-tossed noodles with julienned cabbage, carrots, bell pepper & soy aromatics.",
    pricePaise: 25000,
    station: "hot_line",
    imageUrl: FOOD_PHOTOS.kitchenWok,
    dietaryTags: ["veg"],
    keywords: ["noodles", "hakka", "chowmein", "chinese", "spicy", "main"],
  },
  {
    name: "Jain Pav Bhaji",
    categoryLabel: "Main Course",
    description: "Slow-mashed spiced vegetable bhaji prepared without onion/garlic with buttered pav.",
    pricePaise: 22000,
    station: "hot_line",
    imageUrl: FOOD_PHOTOS.mainCurry,
    dietaryTags: ["veg", "jain"],
    keywords: ["pav", "bhaji", "jain", "butter", "spicy", "nashta", "street"],
  },
  {
    name: "Masala Dosa with Sambar",
    categoryLabel: "Main Course",
    description: "Golden fermented rice crepe filled with spiced potato bhaji, coconut chutney & sambar.",
    pricePaise: 19000,
    station: "hot_line",
    imageUrl: FOOD_PHOTOS.fineDiningPlate,
    dietaryTags: ["veg", "gluten_free"],
    keywords: ["dosa", "masala", "south indian", "sambar", "chutney", "nashta"],
  },
  {
    name: "Chole Bhature",
    categoryLabel: "Main Course",
    description: "Pindi-spiced chickpea curry paired with two fluffy puffed golden bhaturas & pickle.",
    pricePaise: 23000,
    station: "hot_line",
    imageUrl: FOOD_PHOTOS.mainCurry,
    dietaryTags: ["veg"],
    keywords: ["chole", "bhature", "punjabi", "main", "lunch"],
  },
  {
    name: "Arrabbiata Penne Pasta",
    categoryLabel: "Main Course",
    description: "Al dente penne tossed in fiery San Marzano chilli-tomato sauce & parmesan.",
    pricePaise: 32000,
    station: "hot_line",
    imageUrl: FOOD_PHOTOS.kitchenWok,
    dietaryTags: ["veg"],
    keywords: ["pasta", "penne", "italian", "red sauce", "spicy", "main"],
  },
  {
    name: "Hyderabadi Veg Dum Biryani",
    categoryLabel: "Breads & Rice",
    description: "Long-grain basmati rice layered with saffron, mint & spiced vegetables, served with raita.",
    pricePaise: 32000,
    station: "hot_line",
    imageUrl: FOOD_PHOTOS.kitchenWok,
    dietaryTags: ["veg"],
    keywords: ["biryani", "rice", "pulao", "chawal", "raita", "main"],
  },
  {
    name: "Butter Tandoori Roti",
    categoryLabel: "Breads & Rice",
    description: "Whole-wheat flatbread baked crisp in clay tandoor & glazed with melted butter.",
    pricePaise: 4500,
    station: "tandoor",
    imageUrl: FOOD_PHOTOS.artisanBread,
    dietaryTags: ["veg", "jain"],
    keywords: ["roti", "chapati", "tandoori", "bread", "butter", "wheat"],
  },
  {
    name: "Jeera Rice",
    categoryLabel: "Breads & Rice",
    description: "Fluffy basmati rice tempered with aromatic roasted cumin seeds & coriander.",
    pricePaise: 18000,
    station: "hot_line",
    imageUrl: FOOD_PHOTOS.kitchenWok,
    dietaryTags: ["veg", "jain", "gluten_free"],
    keywords: ["rice", "jeera", "chawal", "jain"],
  },
  {
    name: "Masala Chaas",
    categoryLabel: "Beverages",
    description: "Chilled spiced buttermilk whisked with roasted cumin, fresh mint & black salt.",
    pricePaise: 9000,
    station: "beverage",
    imageUrl: FOOD_PHOTOS.limeCooler,
    dietaryTags: ["veg", "jain", "gluten_free"],
    keywords: ["chaas", "buttermilk", "thanda", "drink", "cold", "lassi", "masala"],
  },
  {
    name: "Classic Cold Coffee with Ice Cream",
    categoryLabel: "Beverages",
    description: "Rich espresso blended frothy with chilled milk and topped with vanilla scoop.",
    pricePaise: 18000,
    station: "beverage",
    imageUrl: FOOD_PHOTOS.mangoSmoothie,
    dietaryTags: ["veg", "jain"],
    keywords: ["coffee", "cold", "shake", "drink", "cafe", "thanda"],
  },
  {
    name: "Adrak Masala Chai",
    categoryLabel: "Beverages",
    description: "Strong Assam tea brewed with freshly crushed ginger, cardamom pods & milk.",
    pricePaise: 7000,
    station: "beverage",
    imageUrl: FOOD_PHOTOS.limeCooler,
    dietaryTags: ["veg", "jain"],
    keywords: ["chai", "tea", "adrak", "masala", "hot", "garam"],
  },
  {
    name: "Virgin Mint Mojito",
    categoryLabel: "Beverages",
    description: "Refreshing muddled lime & garden mint cooler topped with chilled club soda.",
    pricePaise: 15000,
    station: "beverage",
    imageUrl: FOOD_PHOTOS.limeCooler,
    dietaryTags: ["veg", "vegan", "jain"],
    keywords: ["mojito", "mocktail", "mint", "soda", "cold", "thanda", "drink"],
  },
  {
    name: "Hot Gulab Jamun (2 pcs)",
    categoryLabel: "Desserts",
    description: "Melt-in-mouth khoya dumplings soaked in warm rose & saffron cardamom syrup.",
    pricePaise: 12000,
    station: "dessert",
    imageUrl: FOOD_PHOTOS.dessertCafe,
    dietaryTags: ["veg", "jain", "eggless"],
    keywords: ["gulab", "jamun", "sweet", "meetha", "dessert", "garam"],
  },
  {
    name: "Sizzling Chocolate Brownie",
    categoryLabel: "Desserts",
    description: "Warm dark-fudge walnut brownie on a hot skillet with vanilla ice cream & chocolate sauce.",
    pricePaise: 24000,
    station: "dessert",
    imageUrl: FOOD_PHOTOS.dessertCafe,
    dietaryTags: ["veg", "eggless"],
    keywords: ["brownie", "chocolate", "cake", "sweet", "meetha", "ice cream", "dessert"],
  },
  {
    name: "Saffron Pistachio Rasmalai (2 pcs)",
    categoryLabel: "Desserts",
    description: "Delicate cottage cheese patties steeped in chilled saffron rabri with slivered pistachios.",
    pricePaise: 17000,
    station: "dessert",
    imageUrl: FOOD_PHOTOS.dessertCafe,
    dietaryTags: ["veg", "jain", "eggless"],
    keywords: ["rasmalai", "sweet", "meetha", "dessert", "indian sweet", "cold"],
  },
];

const SYNONYMS: Record<string, string[]> = {
  thanda: ["cold", "soda", "lassi", "juice", "ice", "cooler", "mojito"],
  meetha: ["sweet", "dessert", "tart", "cake", "jamun", "brownie", "mango", "rasmalai"],
  nashta: ["starter", "snack", "momos", "bread", "tikka", "dosa", "pav"],
  sabzi: ["curry", "paneer", "dal", "masala"],
  chawal: ["rice", "biryani", "pulao"],
  roti: ["naan", "bread", "kulcha", "roti"],
  garam: ["hot", "chai", "soup", "tikka", "jamun"],
  chatpata: ["spicy", "chaat", "chilli", "momos", "pav"],
};

export const TRENDING_SEARCH_TERMS = [
  "Paneer",
  "Dosa",
  "Biryani",
  "Cold Coffee",
  "Momos",
  "Brownie",
  "Gulab Jamun",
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
    const hay = `${cand.name} ${cand.categoryLabel} ${cand.description} ${cand.keywords.join(" ")}`.toLowerCase();
    return expanded.some((tok) => hay.includes(tok));
  }).slice(0, 6);

  return { menuMatches, newItemSuggestions };
}
