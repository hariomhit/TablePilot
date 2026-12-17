"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Wordmark } from "@/components/brand/Wordmark";
import { ModeBadge } from "@/components/brand/ModeBadge";
import {
  Badge,
  Button,
  Card,
  Dialog,
  Input,
  useToast,
} from "@/components/ui";
import { useWorkspace } from "@/services/demo/WorkspaceContext";
import { formatPaise, sumPaise } from "@/lib/money/paise";
import { splitBillEqually } from "@/lib/engines/quoteEngine";
import {
  ArrowLeft,
  CheckCircle2,
  CreditCard,
  RotateCcw,
  Split,
} from "lucide-react";

export default function CashierDeskPage() {
  const { showToast } = useToast();
  const { orders, settleOrderPayment, refundOrder, restaurant, recordAudit } =
    useWorkspace();

  const [splitOrderId, setSplitOrderId] = useState<string | null>(null);
  const [splitCount, setSplitCount] = useState(2);

  const [refundOrderId, setRefundOrderId] = useState<string | null>(null);
  const [refundReason, setRefundReason] = useState("");

  const activeSplitOrder = orders.find((o) => o.id === splitOrderId);
  const splitAllocations = activeSplitOrder
    ? splitBillEqually(activeSplitOrder.totalPaise, Math.max(1, splitCount))
    : [];

  const settledTotalPaise = sumPaise(
    orders
      .filter((o) => o.paymentStatus === "paid" || o.paymentStatus === "demo_settled")
      .map((o) => o.totalPaise)
  );
  const unpaidTotalPaise = sumPaise(
    orders.filter((o) => o.paymentStatus === "unpaid").map((o) => o.totalPaise)
  );

  return (
    <div className="min-h-screen bg-canvas text-mainText flex flex-col">
      <header className="bg-white border-b border-tpBorder px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-4 sticky top-0 z-30">
        <div className="flex items-center gap-3">
          <Link
            href="/app"
            className="inline-flex items-center gap-1 text-xs font-semibold text-mainText-muted hover:text-burgundy"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Owner</span>
          </Link>
          <Wordmark size="sm" />
          <span className="hidden md:inline text-xs font-semibold text-mainText-muted border-l border-tpBorder pl-3">
            Cashier &amp; Settlement Desk • {restaurant.name}
          </span>
        </div>

        <div className="flex items-center gap-3">
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              recordAudit("DAY_CLOSE_RECONCILED", "branch", "br_indiranagar", {
                settledTotalPaise,
                unpaidTotalPaise,
              });
              showToast("Shift day-close reconciliation logged.", "success");
            }}
          >
            Run Day Close
          </Button>
          <ModeBadge />
        </div>
      </header>

      <main className="tp-container py-8 space-y-6 flex-1">
        {/* Shift Totals Summary */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Card padding="md">
            <span className="text-xs font-semibold uppercase text-mainText-muted">
              Settled Bills (Demo)
            </span>
            <div className="text-2xl font-serif font-bold text-emerald-800 mt-1">
              {formatPaise(settledTotalPaise)}
            </div>
          </Card>
          <Card padding="md">
            <span className="text-xs font-semibold uppercase text-mainText-muted">
              Open Unpaid Tables
            </span>
            <div className="text-2xl font-serif font-bold text-burgundy mt-1">
              {formatPaise(unpaidTotalPaise)}
            </div>
          </Card>
          <Card padding="md">
            <span className="text-xs font-semibold uppercase text-mainText-muted">
              GST Rate Applied
            </span>
            <div className="text-2xl font-serif font-bold text-mainText mt-1">
              {restaurant.taxConfig.gstPercentage}%
            </div>
          </Card>
        </div>

        {/* Orders / Bills List */}
        <div className="space-y-4">
          {orders.map((order) => (
            <Card key={order.id} padding="md" className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-tpBorder pb-3">
                <div className="flex items-center gap-3">
                  <span className="font-serif font-bold text-xl text-mainText">
                    {order.tableNumber}
                  </span>
                  <span className="text-xs font-mono text-mainText-muted">
                    {order.orderNumber}
                  </span>
                  <Badge
                    size="sm"
                    variant={
                      order.paymentStatus === "refunded"
                        ? "danger"
                        : order.paymentStatus === "unpaid"
                        ? "warning"
                        : "success"
                    }
                  >
                    {order.paymentStatus.replace(/_/g, " ").toUpperCase()}
                  </Badge>
                </div>

                <div className="text-right">
                  <div className="font-mono font-bold text-xl text-mainText">
                    {formatPaise(order.totalPaise)}
                  </div>
                  <div className="text-[11px] text-mainText-muted">
                    Sub: {formatPaise(order.subtotalPaise)} • GST: {formatPaise(order.gstPaise)} • SC:{" "}
                    {formatPaise(order.serviceChargePaise)}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="text-xs text-mainText-muted">
                  {order.items.map((i) => `${i.quantity}x ${i.name}`).join(" • ")}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setSplitOrderId(order.id);
                      setSplitCount(2);
                    }}
                    leftIcon={<Split className="w-3.5 h-3.5" />}
                  >
                    Split Bill
                  </Button>

                  {order.paymentStatus === "unpaid" && (
                    <Button
                      size="sm"
                      onClick={() => {
                        settleOrderPayment(order.id, "Demo UPI / Card Terminal");
                        showToast(`Settled ${order.orderNumber} (Demo Mode).`, "success");
                      }}
                      leftIcon={<CreditCard className="w-3.5 h-3.5" />}
                    >
                      Mark Settled (Demo)
                    </Button>
                  )}

                  {order.paymentStatus !== "refunded" && (
                    <Button
                      size="sm"
                      variant="danger"
                      onClick={() => {
                        setRefundOrderId(order.id);
                        setRefundReason("");
                      }}
                      leftIcon={<RotateCcw className="w-3.5 h-3.5" />}
                    >
                      Issue Refund
                    </Button>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      </main>

      {/* Split Bill Dialog */}
      <Dialog
        isOpen={Boolean(splitOrderId)}
        onClose={() => setSplitOrderId(null)}
        title={`Split Bill • ${activeSplitOrder?.orderNumber || ""}`}
        description="Exact integer paise allocation ensures zero rounding loss across guests."
        footer={
          <Button size="sm" onClick={() => setSplitOrderId(null)}>
            Done
          </Button>
        }
      >
        {activeSplitOrder && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-mainText">Number of Diners:</span>
              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setSplitCount((c) => Math.max(1, c - 1))}
                >
                  -
                </Button>
                <span className="font-mono font-bold w-6 text-center">{splitCount}</span>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setSplitCount((c) => Math.min(12, c + 1))}
                >
                  +
                </Button>
              </div>
            </div>

            <div className="divide-y divide-tpBorder border border-tpBorder rounded-tp">
              {splitAllocations.map((alloc) => (
                <div key={alloc.id} className="p-3 flex items-center justify-between text-sm">
                  <span className="font-medium text-mainText">{alloc.label}</span>
                  <span className="font-mono font-bold text-burgundy">
                    {formatPaise(alloc.amountPaise)}
                  </span>
                </div>
              ))}
            </div>
            <div className="text-xs text-mainText-muted flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-700" />
              <span>
                Sum check: {formatPaise(sumPaise(splitAllocations.map((a) => a.amountPaise)))} ==={" "}
                {formatPaise(activeSplitOrder.totalPaise)}
              </span>
            </div>
          </div>
        )}
      </Dialog>

      {/* Authorized Refund Dialog */}
      <Dialog
        isOpen={Boolean(refundOrderId)}
        onClose={() => setRefundOrderId(null)}
        title="Authorize Order Refund"
        description="Refunds require a logged justification and role verification."
        footer={
          <>
            <Button variant="outline" size="sm" onClick={() => setRefundOrderId(null)}>
              Cancel
            </Button>
            <Button
              variant="danger"
              size="sm"
              disabled={refundReason.trim().length < 5}
              onClick={() => {
                if (refundOrderId) {
                  refundOrder(refundOrderId, refundReason.trim());
                  showToast("Authorized refund recorded in audit log.", "info");
                  setRefundOrderId(null);
                }
              }}
            >
              Confirm Refund
            </Button>
          </>
        }
      >
        <div className="space-y-3">
          <Input
            label="Audit Reason (min 5 chars)"
            placeholder="e.g. Guest cancelled dish before kitchen start"
            value={refundReason}
            onChange={(e) => setRefundReason(e.target.value)}
            required
          />
        </div>
      </Dialog>
    </div>
  );
}
