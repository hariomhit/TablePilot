import React from "react";
import Link from "next/link";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { ArrowLeft, ArrowRight, CheckCircle2 } from "lucide-react";

const INDUSTRY_MAP: Record<
  string,
  { title: string; subtitle: string; benefits: string[] }
> = {
  restaurants: {
    title: "Dine-In Restaurants",
    subtitle: "Faster table turns without losing warm personal hospitality.",
    benefits: [
      "Tabletop QR ordering with instant modifiers and allergen labels",
      "Waiter assistance & bill request notifications synced to floor tablets",
      "Equal, itemized, and custom split billing at the cashier desk",
    ],
  },
  cafes: {
    title: "Cafés & Coffee Shops",
    subtitle: "Rapid repeat ordering and 5-visit loyalty stamp rewards.",
    benefits: [
      "Milk, roast, and sweetness modifiers calculated accurately in paise",
      "5-visit stamp cards with duplicate-scan protection",
      "Quick morning pastry batch tracking and counter pickup queue",
    ],
  },
  bakeries: {
    title: "Bakeries & Patisseries",
    subtitle: "Freshness-first batch expiry monitoring and evening specials.",
    benefits: [
      "Under-6-hour use-by alerts requiring physical chef inspection",
      "Safe eligible stock Mystery Box offers near closing",
      "Pre-verified allergen callouts (nuts, gluten, dairy, eggless)",
    ],
  },
  "cloud-kitchens": {
    title: "Cloud Kitchens",
    subtitle: "Multi-brand station discipline and strict ingredient margin control.",
    benefits: [
      "Station-split KDS pacing across Tandoor, Hot Line, Grill, and Oven",
      "Supplier Invoice OCR detecting unit-cost hikes across brands",
      "Margin Guard threshold alerts before food costs erode profits",
    ],
  },
  "fine-dining": {
    title: "Fine Dining",
    subtitle: "Editorial menu presentation, tasting notes, and discreet service.",
    benefits: [
      "Warm ivory & serif guest menu design aligned with hospitality aesthetics",
      "Course pacing notes and dietary/Jain verification flags",
      "Opt-in VIP guest recognition with minimal authorized notes",
    ],
  },
  groups: {
    title: "Restaurant Groups",
    subtitle: "Multi-branch isolation, central recipes, and comparative reporting.",
    benefits: [
      "Branch-scoped permissions enforced in Firestore Security Rules",
      "Unified recipe standards with branch-level table & stock management",
      "Exportable CSV financial and contribution margin comparisons",
    ],
  },
};

export default function IndustryDetailPage({
  params,
}: {
  params: { slug: string };
}) {
  const data = INDUSTRY_MAP[params.slug] || INDUSTRY_MAP.restaurants;

  return (
    <div className="min-h-screen bg-canvas text-mainText flex flex-col">
      <Navbar />

      <main className="flex-1 py-16 md:py-24">
        <div className="tp-container max-w-4xl space-y-10">
          <Link
            href="/industries"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-mainText-muted hover:text-burgundy"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>All Industries</span>
          </Link>

          <div className="space-y-3">
            <span className="text-xs font-bold uppercase tracking-wider text-burgundy">
              Industry Blueprint
            </span>
            <h1 className="font-serif text-4xl sm:text-5xl font-bold text-mainText tracking-tight">
              {data.title}
            </h1>
            <p className="text-lg text-mainText-muted leading-relaxed">
              {data.subtitle}
            </p>
          </div>

          <div className="bg-white rounded-tp-xl border border-tpBorder shadow-card p-8 space-y-6">
            <h2 className="font-serif text-2xl font-bold text-mainText">
              Key Capabilities for {data.title}
            </h2>
            <ul className="space-y-3">
              {data.benefits.map((b) => (
                <li key={b} className="flex items-start gap-3 text-sm text-mainText">
                  <CheckCircle2 className="w-5 h-5 text-burgundy flex-shrink-0 mt-0.5" />
                  <span>{b}</span>
                </li>
              ))}
            </ul>

            <div className="pt-4 border-t border-tpBorder flex flex-wrap gap-3">
              <Link
                href="/demo"
                className="inline-flex items-center gap-2 h-11 px-6 text-sm font-semibold text-white bg-burgundy hover:bg-burgundy-hover rounded-tp"
              >
                <span>Try Interactive Demo</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/signup"
                className="inline-flex items-center gap-2 h-11 px-6 text-sm font-semibold text-burgundy border border-burgundy hover:bg-roseSurface/40 rounded-tp"
              >
                <span>Start 14-Day Trial</span>
              </Link>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
