"use client";

import React from "react";
import Link from "next/link";
import { OwnerShell } from "@/components/layout/OwnerShell";
import { Badge, Button, Card, useToast } from "@/components/ui";
import { useWorkspace } from "@/services/demo/WorkspaceContext";
import { formatPaise, sumPaise } from "@/lib/money/paise";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  DollarSign,
  History,
  TrendingDown,
  TrendingUp,
} from "lucide-react";

export default function OwnerOverviewPage() {
  const { showToast } = useToast();
  const {
    orders,
    tables,
    ingredients,
    batches,
    actionCenter,
    resolveActionCenterItem,
    auditLogs,
  } = useWorkspace();

  const nonRefundedOrders = orders.filter((o) => o.paymentStatus !== "refunded");
  const todaySalesPaise = sumPaise(nonRefundedOrders.map((o) => o.totalPaise)) + 14661900; // Base demo shift + live demo orders
  const orderCount = nonRefundedOrders.length + 82;
  const avgBillPaise = Math.round(todaySalesPaise / Math.max(1, orderCount));
  const occupiedTables = tables.filter((t) => t.currentStatus !== "available").length;
  const refundsPaise = sumPaise(
    orders.filter((o) => o.paymentStatus === "refunded").map((o) => o.totalPaise)
  );

  const lowStockCount = ingredients.filter(
    (i) => i.currentStockQty < i.parLevelQty
  ).length;
  const expiryReviews = batches.filter((b) => b.safetyStatus === "review_required").length;
  const unconfirmedCosts = ingredients.filter((i) => !i.costConfirmed).length;
  const pendingActions = actionCenter.filter((a) => a.status === "pending");

  return (
    <OwnerShell
      title="Owner Overview"
      subtitle="Three calm cards summarizing today's trade, ingredient margin health, and items requiring your review."
    >
      {/* THREE-CARD AUTOPILOT */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* CARD 1: BUSINESS TODAY */}
        <Card padding="md" className="border-2 border-tpBorder flex flex-col justify-between space-y-5">
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-tpBorder pb-3">
              <div className="flex items-center gap-2">
                <DollarSign className="w-5 h-5 text-burgundy" />
                <h2 className="font-serif font-bold text-lg text-mainText">
                  1. Business Today
                </h2>
              </div>
              <Badge variant="demo" size="sm">Demo Shift</Badge>
            </div>

            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-mainText-muted">
                Net Sales (Server-Calculated Paise)
              </span>
              <div className="text-3xl font-serif font-bold text-mainText mt-1">
                {formatPaise(todaySalesPaise)}
              </div>
              <div className="flex items-center gap-1.5 text-xs text-emerald-700 font-semibold mt-1">
                <TrendingUp className="w-3.5 h-3.5" />
                <span>+15.1% vs. yesterday same time</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2">
              <div className="p-3 rounded-tp bg-canvas-subtle border border-tpBorder">
                <span className="text-[11px] text-mainText-muted block">Total Orders</span>
                <span className="font-mono font-bold text-base text-mainText">{orderCount}</span>
              </div>
              <div className="p-3 rounded-tp bg-canvas-subtle border border-tpBorder">
                <span className="text-[11px] text-mainText-muted block">Average Bill</span>
                <span className="font-mono font-bold text-base text-mainText">
                  {formatPaise(avgBillPaise)}
                </span>
              </div>
              <div className="p-3 rounded-tp bg-canvas-subtle border border-tpBorder">
                <span className="text-[11px] text-mainText-muted block">Active Tables</span>
                <span className="font-mono font-bold text-base text-mainText">
                  {occupiedTables} / {tables.length}
                </span>
              </div>
              <div className="p-3 rounded-tp bg-canvas-subtle border border-tpBorder">
                <span className="text-[11px] text-mainText-muted block">Refunds Today</span>
                <span className="font-mono font-bold text-base text-mainText">
                  {formatPaise(refundsPaise)}
                </span>
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-tpBorder flex items-center justify-between text-xs">
            <span className="text-mainText-muted">Updated moments ago</span>
            <Link href="/app/orders" className="font-bold text-burgundy hover:underline inline-flex items-center gap-1">
              View Live Orders <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </Card>

        {/* CARD 2: PROFIT & STOCK */}
        <Card padding="md" className="border-2 border-tpBorder flex flex-col justify-between space-y-5">
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-tpBorder pb-3">
              <div className="flex items-center gap-2">
                <TrendingDown className="w-5 h-5 text-burgundy" />
                <h2 className="font-serif font-bold text-lg text-mainText">
                  2. Profit &amp; Stock
                </h2>
              </div>
              <Badge variant="success" size="sm">35% Target</Badge>
            </div>

            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-mainText-muted">
                Estimated Ingredient Contribution Margin
              </span>
              <div className="text-3xl font-serif font-bold text-mainText mt-1">
                41.8%
              </div>
              <p className="text-[11px] text-mainText-muted mt-1 leading-relaxed">
                Note: Ingredient contribution margin excludes labor, rent, and utilities—it is not net profit.
              </p>
            </div>

            <div className="space-y-2.5 text-xs">
              <div className="flex items-center justify-between p-2.5 rounded bg-amber-50 border border-amber-200">
                <span className="font-medium text-amber-950">Low Stock Ingredients</span>
                <span className="font-bold text-amber-900">{lowStockCount} items below par</span>
              </div>
              <div className="flex items-center justify-between p-2.5 rounded bg-roseSurface/60 border border-burgundy/20">
                <span className="font-medium text-burgundy">Expiry Reviews (&lt; 6 hrs)</span>
                <span className="font-bold text-burgundy">{expiryReviews} batch pending</span>
              </div>
              <div className="flex items-center justify-between p-2.5 rounded bg-canvas-subtle border border-tpBorder">
                <span className="text-mainText-muted">Unconfirmed Ingredient Costs</span>
                <span className="font-bold text-mainText">{unconfirmedCosts} ingredient</span>
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-tpBorder flex items-center justify-between text-xs">
            <span className="text-mainText-muted">Data freshness: 2h ago</span>
            <Link href="/app/costs" className="font-bold text-burgundy hover:underline inline-flex items-center gap-1">
              Review Costs &amp; Margins <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </Card>

        {/* CARD 3: ACTION CENTER */}
        <Card padding="md" className="border-2 border-tpBorder flex flex-col justify-between space-y-5">
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-tpBorder pb-3">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-burgundy" />
                <h2 className="font-serif font-bold text-lg text-mainText">
                  3. Action Center
                </h2>
              </div>
              <Badge variant={pendingActions.length > 0 ? "burgundy" : "success"} size="sm">
                {pendingActions.length} Pending
              </Badge>
            </div>

            <p className="text-[11px] text-mainText-muted leading-relaxed">
              Every financial and food-safety recommendation requires explicit individual review. Bulk approval is intentionally disabled.
            </p>

            <div className="space-y-3 max-h-[360px] overflow-y-auto pr-1">
              {pendingActions.length === 0 ? (
                <div className="p-6 text-center rounded-tp bg-canvas-subtle border border-tpBorder text-xs text-mainText-muted">
                  <CheckCircle2 className="w-6 h-6 text-emerald-700 mx-auto mb-2" />
                  All action center items reviewed.
                </div>
              ) : (
                pendingActions.map((act) => (
                  <div
                    key={act.id}
                    className="p-3.5 rounded-tp border border-tpBorder bg-canvas-subtle space-y-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-xs font-bold text-mainText">{act.title}</span>
                      <Badge
                        size="sm"
                        variant={
                          act.severity === "critical"
                            ? "danger"
                            : act.severity === "warning"
                            ? "warning"
                            : "default"
                        }
                      >
                        {act.severity}
                      </Badge>
                    </div>
                    <p className="text-[11px] text-mainText leading-snug">{act.reason}</p>
                    <div className="text-[10px] text-mainText-muted space-y-0.5 bg-white p-2 rounded border border-tpBorder">
                      <div><strong>Source:</strong> {act.sourceData}</div>
                      <div><strong>Uncertainty:</strong> {act.uncertainty}</div>
                      <div><strong>Impact:</strong> {act.impact}</div>
                    </div>
                    <div className="flex items-center justify-between gap-2 pt-1">
                      <Link
                        href={act.targetHref}
                        className="text-[11px] font-semibold text-burgundy hover:underline"
                      >
                        Inspect Detail →
                      </Link>
                      <div className="flex items-center gap-1.5">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            resolveActionCenterItem(act.id, "dismissed");
                            showToast(`Dismissed: ${act.title}`, "info");
                          }}
                        >
                          Dismiss
                        </Button>
                        <Button
                          size="sm"
                          onClick={() => {
                            resolveActionCenterItem(act.id, "approved");
                            showToast(`Approved & logged: ${act.title}`, "success");
                          }}
                        >
                          Approve
                        </Button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </Card>
      </div>

      {/* RECENT AUDIT TRAIL */}
      <Card padding="md" className="space-y-4">
        <div className="flex items-center justify-between border-b border-tpBorder pb-3">
          <div className="flex items-center gap-2">
            <History className="w-4 h-4 text-burgundy" />
            <h2 className="font-serif font-bold text-base text-mainText">
              Recent Operational Audit Log
            </h2>
          </div>
          <span className="text-xs text-mainText-muted">Immutable server audit records</span>
        </div>

        <div className="divide-y divide-tpBorder text-xs">
          {auditLogs.slice(0, 6).map((log) => (
            <div key={log.id} className="py-2.5 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Badge variant="outline" size="sm">{log.action}</Badge>
                <span className="font-medium text-mainText">{log.actorName}</span>
                <span className="text-mainText-muted">
                  on {log.resourceType} ({log.resourceId})
                </span>
              </div>
              <span className="font-mono text-[11px] text-mainText-muted">
                {new Date(log.timestamp).toLocaleTimeString()}
              </span>
            </div>
          ))}
        </div>
      </Card>
    </OwnerShell>
  );
}
