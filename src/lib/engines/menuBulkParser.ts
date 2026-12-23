/**
 * TablePilot Bulk Menu Parser & Course Classifier
 * Parses uploaded CSV, JSON, or pasted text menus into structured course-ordered dishes
 * (Starters -> Main Course -> Breads & Rice -> Beverages -> Desserts).
 */

import { rupeesToPaise } from "@/lib/money/paise";
import { resolveFoodPhotoUrl } from "@/lib/engines/searchSuggestions";
import { DietaryTag, KitchenStation, MenuCategory, MenuItem } from "@/types";

export interface ParsedBulkMenuItem {
  name: string;
  categoryId: string;
  categoryName: string;
  pricePaise: number;
  description: string;
  station: KitchenStation;
  dietaryTags: DietaryTag[];
  prepMinutes: number;
  imageUrl: string;
  hasCustomImage?: boolean;
}

export const COURSE_ORDER_MAP: {
  id: string;
  name: string;
  keywords: RegExp;
  defaultStation: KitchenStation;
  defaultPrep: number;
}[] = [
  {
    id: "cat_tandoor",
    name: "Starters",
    keywords:
      /starter|appetizer|soup|chaat|tikka|kebab|roll|cutlet|manchurian|chilli|crispy|fries|nacho|momos|bruschetta|salad|pakora|papad/i,
    defaultStation: "tandoor",
    defaultPrep: 12,
  },
  {
    id: "cat_mains",
    name: "Main Course",
    keywords:
      /main|curry|masala|dal|kofta|kadai|korma|makhan|palak|paneer butter|shahi|pasta|pizza|burger|noodle|thali|gravy|handi|bhuna|tadka/i,
    defaultStation: "hot_line",
    defaultPrep: 16,
  },
  {
    id: "cat_breads",
    name: "Breads & Rice",
    keywords: /naan|roti|kulcha|paratha|chapati|bhakri|bread|rice|biryani|pulao|khichdi/i,
    defaultStation: "tandoor",
    defaultPrep: 8,
  },
  {
    id: "cat_beverages",
    name: "Beverages",
    keywords:
      /beverage|drink|chai|tea|coffee|lassi|chaas|soda|juice|shake|mocktail|mojito|lemonade|water|buttermilk|cold/i,
    defaultStation: "beverage",
    defaultPrep: 4,
  },
  {
    id: "cat_desserts",
    name: "Desserts",
    keywords:
      /dessert|sweet|gulab|jamun|rasmalai|brownie|cake|tart|ice cream|kulfi|halwa|kheer|tiramisu|pastry|waffle|pudding/i,
    defaultStation: "dessert",
    defaultPrep: 5,
  },
];

function inferCourse(categoryHint: string, dishName: string, categories: MenuCategory[]) {
  const combinedHint = `${categoryHint} ${dishName}`.trim();

  // First try exact category match against existing restaurant categories
  if (categoryHint.trim()) {
    const cleanHint = categoryHint.trim().toLowerCase();
    const matchedExisting = categories.find(
      (c) =>
        c.name.toLowerCase() === cleanHint ||
        c.name.toLowerCase().includes(cleanHint) ||
        cleanHint.includes(c.name.toLowerCase())
    );
    if (matchedExisting) {
      const courseMeta =
        COURSE_ORDER_MAP.find((m) => m.id === matchedExisting.id) || COURSE_ORDER_MAP[1];
      return {
        categoryId: matchedExisting.id,
        categoryName: matchedExisting.name,
        station: courseMeta.defaultStation,
        prepMinutes: courseMeta.defaultPrep,
      };
    }
  }

  for (const course of COURSE_ORDER_MAP) {
    if (course.keywords.test(categoryHint) || course.keywords.test(combinedHint)) {
      const existing = categories.find((c) => c.id === course.id);
      return {
        categoryId: existing?.id || course.id,
        categoryName: existing?.name || course.name,
        station: course.defaultStation,
        prepMinutes: course.defaultPrep,
      };
    }
  }

  // Fallback to Main Course
  const mains = categories.find((c) => c.id === "cat_mains") || categories[1] || categories[0];
  return {
    categoryId: mains?.id || "cat_mains",
    categoryName: mains?.name || "Main Course",
    station: "hot_line" as KitchenStation,
    prepMinutes: 14,
  };
}

