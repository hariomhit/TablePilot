"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { GuestShell } from "@/components/layout/GuestShell";
import { Badge, Button, Card, useToast } from "@/components/ui";
import { useWorkspace } from "@/services/demo/WorkspaceContext";
import { formatPaise } from "@/lib/money/paise";
import {
  CheckCircle2,
  ChefHat,
  Clock,
  Download,
  Gift,
  RefreshCw,
  Sparkles,
  Wifi,
} from "lucide-react";

const THREE_STAGES = [
  {
    id: "payment_confirmed",
    label: "Payment Confirmed",
    desc: "Order verified and routed to the kitchen.",
    matchStatuses: ["new", "accepted"],
  },
  {
    id: "chef_preparing",
    label: "Chef Preparing",
    desc: "Your dishes are currently on the fire.",
    matchStatuses: ["preparing"],
  },
  {
    id: "ready_to_serve",
    label: "Ready to Serve",
    desc: "Freshly plated and heading to your table!",
    matchStatuses: ["ready", "out_for_table", "served"],
  },
];

export default function GuestOrderTrackerPage({
  params,
}: {
  params: { restaurantSlug: string; orderToken: string };
}) {
  const router = useRouter();
  const { showToast } = useToast();
  const {
    orders,
    menuItems,
    addToCart,
    sendTableServiceAlert,
    loyaltyAccount,
    restaurant,
    trackGuestOrderToken,
  } = useWorkspace();

  useEffect(() => {
    const unsub = trackGuestOrderToken(params.restaurantSlug, params.orderToken);
    return unsub;
  }, [params.restaurantSlug, params.orderToken, trackGuestOrderToken]);

  const order = orders.find((o) => o.orderToken === params.orderToken) || orders[0];

  if (!order) {
    return (
      <GuestShell restaurantSlug={params.restaurantSlug} hideAssistantOrb>
        <Card padding="lg" className="rounded-2xl text-center space-y-4">
          <h1 className="font-serif text-2xl font-bold text-mainText">Order Not Found</h1>
          <Link
            href={`/r/${params.restaurantSlug}/menu`}
            className="inline-flex items-center justify-center h-11 px-6 bg-burgundy-deep text-white rounded-tp text-sm font-semibold"
          >
            Browse Menu
          </Link>
        </Card>
      </GuestShell>
    );
  }

  let stageIndex = 0;
  if (THREE_STAGES[2].matchStatuses.includes(order.status)) stageIndex = 2;
  else if (THREE_STAGES[1].matchStatuses.includes(order.status)) stageIndex = 1;
  else stageIndex = 0;

  const latestCashback = loyaltyAccount.availableRewards.find(
    (r) => !r.redeemed && r.title.includes("Cashback")
  );

  const handleDownloadReceipt = () => {
    const lines = [
      "==========================================",
      `         ${restaurant.name.toUpperCase()}`,
      `         GSTIN: ${restaurant.gstin || "Demo"}`,
      "==========================================",
      `Order #: ${order.orderNumber}`,
      `Table:   ${order.tableNumber}`,
      `Date:    ${new Date(order.createdAt).toLocaleString()}`,
      "------------------------------------------",
      ...order.items.map(
        (i) =>
          `${i.quantity}x ${i.name}  -  ${formatPaise(i.unitPricePaise * i.quantity)}`
      ),
      "------------------------------------------",
      `Subtotal:        ${formatPaise(order.subtotalPaise)}`,
      order.discountPaise > 0
        ? `Discount:       -${formatPaise(order.discountPaise)}`
        : "",
      `GST (${restaurant.taxConfig.gstPercentage}%):       ${formatPaise(order.gstPaise)}`,
      `Service Charge:  ${formatPaise(order.serviceChargePaise)}`,
      `TOTAL PAID:      ${formatPaise(order.totalPaise)}`,
      "==========================================",
      "   Thank you for dining with TablePilot!",
    ]
      .filter(Boolean)
      .join("\n");

    const blob = new Blob([lines], { type: "text/plain;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `receipt-${order.orderNumber}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`Downloaded digital receipt for ${order.orderNumber}.`, "success");
  };

  const handleReorder = () => {
    let addedCount = 0;
    for (const line of order.items) {
      const liveItem = menuItems.find((m) => m.id === line.menuItemId);
      if (liveItem && liveItem.isAvailable && liveItem.isPublished) {
        addToCart({
          id: `ci_re_${Date.now()}_${liveItem.id}`,
          menuItem: liveItem,
          variantName: line.variantName,
          unitPricePaise: liveItem.pricePaise,
          quantity: line.quantity,
          modifiers: line.modifiers,
          notes: line.notes,
        });
        addedCount++;
      }
    }
    showToast(
      `Revalidated current menu prices and added ${addedCount} item(s) to cart.`,
      "success"
    );
    router.push(`/r/${params.restaurantSlug}/cart`);
  };

  return (
    <GuestShell restaurantSlug={params.restaurantSlug} hideAssistantOrb>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-burgundy">
            Live Order Tracker
          </span>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-mainText">
            Order {order.orderNumber} • {order.tableNumber}
          </h1>
        </div>
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium">
          <Wifi className="w-3.5 h-3.5" />
          <span>Live Sync {new Date(order.updatedAt).toLocaleTimeString()}</span>
        </div>
      </div>

      {/* 3-Stage Live Order Progress Tracker */}
      <Card padding="md" className="rounded-2xl tp-luxury-card space-y-5">
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-lg font-bold text-mainText flex items-center gap-2">
            <ChefHat className="w-5 h-5 text-burgundy" />
            <span>3-Stage Kitchen Status</span>
          </h2>
          <Badge variant="burgundy" size="sm">
            {THREE_STAGES[stageIndex].label}
          </Badge>
        </div>

        <div className="space-y-4">
          {THREE_STAGES.map((stage, idx) => {
            const done = idx <= stageIndex;
            const isCurrent = idx === stageIndex;
            return (
              <div key={stage.id} className="flex items-start gap-3.5">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 transition-colors ${
                    done
                      ? "bg-burgundy-deep text-white shadow-fine"
                      : "bg-canvas-subtle text-mainText-muted border border-tpBorder"
                  }`}
                >
                  {done ? (
                    <CheckCircle2 className="w-4 h-4" />
                  ) : (
                    <Clock className="w-4 h-4" />
                  )}
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <span
                      className={`text-sm font-semibold ${
                        isCurrent
                          ? "text-burgundy-deep font-bold"
                          : done
                          ? "text-mainText"
                          : "text-mainText-muted"
                      }`}
                    >
                      {stage.label}
                    </span>
                    {isCurrent && (
                      <Badge variant="success" size="sm">Active</Badge>
                    )}
                  </div>
                  <p className="text-xs text-mainText-muted mt-0.5">{stage.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      {/* Quick Silent Service Buttons */}
      <Card padding="md" className="rounded-2xl space-y-3">
        <span className="text-xs font-bold uppercase tracking-wider text-mainText block">
          Quick Silent Table Service (Instant Owner &amp; Staff Alert)
        </span>
        <div className="grid grid-cols-2 gap-2.5">
          {[
            { type: "need_water" as const, label: "💧 Need Water" },
            { type: "extra_cutlery" as const, label: "🍴 Extra Cutlery" },
            { type: "call_server" as const, label: "🔔 Call Server" },
            { type: "high_five_chef" as const, label: "👨‍🍳 High-Five Chef" },
          ].map((btn) => (
            <button
              key={btn.type}
              type="button"
              onClick={() => {
                sendTableServiceAlert(order.tableToken, btn.type);
                showToast(`Sent "${btn.label}" to Owner & Staff!`, "success");
              }}
              className="p-3 rounded-xl bg-white hover:bg-roseSurface/50 border border-tpBorder hover:border-burgundy/40 text-xs sm:text-sm font-semibold text-mainText transition-all active:scale-95 text-center shadow-fine"
            >
              {btn.label}
            </button>
          ))}
        </div>
      </Card>

      {/* Next-Visit Cashback Auto-Saved Banner */}
      {latestCashback && (
        <div className="p-4 rounded-2xl bg-gradient-to-r from-roseSurface to-white border border-burgundy/20 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-full bg-burgundy text-white mt-0.5">
              <Gift className="w-4 h-4" />
            </div>
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-burgundy flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5" /> Next-Visit Cashback Saved!
              </span>
              <p className="text-xs text-mainText mt-0.5">
                <strong>{formatPaise(latestCashback.discountPaise)}</strong> saved to your browser Diner Wallet ({latestCashback.code}).
              </p>
            </div>
          </div>
          <Link
            href={`/r/${params.restaurantSlug}/wallet`}
            className="text-xs font-bold text-burgundy hover:underline"
          >
            Open Diner Wallet →
          </Link>
        </div>
      )}

      {/* Order Summary & Digital Receipt */}
      <Card padding="md" className="rounded-2xl space-y-3">
        <div className="flex items-center justify-between border-b border-tpBorder pb-2">
          <span className="font-serif font-bold text-base text-mainText">
            Digital Receipt
          </span>
          <Badge variant="outline" size="sm">
            {order.paymentStatus.replace(/_/g, " ")}
          </Badge>
        </div>
        {order.items.map((i) => (
          <div key={i.id} className="flex items-center justify-between text-sm">
            <span>
              <strong>{i.quantity}x</strong> {i.name}
            </span>
            <span className="font-mono text-mainText-muted">
              {formatPaise(i.unitPricePaise * i.quantity)}
            </span>
          </div>
        ))}
        {order.discountPaise > 0 && (
          <div className="flex justify-between text-xs text-emerald-700 font-medium">
            <span>Scratch / Cashback Discount</span>
            <span className="font-mono">-{formatPaise(order.discountPaise)}</span>
          </div>
        )}
        <div className="border-t border-tpBorder pt-2.5 flex justify-between font-bold text-base">
          <span>Total Paid</span>
          <span className="font-mono text-burgundy-deep">
            {formatPaise(order.totalPaise)}
          </span>
        </div>

        <div className="pt-2 flex flex-wrap gap-2.5">
          <Button
            variant="outline"
            className="flex-1"
            onClick={handleDownloadReceipt}
            leftIcon={<Download className="w-4 h-4" />}
          >
            Download Digital Receipt
          </Button>
          <Button
            variant="secondary"
            className="flex-1"
            onClick={handleReorder}
            leftIcon={<RefreshCw className="w-4 h-4" />}
          >
            Reorder Items
          </Button>
        </div>
      </Card>
    </GuestShell>
  );
}
