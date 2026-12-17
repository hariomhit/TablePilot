"use client";

import React from "react";
import Link from "next/link";
import { OwnerShell } from "@/components/layout/OwnerShell";
import { Badge, Card } from "@/components/ui";
import { useWorkspace } from "@/services/demo/WorkspaceContext";
import { formatPaise } from "@/lib/money/paise";
import { Clock, ExternalLink } from "lucide-react";

export default function OwnerOrdersPage() {
  const { orders } = useWorkspace();

  return (
    <OwnerShell
      title="Live Orders"
      subtitle="Real-time order pipeline across guest QR dining and floor staff."
    >
      <div className="space-y-4">
        {orders.map((order) => (
          <Card key={order.id} padding="md" className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-tpBorder pb-3">
              <div className="flex items-center gap-3">
                <span className="font-serif font-bold text-lg text-mainText">
                  {order.orderNumber}
                </span>
                <Badge variant="burgundy" size="sm">{order.tableNumber}</Badge>
                <Badge
                  variant={
                    order.status === "ready" || order.status === "served"
                      ? "success"
                      : order.status === "cancelled"
                      ? "danger"
                      : "warning"
                  }
                  size="sm"
                >
                  {order.status.toUpperCase()}
                </Badge>
                <Badge variant="outline" size="sm">
                  Payment: {order.paymentStatus}
                </Badge>
              </div>
              <div className="flex items-center gap-4">
                <span className="flex items-center gap-1 text-xs text-mainText-muted font-mono">
                  <Clock className="w-3.5 h-3.5" />
                  {new Date(order.createdAt).toLocaleTimeString()}
                </span>
                <span className="font-mono font-bold text-base text-mainText">
                  {formatPaise(order.totalPaise)}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
              {order.items.map((item) => (
                <div
                  key={item.id}
                  className="p-2.5 rounded bg-canvas-subtle border border-tpBorder flex items-center justify-between"
                >
                  <span>
                    <strong>{item.quantity}x</strong> {item.name}{" "}
                    {item.variantName ? `(${item.variantName})` : ""}
                  </span>
                  <span className="text-mainText-muted uppercase text-[10px]">
                    {item.station}
                  </span>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-end gap-4 pt-1 text-xs">
              <Link
                href={`/r/juniper-courtyard/orders/${order.orderToken}`}
                className="text-burgundy font-semibold hover:underline inline-flex items-center gap-1"
              >
                Guest Live Tracker <ExternalLink className="w-3 h-3" />
              </Link>
              <Link
                href="/cashier"
                className="text-mainText font-semibold hover:text-burgundy inline-flex items-center gap-1"
              >
                Open in Cashier <ExternalLink className="w-3 h-3" />
              </Link>
            </div>
          </Card>
        ))}
      </div>
    </OwnerShell>
  );
}
