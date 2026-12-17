"use client";

import React from "react";
import Link from "next/link";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { ModeBadge } from "@/components/brand/ModeBadge";
import {
  QrCode,
  LayoutDashboard,
  Flame,
  UserCheck,
  CreditCard,
  Compass,
  Shield,
  ArrowRight,
  AlertTriangle,
} from "lucide-react";

export default function DemoHubPage() {
  const portals = [
    {
      title: "Guest QR Ordering (Table 04)",
      desc: "Scan-to-menu experience with dietary filters, Hinglish voice assistant, Craving Concierge, server quotes & live tracking.",
      href: "/q/demo-table-04",
      icon: <QrCode className="w-6 h-6 text-burgundy" />,
      badge: "Customer Flow",
    },
    {
      title: "Owner Three-Card Autopilot",
      desc: "Business Today, Profit & Stock, Action Center, Menu Studio, Invoice OCR, Cost Delta, Margin Guard & Reports.",
      href: "/app",
      icon: <LayoutDashboard className="w-6 h-6 text-burgundy" />,
      badge: "Owner Workspace",
    },
    {
      title: "Kitchen Display System (KDS)",
      desc: "Station-split live tickets across Tandoor, Oven, and Hot Line with elapsed timers and status transitions.",
      href: "/kitchen",
      icon: <Flame className="w-6 h-6 text-burgundy" />,
      badge: "Kitchen Station",
    },
    {
      title: "Waiter & Runner App",
      desc: "Floor table requests, assistance alerts, ready collection queue, and delivery confirmations.",
      href: "/staff",
      icon: <UserCheck className="w-6 h-6 text-burgundy" />,
      badge: "Floor Staff",
    },
    {
      title: "Cashier & Split Billing",
      desc: "Open bills, equal/itemized split allocations, payment settlement, authorized refunds & day close.",
      href: "/cashier",
      icon: <CreditCard className="w-6 h-6 text-burgundy" />,
      badge: "Cashier Desk",
    },
    {
      title: "9-Step Guided Onboarding",
      desc: "Walk through profile setup, table QR generation, menu import, allergen review, recipes & launch check.",
      href: "/onboarding/1",
      icon: <Compass className="w-6 h-6 text-burgundy" />,
      badge: "Setup Wizard",
    },
    {
      title: "Platform Admin Console",
      desc: "Restricted multi-tenant organization monitoring, adapter health & immutable audit trail.",
      href: "/platform-admin",
      icon: <Shield className="w-6 h-6 text-burgundy" />,
      badge: "SaaS Admin",
    },
  ];

  return (
    <div className="min-h-screen bg-canvas text-mainText flex flex-col">
      <Navbar />

      <main className="flex-1 py-14 md:py-20">
        <div className="tp-container space-y-10">
          <div className="max-w-3xl space-y-4">
            <div className="flex flex-wrap items-center gap-3">
              <ModeBadge />
              <span className="text-xs font-bold uppercase tracking-wider text-burgundy">
                Interactive Sandbox
              </span>
            </div>
            <h1 className="font-serif text-4xl sm:text-5xl font-bold text-mainText tracking-tight">
              Explore the connected TablePilot OS.
            </h1>
            <p className="text-lg text-mainText-muted leading-relaxed">
              Every portal below shares live synchronized state in UI Demo Mode. Place an order
              from Guest Table 04 and watch it appear instantaneously in the Kitchen Display,
              Waiter queue, Cashier bill, and Owner Dashboard.
            </p>
          </div>

          <div className="p-4 rounded-tp-lg bg-amber-50 border border-amber-200 flex items-start gap-3 text-xs text-amber-950">
            <AlertTriangle className="w-4 h-4 text-amber-700 flex-shrink-0 mt-0.5" />
            <p>
              <strong>Demo Mode Notice:</strong> Synthetic data for Juniper Courtyard &amp; Bar (Bengaluru).
              No real payments, WhatsApp dispatches, or live database mutations occur here.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {portals.map((p) => (
              <Link
                key={p.href}
                href={p.href}
                className="bg-white rounded-tp-xl border border-tpBorder shadow-card p-6 flex flex-col justify-between space-y-5 hover:border-burgundy/60 hover:shadow-elevated transition-all group"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="p-2.5 rounded bg-roseSurface">{p.icon}</div>
                    <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-canvas-subtle text-mainText-muted border border-tpBorder">
                      {p.badge}
                    </span>
                  </div>
                  <h2 className="font-serif text-xl font-bold text-mainText group-hover:text-burgundy">
                    {p.title}
                  </h2>
                  <p className="text-sm text-mainText-muted leading-relaxed">{p.desc}</p>
                </div>

                <div className="flex items-center gap-1.5 text-xs font-bold text-burgundy pt-2 border-t border-tpBorder">
                  <span>Launch Workspace</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
