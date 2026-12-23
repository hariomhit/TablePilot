/**
 * TablePilot Server-Side Gemini AI Menu Classifier & Photo Assigner
 * POST /api/ai/classify-menu
 *
 * Takes any messy or uncategorized menu text/CSV and:
 * 1. Sorts every dish accurately into Starters -> Main Course -> Breads & Rice -> Beverages -> Desserts.
 * 2. Assigns verified dish photos automatically whenever an item lacks an uploaded image.
 * Uses GEMINI_API_KEY (server-only) when configured; otherwise returns smart deterministic classification
 * honestly labeled without fabricating live Gemini responses.
 */

import { NextRequest, NextResponse } from "next/server";
import {
  COURSE_ORDER_MAP,
  parseBulkMenuInput,
  ParsedBulkMenuItem,
} from "@/lib/engines/menuBulkParser";
import { resolveFoodPhotoUrl } from "@/lib/engines/searchSuggestions";
import { DietaryTag, KitchenStation, MenuCategory } from "@/types";

export const runtime = "nodejs";

interface GeminiMenuRaw {
  name: string;
  categoryName?: string;
  description?: string;
  priceRupees?: number;
  station?: KitchenStation;
  isJainFriendly?: boolean;
}

const VALID_STATIONS = new Set<KitchenStation>([
  "tandoor",
  "hot_line",
  "oven",
  "grill",
  "cold",
  "dessert",
  "beverage",
]);

function mapCourseCategory(
  courseName: string | undefined,
  existingCategories: MenuCategory[]
): { categoryId: string; categoryName: string; order: number } {
  const normalized = (courseName || "").trim().toLowerCase();
  const matchedOrder =
    COURSE_ORDER_MAP.find(
      (c) =>
        normalized.includes(c.name.toLowerCase()) ||
        (normalized.includes("starter") && c.id === "cat_tandoor") ||
        (normalized.includes("main") && c.id === "cat_mains") ||
        ((normalized.includes("bread") || normalized.includes("rice")) &&
          c.id === "cat_breads") ||
        (normalized.includes("beverage") && c.id === "cat_beverages") ||
        (normalized.includes("dessert") && c.id === "cat_desserts")
    ) || COURSE_ORDER_MAP[1];

  const existing = existingCategories.find((c) => c.id === matchedOrder.id);
  const sortOrder = COURSE_ORDER_MAP.findIndex((c) => c.id === matchedOrder.id);

  return {
    categoryId: existing?.id || matchedOrder.id,
    categoryName: existing?.name || matchedOrder.name,
    order: sortOrder === -1 ? 1 : sortOrder,
  };
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      rawText?: string;
      categories?: MenuCategory[];
    };

    const rawText = (body.rawText || "").trim();
    const existingCategories = Array.isArray(body.categories) ? body.categories : [];

    if (!rawText) {
      return NextResponse.json({
        source: "empty",
        items: [],
      });
    }

    const fallbackItems = parseBulkMenuInput(rawText, existingCategories).sort(
      (a, b) => {
        const orderA = COURSE_ORDER_MAP.findIndex((c) => c.id === a.categoryId);
        const orderB = COURSE_ORDER_MAP.findIndex((c) => c.id === b.categoryId);
        return (orderA === -1 ? 99 : orderA) - (orderB === -1 ? 99 : orderB);
      }
    );

    const geminiKey = process.env.GEMINI_API_KEY?.trim();
    if (!geminiKey) {
      return NextResponse.json({
        source: "requires_credentials",
        message:
          "GEMINI_API_KEY not configured on server; sorted into courses & assigned dish photos using Smart Sorter.",
        items: fallbackItems,
      });
    }

    const prompt = `You are TablePilot's AI Menu Organizer for restaurants.
Below is a raw restaurant menu upload where items may be mixed up or missing categories and descriptions:
---
${rawText.slice(0, 6000)}
---
Extract EVERY single dish/drink item and organize them sorted in dining order:
1. "Starters" (soups, snacks, appetizers, chaat, tikka, momos, kebabs, rolls, fries)
2. "Main Course" (curries, gravies, dal, pasta, pizza, burgers, noodles, thalis)
3. "Breads & Rice" (roti, naan, kulcha, paratha, rice, biryani, pulao)
4. "Beverages" (chai, coffee, lassi, chaas, soda, mocktails, juices, shakes)
5. "Desserts" (gulab jamun, brownie, ice cream, cake, rasmalai, sweets)

Return STRICTLY a JSON array where each element has:
- "name": string (clean formatted dish name)
- "categoryName": strictly one of "Starters" | "Main Course" | "Breads & Rice" | "Beverages" | "Desserts"
- "description": string (appetizing 1-sentence description, max 16 words)
- "priceRupees": integer (price extracted from input, or realistic Indian restaurant price if absent)
- "station": one of "tandoor" | "hot_line" | "oven" | "grill" | "cold" | "dessert" | "beverage"
- "isJainFriendly": boolean`;

    const geminiRes = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(
        geminiKey
      )}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            responseMimeType: "application/json",
            temperature: 0.2,
          },
        }),
      }
    );

    if (!geminiRes.ok) {
      return NextResponse.json({
        source: "gemini_error_fallback",
        items: fallbackItems,
      });
    }

    const geminiData = (await geminiRes.json()) as {
      candidates?: Array<{
        content?: { parts?: Array<{ text?: string }> };
      }>;
    };
    const jsonStr = geminiData.candidates?.[0]?.content?.parts?.[0]?.text || "[]";

    let parsed: GeminiMenuRaw[] = [];
    try {
      const val = JSON.parse(jsonStr);
      if (Array.isArray(val)) parsed = val as GeminiMenuRaw[];
    } catch {
      parsed = [];
    }

    if (parsed.length === 0) {
      return NextResponse.json({
        source: "gemini_parse_fallback",
        items: fallbackItems,
      });
    }

    const enriched: Array<ParsedBulkMenuItem & { sortIdx: number }> = parsed
      .filter((d) => d && typeof d.name === "string" && d.name.trim().length > 0)
      .map((d) => {
        const cleanName = d.name.trim();
        const mapped = mapCourseCategory(d.categoryName, existingCategories);
        const station: KitchenStation = VALID_STATIONS.has(d.station as KitchenStation)
          ? (d.station as KitchenStation)
          : mapped.categoryId === "cat_beverages"
          ? "beverage"
          : mapped.categoryId === "cat_desserts"
          ? "dessert"
          : "hot_line";
        const rupees = Math.min(5000, Math.max(20, Math.round(Number(d.priceRupees) || 240)));

        return {
          name: cleanName,
          categoryId: mapped.categoryId,
          categoryName: mapped.categoryName,
          pricePaise: rupees * 100,
          description:
            d.description?.trim() || `${mapped.categoryName} dish freshly prepared.`,
          station,
          dietaryTags: (d.isJainFriendly ? ["veg", "jain"] : ["veg"]) as DietaryTag[],
          prepMinutes: station === "beverage" ? 4 : station === "dessert" ? 5 : 14,
          imageUrl: resolveFoodPhotoUrl(cleanName, mapped.categoryName),
          sortIdx: mapped.order,
        };
      })
      .sort((a, b) => a.sortIdx - b.sortIdx);

    return NextResponse.json({
      source: "gemini_live",
      items: enriched.map(({ sortIdx: _sortIdx, ...rest }) => rest),
    });
  } catch (err) {
    console.warn("[TablePilot Classify Menu Error]:", err);
    return NextResponse.json(
      { source: "error", message: "Could not classify menu.", items: [] },
      { status: 500 }
    );
  }
}
