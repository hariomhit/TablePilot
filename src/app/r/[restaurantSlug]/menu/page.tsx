"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { GuestShell } from "@/components/layout/GuestShell";
import {
  Badge,
  Button,
  Card,
  Checkbox,
  Dialog,
  Input,
  Tabs,
  useToast,
} from "@/components/ui";
import { useWorkspace } from "@/services/demo/WorkspaceContext";
import { formatPaise, sumPaise } from "@/lib/money/paise";
import {
  parseCravingPrompt,
  recommendDishesForCraving,
} from "@/lib/engines/cravingConcierge";
import { parseVoiceOrderTranscript } from "@/lib/engines/voiceParser";
import {
  getGoogleStyleSearchSuggestions,
  resolveFoodPhotoUrl,
  SuggestedNewDish,
  TRENDING_SEARCH_TERMS,
} from "@/lib/engines/searchSuggestions";
import { DietaryTag, MenuItem } from "@/types";
import {
  AlertCircle,
  Film,
  Flame,
  Lock,
  Mic,
  Plus,
  Search,
  Sparkles,
  ThumbsDown,
  ThumbsUp,
  Unlock,
  Users,
  Zap,
} from "lucide-react";

type QuickFilterType = "veg" | "jain" | "high_protein" | "fast_prep";

const SECRET_UNLOCK_THRESHOLD_PAISE = 49900; // ₹499

