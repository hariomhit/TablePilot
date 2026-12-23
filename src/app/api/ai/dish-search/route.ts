/**
 * TablePilot Server-Side Gemini AI Food Search API Route
 * POST /api/ai/dish-search
 *
 * Uses GEMINI_API_KEY (server-only) when configured to discover & recommend ANY food dish
 * matching the guest's search or craving query, paired with verified dish photos.
 * When GEMINI_API_KEY is absent, honestly reports "requires_credentials" alongside
 * deterministic catalog matches without fabricating live AI responses.
 */

import { NextRequest, NextResponse } from "next/server";
import {
  getGoogleStyleSearchSuggestions,
  resolveFoodPhotoUrl,
  SuggestedNewDish,
} from "@/lib/engines/searchSuggestions";
import { KitchenStation, MenuItem } from "@/types";

export const runtime = "nodejs";

interface GeminiDishRaw {
  name: string;
  categoryLabel?: string;
  description?: string;
  priceRupees?: number;
  station?: KitchenStation;
  isJainFriendly?: boolean;
}

const VALID_CATEGORIES = new Set<SuggestedNewDish["categoryLabel"]>([
  "Starters",
  "Main Course",
  "Breads & Rice",
  "Beverages",
  "Desserts",
]);

const VALID_STATIONS = new Set<KitchenStation>([
  "tandoor",
  "hot_line",
  "oven",
  "grill",
  "cold",
  "dessert",
  "beverage",
]);

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      query?: string;
      menuItems?: MenuItem[];
    };

    const rawQuery = (body.query || "").trim();
    const activeMenu = Array.isArray(body.menuItems) ? body.menuItems : [];

    if (!rawQuery) {
      const local = getGoogleStyleSearchSuggestions("", activeMenu);
      return NextResponse.json({
        source: process.env.GEMINI_API_KEY ? "gemini_ready" : "requires_credentials",
        dishes: local.newItemSuggestions,
      });
    }

    const geminiKey = process.env.GEMINI_API_KEY?.trim();
    const localSuggestions = getGoogleStyleSearchSuggestions(rawQuery, activeMenu);

    if (!geminiKey) {
      return NextResponse.json({
        source: "requires_credentials",
        message:
          "GEMINI_API_KEY is not configured on the server; returning instant catalog dish suggestions.",
        dishes: localSuggestions.newItemSuggestions,
      });
    }

    // Call Google Gemini API with structured JSON output
    const prompt = `You are TablePilot's culinary food-search assistant for an Indian & multi-cuisine restaurant.
A dining guest searched: "${rawQuery}".
Return a JSON array of up to 5 real food or beverage dishes matching what the guest searched for (in English, Hindi, or Hinglish).
If the guest named a specific dish (like "Kaju Katli", "Masala Dosa", "Momos", "Butter Chicken", "Cold Coffee"), include that exact dish first plus 2-3 closely related items across Starters / Main Course / Breads & Rice / Beverages / Desserts.
Each element in the JSON array MUST have strictly these fields:
- "name": string (dish title)
- "categoryLabel": one of "Starters" | "Main Course" | "Breads & Rice" | "Beverages" | "Desserts"
- "description": string (1 appetizing sentence, max 18 words)
- "priceRupees": integer (realistic Indian restaurant price between 40 and 850)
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
            temperature: 0.4,
          },
        }),
      }
    );

    if (!geminiRes.ok) {
      return NextResponse.json({
        source: "gemini_error_fallback",
        message: `Gemini API returned HTTP ${geminiRes.status}; showing catalog suggestions.`,
        dishes: localSuggestions.newItemSuggestions,
      });
    }

    const geminiData = (await geminiRes.json()) as {
      candidates?: Array<{
        content?: { parts?: Array<{ text?: string }> };
      }>;
    };

    const rawText = geminiData.candidates?.[0]?.content?.parts?.[0]?.text || "[]";
    let parsed: GeminiDishRaw[] = [];
    try {
      const jsonVal = JSON.parse(rawText);
      if (Array.isArray(jsonVal)) {
        parsed = jsonVal as GeminiDishRaw[];
      }
    } catch {
      parsed = [];
    }

    const normalized: SuggestedNewDish[] = parsed
      .filter((d) => d && typeof d.name === "string" && d.name.trim().length > 0)
      .slice(0, 5)
      .map((d) => {
        const cleanName = d.name.trim();
        const cat: SuggestedNewDish["categoryLabel"] = VALID_CATEGORIES.has(
          d.categoryLabel as SuggestedNewDish["categoryLabel"]
        )
          ? (d.categoryLabel as SuggestedNewDish["categoryLabel"])
          : "Main Course";
        const station: KitchenStation = VALID_STATIONS.has(d.station as KitchenStation)
          ? (d.station as KitchenStation)
          : cat === "Beverages"
          ? "beverage"
          : cat === "Desserts"
          ? "dessert"
          : "hot_line";
        const rupees = Math.min(2000, Math.max(30, Math.round(Number(d.priceRupees) || 220)));

        return {
          name: cleanName,
          categoryLabel: cat,
          description:
            d.description?.trim() || `${cat} specialty freshly prepared on request.`,
          pricePaise: rupees * 100,
          station,
          imageUrl: resolveFoodPhotoUrl(cleanName, cat),
          dietaryTags: d.isJainFriendly ? ["veg", "jain"] : ["veg"],
          keywords: [cleanName.toLowerCase(), cat.toLowerCase()],
        };
      });

    return NextResponse.json({
      source: "gemini_live",
      dishes: normalized.length > 0 ? normalized : localSuggestions.newItemSuggestions,
    });
  } catch (err) {
    console.warn("[TablePilot Dish Search Error]:", err);
    return NextResponse.json(
      { source: "error", message: "Search request failed.", dishes: [] },
      { status: 500 }
    );
  }
}
