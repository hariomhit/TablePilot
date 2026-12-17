"use client";

import React, { useState } from "react";
import { OwnerShell } from "@/components/layout/OwnerShell";
import { Badge, Button, Card, FileUploadShell, useToast } from "@/components/ui";
import { useWorkspace } from "@/services/demo/WorkspaceContext";
import { formatPaise } from "@/lib/money/paise";
import { evaluateDishMargin } from "@/lib/engines/marginGuard";
import { AlertTriangle, CheckCircle2, FileText, TrendingUp } from "lucide-react";

export default function OwnerCostsAndOcrPage() {
  const { showToast } = useToast();
  const {
    invoices,
    approveInvoice,
    ingredients,
    menuItems,
    restaurant,
    updateMenuItemPrice,
  } = useWorkspace();
  const [ocrStatusNotice, setOcrStatusNotice] = useState<string | null>(null);

  return (
    <OwnerShell
      title="Invoice OCR, Cost Delta & Margin Guard"
      subtitle="Review supplier unit-cost changes against 30-day baselines and protect dish contribution margins."
    >
      {/* Private Invoice OCR Upload */}
      <Card padding="md" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-serif font-bold text-lg text-mainText">
              Private Supplier Invoice Upload
            </h2>
            <p className="text-xs text-mainText-muted">
              Uploaded documents are stored privately and never exposed via public storage URLs.
            </p>
          </div>
          <Badge variant="demo" size="sm">OCR Adapter: Demo Only</Badge>
        </div>

        <FileUploadShell
          label="Upload Supplier Bill (PDF / Photo)"
          accept=".pdf,image/*"
          onFileSelect={(file) => {
            setOcrStatusNotice(
              `File "${file.name}" staged locally. In Demo Mode, sample invoice #INV-2026-9812 below demonstrates reviewed OCR extraction without calling external Vision APIs.`
            );
            showToast("Invoice staged in local demo session.", "info");
          }}
        />

        {ocrStatusNotice && (
          <div className="p-3 rounded bg-amber-50 border border-amber-200 text-xs text-amber-950">
            {ocrStatusNotice}
          </div>
        )}
      </Card>

      {/* Invoice Review Queue */}
      <div className="space-y-4">
        <h2 className="font-serif text-xl font-bold text-mainText">
          Invoice Review &amp; 30-Day Cost Delta
        </h2>

        {invoices.map((inv) => (
          <Card key={inv.id} padding="md" className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-tpBorder pb-3">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded bg-roseSurface text-burgundy">
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-serif font-bold text-lg text-mainText">
                      {inv.invoiceNumber}
                    </span>
                    <Badge
                      variant={inv.status === "approved" ? "success" : "warning"}
                      size="sm"
                    >
                      {inv.status.replace("_", " ")}
                    </Badge>
                  </div>
                  <p className="text-xs text-mainText-muted">
                    {inv.supplierName} • Dated {inv.invoiceDate} • Total:{" "}
                    <strong className="font-mono">{formatPaise(inv.totalPaise)}</strong>
                  </p>
                </div>
              </div>

              {inv.status === "pending_review" && (
                <Button
                  size="sm"
                  onClick={() => {
                    approveInvoice(inv.id);
                    showToast(
                      `Invoice ${inv.invoiceNumber} approved and ingredient costs updated.`,
                      "success"
                    );
                  }}
                  leftIcon={<CheckCircle2 className="w-4 h-4" />}
                >
                  Approve &amp; Update Ingredient Costs
                </Button>
              )}
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-tpBorder text-mainText-muted uppercase">
                    <th className="py-2 pr-4">Line Item</th>
                    <th className="py-2 pr-4">Qty</th>
                    <th className="py-2 pr-4">Today Rate</th>
                    <th className="py-2 pr-4">Prev 30d Avg</th>
                    <th className="py-2 pr-4">Delta %</th>
                    <th className="py-2">OCR Confidence</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-tpBorder">
                  {inv.items.map((line) => (
                    <tr key={line.id}>
                      <td className="py-2.5 pr-4 font-semibold text-mainText">
                        {line.matchedIngredientName || line.rawDescription}
                      </td>
                      <td className="py-2.5 pr-4 font-mono">
                        {line.quantity} {line.unit}
                      </td>
                      <td className="py-2.5 pr-4 font-mono font-bold">
                        {formatPaise(line.unitRatePaise)}
                      </td>
                      <td className="py-2.5 pr-4 font-mono">
                        {line.previous30dAvgPaise
                          ? formatPaise(line.previous30dAvgPaise)
                          : "Insufficient history"}
                      </td>
                      <td className="py-2.5 pr-4">
                        {line.deltaPercent !== null ? (
                          <Badge
                            size="sm"
                            variant={line.isAnomaly ? "danger" : "warning"}
                          >
                            +{line.deltaPercent}%
                          </Badge>
                        ) : (
                          <span className="text-mainText-muted">Insufficient history</span>
                        )}
                      </td>
                      <td className="py-2.5 font-mono">
                        {Math.round(line.confidenceScore * 100)}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        ))}
      </div>

      {/* Ingredient Baseline Table (Including Insufficient History Example) */}
      <Card padding="md" className="space-y-3">
        <h2 className="font-serif text-lg font-bold text-mainText">
          Ingredient Unit Cost Baselines
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {ingredients.map((ing) => (
            <div
              key={ing.id}
              className="p-3.5 rounded-tp border border-tpBorder bg-canvas-subtle space-y-1.5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-xs text-mainText truncate">
                  {ing.name}
                </span>
                <Badge size="sm" variant={ing.costConfirmed ? "success" : "warning"}>
                  {ing.costConfirmed ? "Confirmed" : "Unconfirmed"}
                </Badge>
              </div>
              <div className="text-sm font-mono font-bold text-burgundy">
                {formatPaise(ing.currentUnitCostPaise)} / {ing.unit}
              </div>
              <div className="text-[11px] text-mainText-muted">
                30d Avg:{" "}
                {ing.previous30dAvgCostPaise
                  ? formatPaise(ing.previous30dAvgCostPaise)
                  : "Insufficient history"}
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Margin Guard Table */}
      <Card padding="md" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-tpBorder pb-3">
          <div>
            <h2 className="font-serif text-lg font-bold text-mainText">
              Margin Guard Radar (Threshold: {restaurant.marginGuardThresholdPercent}%)
            </h2>
            <p className="text-xs text-mainText-muted">
              Below {restaurant.marginGuardThresholdPercent}% indicates compressed contribution margin, not necessarily negative margin.
            </p>
          </div>
          <TrendingUp className="w-5 h-5 text-burgundy" />
        </div>

        <div className="divide-y divide-tpBorder">
          {menuItems.map((item) => {
            const evalRes = evaluateDishMargin({
              menuPricePaise: item.pricePaise,
              gstRatePercent: restaurant.taxConfig.gstPercentage,
              priceIncludesTax: restaurant.taxConfig.displayInclusiveTaxes,
              confirmedRecipeCostPaise: item.confirmedCostPaise ?? null,
              isRecipeReviewed: Boolean(item.confirmedCostPaise),
              isCostConfirmed: Boolean(item.confirmedCostPaise),
              thresholdPercent: restaurant.marginGuardThresholdPercent,
            });

            return (
              <div
                key={item.id}
                className="py-3.5 flex flex-wrap items-center justify-between gap-4 text-xs"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-sm text-mainText">
                      {item.name}
                    </span>
                    {evalRes.status === "below_threshold" && (
                      <Badge variant="danger" size="sm">
                        <AlertTriangle className="w-3 h-3" />
                        Below {restaurant.marginGuardThresholdPercent}%
                      </Badge>
                    )}
                    {evalRes.status === "healthy" && (
                      <Badge variant="success" size="sm">Healthy</Badge>
                    )}
                    {evalRes.status === "unverified_inputs" && (
                      <Badge variant="warning" size="sm">Needs Recipe/Cost Review</Badge>
                    )}
                  </div>
                  <p className="text-mainText-muted">
                    Net Menu: {formatPaise(evalRes.netRevenuePaise)} • Confirmed Cost:{" "}
                    {evalRes.recipeCostPaise !== null
                      ? formatPaise(evalRes.recipeCostPaise)
                      : "Unconfirmed"}
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <span className="font-mono font-bold text-base text-mainText">
                    {evalRes.contributionMarginPercent !== null
                      ? `${evalRes.contributionMarginPercent}%`
                      : "—"}
                  </span>
                  {evalRes.status === "below_threshold" && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        const bumped = item.pricePaise + 6000; // +₹60 review suggestion
                        updateMenuItemPrice(item.id, bumped);
                        showToast(
                          `Updated ${item.name} to ${formatPaise(bumped)} (honoring existing valid quotes).`,
                          "success"
                        );
                      }}
                    >
                      Approve +₹60 Review
                    </Button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </Card>
    </OwnerShell>
  );
}
