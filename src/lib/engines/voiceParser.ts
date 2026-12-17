/**
 * Engine G: Hinglish & English Voice-to-Cart Parser
 * Resolves spoken text into candidate cart lines requiring explicit preview confirmation.
 */

import { MenuItem } from "@/types";

export interface VoiceParsedLine {
  menuItem: MenuItem;
  quantity: number;
  notes?: string;
  confidence: "exact" | "fuzzy";
}

export interface VoiceParseResult {
  transcript: string;
  lines: VoiceParsedLine[];
  unresolvedSegments: string[];
  requiresClarification: boolean;
}

const HINDI_NUMBER_MAP: Record<string, number> = {
  ek: 1,
  one: 1,
  do: 2,
  two: 2,
  teen: 3,
  three: 3,
  chaar: 4,
  four: 4,
  paanch: 5,
  five: 5,
};

export function parseVoiceOrderTranscript(
  transcript: string,
  menuItems: MenuItem[]
): VoiceParseResult {
  const cleaned = transcript.trim();
  if (!cleaned) {
    return {
      transcript,
      lines: [],
      unresolvedSegments: [],
      requiresClarification: true,
    };
  }

  const lower = cleaned.toLowerCase();
  const noteModifiers: string[] = [];

  if (lower.includes("less spicy") || lower.includes("kam mirch")) {
    noteModifiers.push("Less spicy");
  } else if (lower.includes("extra spicy") || lower.includes("teekha")) {
    noteModifiers.push("Extra spicy");
  }
  if (lower.includes("no onion") || lower.includes("bina pyaz")) {
    noteModifiers.push("No onion");
  }

  const segments = lower
    .split(/\s*(?:,|aur|and|plus)\s*/i)
    .map((s) => s.trim())
    .filter(Boolean);

  const lines: VoiceParsedLine[] = [];
  const unresolvedSegments: string[] = [];

  for (const seg of segments) {
    // Skip pure modifier phrases
    if (
      seg === "less spicy" ||
      seg === "extra spicy" ||
      seg === "add karo" ||
      seg === "karo"
    ) {
      continue;
    }

    let qty = 1;
    const words = seg.split(/\s+/);
    for (const w of words) {
      if (HINDI_NUMBER_MAP[w] !== undefined) {
        qty = HINDI_NUMBER_MAP[w];
        break;
      }
      const num = parseInt(w, 10);
      if (!isNaN(num) && num > 0 && num <= 20) {
        qty = num;
        break;
      }
    }

    const sanitizedSeg = seg
      .replace(/\b(ek|do|teen|chaar|paanch|one|two|three|four|five|add|karo|please|less spicy|extra spicy|\d+)\b/g, "")
      .trim();

    if (!sanitizedSeg) continue;

    const matched = menuItems.find(
      (item) =>
        item.isAvailable &&
        item.isPublished &&
        (item.name.toLowerCase().includes(sanitizedSeg) ||
          sanitizedSeg.includes(item.name.toLowerCase()))
    );

    if (matched) {
      lines.push({
        menuItem: matched,
        quantity: qty,
        notes: noteModifiers.length > 0 ? noteModifiers.join(", ") : undefined,
        confidence:
          matched.name.toLowerCase() === sanitizedSeg ? "exact" : "fuzzy",
      });
    } else {
      unresolvedSegments.push(sanitizedSeg);
    }
  }

  return {
    transcript,
    lines,
    unresolvedSegments,
    requiresClarification: unresolvedSegments.length > 0 || lines.length === 0,
  };
}
