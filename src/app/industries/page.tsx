import React from "react";
import Link from "next/link";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { ArrowRight } from "lucide-react";

const INDUSTRIES = [
  {
    slug: "restaurants",
    title: "Dine-In Restaurants",
    desc: "Speed up table turn times, split bills effortlessly, and synchronize multi-station kitchens.",
    img: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=700&q=80",
  },
  {
    slug: "cafes",
    title: "Cafés & Coffee Shops",
    desc: "Quick counter & table re-ordering paired with 5-visit digital stamp cards.",
    img: "https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=700&q=80",
  },
  {
    slug: "bakeries",
    title: "Bakeries & Patisseries",
    desc: "Monitor batch use-by times, feature morning specials, and reduce end-of-day waste.",
    img: "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=700&q=80",
  },
  {
    slug: "cloud-kitchens",
    title: "Cloud Kitchens",
    desc: "Unified order routing, station load balancing, and disciplined ingredient recipe costing.",
    img: "https://images.unsplash.com/photo-1556910103-1c02745aae4d?auto=format&fit=crop&w=700&q=80",
  },
  {
    slug: "fine-dining",
    title: "Fine Dining",
    desc: "Calm, editorial menus with sommelier notes, dietary verification, and discreet waiter calls.",
    img: "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=700&q=80",
  },
  {
    slug: "groups",
    title: "Restaurant Groups",
    desc: "Multi-branch permissions, central catalog governance, and comparative performance reports.",
    img: "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=700&q=80",
  },
];

export default function IndustriesPage() {
  return (
    <div className="min-h-screen bg-canvas text-mainText flex flex-col">
      <Navbar />

      <main className="flex-1 py-16 md:py-24">
        <div className="tp-container space-y-12">
          <div className="max-w-3xl space-y-4">
            <span className="text-xs font-bold uppercase tracking-wider text-burgundy">
              Hospitality Formats
            </span>
            <h1 className="font-serif text-4xl sm:text-5xl font-bold text-mainText tracking-tight">
              Made for the way you serve.
            </h1>
            <p className="text-lg text-mainText-muted leading-relaxed">
              Configure TablePilot around your service cadence, kitchen stations, and branch footprint.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {INDUSTRIES.map((ind) => (
              <Link
                key={ind.slug}
                href={`/industries/${ind.slug}`}
                className="bg-white rounded-tp-xl border border-tpBorder shadow-card overflow-hidden group hover:border-burgundy/60 transition-all flex flex-col"
              >
                <div className="h-48 overflow-hidden bg-roseSurface">
                  <img
                    src={ind.img}
                    alt={ind.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-1.5">
                    <h2 className="font-serif text-2xl font-bold text-mainText group-hover:text-burgundy">
                      {ind.title}
                    </h2>
                    <p className="text-sm text-mainText-muted leading-relaxed">{ind.desc}</p>
                  </div>
                  <div className="flex items-center justify-between text-xs font-semibold text-burgundy pt-3 border-t border-tpBorder">
                    <span>Explore setup</span>
                    <ArrowRight className="w-4 h-4" />
                  </div>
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
