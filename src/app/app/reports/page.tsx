"use client";

import React from "react";
import { OwnerShell } from "@/components/layout/OwnerShell";
import { Badge, Button, Card, useToast } from "@/components/ui";
import { useWorkspace } from "@/services/demo/WorkspaceContext";
import { formatPaise, sumPaise } from "@/lib/money/paise";
import { Download, Info } from "lucide-react";

export default function OwnerReportsPage() {
  const { showToast } = useToast();
  const { orders, branches, activeBranchId } = useWorkspace();

  const branchName =
    branches.find((b) => b.id === activeBranchId)?.name || "All Branches";

  const grossSales = sumPaise(orders.map((o) => o.subtotalPaise));
  const gstCollected = sumPaise(orders.map((o) => o.gstPaise));
  const serviceCharge = sumPaise(orders.map((o) => o.serviceChargePaise));
  const refunds = sumPaise(
    orders.filter((o) => o.paymentStatus === "refunded").map((o) => o.totalPaise)
  );

  const handleExportCsv = () => {
    const header = "OrderNumber,Table,Status,Payment,SubtotalINR,GSTINR,TotalINR\n";
    const rows = orders
      .map(
        (o) =>
          `${o.orderNumber},${o.tableNumber},${o.status},${o.paymentStatus},${(
            o.subtotalPaise / 100
          ).toFixed(2)},${(o.gstPaise / 100).toFixed(2)},${(
            o.totalPaise / 100
          ).toFixed(2)}`
      )
      .join("\n");

    const blob = new Blob([header + rows], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `tablepilot-report-${activeBranchId}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast("CSV report exported.", "success");
  };

  return (
    <OwnerShell
      title="Financial & Operational Reports"
      subtitle={`Branch: ${branchName} • All totals computed in integer minor units (paise).`}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Badge variant="demo" size="sm">Synthetic Demo Shift Ledger</Badge>
        <Button
          size="sm"
          variant="outline"
          onClick={handleExportCsv}
          leftIcon={<Download className="w-4 h-4" />}
        >
          Export Orders CSV
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card padding="md">
          <span className="text-xs font-semibold uppercase text-mainText-muted">
            Live Order Subtotals
          </span>
          <div className="text-2xl font-serif font-bold text-mainText mt-1">
            {formatPaise(grossSales)}
          </div>
        </Card>
        <Card padding="md">
          <span className="text-xs font-semibold uppercase text-mainText-muted">
            GST Collected (5%)
          </span>
          <div className="text-2xl font-serif font-bold text-mainText mt-1">
            {formatPaise(gstCollected)}
          </div>
        </Card>
        <Card padding="md">
          <span className="text-xs font-semibold uppercase text-mainText-muted">
            Service Charge
          </span>
          <div className="text-2xl font-serif font-bold text-mainText mt-1">
            {formatPaise(serviceCharge)}
          </div>
        </Card>
        <Card padding="md">
          <span className="text-xs font-semibold uppercase text-mainText-muted">
            Authorized Refunds
          </span>
          <div className="text-2xl font-serif font-bold text-red-700 mt-1">
            {formatPaise(refunds)}
          </div>
        </Card>
      </div>

      <Card padding="md" className="bg-canvas-subtle border border-tpBorder space-y-2 text-xs text-mainText-muted">
        <div className="flex items-center gap-2 font-semibold text-mainText">
          <Info className="w-4 h-4 text-burgundy" />
          <span>Metric Definitions &amp; Net Profit Disclosure</span>
        </div>
        <p>
          <strong>Ingredient Contribution Margin</strong> = (Net Menu Revenue − Confirmed Recipe Ingredient Cost) / Net Menu Revenue.
          Net/operating profit is intentionally withheld unless full fixed overheads (rent, payroll, utilities) are recorded.
        </p>
      </Card>
    </OwnerShell>
  );
}
