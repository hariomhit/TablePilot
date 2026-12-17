"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { GuestShell } from "@/components/layout/GuestShell";
import { Badge, Button, Card, useToast } from "@/components/ui";
import { useWorkspace } from "@/services/demo/WorkspaceContext";
import { formatPaise } from "@/lib/money/paise";
import { CheckCircle2, Clock, RefreshCw, Wifi } from "lucide-react";

const STATUS_STAGES = [
  { id: "new", label: "Placed" },
  { id: "accepted", label: "Accepted by Kitchen" },
  { id: "preparing", label: "Preparing at Station" },
  { id: "ready", label: "Ready for Pickup" },
  { id: "out_for_table", label: "Out for Table" },
  { id: "served", label: "Served" },
];

export default function GuestOrderTrackerPage({
  params,
}: {
  params: { restaurantSlug: string; orderToken: string };
}) {
  const router = useRouter();
  const { showToast } = useToast();
  const { orders, menuItems, addToCart, requestTableAssistance } = useWorkspace();

  const order = orders.find((o) => o.orderToken === params.orderToken) || orders[0];

  if (!order) {
    return (
      <GuestShell restaurantSlug={params.restaurantSlug} hideAssistantOrb>
        <Card padding="lg" className="text-center space-y-4">
          <h1 className="font-serif text-2xl font-bold text-mainText">Order Not Found</h1>
          <Link
            href={`/r/${params.restaurantSlug}/menu`}
            className="inline-flex items-center justify-center h-11 px-6 bg-burgundy text-white rounded-tp text-sm font-semibold"
          >
            Browse Menu
          </Link>
        </Card>
      </GuestShell>
    );
  }

  const currentIdx = Math.max(
    0,
    STATUS_STAGES.findIndex((s) => s.id === order.status)
  );

  const handleReorder = () => {
    let addedCount = 0;
    for (const line of order.items) {
      const liveItem = menuItems.find((m) => m.id === line.menuItemId);
      if (liveItem && liveItem.isAvailable && liveItem.isPublished) {
        addToCart({
          id: `ci_re_${Date.now()}_${liveItem.id}`,
          menuItem: liveItem,
          variantName: line.variantName,
          unitPricePaise: liveItem.pricePaise, // Revalidated to current live price!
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
        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium">
          <Wifi className="w-3.5 h-3.5" />
          <span>Synced {new Date(order.updatedAt).toLocaleTimeString()}</span>
        </div>
      </div>

      {/* Real Status Timeline */}
      <Card padding="md" className="space-y-4">
        <h2 className="font-serif text-lg font-bold text-mainText">
          Kitchen Progress
        </h2>
        <div className="space-y-3">
          {STATUS_STAGES.map((stage, idx) => {
            const done = idx <= currentIdx;
            const isCurrent = idx === currentIdx;
            return (
              <div key={stage.id} className="flex items-center gap-3">
                <div
                  className={`w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 ${
                    done
                      ? "bg-emerald-700 text-white"
                      : "bg-canvas-subtle text-mainText-muted border border-tpBorder"
                  }`}
                >
                  {done ? <CheckCircle2 className="w-4 h-4" /> : <Clock className="w-3.5 h-3.5" />}
                </div>
                <div className="flex-1 flex items-center justify-between">
                  <span
                    className={`text-sm ${
                      isCurrent
                        ? "font-bold text-burgundy"
                        : done
                        ? "font-medium text-mainText"
                        : "text-mainText-muted"
                    }`}
                  >
                    {stage.label}
                  </span>
                  {isCurrent && (
                    <Badge variant="burgundy" size="sm">Current</Badge>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      {/* Order Summary */}
      <Card padding="md" className="space-y-3">
        <div className="flex items-center justify-between border-b border-tpBorder pb-2">
          <span className="font-serif font-bold text-base text-mainText">Items</span>
          <Badge variant="outline" size="sm">{order.paymentStatus.replace(/_/g, " ")}</Badge>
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
        <div className="border-t border-tpBorder pt-2.5 flex justify-between font-bold text-base">
          <span>Total</span>
          <span className="font-mono text-burgundy">{formatPaise(order.totalPaise)}</span>
        </div>
      </Card>

      {/* Actions */}
      <div className="flex flex-wrap gap-3">
        <Button
          variant="outline"
          className="flex-1"
          onClick={handleReorder}
          leftIcon={<RefreshCw className="w-4 h-4" />}
        >
          Reorder (Revalidate Prices)
        </Button>
        <Button
          variant="secondary"
          className="flex-1"
          onClick={() => {
            requestTableAssistance(order.tableToken, "bill");
            showToast("Bill request sent to cashier & floor staff.", "success");
          }}
        >
          Request Physical Bill
        </Button>
      </div>
    </GuestShell>
  );
}
