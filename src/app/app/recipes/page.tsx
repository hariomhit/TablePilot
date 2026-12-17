"use client";

import React from "react";
import { OwnerShell } from "@/components/layout/OwnerShell";
import { Badge, Card } from "@/components/ui";
import { useWorkspace } from "@/services/demo/WorkspaceContext";
import { formatPaise } from "@/lib/money/paise";
import { evaluateDishMargin } from "@/lib/engines/marginGuard";

export default function OwnerRecipesPage() {
  const { recipes, menuItems, restaurant } = useWorkspace();

  return (
    <OwnerShell
      title="Recipes & Bill of Materials"
      subtitle="Ingredient quantities, waste allowances, and portion costs linked directly to Margin Guard."
    >
      <div className="space-y-4">
        {recipes.map((r) => {
          const item = menuItems.find((m) => m.id === r.menuItemId);
          const evalResult = item
            ? evaluateDishMargin({
                menuPricePaise: item.pricePaise,
                gstRatePercent: restaurant.taxConfig.gstPercentage,
                priceIncludesTax: restaurant.taxConfig.displayInclusiveTaxes,
                confirmedRecipeCostPaise: r.totalConfirmedCostPaise,
                isRecipeReviewed: r.isReviewed,
                isCostConfirmed: true,
                thresholdPercent: restaurant.marginGuardThresholdPercent,
              })
            : null;

          return (
            <Card key={r.id} padding="md" className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-tpBorder pb-3">
                <div>
                  <h2 className="font-serif text-xl font-bold text-mainText">
                    {r.menuItemName}
                  </h2>
                  <p className="text-xs text-mainText-muted">
                    Yield: {r.yieldServings} serving(s) • Confirmed Cost:{" "}
                    <strong className="font-mono text-mainText">
                      {formatPaise(r.totalConfirmedCostPaise)}
                    </strong>
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={r.isReviewed ? "success" : "warning"} size="sm">
                    {r.isReviewed ? "Reviewed BOM" : "AI Estimate"}
                  </Badge>
                  {evalResult && evalResult.contributionMarginPercent !== null && (
                    <Badge
                      variant={
                        evalResult.status === "below_threshold" ? "danger" : "success"
                      }
                      size="sm"
                    >
                      Margin: {evalResult.contributionMarginPercent}%
                    </Badge>
                  )}
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-tpBorder text-mainText-muted uppercase tracking-wider">
                      <th className="py-2 pr-4">Ingredient</th>
                      <th className="py-2 pr-4">Quantity</th>
                      <th className="py-2 pr-4">Waste %</th>
                      <th className="py-2 pr-4">Unit Cost</th>
                      <th className="py-2">Verification</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-tpBorder">
                    {r.lines.map((line) => (
                      <tr key={line.ingredientId}>
                        <td className="py-2.5 pr-4 font-semibold text-mainText">
                          {line.ingredientName}
                        </td>
                        <td className="py-2.5 pr-4 font-mono">
                          {line.quantity} {line.unit}
                        </td>
                        <td className="py-2.5 pr-4 font-mono">{line.wastePercent}%</td>
                        <td className="py-2.5 pr-4 font-mono">
                          {formatPaise(line.unitCostPaise)}/{line.unit}
                        </td>
                        <td className="py-2.5">
                          <Badge
                            size="sm"
                            variant={line.isAiEstimate ? "warning" : "success"}
                          >
                            {line.isAiEstimate ? "AI Estimate" : "Confirmed"}
                          </Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          );
        })}
      </div>
    </OwnerShell>
  );
}
