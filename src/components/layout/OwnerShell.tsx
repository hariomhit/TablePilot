"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Wordmark } from "@/components/brand/Wordmark";
import { ModeBadge } from "@/components/brand/ModeBadge";
import { Drawer } from "@/components/ui";
import { ProfileMenu } from "@/components/auth/ProfileMenu";
import { useWorkspace } from "@/services/demo/WorkspaceContext";
import {
  LayoutDashboard,
  ClipboardList,
  QrCode,
  UtensilsCrossed,
  Image as ImageIcon,
  ChefHat,
  TrendingDown,
  Package,
  Truck,
  ShoppingBag,
  Users,
  Gift,
  Megaphone,
  BarChart3,
  UserCog,
  Plug,
  Settings,
  HelpCircle,
  Flame,
  Menu,
  ExternalLink,
  CreditCard,
} from "lucide-react";

const OWNER_NAV = [
  { label: "Owner Overview", href: "/app", icon: LayoutDashboard },
  { label: "Orders", href: "/app/orders", icon: ClipboardList },
  { label: "Tables & QR", href: "/app/tables", icon: QrCode },
  { label: "Menu Studio", href: "/app/menu", icon: UtensilsCrossed },
  { label: "Media & Reels", href: "/app/media", icon: ImageIcon },
  { label: "Recipes & BOM", href: "/app/recipes", icon: ChefHat },
  { label: "Costs & OCR", href: "/app/costs", icon: TrendingDown },
  { label: "Inventory", href: "/app/inventory", icon: Package },
  { label: "Suppliers", href: "/app/suppliers", icon: Truck },
  { label: "Purchases", href: "/app/purchases", icon: ShoppingBag },
  { label: "Customers & VIP", href: "/app/customers", icon: Users },
  { label: "Loyalty", href: "/app/loyalty", icon: Gift },
  { label: "Campaigns", href: "/app/campaigns", icon: Megaphone },
  { label: "Reports", href: "/app/reports", icon: BarChart3 },
  { label: "Staff", href: "/app/staff", icon: UserCog },
  { label: "Integrations", href: "/app/integrations", icon: Plug },
  { label: "Subscription & Plan", href: "/app/billing", icon: CreditCard },
  { label: "Settings & UPI QR", href: "/app/settings", icon: Settings },
  { label: "Help", href: "/app/help", icon: HelpCircle },
];

export const OwnerShell: React.FC<{
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}> = ({ title, subtitle, children }) => {
  const pathname = usePathname();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const {
    branches,
    activeBranchId,
    setActiveBranchId,
    restaurant,
    isFirebaseLiveSynced,
  } = useWorkspace();

  const renderLinks = (onNavigate?: () => void) => (
    <nav className="space-y-1">
      {OWNER_NAV.map((item) => {
        const Icon = item.icon;
        const isActive =
          item.href === "/app"
            ? pathname === "/app"
            : pathname.startsWith(item.href);

        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={`flex items-center gap-2.5 px-3 py-2 rounded-tp text-xs font-medium transition-colors ${
              isActive
                ? "bg-burgundy text-white font-semibold shadow-fine"
                : "text-mainText-muted hover:text-mainText hover:bg-canvas-subtle"
            }`}
          >
            <Icon className="w-4 h-4 flex-shrink-0" />
            <span className="truncate">{item.label}</span>
          </Link>
        );
      })}

      <div className="pt-4 mt-4 border-t border-tpBorder space-y-1">
        <span className="px-3 text-[10px] font-bold uppercase tracking-wider text-mainText-subtle block pb-1">
          Live Floor Terminals
        </span>
        <Link
          href="/kitchen"
          className="flex items-center justify-between px-3 py-2 rounded-tp text-xs font-medium text-burgundy bg-roseSurface/50 hover:bg-roseSurface"
        >
          <span className="flex items-center gap-2">
            <Flame className="w-4 h-4" />
            Kitchen Display
          </span>
          <ExternalLink className="w-3 h-3" />
        </Link>
        <Link
          href="/staff"
          className="flex items-center justify-between px-3 py-2 rounded-tp text-xs font-medium text-mainText hover:bg-canvas-subtle"
        >
          <span>Waiter &amp; Runner</span>
          <ExternalLink className="w-3 h-3" />
        </Link>
        <Link
          href="/cashier"
          className="flex items-center justify-between px-3 py-2 rounded-tp text-xs font-medium text-mainText hover:bg-canvas-subtle"
        >
          <span>Cashier Desk</span>
          <ExternalLink className="w-3 h-3" />
        </Link>
        <Link
          href={`/table/4?r=${encodeURIComponent(restaurant.slug)}`}
          className="flex items-center justify-between px-3 py-2 rounded-tp text-xs font-medium text-mainText hover:bg-canvas-subtle"
        >
          <span>Guest Table #4 QR</span>
          <ExternalLink className="w-3 h-3" />
        </Link>
      </div>
    </nav>
  );

  return (
    <div className="min-h-screen bg-canvas text-mainText flex flex-col">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 bg-white/85 backdrop-blur-md border-b border-tpBorder px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileNavOpen(true)}
            aria-label="Open owner sidebar"
            className="lg:hidden p-2 rounded-tp text-mainText hover:bg-canvas-subtle"
          >
            <Menu className="w-5 h-5" />
          </button>
          <Link href="/">
            <Wordmark size="sm" />
          </Link>
          <span className="hidden md:inline text-xs font-semibold text-mainText-muted border-l border-tpBorder pl-3">
            {restaurant.name}
          </span>
        </div>

        <div className="flex items-center gap-3">
          <select
            aria-label="Active Branch"
            value={activeBranchId}
            onChange={(e) => setActiveBranchId(e.target.value)}
            className="hidden sm:block text-xs font-medium bg-canvas-subtle border border-tpBorder rounded-tp px-3 py-1.5 text-mainText"
          >
            {branches.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>
          {isFirebaseLiveSynced && (
            <span className="hidden lg:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-[11px] font-semibold text-emerald-800">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              Cloud Live Sync
            </span>
          )}
          <ModeBadge className="hidden xl:inline-flex" />
          <ProfileMenu />
        </div>
      </header>

      <div className="flex-1 flex max-w-[1440px] w-full mx-auto">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block w-60 flex-shrink-0 border-r border-tpBorder bg-white/70 p-4 overflow-y-auto">
          {renderLinks()}
        </aside>

        {/* Main Content Area */}
        <main className="flex-1 p-4 sm:p-8 space-y-6 min-w-0">
          <div className="border-b border-tpBorder pb-4 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h1 className="font-serif text-2xl sm:text-3xl font-bold text-mainText tracking-tight">
                {title}
              </h1>
              {subtitle && (
                <p className="text-xs sm:text-sm text-mainText-muted mt-1">{subtitle}</p>
              )}
            </div>
            <Link
              href="/onboarding/1"
              className="text-xs font-semibold text-burgundy hover:underline"
            >
              Guided Onboarding Wizard →
            </Link>
          </div>
          {children}
        </main>
      </div>

      {/* Mobile Navigation Drawer */}
      <Drawer
        isOpen={mobileNavOpen}
        onClose={() => setMobileNavOpen(false)}
        title="Owner Workspace"
        position="left"
      >
        {renderLinks(() => setMobileNavOpen(false))}
      </Drawer>
    </div>
  );
};
