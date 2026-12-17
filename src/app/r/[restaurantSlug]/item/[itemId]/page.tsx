"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { GuestShell } from "@/components/layout/GuestShell";
import { Badge, Button, Card, Textarea, useToast } from "@/components/ui";
import { useWorkspace } from "@/services/demo/WorkspaceContext";
import { formatPaise, sumPaise } from "@/lib/money/paise";
import { ArrowLeft, Clock, ShieldCheck } from "lucide-react";

export default function GuestDishDetailPage({
  params,
}: {
  params: { restaurantSlug: string; itemId: string };
}) {
  const router = useRouter();
  const { showToast } = useToast();
  const { menuItems, addToCart } = useWorkspace();

  const item = menuItems.find((m) => m.id === params.itemId) || menuItems[0];

  const [selectedVariantId, setSelectedVariantId] = useState(
    item.variants[0]?.id || ""
  );
  const [selectedModifierIds, setSelectedModifierIds] = useState<string[]>([]);
  const [quantity, setQuantity] = useState(1);
  const [notes, setNotes] = useState("");

  const activeVariant = item.variants.find((v) => v.id === selectedVariantId);
  const basePricePaise = activeVariant ? activeVariant.pricePaise : item.pricePaise;

  const allModifierOpts = item.modifierGroups.flatMap((g) => g.options);
  const selectedMods = allModifierOpts.filter((o) =>
    selectedModifierIds.includes(o.id)
  );
  const modTotalPaise = sumPaise(selectedMods.map((m) => m.pricePaise));
  const lineTotalPaise = (basePricePaise + modTotalPaise) * quantity;

  const toggleMod = (modId: string) => {
    setSelectedModifierIds((prev) =>
      prev.includes(modId) ? prev.filter((id) => id !== modId) : [...prev, modId]
    );
  };

  const handleAddToCart = () => {
    addToCart({
      id: `ci_${Date.now()}_${item.id}`,
      menuItem: item,
      variantName: activeVariant?.name,
      unitPricePaise: basePricePaise,
      quantity,
      modifiers: selectedMods.map((m) => ({
        name: m.name,
        pricePaise: m.pricePaise,
      })),
      notes: notes.trim() || undefined,
    });
    showToast(`Added ${quantity}x ${item.name} to cart.`, "success");
    router.push(`/r/${params.restaurantSlug}/menu`);
  };

  return (
    <GuestShell restaurantSlug={params.restaurantSlug} hideAssistantOrb>
      <Link
        href={`/r/${params.restaurantSlug}/menu`}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-mainText-muted hover:text-burgundy"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Menu</span>
      </Link>

      <Card padding="none" className="overflow-hidden">
        {item.imageUrl && (
          <div className="h-56 sm:h-72 bg-roseSurface relative">
            <img
              src={item.imageUrl}
              alt={item.name}
              className="w-full h-full object-cover"
            />
          </div>
        )}

        <div className="p-6 space-y-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              {item.dietaryTags.map((tag) => (
                <Badge key={tag} variant="success" size="sm">
                  {tag.replace("_", "-")}
                </Badge>
              ))}
              <span className="inline-flex items-center gap-1 text-xs text-mainText-muted">
                <Clock className="w-3.5 h-3.5 text-burgundy" />
                Est. prep ~{item.prepMinutes} mins
              </span>
            </div>
            <div className="flex items-start justify-between gap-4">
              <h1 className="font-serif text-2xl sm:text-3xl font-bold text-mainText">
                {item.name}
              </h1>
              <span className="font-mono font-bold text-xl text-burgundy">
                {formatPaise(basePricePaise)}
              </span>
            </div>
            <p className="text-sm text-mainText-muted leading-relaxed">
              {item.description}
            </p>
          </div>

          {/* Verified Allergens */}
          <div className="p-3 rounded-tp bg-canvas-subtle border border-tpBorder flex items-center gap-2 text-xs text-mainText-muted">
            <ShieldCheck className="w-4 h-4 text-emerald-700 flex-shrink-0" />
            <span>
              <strong>Owner-Verified Allergens:</strong>{" "}
              {item.allergens.length > 0 ? item.allergens.join(", ") : "None declared"}
            </span>
          </div>

          {/* Variants */}
          {item.variants.length > 0 && (
            <div className="space-y-2">
              <h2 className="text-xs font-bold uppercase tracking-wider text-mainText">
                Portion / Variant
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {item.variants.map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => setSelectedVariantId(v.id)}
                    className={`p-3 rounded-tp border text-left flex items-center justify-between text-sm transition-colors ${
                      selectedVariantId === v.id
                        ? "border-burgundy bg-roseSurface/40 font-semibold"
                        : "border-tpBorder bg-white hover:border-tpBorder-strong"
                    }`}
                  >
                    <span>{v.name}</span>
                    <span className="font-mono text-burgundy">
                      {formatPaise(v.pricePaise)}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Modifiers */}
          {item.modifierGroups.map((group) => (
            <div key={group.id} className="space-y-2">
              <h2 className="text-xs font-bold uppercase tracking-wider text-mainText">
                {group.name}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {group.options.map((opt) => {
                  const selected = selectedModifierIds.includes(opt.id);
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => toggleMod(opt.id)}
                      className={`p-3 rounded-tp border text-left flex items-center justify-between text-sm transition-colors ${
                        selected
                          ? "border-burgundy bg-roseSurface/40 font-semibold"
                          : "border-tpBorder bg-white hover:border-tpBorder-strong"
                      }`}
                    >
                      <span>{opt.name}</span>
                      <span className="font-mono text-xs text-mainText-muted">
                        {opt.pricePaise > 0 ? `+${formatPaise(opt.pricePaise)}` : "Included"}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}

          {/* Kitchen Notes */}
          <Textarea
            label="Special Kitchen Instructions (Optional)"
            placeholder="e.g. No cilantro, allergy note, serve chutney on side..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={2}
          />

          {/* Quantity & Add Action */}
          <div className="pt-4 border-t border-tpBorder flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Button
                size="sm"
                variant="outline"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              >
                -
              </Button>
              <span className="font-mono font-bold text-base w-6 text-center">
                {quantity}
              </span>
              <Button
                size="sm"
                variant="outline"
                onClick={() => setQuantity((q) => Math.min(20, q + 1))}
              >
                +
              </Button>
            </div>

            <Button
              className="flex-1 sm:flex-none h-12 px-8"
              disabled={!item.isAvailable}
              onClick={handleAddToCart}
            >
              {item.isAvailable
                ? `Add to Cart • ${formatPaise(lineTotalPaise)}`
                : "Currently Sold Out"}
            </Button>
          </div>
        </div>
      </Card>
    </GuestShell>
  );
}
