import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { marketingNavigation } from "@/config/navigation";
import { ArrowLeft, ArrowRight, CheckCircle2, ShieldCheck } from "lucide-react";

const FEATURE_DETAILS: Record<
  string,
  {
    title: string;
    eyebrow: string;
    summary: string;
    highlights: string[];
    demoRoute: string;
    demoLabel: string;
  }
> = {
  "qr-ordering": {
    title: "Smart QR Ordering",
    eyebrow: "Guest Dining Experience",
    summary:
      "Browser-first QR menus tailored to each table token. Guests customize modifiers, filter verified dietary tags, and track orders live without downloading an app.",
    highlights: [
      "Revocable unguessable table tokens per seat or table",
      "Server-calculated integer paise quotes with validity countdown",
      "Verified allergen and dietary filters (Veg, Vegan, Jain, Gluten-Free)",
      "Hinglish voice-to-cart preview & Craving Concierge recommendations",
    ],
    demoRoute: "/q/demo-table-04",
    demoLabel: "Try Guest Table 04 QR Demo",
  },
  "menu-import": {
    title: "Smart Menu Import",
    eyebrow: "Guided Digitization",
    summary:
      "Upload PDF, image, or CSV menus to extract categories, variants, and candidate allergen tags into a human-reviewed draft.",
    highlights: [
      "Confidence scores highlighted on every extracted row",
      "Allergens remain locked from public menus until owner-reviewed",
      "Station assignment across Tandoor, Hot Line, Oven, Cold, Beverage",
    ],
    demoRoute: "/onboarding/3",
    demoLabel: "Open Menu Import Step",
  },
  "kitchen-display": {
    title: "Kitchen Display (KDS)",
    eyebrow: "Kitchen Sync",
    summary:
      "Real-time station-split tickets with elapsed-time pacing, modifier callouts, allergen alerts, and one-touch ready handoffs to table runners.",
    highlights: [
      "Automatic station splitting per order item",
      "Live elapsed timers with color + icon pacing indicators",
      "Honest connection state & pending sync indicators",
    ],
    demoRoute: "/kitchen",
    demoLabel: "Open Live KDS Workbench",
  },
  "owner-autopilot": {
    title: "Owner Overview",
    eyebrow: "Three-Card Autopilot",
    summary:
      "A calm executive surface structured around Business Today, Profit & Stock, and an auditable Action Center with human approval controls.",
    highlights: [
      "Net sales, order counts, average bill, and active table occupancy",
      "Ingredient contribution margin tracking separate from net profit",
      "Individual approval/dismissal controls with full audit history",
    ],
    demoRoute: "/app",
    demoLabel: "Open Three-Card Dashboard",
  },
  "invoice-ocr": {
    title: "Invoice OCR & Cost Delta",
    eyebrow: "Supplier Intelligence",
    summary:
      "Private invoice uploads extract line items, detect duplicate bills, and calculate 30-day rolling cost deltas excluding the current observation.",
    highlights: [
      "Automatic duplicate invoice detection by supplier, number & total",
      "Honest 'Insufficient history' badge when prior 30d baseline is absent",
      "Protected private storage with owner review gate",
    ],
    demoRoute: "/app/costs",
    demoLabel: "Open Cost & Invoice Review",
  },
  "margin-guard": {
    title: "Margin Guard",
    eyebrow: "Profit Protection",
    summary:
      "Links confirmed recipe BOM costs with net menu revenue to alert owners whenever contribution margins slip below your configured threshold.",
    highlights: [
      "Configurable threshold (default 35% contribution margin)",
      "Never auto-hides dishes using unconfirmed OCR or guessed recipes",
      "Full audit trail on price adjustments and overrides",
    ],
    demoRoute: "/app/costs",
    demoLabel: "Inspect Margin Guard Alerts",
  },
  inventory: {
    title: "Inventory & Purchasing",
    eyebrow: "Batch & Stock Control",
    summary:
      "Track batch use-by timestamps, storage locations, low-stock par triggers, and draft purchase orders ready for owner approval.",
    highlights: [
      "Under-6-hour expiry review radar (requires human freshness check)",
      "Draft POs grounded in stock levels and lead times",
      "Supplier schedules and payment term tracking",
    ],
    demoRoute: "/app/inventory",
    demoLabel: "Open Inventory Batches",
  },
  loyalty: {
    title: "Loyalty & Rewards",
    eyebrow: "Guest Retention",
    summary:
      "Digital 5-visit stamp cards, surprise scratch cards, and Dish Pass wallets backed by server-verified single-use redemption.",
    highlights: [
      "Repeated table scans do not grant duplicate visit stamps",
      "High-margin reward candidacy (>65% verified margin & positive stock)",
      "Single-use redemption codes verified at checkout",
    ],
    demoRoute: "/r/juniper-courtyard/wallet",
    demoLabel: "Open Guest Rewards Wallet",
  },
  "multi-branch": {
    title: "Multi-Branch Operations",
    eyebrow: "Group Scale",
    summary:
      "Manage multiple branches with tenant-isolated security rules, branch-scoped staff access, and comparative performance reporting.",
    highlights: [
      "Branch-scoped permissions enforced in Firestore Rules & Functions",
      "Unified menu catalog with per-branch table QR management",
      "CSV exportable financial & operational reports",
    ],
    demoRoute: "/app/reports",
    demoLabel: "View Multi-Branch Reports",
  },
};

export default function FeatureDetailPage({
  params,
}: {
  params: { slug: string };
}) {
  const detail = FEATURE_DETAILS[params.slug];
  if (!detail) {
    const known = (
      marketingNavigation.main.find((m) => m.title === "Features")?.items || []
    ).map((i) => i.href.split("/").pop());
    if (!known.includes(params.slug)) {
      notFound();
    }
  }

  const info = detail || FEATURE_DETAILS["qr-ordering"];

  return (
    <div className="min-h-screen bg-canvas text-mainText flex flex-col">
      <Navbar />

      <main className="flex-1 py-16 md:py-24">
        <div className="tp-container max-w-4xl space-y-10">
          <Link
            href="/features"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-mainText-muted hover:text-burgundy"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>All Features</span>
          </Link>

          <div className="space-y-4">
            <span className="text-xs font-bold uppercase tracking-wider text-burgundy">
              {info.eyebrow}
            </span>
            <h1 className="font-serif text-4xl sm:text-5xl font-bold text-mainText tracking-tight">
              {info.title}
            </h1>
            <p className="text-lg text-mainText-muted leading-relaxed">
              {info.summary}
            </p>
          </div>

          <div className="bg-white rounded-tp-xl border border-tpBorder shadow-card p-8 space-y-6">
            <h2 className="font-serif text-2xl font-bold text-mainText">
              Operational Safeguards & Capabilities
            </h2>
            <ul className="space-y-3">
              {info.highlights.map((hl) => (
                <li key={hl} className="flex items-start gap-3 text-sm text-mainText">
                  <CheckCircle2 className="w-5 h-5 text-burgundy flex-shrink-0 mt-0.5" />
                  <span>{hl}</span>
                </li>
              ))}
            </ul>

            <div className="pt-4 border-t border-tpBorder flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-2 text-xs text-mainText-muted">
                <ShieldCheck className="w-4 h-4 text-emerald-700" />
                <span>Human-controlled approvals & tenant-isolated rules</span>
              </div>
              <Link
                href={info.demoRoute}
                className="inline-flex items-center gap-2 h-11 px-6 text-sm font-semibold text-white bg-burgundy hover:bg-burgundy-hover rounded-tp transition-all"
              >
                <span>{info.demoLabel}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
