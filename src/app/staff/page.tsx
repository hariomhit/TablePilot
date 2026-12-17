"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Wordmark } from "@/components/brand/Wordmark";
import { ModeBadge } from "@/components/brand/ModeBadge";
import { Badge, Button, Card, Tabs, useToast } from "@/components/ui";
import { useWorkspace } from "@/services/demo/WorkspaceContext";
import {
  ArrowLeft,
  BellRing,
  CheckCircle2,
  Receipt,
  Utensils,
} from "lucide-react";

export default function StaffWorkspacePage() {
  const { showToast } = useToast();
  const {
    tables,
    kdsTickets,
    clearTableRequest,
    transitionKdsTicket,
    activeBranchId,
    restaurant,
  } = useWorkspace();

  const [roleTab, setRoleTab] = useState("waiter");
  const branchTables = tables.filter((t) => t.branchId === activeBranchId);
  const readyTickets = kdsTickets.filter(
    (t) => t.status === "ready" || t.status === "out_for_table"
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
            Floor Operations • {restaurant.name}
          </span>
        </div>

        <div className="flex items-center gap-3">
          <Link href="/kitchen" className="text-xs font-semibold text-burgundy hover:underline">
            KDS
          </Link>
          <Link href="/cashier" className="text-xs font-semibold text-mainText hover:text-burgundy">
            Cashier
          </Link>
          <ModeBadge />
        </div>
      </header>

      <main className="tp-container py-8 space-y-6 flex-1">
        <Tabs
          tabs={[
            {
              id: "waiter",
              label: "Waiter Floor & Alerts",
              badge: branchTables.filter((t) => t.assistanceRequested || t.billRequested).length,
            },
            {
              id: "runner",
              label: "Runner Ready Pickup Queue",
              badge: readyTickets.length,
            },
          ]}
          activeTab={roleTab}
          onChange={setRoleTab}
        />

        {roleTab === "waiter" && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {branchTables.map((t) => (
              <Card
                key={t.id}
                padding="md"
                className={`space-y-4 ${
                  t.assistanceRequested || t.billRequested
                    ? "border-2 border-burgundy bg-roseSurface/25"
                    : ""
                }`}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="font-serif text-xl font-bold text-mainText">
                      {t.tableNumber}
                    </h2>
                    <span className="text-xs text-mainText-muted">
                      {t.zone} • {t.capacity} seats
                    </span>
                  </div>
                  <Badge
                    size="sm"
                    variant={
                      t.currentStatus === "available"
                        ? "success"
                        : t.currentStatus === "bill_requested"
                        ? "danger"
                        : "warning"
                    }
                  >
                    {t.currentStatus.replace(/_/g, " ")}
                  </Badge>
                </div>

                {t.assistanceRequested && (
                  <div className="p-2.5 rounded bg-amber-50 border border-amber-300 flex items-center justify-between text-xs">
                    <span className="flex items-center gap-1.5 font-semibold text-amber-950">
                      <BellRing className="w-4 h-4 text-amber-700" />
                      Guest called waiter
                    </span>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        clearTableRequest(t.id, "assistance");
                        showToast(`Assistance acknowledged for ${t.tableNumber}`, "success");
                      }}
                    >
                      Acknowledge
                    </Button>
                  </div>
                )}

                {t.billRequested && (
                  <div className="p-2.5 rounded bg-roseSurface border border-burgundy/30 flex items-center justify-between text-xs">
                    <span className="flex items-center gap-1.5 font-semibold text-burgundy">
                      <Receipt className="w-4 h-4" />
                      Bill requested
                    </span>
                    <Link
                      href="/cashier"
                      className="font-bold text-burgundy underline"
                    >
                      Open Cashier
                    </Link>
                  </div>
                )}

                <div className="pt-2 border-t border-tpBorder flex items-center justify-between text-xs">
                  <Link
                    href={`/q/${t.token}`}
                    className="font-semibold text-burgundy hover:underline inline-flex items-center gap-1"
                  >
                    <Utensils className="w-3.5 h-3.5" />
                    Add Items for Table
                  </Link>
                  {t.activeOrderId && (
                    <span className="font-mono text-mainText-muted">
                      Order active
                    </span>
                  )}
                </div>
              </Card>
            ))}
          </div>
        )}

        {roleTab === "runner" && (
          <div className="space-y-4">
            {readyTickets.length === 0 ? (
              <Card padding="lg" className="text-center text-sm text-mainText-muted">
                No dishes waiting at pass right now.
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {readyTickets.map((ticket) => (
                  <Card key={ticket.id} padding="md" className="space-y-4 border-l-4 border-l-emerald-600">
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="font-serif text-xl font-bold text-mainText block">
                          {ticket.tableNumber}
                        </span>
                        <span className="text-xs font-mono text-mainText-muted">
                          {ticket.orderNumber} • Pass: {ticket.station.toUpperCase()}
                        </span>
                      </div>
                      <Badge variant="success" size="sm">
                        {ticket.status === "ready" ? "Ready at Pass" : "Out for Table"}
                      </Badge>
                    </div>

                    <div className="space-y-1 text-xs bg-canvas-subtle p-3 rounded border border-tpBorder">
                      {ticket.items.map((item) => (
                        <div key={item.id} className="font-medium text-mainText">
                          {item.quantity}x {item.name}
                        </div>
                      ))}
                    </div>

                    <div className="flex gap-2">
                      {ticket.status === "ready" && (
                        <Button
                          size="sm"
                          variant="outline"
                          className="flex-1"
                          onClick={() => {
                            transitionKdsTicket(ticket.id, "out_for_table");
                            showToast(`Collected ${ticket.orderNumber} for ${ticket.tableNumber}`, "info");
                          }}
                        >
                          Collect from Pass
                        </Button>
                      )}
                      <Button
                        size="sm"
                        className="flex-1"
                        onClick={() => {
                          transitionKdsTicket(ticket.id, "served");
                          showToast(`Confirmed delivery to ${ticket.tableNumber}`, "success");
                        }}
                        leftIcon={<CheckCircle2 className="w-4 h-4" />}
                      >
                        Confirm Served
                      </Button>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
