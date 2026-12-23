"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { GuestShell } from "@/components/layout/GuestShell";
import { Badge, Button, Card, EmptyState, useToast } from "@/components/ui";
import { ScratchCardModal } from "@/components/guest/ScratchCardModal";
import { useWorkspace } from "@/services/demo/WorkspaceContext";
import { formatPaise, sumPaise } from "@/lib/money/paise";
import { isQuoteValid } from "@/lib/engines/quoteEngine";
import {
  ArrowRight,
  Clock,
  Plus,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";

export default function GuestCartPage({
  params,
}: {
  params: { restaurantSlug: string };
}) {
  const router = useRouter();
  const { showToast } = useToast();
  const {
    cart,
    menuItems,
    addToCart,
    updateCartQuantity,
    currentQuote,
    generateCartQuote,
    scratchDiscountPaise,
    setScratchDiscountPaise,
    restaurant,
    tables,
    activeTableToken,
  } = useWorkspace();

  const [nowMs, setNowMs] = useState(() => Date.now());
  const [scratchModalOpen, setScratchModalOpen] = useState(false);

  const activeTable =
    tables.find((t) => t.token === activeTableToken) || tables[1];

  useEffect(() => {
    if (cart.length > 0 && !currentQuote) {
      generateCartQuote(scratchDiscountPaise);
    }
  }, [cart.length, currentQuote, generateCartQuote, scratchDiscountPaise]);

  useEffect(() => {
    const id = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  if (cart.length === 0) {
    return (
      <GuestShell restaurantSlug={params.restaurantSlug} hideAssistantOrb>
        <EmptyState
          title="Your table cart is empty"
          description="Explore our freshly prepared dishes, add modifiers, and send your order straight to the kitchen."
          actionLabel="Browse Menu"
          onAction={() => router.push(`/r/${params.restaurantSlug}/menu`)}
        />
      </GuestShell>
    );
  }

  const quote = currentQuote || generateCartQuote(scratchDiscountPaise);
  const valid = isQuoteValid(quote, nowMs);
  const remainingSec = Math.max(0, Math.floor((quote.expiresAt - nowMs) / 1000));
  const remMin = Math.floor(remainingSec / 60);
  const remSec = remainingSec % 60;

  // Smart "Pairs well with..." upsells not yet in cart
  const cartItemIds = new Set(cart.map((c) => c.menuItem.id));
  const upsellCandidates = menuItems
    .filter(
      (m) =>
        m.isAvailable &&
        m.isPublished &&
        !m.isChefSecret &&
        !cartItemIds.has(m.id) &&
        (m.categoryId === "cat_breads" || m.categoryId === "cat_desserts")
    )
    .slice(0, 2);

  return (
    <GuestShell restaurantSlug={params.restaurantSlug} hideAssistantOrb>
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="font-serif text-2xl font-bold text-mainText">
              {activeTable?.tableNumber} Shared Cart
            </h1>
            <span className="text-xs text-mainText-muted inline-flex items-center gap-1">
              <Users className="w-3.5 h-3.5 text-burgundy" />
              Synced live for your table session
            </span>
          </div>
          <Badge variant={valid ? "success" : "danger"} size="sm">
            <Clock className="w-3 h-3" />
            {valid
              ? `Quote locked (${remMin}:${String(remSec).padStart(2, "0")})`
              : "Quote Expired"}
          </Badge>
        </div>

        {/* Cart Line Items */}
        <Card padding="md" className="rounded-2xl divide-y divide-tpBorder">
          {cart.map((c) => {
            const modSum = sumPaise(c.modifiers.map((m) => m.pricePaise));
            const lineTotal = (c.unitPricePaise + modSum) * c.quantity;

            return (
              <div
                key={c.id}
                className="py-3.5 first:pt-0 last:pb-0 flex items-start justify-between gap-4"
              >
                <div className="flex items-start gap-3 min-w-0">
                  {c.menuItem.imageUrl && (
                    <img
                      src={c.menuItem.imageUrl}
                      alt={c.menuItem.name}
                      className="w-12 h-12 rounded-xl object-cover border border-tpBorder flex-shrink-0"
                    />
                  )}
                  <div className="space-y-1 min-w-0">
                    <div className="font-semibold text-sm text-mainText">
                      {c.menuItem.name}{" "}
                      {c.variantName && (
                        <span className="text-xs font-normal text-mainText-muted">
                          ({c.variantName})
                        </span>
                      )}
                    </div>
                    {c.modifiers.length > 0 && (
                      <p className="text-xs text-mainText-muted">
                        + {c.modifiers.map((m) => m.name).join(", ")}
                      </p>
                    )}
                    {c.notes && (
                      <p className="text-xs text-burgundy italic">Note: {c.notes}</p>
                    )}
                  </div>
                </div>

                <div className="flex flex-col items-end gap-2">
                  <span className="font-mono font-bold text-sm text-mainText">
                    {formatPaise(lineTotal)}
                  </span>
                  <div className="flex items-center gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => updateCartQuantity(c.id, -1)}
                    >
                      -
                    </Button>
                    <span className="font-mono text-xs font-bold w-4 text-center">
                      {c.quantity}
                    </span>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => updateCartQuantity(c.id, 1)}
                    >
                      +
                    </Button>
                  </div>
                </div>
              </div>
            );
          })}
        </Card>

        {/* Smart Upsell Banner: "Pairs well with..." */}
        {upsellCandidates.length > 0 && (
          <div className="p-4 rounded-2xl bg-roseSurface/50 border border-burgundy/20 space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-burgundy">
              <Sparkles className="w-4 h-4" />
              <span>Pairs Well With Your Order</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {upsellCandidates.map((u) => (
                <div
                  key={u.id}
                  className="p-2.5 rounded-xl bg-white border border-tpBorder flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <span className="text-xs font-bold text-mainText block truncate">
                      {u.name}
                    </span>
                    <span className="text-[11px] font-mono text-burgundy">
                      {formatPaise(u.pricePaise)}
                    </span>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      addToCart({
                        id: `ci_up_${Date.now()}_${u.id}`,
                        menuItem: u,
                        unitPricePaise: u.pricePaise,
                        quantity: 1,
                        modifiers: [],
                      });
                      showToast(`Added ${u.name} to cart.`, "success");
                    }}
                    leftIcon={<Plus className="w-3 h-3" />}
                  >
                    Add
                  </Button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Interactive Scratch Card Promo */}
        <div className="p-4 rounded-2xl bg-gradient-to-r from-champagne-subtle to-white border border-champagne/40 flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-0.5">
            <span className="text-xs font-bold uppercase tracking-wider text-champagne-dark block">
              Table Scratch &amp; Win
            </span>
            <p className="text-xs text-mainText">
              {scratchDiscountPaise > 0
                ? `🎉 Applied ${formatPaise(scratchDiscountPaise)} instant scratch discount!`
                : "Scratch to win an instant reward before paying your bill."}
            </p>
          </div>
          {scratchDiscountPaise === 0 ? (
            <Button
              size="sm"
              className="bg-champagne hover:bg-champagne-dark text-darkSurface border-champagne-dark"
              onClick={() => setScratchModalOpen(true)}
            >
              Scratch Card ✨
            </Button>
          ) : (
            <Badge variant="success" size="sm">
              -{formatPaise(scratchDiscountPaise)} Applied
            </Badge>
          )}
        </div>

        {/* Authoritative Quote Breakdown */}
        <Card padding="md" className="rounded-2xl space-y-3 bg-white">
          <div className="flex items-center justify-between text-xs text-mainText-muted">
            <span>Server-Calculated Quote ID</span>
            <span className="font-mono">{quote.quoteId}</span>
          </div>
          <div className="space-y-2 text-sm border-t border-tpBorder pt-3">
            <div className="flex justify-between">
              <span className="text-mainText-muted">Item Subtotal</span>
              <span className="font-mono">{formatPaise(quote.subtotalPaise)}</span>
            </div>
            {quote.discountPaise > 0 && (
              <div className="flex justify-between text-emerald-700 font-medium">
                <span>Scratch / Reward Discount</span>
                <span className="font-mono">-{formatPaise(quote.discountPaise)}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-mainText-muted">
                GST ({restaurant.taxConfig.gstPercentage}%)
              </span>
              <span className="font-mono">{formatPaise(quote.gstPaise)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-mainText-muted">
                Disclosed Service Charge ({restaurant.taxConfig.serviceChargePercentage}%)
              </span>
              <span className="font-mono">{formatPaise(quote.serviceChargePaise)}</span>
            </div>
            <div className="flex justify-between text-base font-bold text-mainText border-t border-tpBorder pt-2.5">
              <span>Final Payable Total</span>
              <span className="font-mono text-burgundy-deep">
                {formatPaise(quote.totalPaise)}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 text-[11px] text-mainText-muted pt-1">
            <ShieldCheck className="w-4 h-4 text-emerald-700 flex-shrink-0" />
            <span>Valid quotes honor locked menu prices until expiry.</span>
          </div>
        </Card>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-3">
          {!valid ? (
            <Button
              className="w-full h-12 rounded-2xl"
              onClick={() => {
                generateCartQuote(scratchDiscountPaise);
                showToast("Quote refreshed against current menu prices.", "info");
              }}
              leftIcon={<RefreshCw className="w-4 h-4" />}
            >
              Revalidate Expired Quote
            </Button>
          ) : (
            <Link
              href={`/r/${params.restaurantSlug}/checkout`}
              className="w-full h-12 inline-flex items-center justify-center gap-2 text-base font-semibold text-white bg-burgundy-deep hover:bg-burgundy rounded-2xl shadow-card transition-all"
            >
              <span>Proceed to UPI &amp; Checkout • {formatPaise(quote.totalPaise)}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          )}
        </div>
      </div>

      <ScratchCardModal
        isOpen={scratchModalOpen}
        onClose={() => setScratchModalOpen(false)}
        onRewardWon={(paise, label) => {
          setScratchDiscountPaise(paise);
          generateCartQuote(paise);
          showToast(`Unlocked ${label}!`, "success");
        }}
      />
    </GuestShell>
  );
}