export default function GuestMenuPage({
  params,
}: {
  params: { restaurantSlug: string };
}) {
  const { showToast } = useToast();
  const {
    categories,
    menuItems,
    cart,
    addToCart,
    addCustomCartItem,
  } = useWorkspace();

  const [viewMode, setViewMode] = useState("menu");
  const [searchQuery, setSearchQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [customNewPrice, setCustomNewPrice] = useState<number>(25000);
  const [aiDishes, setAiDishes] = useState<SuggestedNewDish[]>([]);
  const [aiSource, setAiSource] = useState<string | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [selectedCat, setSelectedCat] = useState<string>("all");
  const [activeFilter, setActiveFilter] = useState<QuickFilterType | null>(null);

  // Quick Customizer Modal for Spice Level + Jain Prep
  const [customizingItem, setCustomizingItem] = useState<MenuItem | null>(null);
  const [spiceLevel, setSpiceLevel] = useState<"Mild" | "Medium" | "Spicy">("Medium");
  const [jainPrep, setJainPrep] = useState(false);

  // Quick Swipe Deck Index
  const [swipeIndex, setSwipeIndex] = useState(0);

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

  const regularMenu = publishedMenu.filter((m) => !m.isChefSecret);
  const secretMenu = publishedMenu.filter((m) => m.isChefSecret);

  const cartSubtotalPaise = sumPaise(
    cart.map((c) => {
      const modSum = sumPaise(c.modifiers.map((m) => m.pricePaise));
      return (c.unitPricePaise + modSum) * c.quantity;
    })
  );
  const secretUnlocked = cartSubtotalPaise >= SECRET_UNLOCK_THRESHOLD_PAISE;
  const remainingForSecret = Math.max(0, SECRET_UNLOCK_THRESHOLD_PAISE - cartSubtotalPaise);

  const filteredItems = regularMenu.filter((item) => {
    if (selectedCat !== "all" && item.categoryId !== selectedCat) return false;
    if (activeFilter === "veg" && !item.dietaryTags.includes("veg")) return false;
    if (activeFilter === "jain" && !item.dietaryTags.includes("jain")) return false;
    if (activeFilter === "high_protein" && !item.isHighProtein) return false;
    if (activeFilter === "fast_prep" && item.prepMinutes > 10) return false;
    if (
      searchQuery.trim() &&
      !`${item.name} ${item.description} ${(item.tags || []).join(" ")}`
        .toLowerCase()
        .includes(searchQuery.toLowerCase())
    ) {
      return false;
    }
    return true;
  });

  const exactSearchMatch = regularMenu.some(
    (i) => i.name.toLowerCase() === searchQuery.trim().toLowerCase()
  );
  const showCustomAddButton =
    searchQuery.trim().length >= 2 && !exactSearchMatch;

  const sortedCategories = [...categories].sort((a, b) => a.sortOrder - b.sortOrder);
  const googleSuggestions = getGoogleStyleSearchSuggestions(searchQuery, regularMenu);

  const runGeminiDishSearch = async (queryText: string) => {
    const clean = queryText.trim();
    if (clean.length < 2) {
      setAiDishes([]);
      setAiSource(null);
      return;
    }
    setAiLoading(true);
    try {
      const res = await fetch("/api/ai/dish-search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          query: clean,
          menuItems: regularMenu.map((m) => ({
            id: m.id,
            name: m.name,
            categoryId: m.categoryId,
            pricePaise: m.pricePaise,
          })),
        }),
      });
      if (!res.ok) return;
      const data = (await res.json()) as {
        source?: string;
        dishes?: SuggestedNewDish[];
      };
      setAiSource(data.source || null);
      setAiDishes(Array.isArray(data.dishes) ? data.dishes : []);
    } catch {
      // Fallback safely to deterministic local catalog
    } finally {
      setAiLoading(false);
    }
  };

  useEffect(() => {
    const clean = searchQuery.trim();
    if (clean.length < 2) {
      setAiDishes([]);
      setAiSource(null);
      return;
    }
    const timer = setTimeout(() => {
      void runGeminiDishSearch(clean);
    }, 350);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchQuery]);

  const combinedNewSuggestions: SuggestedNewDish[] =
    aiDishes.length > 0 ? aiDishes : googleSuggestions.newItemSuggestions;

  const voicePreview = parseVoiceOrderTranscript(voiceTranscript, regularMenu);
  const cravingRecs = recommendDishesForCraving(
    regularMenu,
    parseCravingPrompt(cravingText)
  );

  // Conflict-aware Group Swipe match
  const groupMatched = regularMenu.filter(
    (m) =>
      m.isAvailable &&
      m.dietaryTags.includes(groupDietaryA) &&
      m.dietaryTags.includes(groupDietaryB)
  );
  const hasGroupConflict =
    groupDietaryA !== groupDietaryB && groupMatched.length < regularMenu.length;

  const handleQuickAdd = (item: MenuItem, customNote?: string) => {
    if (!item.isAvailable) return;
    addToCart({
      id: `ci_${Date.now()}_${item.id}`,
      menuItem: item,
      unitPricePaise: item.pricePaise,
      quantity: 1,
      modifiers: [],
      notes: customNote,
    });
    showToast(`Added ${item.name} to shared table cart.`, "success");
  };

  const openCustomizer = (item: MenuItem) => {
    setCustomizingItem(item);
    setSpiceLevel("Medium");
    setJainPrep(item.dietaryTags.includes("jain"));
  };

  const confirmCustomAdd = () => {
    if (!customizingItem) return;
    const parts = [`Spice: ${spiceLevel}`];
    if (jainPrep) parts.push("Jain Prep (No Onion/Garlic)");
    handleQuickAdd(customizingItem, parts.join(" • "));
    setCustomizingItem(null);
  };

  const swipeDeck = regularMenu.filter((m) => m.isAvailable);
  const currentSwipeCard = swipeDeck[swipeIndex % Math.max(1, swipeDeck.length)];

  const handleSwipeDecision = (decision: "add" | "skip") => {
    if (!currentSwipeCard) return;
    if (decision === "add") {
      handleQuickAdd(currentSwipeCard);
    } else {
      showToast(`Skipped ${currentSwipeCard.name}`, "info");
    }
    setSwipeIndex((i) => i + 1);
  };

  return (
    <GuestShell
      restaurantSlug={params.restaurantSlug}
      onOpenAssistant={() => setAssistantOpen(true)}
    >
      {/* Top Mode Switcher: Menu / Quick Swipe / Reels / Group */}
      <Tabs
        variant="pill"
        tabs={[
          { id: "menu", label: "Menu" },
          {
            id: "swipe",
            label: "🔥 Quick Swipe",
          },
          { id: "reels", label: "Reels", icon: <Film className="w-3.5 h-3.5" /> },
          { id: "group", label: "Group Match", icon: <Users className="w-3.5 h-3.5" /> },
        ]}
        activeTab={viewMode}
        onChange={setViewMode}
        className="border-b-0 pb-1 overflow-x-auto"
      />

      {viewMode === "menu" && (
        <div className="space-y-5">
          {/* Google-Style Smart Search & Live Autocomplete */}
          <div className="space-y-3">
            <div className="relative">
              <div className="relative">
                <Input
                  placeholder="Search starters, paneer, cold coffee, or type any new item like Google..."
                  value={searchQuery}
                  onFocus={() => setSearchOpen(true)}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setSearchOpen(true);
                  }}
                  leftElement={<Search className="w-4 h-4 text-burgundy" />}
                  rightElement={
                    searchQuery ? (
                      <button
                        type="button"
                        onClick={() => {
                          setSearchQuery("");
                          setSearchOpen(false);
                        }}
                        className="text-xs font-semibold text-mainText-muted hover:text-burgundy px-1.5"
                      >
                        Clear
                      </button>
                    ) : null
                  }
                />
              </div>

              {/* Google + Gemini AI Live Autocomplete Dropdown */}
              {searchOpen && (
                <div className="mt-1.5 p-3 rounded-2xl bg-white border border-tpBorder shadow-elevated space-y-3 z-30 relative max-h-[58vh] overflow-y-auto">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-tpBorder pb-2">
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-mainText-muted flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-burgundy" />
                        {aiSource === "gemini_live"
                          ? "Gemini AI Food Finder (Live)"
                          : "Smart Food Finder (With Photos)"}
                      </span>
                      {aiLoading && (
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-roseSurface text-burgundy animate-pulse">
                          Searching AI...
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      {searchQuery.trim().length >= 2 && (
                        <button
                          type="button"
                          onClick={() => void runGeminiDishSearch(searchQuery)}
                          className="text-[11px] font-semibold text-burgundy hover:underline"
                        >
                          Ask Gemini AI
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setSearchOpen(false)}
                        className="text-[11px] font-semibold text-mainText-muted hover:text-burgundy"
                      >
                        Close
                      </button>
                    </div>
                  </div>

                  {/* Trending quick chips when empty */}
                  {!searchQuery.trim() && (
                    <div className="space-y-1.5">
                      <span className="text-[11px] text-mainText-muted block">
                        Popular searches right now (type any food item in English/Hinglish):
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {TRENDING_SEARCH_TERMS.map((term) => (
                          <button
                            key={term}
                            type="button"
                            onClick={() => setSearchQuery(term)}
                            className="px-2.5 py-1 rounded-full bg-canvas-subtle hover:bg-roseSurface text-xs font-medium text-mainText border border-tpBorder transition-colors"
                          >
                            🔍 {term}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Matching Items already on Restaurant Menu (With Photos) */}
                  {googleSuggestions.menuMatches.length > 0 && (
                    <div className="space-y-1.5">
                      <span className="text-[11px] font-semibold text-emerald-700 uppercase tracking-wider block">
                        Available on Menu
                      </span>
                      {googleSuggestions.menuMatches.map((m) => (
                        <div
                          key={m.id}
                          className="p-2 rounded-xl hover:bg-canvas-subtle flex items-center justify-between gap-3 transition-colors"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <img
                              src={m.imageUrl || resolveFoodPhotoUrl(m.name)}
                              alt={m.name}
                              className="w-12 h-12 rounded-xl object-cover border border-tpBorder flex-shrink-0 bg-roseSurface"
                            />
                            <div className="min-w-0">
                              <span className="text-sm font-semibold text-mainText block truncate">
                                {m.name}
                              </span>
                              <span className="text-[11px] text-mainText-muted block truncate">
                                {categories.find((c) => c.id === m.categoryId)?.name || "Menu"} •{" "}
                                <strong className="text-burgundy">{formatPaise(m.pricePaise)}</strong>
                              </span>
                            </div>
                          </div>
                          <Button
                            size="sm"
                            disabled={!m.isAvailable}
                            onClick={() => {
                              handleQuickAdd(m);
                              setSearchOpen(false);
                            }}
                          >
                            + Add
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Gemini AI / Smart Catalog Food Suggestions (With Photos) */}
                  {combinedNewSuggestions.length > 0 && (
                    <div className="space-y-1.5 pt-1 border-t border-tpBorder">
                      <span className="text-[11px] font-semibold text-burgundy uppercase tracking-wider block">
                        {aiSource === "gemini_live"
                          ? "✨ Gemini AI Found Dishes (With Photos)"
                          : "✨ Food Items Found (Ready to Add to Cart)"}
                      </span>
                      {combinedNewSuggestions.map((cand) => (
                        <div
                          key={cand.name}
                          className="p-2 rounded-xl bg-roseSurface/35 hover:bg-roseSurface/60 flex items-center justify-between gap-3 transition-colors"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <img
                              src={cand.imageUrl || resolveFoodPhotoUrl(cand.name, cand.categoryLabel)}
                              alt={cand.name}
                              className="w-12 h-12 rounded-xl object-cover border border-tpBorder flex-shrink-0 bg-roseSurface"
                            />
                            <div className="min-w-0">
                              <span className="text-sm font-semibold text-mainText block truncate">
                                {cand.name}
                              </span>
                              <span className="text-[11px] text-mainText-muted line-clamp-1">
                                {cand.description}
                              </span>
                              <span className="text-[11px] font-medium text-burgundy">
                                {cand.categoryLabel} • {formatPaise(cand.pricePaise)}
                              </span>
                            </div>
                          </div>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              addCustomCartItem(
                                cand.name,
                                `Requested via Smart Search (${cand.categoryLabel})`,
                                cand.pricePaise,
                                cand.station,
                                undefined,
                                cand.imageUrl || resolveFoodPhotoUrl(cand.name, cand.categoryLabel),
                                cand.description
                              );
                              setSearchQuery("");
                              setSearchOpen(false);
                              showToast(
                                `Added "${cand.name}" to your table cart!`,
                                "success"
                              );
                            }}
                          >
                            + Add to Cart
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Exact Typed Custom Request Row (With Auto Dish Photo) */}
                  {showCustomAddButton && (
                    <div className="p-3 rounded-xl bg-roseSurface/70 border border-burgundy/25 flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        <img
                          src={resolveFoodPhotoUrl(searchQuery.trim())}
                          alt={searchQuery.trim()}
                          className="w-12 h-12 rounded-xl object-cover border border-burgundy/20 flex-shrink-0"
                        />
                        <div className="text-xs space-y-1">
                          <span className="font-bold text-burgundy block">
                            🔍 Order &ldquo;{searchQuery.trim()}&rdquo; (Custom Dish)
                          </span>
                          <div className="flex items-center gap-1.5">
                            <span className="text-[11px] text-mainText-muted">Est. Price:</span>
                            {[15000, 25000, 35000].map((p) => (
                              <button
                                key={p}
                                type="button"
                                onClick={() => setCustomNewPrice(p)}
                                className={`px-2 py-0.5 rounded text-[11px] font-mono font-semibold border ${
                                  customNewPrice === p
                                    ? "bg-burgundy-deep text-white border-burgundy-deep"
                                    : "bg-white text-mainText border-tpBorder"
                                }`}
                              >
                                {formatPaise(p)}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                      <Button
                        size="sm"
                        onClick={() => {
                          const reqName = searchQuery.trim();
                          addCustomCartItem(
                            reqName,
                            "Custom dish added from Gemini/Google Smart Search",
                            customNewPrice,
                            "hot_line",
                            undefined,
                            resolveFoodPhotoUrl(reqName)
                          );
                          setSearchQuery("");
                          setSearchOpen(false);
                          showToast(
                            `Added "${reqName}" to table cart!`,
                            "success"
                          );
                        }}
                      >
                        + Add &lsquo;{searchQuery.trim()}&rsquo; to Cart
                      </Button>
                    </div>
                  )}
                </div>
              )}
            </div>

            {showCustomAddButton && !searchOpen && (
              <div className="p-3.5 rounded-2xl bg-roseSurface/70 border border-burgundy/25 flex flex-wrap items-center justify-between gap-3 shadow-fine">
                <div className="text-xs">
                  <span className="font-bold text-burgundy block">
                    Can&apos;t find &ldquo;{searchQuery.trim()}&rdquo;?
                  </span>
                  <span className="text-mainText-muted">
                    Send an off-menu custom request directly to the kitchen.
                  </span>
                </div>
                <Button
                  size="sm"
                  onClick={() => {
                    const reqName = searchQuery.trim();
                    addCustomCartItem(reqName, undefined, customNewPrice);
                    setSearchQuery("");
                    showToast(
                      `Added custom item "${reqName}" to table cart.`,
                      "success"
                    );
                  }}
                >
                  + Add &lsquo;{searchQuery.trim()}&rsquo; to Cart
                </Button>
              </div>
            )}

            {/* 1-Tap Luxury Filter Chips */}
            <div className="flex flex-wrap items-center gap-2">
              {(
                [
                  { id: "veg", label: "Pure Veg" },
                  { id: "jain", label: "Jain Friendly" },
                  { id: "high_protein", label: "High Protein" },
                  { id: "fast_prep", label: "⚡ Fast Prep" },
                ] as { id: QuickFilterType; label: string }[]
              ).map((chip) => (
                <button
                  key={chip.id}
                  type="button"
                  onClick={() =>
                    setActiveFilter(activeFilter === chip.id ? null : chip.id)
                  }
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-all active:scale-95 ${
                    activeFilter === chip.id
                      ? "bg-burgundy-deep text-white border-burgundy-deep shadow-fine"
                      : "bg-white/90 text-mainText border-tpBorder hover:border-burgundy"
                  }`}
                >
                  {chip.label}
                </button>
              ))}
            </div>

            {/* Course Category Pills: All Items + Starters -> Main Course -> Breads & Rice -> Beverages -> Desserts */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              <button
                type="button"
                onClick={() => setSelectedCat("all")}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors ${
                  selectedCat === "all"
                    ? "bg-darkSurface text-white"
                    : "bg-canvas-subtle text-mainText-muted hover:text-mainText"
                }`}
              >
                All Items ({regularMenu.length})
              </button>
              {sortedCategories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCat(cat.id)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors ${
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

          {/* Chef's Secret Menu Unlock Banner */}
          <div
            className={`p-4 rounded-2xl border transition-all ${
              secretUnlocked
                ? "bg-gradient-to-r from-burgundy-deep to-burgundy text-white border-champagne shadow-elevated"
                : "bg-white/90 border-tpBorder shadow-card"
            }`}
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div
                  className={`p-2 rounded-full ${
                    secretUnlocked ? "bg-champagne text-darkSurface" : "bg-roseSurface text-burgundy"
                  }`}
                >
                  {secretUnlocked ? (
                    <Unlock className="w-4 h-4" />
                  ) : (
                    <Lock className="w-4 h-4" />
                  )}
                </div>
                <div>
                  <h2 className="font-serif font-bold text-base">
                    {secretUnlocked
                      ? "🔓 Chef's Secret Menu Unlocked!"
                      : "🔒 Chef's Secret Menu (Unlocks at ₹499)"}
                  </h2>
                  <p
                    className={`text-xs ${
                      secretUnlocked ? "text-roseSurface" : "text-mainText-muted"
                    }`}
                  >
                    {secretUnlocked
                      ? "Exclusive off-menu evening plates are now open below."
                      : `Add ${formatPaise(remainingForSecret)} more to your cart to unlock secret dishes.`}
                  </p>
                </div>
              </div>
              <span className="font-mono text-xs font-bold">
                {formatPaise(cartSubtotalPaise)} / ₹499
              </span>
            </div>

            {secretUnlocked && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4 pt-3 border-t border-white/15">
                {secretMenu.map((item) => (
                  <div
                    key={item.id}
                    className="p-3 rounded-xl bg-white/10 backdrop-blur border border-white/20 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <span className="font-serif font-bold text-sm text-white block truncate">
                        {item.name}
                      </span>
                      <span className="text-xs text-champagne-light font-mono">
                        {formatPaise(item.pricePaise)}
                      </span>
                    </div>
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => openCustomizer(item)}
                    >
                      + Add
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Course-Ordered Dish Sections (Starters -> Main Course -> Breads -> Beverages -> Desserts) */}
          <div className="space-y-6">
            {sortedCategories
              .filter((c) => selectedCat === "all" || c.id === selectedCat)
              .map((cat) => {
                const sectionItems = filteredItems.filter(
                  (m) => m.categoryId === cat.id
                );
                if (sectionItems.length === 0) return null;

                return (
                  <div key={cat.id} className="space-y-3">
                    <div className="flex items-baseline justify-between border-b border-tpBorder pb-1.5">
                      <h2 className="font-serif text-xl font-bold text-mainText">
                        {cat.name}
                      </h2>
                      <span className="text-[11px] font-semibold text-mainText-muted">
                        {sectionItems.length} {sectionItems.length === 1 ? "item" : "items"}
                      </span>
                    </div>

                    <div className="space-y-3">
                      {sectionItems.map((item) => (
                        <Card
                          key={item.id}
                          padding="sm"
                          className="rounded-2xl tp-luxury-card flex items-stretch justify-between gap-4 hover:border-burgundy/40 transition-all"
                        >
                          <div className="flex-1 flex flex-col justify-between space-y-2">
                            <div>
                              <div className="flex flex-wrap items-center gap-1.5 mb-1">
                                {item.dietaryTags.map((dt) => (
                                  <Badge key={dt} variant="success" size="sm">
                                    {dt.replace("_", "-")}
                                  </Badge>
                                ))}
                                {item.isHighProtein && (
                                  <Badge variant="champagne" size="sm">High Protein</Badge>
                                )}
                                {item.prepMinutes <= 10 && (
                                  <Badge variant="burgundy" size="sm">
                                    <Zap className="w-3 h-3" /> {item.prepMinutes}m
                                  </Badge>
                                )}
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
                              <span className="font-mono font-bold text-base text-burgundy-deep">
                                {formatPaise(item.pricePaise)}
                              </span>
                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => openCustomizer(item)}
                                  className="text-xs font-semibold text-mainText-muted hover:text-burgundy"
                                >
                                  Spice / Jain
                                </button>
                                <Button
                                  size="sm"
                                  disabled={!item.isAvailable}
                                  onClick={() => openCustomizer(item)}
                                  leftIcon={<Plus className="w-3.5 h-3.5" />}
                                >
                                  {item.isAvailable ? "Add to Cart" : "Sold Out"}
                                </Button>
                              </div>
                            </div>
                          </div>

                          {item.imageUrl && (
                            <Link
                              href={`/r/${params.restaurantSlug}/item/${item.id}`}
                              className="w-28 sm:w-32 h-28 sm:h-32 rounded-xl overflow-hidden flex-shrink-0 bg-roseSurface"
                            >
                              <img
                                src={item.imageUrl}
                                alt={item.name}
                                className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                              />
                            </Link>
                          )}
                        </Card>
                      ))}
                    </div>
                  </div>
                );
              })}

            {filteredItems.length === 0 && (
              <Card padding="lg" className="text-center space-y-2 rounded-2xl">
                <p className="text-sm font-semibold text-mainText">
                  No menu items match your current filter.
                </p>
                <p className="text-xs text-mainText-muted">
                  Try clearing filters or use Smart Search above to add any custom dish to your cart.
                </p>
              </Card>
            )}
          </div>
        </div>
      )}

      {/* QUICK SWIPE MENU (Tinder-style Swipeable Card Deck) */}
      {viewMode === "swipe" && currentSwipeCard && (
        <div className="max-w-md mx-auto space-y-5 py-2">
          <div className="text-center space-y-1">
            <Badge variant="burgundy" size="sm">
              <Flame className="w-3.5 h-3.5" /> Quick Swipe Menu
            </Badge>
            <p className="text-xs text-mainText-muted">
              Drag card right (or tap Add) to order • Drag left to skip
            </p>
          </div>

          <motion.div
            key={currentSwipeCard.id + "_" + swipeIndex}
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            onDragEnd={(_e, info) => {
              if (info.offset.x > 80) handleSwipeDecision("add");
              else if (info.offset.x < -80) handleSwipeDecision("skip");
            }}
            initial={{ scale: 0.96, opacity: 0.8 }}
            animate={{ scale: 1, opacity: 1 }}
            className="rounded-2xl overflow-hidden bg-white border-2 border-tpBorder shadow-elevated cursor-grab active:cursor-grabbing select-none"
          >
            {currentSwipeCard.imageUrl && (
              <div className="h-64 bg-roseSurface relative">
                <img
                  src={currentSwipeCard.imageUrl}
                  alt={currentSwipeCard.name}
                  className="w-full h-full object-cover pointer-events-none"
                />
                <div className="absolute top-3 right-3 bg-white/90 backdrop-blur px-3 py-1 rounded-full font-mono font-bold text-sm text-burgundy-deep shadow-fine">
                  {formatPaise(currentSwipeCard.pricePaise)}
                </div>
              </div>
            )}
            <div className="p-5 space-y-2">
              <div className="flex flex-wrap gap-1.5">
                {currentSwipeCard.dietaryTags.map((dt) => (
                  <Badge key={dt} variant="success" size="sm">
                    {dt.replace("_", "-")}
                  </Badge>
                ))}
                <Badge variant="outline" size="sm">
                  ~{currentSwipeCard.prepMinutes} mins
                </Badge>
              </div>
              <h2 className="font-serif text-2xl font-bold text-mainText">
                {currentSwipeCard.name}
              </h2>
              <p className="text-xs text-mainText-muted leading-relaxed">
                {currentSwipeCard.description}
              </p>
            </div>
          </motion.div>

          <div className="flex items-center justify-center gap-4">
            <Button
              variant="outline"
              size="lg"
              className="flex-1 rounded-2xl"
              onClick={() => handleSwipeDecision("skip")}
              leftIcon={<ThumbsDown className="w-4 h-4 text-mainText-muted" />}
            >
              Skip
            </Button>
            <Button
              size="lg"
              className="flex-1 rounded-2xl bg-burgundy-deep hover:bg-burgundy"
              onClick={() => handleSwipeDecision("add")}
              leftIcon={<ThumbsUp className="w-4 h-4" />}
            >
              Add to Cart
            </Button>
          </div>
        </div>
      )}

      {/* REEL-TO-TABLE DISCOVERY */}
      {viewMode === "reels" && (
        <div className="space-y-4">
          <div className="p-3 rounded-2xl bg-canvas-subtle border border-tpBorder text-xs text-mainText-muted">
            Vertical dish discovery linked directly to live menu availability and prices. Autoplay audio is strictly disabled.
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {regularMenu
              .filter((m) => m.imageUrl)
              .map((item) => (
                <Card key={item.id} padding="none" className="rounded-2xl overflow-hidden relative">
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
                        onClick={() => openCustomizer(item)}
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
        <Card padding="md" className="rounded-2xl space-y-5">
          <div className="space-y-1">
            <h2 className="font-serif text-xl font-bold text-mainText">
              Group Dining Preference Matcher
            </h2>
            <p className="text-xs text-mainText-muted">
              Combines table dietary constraints honestly—never claiming &ldquo;100% match&rdquo; when constraints restrict options.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="p-3 rounded-xl bg-canvas-subtle border border-tpBorder space-y-1">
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
            <div className="p-3 rounded-xl bg-canvas-subtle border border-tpBorder space-y-1">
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
            <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-950 flex items-start gap-2">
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
                className="p-3 rounded-xl border border-tpBorder flex items-center justify-between text-sm"
              >
                <div>
                  <span className="font-semibold text-mainText block">{item.name}</span>
                  <span className="text-xs text-mainText-muted">
                    {formatPaise(item.pricePaise)}
                  </span>
                </div>
                <Button size="sm" onClick={() => openCustomizer(item)}>
                  Add Shared
                </Button>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Spice Level & Jain Prep Quick Customizer Dialog */}
      <Dialog
        isOpen={Boolean(customizingItem)}
        onClose={() => setCustomizingItem(null)}
        title={customizingItem?.name || "Customize Dish"}
        description="Select spice preference and dietary preparation before adding to your table cart."
        maxWidth="sm"
        footer={
          <>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCustomizingItem(null)}
            >
              Cancel
            </Button>
            <Button size="sm" onClick={confirmCustomAdd}>
              Add to Cart • {customizingItem ? formatPaise(customizingItem.pricePaise) : ""}
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-mainText block">
              Spice Level
            </span>
            <div className="grid grid-cols-3 gap-2">
              {(["Mild", "Medium", "Spicy"] as const).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setSpiceLevel(lvl)}
                  className={`py-2 rounded-tp text-xs font-semibold border transition-colors ${
                    spiceLevel === lvl
                      ? "bg-burgundy-deep text-white border-burgundy-deep"
                      : "bg-white text-mainText border-tpBorder hover:border-burgundy"
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>
          </div>

          <div className="p-3 rounded-xl bg-canvas-subtle border border-tpBorder">
            <Checkbox
              label="Jain Prep (No Onion / No Garlic)"
              description="Kitchen station will prepare without root vegetables."
              checked={jainPrep}
              onChange={(e) => setJainPrep(e.target.checked)}
            />
          </div>
        </div>
      </Dialog>

      {/* Voice & Craving Concierge Modal */}
      <Dialog
        isOpen={assistantOpen}
        onClose={() => setAssistantOpen(false)}
        title="Voice Assistant & Craving Concierge"
        description="Speak or type in Hinglish/English. Always previewed before adding to cart."
        maxWidth="lg"
      >
        <div className="space-y-6">
          <div className="space-y-3 p-4 rounded-xl bg-canvas-subtle border border-tpBorder">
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
                    onClick={() => handleQuickAdd(rec.item)}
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
