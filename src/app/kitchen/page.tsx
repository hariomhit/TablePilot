"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Wordmark } from "@/components/brand/Wordmark";
import { ModeBadge } from "@/components/brand/ModeBadge";
import { Badge, Button, Card, useToast } from "@/components/ui";
import { useWorkspace } from "@/services/demo/WorkspaceContext";
import { KitchenStation, OrderTicketStatus } from "@/types";
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Clock,
  Flame,
  RotateCcw,
  Volume2,
  VolumeX,
  Wifi,
} from "lucide-react";

const STATIONS: { id: "all" | KitchenStation; label: string }[] = [
  { id: "all", label: "All Stations" },
  { id: "tandoor", label: "Tandoor" },
  { id: "hot_line", label: "Hot Line" },
  { id: "oven", label: "Oven" },
  { id: "grill", label: "Grill" },
  { id: "cold", label: "Cold" },
  { id: "dessert", label: "Dessert" },
  { id: "beverage", label: "Beverage" },
];

export default function KitchenDisplayPage() {
  const { showToast } = useToast();
  const { kdsTickets, transitionKdsTicket, restaurant } = useWorkspace();

  const [stationFilter, setStationFilter] = useState<"all" | KitchenStation>("all");
  const [statusFilter, setStatusFilter] = useState<"active" | "completed">("active");
  const [soundEnabled, setSoundEnabled] = useState(false); // Never autoplay audio
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    const id = setInterval(() => setNowMs(Date.now()), 5000);
    return () => clearInterval(id);
  }, []);

  const filteredTickets = kdsTickets.filter((t) => {
    const stationMatch = stationFilter === "all" || t.station === stationFilter;
    const isCompleted = t.status === "served" || t.status === "cancelled";
    const statusMatch = statusFilter === "active" ? !isCompleted : isCompleted;
    return stationMatch && statusMatch;
  });

  const formatElapsed = (createdAt: number) => {
    const secs = Math.max(0, Math.floor((nowMs - createdAt) / 1000));
    const mins = Math.floor(secs / 60);
    const rem = secs % 60;
    return `${String(mins).padStart(2, "0")}m ${String(rem).padStart(2, "0")}s`;
  };

  const handleTransition = (ticketId: string, nextStatus: OrderTicketStatus, label: string) => {
    transitionKdsTicket(ticketId, nextStatus);
    showToast(`Ticket updated: ${label}`, "success");
  };

  return (
    <div className="min-h-screen bg-darkSurface text-white flex flex-col">
      {/* KDS Top Operational Bar */}
      <header className="bg-darkSurface-elevated border-b border-darkSurface-soft px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-4 sticky top-0 z-30">
        <div className="flex items-center gap-4">
          <Link
            href="/app"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#D4C7BA] hover:text-white"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Owner</span>
          </Link>
          <Wordmark size="sm" variant="light" />
          <span className="hidden md:inline text-xs font-semibold text-champagne border-l border-darkSurface-soft pl-4">
            Kitchen Sync • {restaurant.name}
          </span>
        </div>

        <div className="flex items-center gap-3">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-950/60 border border-emerald-700/60 text-emerald-300 text-xs font-medium">
            <Wifi className="w-3.5 h-3.5" />
            <span>Connected (Demo Sync)</span>
          </div>
          <button
            type="button"
            onClick={() => {
              setSoundEnabled(!soundEnabled);
              showToast(
                !soundEnabled ? "KDS alert chimes armed (manual)." : "KDS chimes muted.",
                "info"
              );
            }}
            aria-label={soundEnabled ? "Mute KDS alerts" : "Enable KDS alerts"}
            className="p-2 rounded-tp bg-darkSurface-soft text-[#D4C7BA] hover:text-white border border-darkSurface-soft"
          >
            {soundEnabled ? <Volume2 className="w-4 h-4 text-champagne" /> : <VolumeX className="w-4 h-4" />}
          </button>
          <ModeBadge />
        </div>
      </header>

      {/* Station & Status Filter Bar */}
      <div className="bg-darkSurface-elevated/60 border-b border-darkSurface-soft px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {STATIONS.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setStationFilter(s.id)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                stationFilter === s.id
                  ? "bg-burgundy text-white"
                  : "bg-darkSurface-soft text-[#D4C7BA] hover:text-white"
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setStatusFilter("active")}
            className={`px-3 py-1.5 rounded-tp text-xs font-semibold ${
              statusFilter === "active"
                ? "bg-champagne text-darkSurface"
                : "bg-darkSurface-soft text-[#D4C7BA]"
            }`}
          >
            Active Queue
          </button>
          <button
            type="button"
            onClick={() => setStatusFilter("completed")}
            className={`px-3 py-1.5 rounded-tp text-xs font-semibold ${
              statusFilter === "completed"
                ? "bg-champagne text-darkSurface"
                : "bg-darkSurface-soft text-[#D4C7BA]"
            }`}
          >
            Completed
          </button>
        </div>
      </div>

      {/* Tickets Grid */}
      <main className="flex-1 p-4 sm:p-6">
        {filteredTickets.length === 0 ? (
          <div className="max-w-md mx-auto mt-16 p-8 rounded-tp-xl bg-darkSurface-elevated border border-darkSurface-soft text-center space-y-2">
            <Flame className="w-8 h-8 text-champagne mx-auto" />
            <h2 className="font-serif text-xl font-bold text-white">No Tickets in Queue</h2>
            <p className="text-xs text-[#B4A89B]">
              Place an order from Guest QR Table 04 to test real-time station routing.
            </p>
            <div className="pt-2">
              <Link
                href="/q/demo-table-04"
                className="inline-flex items-center justify-center px-4 py-2 rounded-tp bg-burgundy text-white text-xs font-semibold"
              >
                Open Guest Table 04 Menu
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filteredTickets.map((ticket) => {
              const isUrgent = ticket.priority === "urgent" || ticket.priority === "rush";
              const mins = Math.floor((nowMs - ticket.createdAt) / 60000);
              const isOverdue = mins >= 12 && ticket.status !== "ready" && ticket.status !== "served";

              return (
                <Card
                  key={ticket.id}
                  variant="dark"
                  padding="none"
                  className={`flex flex-col justify-between border-t-4 ${
                    ticket.status === "ready"
                      ? "border-t-emerald-500"
                      : isOverdue || isUrgent
                      ? "border-t-amber-500"
                      : "border-t-burgundy-light"
                  }`}
                >
                  <div>
                    {/* Ticket Header */}
                    <div className="p-4 border-b border-darkSurface-soft flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-serif text-xl font-bold text-white">
                            {ticket.tableNumber}
                          </span>
                          <Badge variant="champagne" size="sm">
                            {ticket.station.toUpperCase()}
                          </Badge>
                        </div>
                        <span className="text-xs font-mono text-[#B4A89B]">
                          {ticket.orderNumber}
                        </span>
                      </div>

                      <div className="text-right space-y-1">
                        <div
                          className={`inline-flex items-center gap-1 text-xs font-mono font-bold ${
                            isOverdue ? "text-amber-400" : "text-[#D4C7BA]"
                          }`}
                        >
                          <Clock className="w-3.5 h-3.5" />
                          <span>{formatElapsed(ticket.createdAt)}</span>
                        </div>
                        <div>
                          <Badge
                            size="sm"
                            variant={
                              ticket.status === "ready"
                                ? "success"
                                : ticket.status === "new"
                                ? "danger"
                                : "warning"
                            }
                          >
                            {ticket.status.replace(/_/g, " ").toUpperCase()}
                          </Badge>
                        </div>
                      </div>
                    </div>

                    {/* Items */}
                    <div className="p-4 space-y-3 text-sm">
                      {ticket.items.map((item) => (
                        <div
                          key={item.id}
                          className="p-2.5 rounded bg-darkSurface border border-darkSurface-soft space-y-1"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <span className="font-bold text-white">
                              {item.quantity}x {item.name}
                            </span>
                          </div>
                          {item.variantName && (
                            <span className="text-xs text-champagne-light block">
                              Variant: {item.variantName}
                            </span>
                          )}
                          {item.modifiers.length > 0 && (
                            <span className="text-xs text-[#D4C7BA] block">
                              Mods: {item.modifiers.map((m) => m.name).join(", ")}
                            </span>
                          )}
                          {item.notes && (
                            <div className="text-xs text-amber-300 bg-amber-950/50 px-2 py-1 rounded border border-amber-700/50 flex items-start gap-1.5">
                              <AlertTriangle className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
                              <span>{item.notes}</span>
                            </div>
                          )}
                          {item.allergens && item.allergens.length > 0 && (
                            <span className="text-[10px] uppercase tracking-wider text-rose-300 block">
                              Allergens: {item.allergens.join(", ")}
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Ticket Action Controls */}
                  <div className="p-3 bg-darkSurface border-t border-darkSurface-soft flex flex-wrap gap-2">
                    {ticket.status === "new" && (
                      <Button
                        size="sm"
                        className="flex-1"
                        onClick={() => handleTransition(ticket.id, "accepted", "Accepted")}
                      >
                        Accept Ticket
                      </Button>
                    )}
                    {ticket.status === "accepted" && (
                      <Button
                        size="sm"
                        className="flex-1"
                        onClick={() => handleTransition(ticket.id, "preparing", "Preparing")}
                      >
                        Start Preparing
                      </Button>
                    )}
                    {ticket.status === "preparing" && (
                      <Button
                        size="sm"
                        className="flex-1 bg-emerald-700 hover:bg-emerald-800 border-emerald-900"
                        onClick={() => handleTransition(ticket.id, "ready", "Ready for Pickup")}
                        leftIcon={<CheckCircle2 className="w-4 h-4" />}
                      >
                        Mark Ready
                      </Button>
                    )}
                    {ticket.status === "ready" && (
                      <>
                        <Button
                          size="sm"
                          variant="outline"
                          className="text-white border-darkSurface-soft hover:bg-darkSurface-soft"
                          onClick={() =>
                            handleTransition(ticket.id, "preparing", "Recalled to Station")
                          }
                          leftIcon={<RotateCcw className="w-3.5 h-3.5" />}
                        >
                          Recall
                        </Button>
                        <Button
                          size="sm"
                          className="flex-1"
                          onClick={() => handleTransition(ticket.id, "served", "Served")}
                        >
                          Mark Served
                        </Button>
                      </>
                    )}
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
