"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ModeBadge } from "@/components/brand/ModeBadge";
import { useWorkspace } from "@/services/demo/WorkspaceContext";
import { Badge, useToast } from "@/components/ui";
import {
  Bell,
  Compass,
  Mic,
  ShoppingBag,
  Clock,
  UtensilsCrossed,
  Gift,
} from "lucide-react";

interface GuestShellProps {
  restaurantSlug: string;
  children: React.ReactNode;
  onOpenAssistant?: () => void;
  hideAssistantOrb?: boolean;
}

export const GuestShell: React.FC<GuestShellProps> = ({
  restaurantSlug,
  children,
  onOpenAssistant,
  hideAssistantOrb = false,
}) => {
  const pathname = usePathname();
  const { showToast } = useToast();
  const {
    restaurant,
    tables,
    activeTableToken,
    cart,
    orders,
    requestTableAssistance,
    sendTableServiceAlert,
    loadGuestVenueBySlug,
  } = useWorkspace();

  useEffect(() => {
    if (restaurantSlug) {
      void loadGuestVenueBySlug(restaurantSlug);
    }
  }, [restaurantSlug, loadGuestVenueBySlug]);

  const currentTable =
    tables.find((t) => t.token === activeTableToken) || tables[1];
  const cartCount = cart.reduce((acc, item) => acc + item.quantity, 0);
  const latestOrder = orders.find((o) => o.tableToken === activeTableToken) || orders[0];

  const navItems = [
    {
      label: "Discover",
      href: `/r/${restaurantSlug}/menu?view=discover`,
      icon: Compass,
      active: false,
    },
    {
      label: "Menu",
      href: `/r/${restaurantSlug}/menu`,
      icon: UtensilsCrossed,
      active: pathname.endsWith("/menu"),
    },
    {
      label: "Orders",
      href: latestOrder
        ? `/r/${restaurantSlug}/orders/${latestOrder.orderToken}`
        : `/r/${restaurantSlug}/menu`,
      icon: Clock,
      active: pathname.includes("/orders/"),
    },
    {
      label: "Rewards",
      href: `/r/${restaurantSlug}/wallet`,
      icon: Gift,
      active: pathname.endsWith("/wallet"),
    },
    {
      label: "Cart",
      href: `/r/${restaurantSlug}/cart`,
      icon: ShoppingBag,
      badge: cartCount > 0 ? cartCount : undefined,
      active: pathname.endsWith("/cart") || pathname.endsWith("/checkout"),
    },
  ];

  return (
    <div className="min-h-screen bg-canvas text-mainText flex flex-col pb-24">
      {/* Guest Venue Header */}
      <header className="sticky top-0 z-30 bg-[#FAF7F2]/90 backdrop-blur-md border-b border-tpBorder px-4 py-3 shadow-sm">
        <div className="max-w-3xl mx-auto flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <Link
                href={`/r/${restaurantSlug}/menu`}
                className="font-serif font-bold text-lg text-mainText truncate hover:text-[#4D0516]"
              >
                {restaurant.name}
              </Link>
              <Badge variant="burgundy" size="sm">
                {currentTable?.tableNumber || "Table 04"}
              </Badge>
            </div>
            <span className="text-[11px] text-mainText-muted block truncate">
              {currentTable?.zone || "Dining Hall"} • Live Synced Table QR
            </span>
          </div>

          <div className="flex items-center gap-2 flex-shrink-0">
            <button
              type="button"
              onClick={() => {
                requestTableAssistance(activeTableToken, "assistance");
                sendTableServiceAlert(activeTableToken, "call_server");
                showToast("Server notified for your table.", "success");
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-[#4D0516] bg-roseSurface/80 hover:bg-roseSurface border border-[#4D0516]/20 transition-all active:scale-95"
              aria-label="Call waiter"
            >
              <Bell className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Call Staff</span>
            </button>
            <ModeBadge className="hidden sm:inline-flex" />
          </div>
        </div>
      </header>

      {/* Main Guest Content */}
      <main className="flex-1 max-w-3xl w-full mx-auto px-4 py-6 space-y-6">
        {children}
      </main>

      {/* Safe-Area Center Assistant Orb (Never covers checkout actions) */}
      {!hideAssistantOrb && onOpenAssistant && (
        <div className="fixed bottom-20 left-1/2 -translate-x-1/2 z-40">
          <button
            type="button"
            onClick={onOpenAssistant}
            className="flex items-center gap-2 px-4 py-2.5 rounded-full bg-burgundy text-white shadow-elevated border border-champagne/40 text-xs font-semibold hover:bg-burgundy-hover transition-transform active:scale-95"
            aria-label="Open Voice & Craving Assistant"
          >
            <Mic className="w-4 h-4 text-champagne-light" />
            <span>Voice &amp; Cravings</span>
          </button>
        </div>
      )}

      {/* Fixed Bottom Navigation */}
      <nav
        aria-label="Guest Dining Navigation"
        className="fixed bottom-0 left-0 right-0 z-30 bg-white border-t border-tpBorder px-2 py-2"
      >
        <div className="max-w-3xl mx-auto grid grid-cols-5 gap-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.label}
                href={item.href}
                className={`relative flex flex-col items-center justify-center py-1.5 rounded-tp text-[11px] font-medium transition-colors ${
                  item.active
                    ? "text-burgundy font-bold bg-roseSurface/40"
                    : "text-mainText-muted hover:text-mainText"
                }`}
              >
                <div className="relative">
                  <Icon className="w-5 h-5" />
                  {item.badge !== undefined && (
                    <span className="absolute -top-1.5 -right-2.5 min-w-[16px] h-4 px-1 rounded-full bg-burgundy text-white text-[10px] font-bold flex items-center justify-center">
                      {item.badge}
                    </span>
                  )}
                </div>
                <span className="mt-0.5">{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
};
