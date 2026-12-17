"use client";

import React from "react";
import { OwnerShell } from "@/components/layout/OwnerShell";
import { Badge, Button, Card, useToast } from "@/components/ui";
import { useWorkspace } from "@/services/demo/WorkspaceContext";
import { formatPaise } from "@/lib/money/paise";
import { CheckCircle2, ShoppingBag } from "lucide-react";

export default function OwnerPurchasesPage() {
  const { showToast } = useToast();
  const { purchaseOrders, approvePurchaseOrder } = useWorkspace();

  return (
    <OwnerShell
      title="Predictive Sourcing & Purchase Orders"
      subtitle="Review suggested stock orders grounded in par levels, shelf life, and verified supplier rates."
    >
      <div className="space-y-4">
        {purchaseOrders.map((po) => (
          <Card key={po.id} padding="md" className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-tpBorder pb-3">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded bg-roseSurface text-burgundy">
                  <ShoppingBag className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-serif font-bold text-lg text-mainText">
                      PO #{po.id.toUpperCase()}
                    </span>
                    <Badge
                      variant={po.status === "approved" ? "success" : "warning"}
                      size="sm"
                    >
                      {po.status.toUpperCase()}
                    </Badge>
                  </div>
                  <p className="text-xs text-mainText-muted">{po.supplierName}</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <span className="font-mono font-bold text-base text-mainText">
                  Est. {formatPaise(po.estimatedTotalPaise)}
                </span>
                {po.status === "draft" && (
                  <Button
                    size="sm"
                    onClick={() => {
                      approvePurchaseOrder(po.id);
                      showToast("Purchase Order approved and logged.", "success");
                    }}
                    leftIcon={<CheckCircle2 className="w-4 h-4" />}
                  >
                    Approve PO
                  </Button>
                )}
              </div>
            </div>

            <div className="p-3 rounded bg-canvas-subtle border border-tpBorder text-xs text-mainText-muted">
              <strong>Recommendation Reason:</strong> {po.sourceReason}
            </div>

            <div className="divide-y divide-tpBorder text-xs">
              {po.items.map((item) => (
                <div key={item.ingredientId} className="py-2 flex items-center justify-between">
                  <span className="font-semibold text-mainText">
                    {item.ingredientName} ({item.orderedQty} {item.unit})
                  </span>
                  <span className="font-mono text-mainText-muted">
                    {formatPaise(item.estimatedUnitCostPaise)}/{item.unit}
                  </span>
                </div>
              ))}
            </div>
          </Card>
        ))}
      </div>
    </OwnerShell>
  );
}
