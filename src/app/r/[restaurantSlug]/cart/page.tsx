"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { GuestShell } from "@/components/layout/GuestShell";
import { Badge, Button, Card, EmptyState, useToast } from "@/components/ui";
import { useWorkspace } from "@/services/demo/WorkspaceContext";
import { formatPaise, sumPaise } from "@/lib/money/paise";
import { isQuoteValid } from "@/lib/engines/quoteEngine";
import { ArrowRight, Clock, RefreshCw, ShieldCheck } from "lucide-react";

export default function GuestCartPage({
  params,
}: {
  params: { restaurantSlug: string };
}) {
  const router = useRouter();
  const { showToast } = useToast();
  const {
    cart,
    updateCartQuantity,
    currentQuote,
    generateCartQuote,
    restaurant,
  } = useWorkspace();

  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    if (cart.length > 0 && !currentQuote) {
      generateCartQuote(0);
    }
  }, [cart.length, currentQuote, generateCartQuote]);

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

  const quote = currentQuote || generateCartQuote(0);
  const valid = isQuoteValid(quote, nowMs);
  const remainingSec = Math.max(0, Math.floor((quote.expiresAt - nowMs) / 1000));
  const remMin = Math.floor(remainingSec / 60);
  const remSec = remainingSec % 60;

  return (
    <GuestShell restaurantSlug={params.restaurantSlug} hideAssistantOrb>
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h1 className="font-serif text-2xl font-bold text-mainText">
            Review Table Order
          </h1>
          <Badge variant={valid ? "success" : "danger"} size="sm">
            <Clock className="w-3 h-3" />
            {valid
              ? `Quote locked (${remMin}:${String(remSec).padStart(2, "0")})`
              : "Quote Expired"}
          </Badge>
        </div>

        {/* Cart Line Items */}
        <Card padding="md" className="divide-y divide-tpBorder">
          {cart.map((c) => {
            const modSum = sumPaise(c.modifiers.map((m) => m.pricePaise));
            const lineTotal = (c.unitPricePaise + modSum) * c.quantity;

            return (
              <div key={c.id} className="py-3.5 first:pt-0 last:pb-0 flex items-start justify-between gap-4">
                <div className="space-y-1">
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

        {/* Authoritative Quote Breakdown */}
        <Card padding="md" className="space-y-3 bg-white">
          <div className="flex items-center justify-between text-xs text-mainText-muted">
            <span>Server-Calculated Quote ID</span>
            <span className="font-mono">{quote.quoteId}</span>
          </div>
          <div className="space-y-2 text-sm border-t border-tpBorder pt-3">
            <div className="flex justify-between">
              <span className="text-mainText-muted">Item Subtotal</span>
              <span className="font-mono">{formatPaise(quote.subtotalPaise)}</span>
            </div>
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
              <span className="font-mono text-burgundy">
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
              className="w-full h-12"
              onClick={() => {
                generateCartQuote(0);
                showToast("Quote refreshed against current menu prices.", "info");
              }}
              leftIcon={<RefreshCw className="w-4 h-4" />}
            >
              Revalidate Expired Quote
            </Button>
          ) : (
            <Link
              href={`/r/${params.restaurantSlug}/checkout`}
              className="w-full h-12 inline-flex items-center justify-center gap-2 text-base font-semibold text-white bg-burgundy hover:bg-burgundy-hover rounded-tp shadow-card"
            >
              <span>Proceed to Checkout • {formatPaise(quote.totalPaise)}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          )}
        </div>
      </div>
    </GuestShell>
  );
}
