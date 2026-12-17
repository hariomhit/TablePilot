"use client";

import React from "react";
import { OwnerShell } from "@/components/layout/OwnerShell";
import { Badge, Card } from "@/components/ui";
import { useWorkspace } from "@/services/demo/WorkspaceContext";
import { AlertTriangle, Package } from "lucide-react";

export default function OwnerInventoryPage() {
  const { ingredients, batches, activeBranchId } = useWorkspace();
  const branchBatches = batches.filter((b) => b.branchId === activeBranchId);

  return (
    <OwnerShell
      title="Inventory Batches & Expiry Radar"
      subtitle="Monitor stock par levels, storage conditions, and under-6-hour freshness reviews."
    >
      <Card padding="md" className="space-y-4">
        <div className="flex items-center justify-between border-b border-tpBorder pb-3">
          <h2 className="font-serif font-bold text-lg text-mainText">
            Perishable Batches &amp; Use-By Radar
          </h2>
          <span className="text-xs text-mainText-muted">
            Under-6-hour countdown triggers chef freshness review (no auto-safety approval).
          </span>
        </div>

        <div className="space-y-3">
          {branchBatches.map((b) => (
            <div
              key={b.id}
              className="p-4 rounded-tp border border-tpBorder bg-canvas-subtle flex flex-wrap items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3">
                <div className="p-2 rounded bg-white border border-tpBorder text-burgundy">
                  <Package className="w-5 h-5" />
                </div>
                <div>
                  <span className="font-semibold text-sm text-mainText block">
                    {b.ingredientName} • Batch {b.batchCode}
                  </span>
                  <span className="text-xs text-mainText-muted">
                    {b.quantity} {b.unit} • Storage: {b.storageLocation.replace(/_/g, " ")}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-3">
                {b.safetyStatus === "review_required" ? (
                  <Badge variant="warning" size="sm">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    &lt; 6h Review Required
                  </Badge>
                ) : (
                  <Badge variant="success" size="sm">Freshness Verified</Badge>
                )}
              </div>
            </div>
          ))}
        </div>
      </Card>

      <Card padding="md" className="space-y-3">
        <h2 className="font-serif font-bold text-lg text-mainText">
          Ingredient Stock Levels vs Par
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {ingredients.map((ing) => {
            const isLow = ing.currentStockQty < ing.parLevelQty;
            return (
              <div
                key={ing.id}
                className={`p-4 rounded-tp border space-y-1.5 ${
                  isLow ? "bg-amber-50/70 border-amber-300" : "bg-white border-tpBorder"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-xs text-mainText">{ing.name}</span>
                  <Badge size="sm" variant={isLow ? "warning" : "success"}>
                    {isLow ? "Low Stock" : "Healthy"}
                  </Badge>
                </div>
                <div className="text-lg font-mono font-bold text-mainText">
                  {ing.currentStockQty} {ing.unit}
                </div>
                <span className="text-[11px] text-mainText-muted block">
                  Par level: {ing.parLevelQty} {ing.unit}
                </span>
              </div>
            );
          })}
        </div>
      </Card>
    </OwnerShell>
  );
}