export function parseBulkMenuInput(
  rawText: string,
  existingCategories: MenuCategory[]
): ParsedBulkMenuItem[] {
  const trimmed = rawText.trim();
  if (!trimmed) return [];

  // Support JSON array upload [{ name, price, category, description }]
  if (trimmed.startsWith("[")) {
    try {
      const arr = JSON.parse(trimmed) as Array<{
        name?: string;
        price?: number | string;
        category?: string;
        description?: string;
      }>;
      if (Array.isArray(arr)) {
        return arr
          .filter((r) => r && typeof r.name === "string" && r.name.trim().length > 0)
          .map((r) => {
            const name = r.name!.trim();
            const priceNum = Number(String(r.price ?? "250").replace(/[^\d.]/g, "")) || 250;
            const course = inferCourse(r.category || "", name, existingCategories);
            return {
              name,
              categoryId: course.categoryId,
              categoryName: course.categoryName,
              pricePaise: rupeesToPaise(priceNum),
              description: r.description?.trim() || `${course.categoryName} dish freshly prepared.`,
              station: course.station,
              dietaryTags: ["veg"],
              prepMinutes: course.prepMinutes,
              imageUrl: resolveFoodPhotoUrl(name, course.categoryName),
            };
          });
      }
    } catch {
      // Fall through to line/CSV parser
    }
  }

  const lines = trimmed
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const results: ParsedBulkMenuItem[] = [];
  let activeCourseHint = "";

  for (let idx = 0; idx < lines.length; idx++) {
    const line = lines[idx];

    // Skip CSV header row
    if (idx === 0 && /^(category|course)[,;\t]/i.test(line)) {
      continue;
    }

    // Section heading like "## Starters" or "Starters:" with no price
    const headingMatch = line.match(/^#{0,3}\s*([A-Za-z &/+]+):?$/);
    if (headingMatch && !/\d/.test(line)) {
      activeCourseHint = headingMatch[1].trim();
      continue;
    }

    // CSV format: Category, Dish Name, Price[, Description[, ImageURL]]
    if (line.includes(",")) {
      const cols = line.split(",").map((c) => c.replace(/^"|"$/g, "").trim());
      if (cols.length >= 3 && /\d/.test(cols[2])) {
        const catHint = cols[0];
        const name = cols[1];
        const priceNum = parseFloat(cols[2].replace(/[^\d.]/g, "")) || 220;
        const desc = cols[3] || "";
        const customImg = cols[4] && /^https?:\/\//i.test(cols[4]) ? cols[4] : "";
        const course = inferCourse(catHint, name, existingCategories);
        results.push({
          name,
          categoryId: course.categoryId,
          categoryName: course.categoryName,
          pricePaise: rupeesToPaise(priceNum),
          description: desc || `${course.categoryName} favorite made fresh to order.`,
          station: course.station,
          dietaryTags: /jain/i.test(`${name} ${desc}`) ? ["veg", "jain"] : ["veg"],
          prepMinutes: course.prepMinutes,
          imageUrl: customImg || resolveFoodPhotoUrl(name, course.categoryName),
          hasCustomImage: Boolean(customImg),
        });
        continue;
      }
      if (cols.length === 2 && /\d/.test(cols[1])) {
        const name = cols[0];
        const priceNum = parseFloat(cols[1].replace(/[^\d.]/g, "")) || 220;
        const course = inferCourse(activeCourseHint, name, existingCategories);
        results.push({
          name,
          categoryId: course.categoryId,
          categoryName: course.categoryName,
          pricePaise: rupeesToPaise(priceNum),
          description: `${course.categoryName} favorite made fresh to order.`,
          station: course.station,
          dietaryTags: /jain/i.test(name) ? ["veg", "jain"] : ["veg"],
          prepMinutes: course.prepMinutes,
          imageUrl: resolveFoodPhotoUrl(name, course.categoryName),
        });
        continue;
      }
    }

    // Text line: "Category: Dish Name - ₹280" OR "Dish Name - 280" OR "Dish Name 280"
    let catHint = activeCourseHint;
    let body = line;
    const colonIdx = line.indexOf(":");
    if (colonIdx > 0 && colonIdx < 28) {
      catHint = line.slice(0, colonIdx).trim();
      body = line.slice(colonIdx + 1).trim();
    }

    const priceMatch = body.match(/(?:₹|rs\.?|inr)?\s*(\d+(?:\.\d{1,2})?)\s*$/i);
    const priceNum = priceMatch ? parseFloat(priceMatch[1]) : 240;
    const dishName = (priceMatch ? body.slice(0, priceMatch.index) : body)
      .replace(/[-–—|]+\s*$/, "")
      .trim();

    if (!dishName) continue;

    const course = inferCourse(catHint, dishName, existingCategories);
    results.push({
      name: dishName,
      categoryId: course.categoryId,
      categoryName: course.categoryName,
      pricePaise: rupeesToPaise(priceNum),
      description: `${course.categoryName} specialty crafted fresh in our kitchen.`,
      station: course.station,
      dietaryTags: /jain/i.test(dishName) ? ["veg", "jain"] : ["veg"],
      prepMinutes: course.prepMinutes,
      imageUrl: resolveFoodPhotoUrl(dishName, course.categoryName),
    });
  }

  return results;
}

export function toMenuItemsPayload(
  parsed: ParsedBulkMenuItem[],
  restaurantId: string,
  publishImmediately: boolean
): Omit<MenuItem, "id">[] {
  return parsed.map((p) => ({
    restaurantId,
    categoryId: p.categoryId,
    name: p.name,
    description: p.description,
    pricePaise: p.pricePaise,
    imageUrl: p.imageUrl || resolveFoodPhotoUrl(p.name, p.categoryName),
    assetSource: p.hasCustomImage ? "original" : "licensed_stock",
    station: p.station,
    prepMinutes: p.prepMinutes,
    dietaryTags: p.dietaryTags,
    allergens: p.station === "beverage" ? [] : ["dairy"],
    allergenReviewed: publishImmediately,
    variants: [],
    modifierGroups: [],
    isAvailable: true,
    isPublished: publishImmediately,
    tags: [p.categoryName.toLowerCase()],
  }));
}

export const MIXED_UNSORTED_SAMPLE_MENU = `Hot Gulab Jamun (2 pcs) - 120
Saffron Paneer Tikka - 290
Butter Naan - 75
Classic Cold Coffee - 160
Paneer Butter Masala - 350
Steamed Veg Momos - 180
Dal Tadka Fry - 250
Masala Chaas - 90
Jeera Basmati Rice - 190
Crispy Veg Spring Rolls - 220
Sizzling Chocolate Brownie - 240`;

export const FULL_RESTAURANT_MENU_TEMPLATE = `Starters: Crispy Veg Spring Rolls - 220
Starters: Hara Bhara Kebab - 260
Starters: Chilli Paneer Dry - 290
Starters: Sweet Corn Veg Soup - 160
Main Course: Paneer Butter Masala - 350
Main Course: Kadai Paneer - 340
Main Course: Dal Tadka Fry - 250
Main Course: Veg Kolhapuri - 310
Breads & Rice: Butter Tandoori Roti - 45
Breads & Rice: Butter Naan - 75
Breads & Rice: Jeera Basmati Rice - 190
Breads & Rice: Hyderabadi Veg Dum Biryani - 320
Beverages: Masala Chaas - 90
Beverages: Classic Cold Coffee - 160
Beverages: Masala Chai - 60
Desserts: Hot Gulab Jamun (2 pcs) - 120
Desserts: Sizzling Chocolate Brownie - 240`;
