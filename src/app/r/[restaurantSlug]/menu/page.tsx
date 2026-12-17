"use client";

import React, { useState } from "react";
import Link from "next/link";
import { GuestShell } from "@/components/layout/GuestShell";
import { Badge, Button, Card, Dialog, Input, Tabs, useToast } from "@/components/ui";
import { useWorkspace } from "@/services/demo/WorkspaceContext";
import { formatPaise } from "@/lib/money/paise";
import {
  parseCravingPrompt,
  recommendDishesForCraving,
} from "@/lib/engines/cravingConcierge";
import { parseVoiceOrderTranscript } from "@/lib/engines/voiceParser";
import { DietaryTag } from "@/types";
import {
  AlertCircle,
  Film,
  Mic,
  Plus,
  Search,
  Sparkles,
  Users,
} from "lucide-react";

export default function GuestMenuPage({
  params,
}: {
  params: { restaurantSlug: string };
}) {
  const { showToast } = useToast();
  const { categories, menuItems, addToCart } = useWorkspace();

  const [viewMode, setViewMode] = useState("menu");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCat, setSelectedCat] = useState<string>("all");
  const [dietaryFilter, setDietaryFilter] = useState<DietaryTag | null>(null);
  const [under400, setUnder400] = useState(false);

  // Voice & Craving Assistant Modal
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [voiceTranscript, setVoiceTranscript] = useState(
    "Ek paneer tikka aur do garlic naan add karo, less spicy"
  );
  const [cravingText, setCravingText] = useState("Spicy veg under ₹400");
  const [micConsentGranted, setMicConsentGranted] = useState(false);

  // Group Swipe State (Conflict-aware)
  const [groupDietaryA, setGroupDietaryA] = useState<DietaryTag>("veg");
  const [groupDietaryB, setGroupDietaryB] = useState<DietaryTag>("jain");

  const publishedMenu = menuItems.filter(
    (m) => m.isPublished && m.allergenReviewed
  );

  const filteredItems = publishedMenu.filter((item) => {
    if (selectedCat !== "all" && item.categoryId !== selectedCat) return false;
    if (dietaryFilter && !item.dietaryTags.includes(dietaryFilter)) return false;
    if (under400 && item.pricePaise > 40000) return false;
    if (
      searchQuery.trim() &&
      !`${item.name} ${item.description}`
        .toLowerCase()
        .includes(searchQuery.toLowerCase())
    ) {
      return false;
    }
    return true;
  });

  const voicePreview = parseVoiceOrderTranscript(voiceTranscript, publishedMenu);
  const cravingRecs = recommendDishesForCraving(
    publishedMenu,
    parseCravingPrompt(cravingText)
  );

  // Conflict-aware Group Swipe match
  const groupMatched = publishedMenu.filter(
    (m) =>
      m.isAvailable &&
      m.dietaryTags.includes(groupDietaryA) &&
      m.dietaryTags.includes(groupDietaryB)
  );
  const hasGroupConflict = groupDietaryA !== groupDietaryB && groupMatched.length < publishedMenu.length;

  const handleQuickAdd = (item: typeof publishedMenu[0]) => {
    if (!item.isAvailable) return;
    addToCart({
      id: `ci_${Date.now()}_${item.id}`,
      menuItem: item,
      unitPricePaise: item.pricePaise,
      quantity: 1,
      modifiers: [],
    });
    showToast(`Added ${item.name} to cart.`, "success");
  };

  return (
    <GuestShell
      restaurantSlug={params.restaurantSlug}
      onOpenAssistant={() => setAssistantOpen(true)}
    >
      {/* Top Mode Switcher: Menu / Reels / Group Swipe */}
      <Tabs
        variant="pill"
        tabs={[
          { id: "menu", label: "Standard Menu" },
          { id: "reels", label: "Reel-to-Table", icon: <Film className="w-3.5 h-3.5" /> },
          { id: "group", label: "Group Swipe", icon: <Users className="w-3.5 h-3.5" /> },
        ]}
        activeTab={viewMode}
        onChange={setViewMode}
        className="border-b-0 pb-1"
      />

      {viewMode === "menu" && (
        <div className="space-y-5">
          {/* Search & Verified Filters */}
          <div className="space-y-3">
            <Input
              placeholder="Search dishes, ingredients, or flavors..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              leftElement={<Search className="w-4 h-4" />}
            />

            <div className="flex flex-wrap items-center gap-2">
              {(
                [
                  { id: "veg", label: "Pure Veg" },
                  { id: "jain", label: "Jain" },
                  { id: "gluten_free", label: "Gluten-Free" },
                  { id: "eggless", label: "Eggless" },
                ] as { id: DietaryTag; label: string }[]
              ).map((tag) => (
                <button
                  key={tag.id}
                  type="button"
                  onClick={() =>
                    setDietaryFilter(dietaryFilter === tag.id ? null : tag.id)
                  }
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
                    dietaryFilter === tag.id
                      ? "bg-burgundy text-white border-burgundy"
                      : "bg-white text-mainText border-tpBorder hover:border-burgundy"
                  }`}
                >
                  {tag.label}
                </button>
              ))}

              <button
                type="button"
                onClick={() => setUnder400(!under400)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
                  under400
                    ? "bg-burgundy text-white border-burgundy"
                    : "bg-white text-mainText border-tpBorder hover:border-burgundy"
                }`}
              >
                Under ₹400
              </button>
            </div>

            {/* Category Pills */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              <button
                type="button"
                onClick={() => setSelectedCat("all")}
                className={`px-3.5 py-1.5 rounded-tp text-xs font-semibold whitespace-nowrap ${
                  selectedCat === "all"
                    ? "bg-darkSurface text-white"
                    : "bg-canvas-subtle text-mainText-muted hover:text-mainText"
                }`}
              >
                All Categories
              </button>
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCat(cat.id)}
                  className={`px-3.5 py-1.5 rounded-tp text-xs font-semibold whitespace-nowrap ${
                    selectedCat === cat.id
                      ? "bg-darkSurface text-white"
                      : "bg-canvas-subtle text-mainText-muted hover:text-mainText"
                  }`}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          </div>

          {/* Dish Cards */}
          <div className="space-y-4">
            {filteredItems.map((item) => (
              <Card
                key={item.id}
                padding="sm"
                className="flex items-stretch justify-between gap-4 hover:border-burgundy/40 transition-colors"
              >
                <div className="flex-1 flex flex-col justify-between space-y-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-1.5 mb-1">
                      {item.dietaryTags.map((dt) => (
                        <Badge key={dt} variant="success" size="sm">
                          {dt.replace("_", "-")}
                        </Badge>
                      ))}
                      <span className="text-[11px] text-mainText-muted">
                        • ~{item.prepMinutes}m
                      </span>
                    </div>
                    <Link
                      href={`/r/${params.restaurantSlug}/item/${item.id}`}
                      className="font-serif font-bold text-lg text-mainText hover:text-burgundy block"
                    >
                      {item.name}
                    </Link>
                    <p className="text-xs text-mainText-muted line-clamp-2 mt-0.5">
                      {item.description}
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-1">
                    <span className="font-mono font-bold text-base text-burgundy">
                      {formatPaise(item.pricePaise)}
                    </span>
                    <div className="flex items-center gap-2">
                      <Link
                        href={`/r/${params.restaurantSlug}/item/${item.id}`}
                        className="text-xs font-semibold text-mainText-muted hover:text-burgundy"
                      >
                        Customize
                      </Link>
                      <Button
                        size="sm"
                        disabled={!item.isAvailable}
                        onClick={() => handleQuickAdd(item)}
                        leftIcon={<Plus className="w-3.5 h-3.5" />}
                      >
                        {item.isAvailable ? "Add" : "Sold Out"}
                      </Button>
                    </div>
                  </div>
                </div>

                {item.imageUrl && (
                  <Link
                    href={`/r/${params.restaurantSlug}/item/${item.id}`}
                    className="w-28 sm:w-32 h-28 sm:h-32 rounded-tp overflow-hidden flex-shrink-0 bg-roseSurface"
                  >
                    <img
                      src={item.imageUrl}
                      alt={item.name}
                      className="w-full h-full object-cover"
                    />
                  </Link>
                )}
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* REEL-TO-TABLE DISCOVERY */}
      {viewMode === "reels" && (
        <div className="space-y-4">
          <div className="p-3 rounded-tp bg-canvas-subtle border border-tpBorder text-xs text-mainText-muted">
            Vertical dish discovery linked directly to live menu availability and prices. Autoplay audio is strictly disabled.
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {publishedMenu
              .filter((m) => m.imageUrl)
              .map((item) => (
                <Card key={item.id} padding="none" className="overflow-hidden relative">
                  <div className="h-72 bg-darkSurface relative">
                    <img
                      src={item.reelPosterUrl || item.imageUrl}
                      alt={item.name}
                      className="w-full h-full object-cover opacity-90"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-darkSurface via-transparent to-transparent" />
                    <div className="absolute top-3 left-3">
                      <Badge variant="demo" size="sm">Muted Reel Poster</Badge>
                    </div>
                    <div className="absolute bottom-3 left-3 right-3 text-white space-y-2">
                      <div className="flex items-center justify-between">
                        <h3 className="font-serif font-bold text-lg">{item.name}</h3>
                        <span className="font-mono font-bold text-champagne-light">
                          {formatPaise(item.pricePaise)}
                        </span>
                      </div>
                      <Button
                        size="sm"
                        className="w-full"
                        disabled={!item.isAvailable}
                        onClick={() => handleQuickAdd(item)}
                      >
                        {item.isAvailable ? "Add from Reel" : "Sold Out"}
                      </Button>
                    </div>
                  </div>
                </Card>
              ))}
          </div>
        </div>
      )}

      {/* GROUP SWIPE (Conflict-aware) */}
      {viewMode === "group" && (
        <Card padding="md" className="space-y-5">
          <div className="space-y-1">
            <h2 className="font-serif text-xl font-bold text-mainText">
              Group Dining Preference Matcher
            </h2>
            <p className="text-xs text-mainText-muted">
              Combines table dietary constraints honestly—never claiming &ldquo;100% match&rdquo; when constraints restrict options.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="p-3 rounded bg-canvas-subtle border border-tpBorder space-y-1">
              <span className="font-semibold text-mainText block">Diner 1 Constraint</span>
              <select
                value={groupDietaryA}
                onChange={(e) => setGroupDietaryA(e.target.value as DietaryTag)}
                className="w-full bg-white border border-tpBorder rounded p-1.5"
              >
                <option value="veg">Vegetarian</option>
                <option value="jain">Jain</option>
                <option value="gluten_free">Gluten-Free</option>
              </select>
            </div>
            <div className="p-3 rounded bg-canvas-subtle border border-tpBorder space-y-1">
              <span className="font-semibold text-mainText block">Diner 2 Constraint</span>
              <select
                value={groupDietaryB}
                onChange={(e) => setGroupDietaryB(e.target.value as DietaryTag)}
                className="w-full bg-white border border-tpBorder rounded p-1.5"
              >
                <option value="jain">Jain</option>
                <option value="veg">Vegetarian</option>
                <option value="gluten_free">Gluten-Free</option>
              </select>
            </div>
          </div>

          {hasGroupConflict && (
            <div className="p-3 rounded bg-amber-50 border border-amber-200 text-xs text-amber-950 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-amber-700 flex-shrink-0 mt-0.5" />
              <span>
                Constraints differ ({groupDietaryA} + {groupDietaryB}). Showing {groupMatched.length} compatible shared dish(es) only.
              </span>
            </div>
          )}

          <div className="space-y-2">
            {groupMatched.map((item) => (
              <div
                key={item.id}
                className="p-3 rounded border border-tpBorder flex items-center justify-between text-sm"
              >
                <div>
                  <span className="font-semibold text-mainText block">{item.name}</span>
                  <span className="text-xs text-mainText-muted">
                    {formatPaise(item.pricePaise)}
                  </span>
                </div>
                <Button size="sm" onClick={() => handleQuickAdd(item)}>
                  Add Shared
                </Button>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Voice & Craving Concierge Modal */}
      <Dialog
        isOpen={assistantOpen}
        onClose={() => setAssistantOpen(false)}
        title="Voice Assistant & Craving Concierge"
        description="Speak or type in Hinglish/English. Always previewed before adding to cart."
        maxWidth="lg"
      >
        <div className="space-y-6">
          {/* Hinglish Voice-to-Cart */}
          <div className="space-y-3 p-4 rounded-tp bg-canvas-subtle border border-tpBorder">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-burgundy flex items-center gap-1.5">
                <Mic className="w-4 h-4" />
                Hinglish Voice-to-Cart (Text Fallback Ready)
              </span>
              <button
                type="button"
                onClick={() => setMicConsentGranted(!micConsentGranted)}
                className="text-[11px] font-semibold text-burgundy underline"
              >
                {micConsentGranted ? "Mic Consent Active" : "Grant Mic Consent"}
              </button>
            </div>

            <Input
              label="Transcript / Type Order"
              value={voiceTranscript}
              onChange={(e) => setVoiceTranscript(e.target.value)}
              helperText="Example: 'Ek paneer tikka aur do garlic naan add karo, less spicy'"
            />

            <div className="space-y-2">
              <span className="text-xs font-semibold text-mainText block">
                Exact Cart Preview:
              </span>
              {voicePreview.lines.length === 0 ? (
                <p className="text-xs text-mainText-muted">No matching dishes resolved yet.</p>
              ) : (
                <div className="space-y-1.5">
                  {voicePreview.lines.map((l, idx) => (
                    <div
                      key={idx}
                      className="p-2 rounded bg-white border border-tpBorder flex items-center justify-between text-xs"
                    >
                      <span>
                        <strong>{l.quantity}x</strong> {l.menuItem.name}{" "}
                        {l.notes && <em className="text-mainText-muted">({l.notes})</em>}
                      </span>
                      <span className="font-mono font-bold text-burgundy">
                        {formatPaise(l.menuItem.pricePaise * l.quantity)}
                      </span>
                    </div>
                  ))}
                  <Button
                    size="sm"
                    className="w-full mt-2"
                    onClick={() => {
                      voicePreview.lines.forEach((l) =>
                        addToCart({
                          id: `ci_voice_${Date.now()}_${l.menuItem.id}`,
                          menuItem: l.menuItem,
                          unitPricePaise: l.menuItem.pricePaise,
                          quantity: l.quantity,
                          modifiers: [],
                          notes: l.notes,
                        })
                      );
                      setAssistantOpen(false);
                      showToast("Confirmed voice preview items added to cart.", "success");
                    }}
                  >
                    Confirm &amp; Add Previewed Items to Cart
                  </Button>
                </div>
              )}
            </div>
          </div>

          {/* Craving Concierge */}
          <div className="space-y-3">
            <span className="text-xs font-bold uppercase tracking-wider text-burgundy flex items-center gap-1.5">
              <Sparkles className="w-4 h-4" />
              Craving Concierge
            </span>
            <Input
              placeholder="e.g. Spicy veg under ₹400 or Jain options"
              value={cravingText}
              onChange={(e) => setCravingText(e.target.value)}
            />
            <div className="space-y-2">
              {cravingRecs.map((rec) => (
                <div
                  key={rec.item.id}
                  className="p-2.5 rounded bg-white border border-tpBorder flex items-center justify-between text-xs"
                >
                  <div>
                    <span className="font-bold text-mainText block">{rec.item.name}</span>
                    <span className="text-[11px] text-mainText-muted">
                      {formatPaise(rec.item.pricePaise)} • {rec.matchReasons.join(" • ")}
                    </span>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      handleQuickAdd(rec.item);
                    }}
                  >
                    Add
                  </Button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </Dialog>
    </GuestShell>
  );
}
