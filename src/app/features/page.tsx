import React from "react";
import Link from "next/link";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { marketingNavigation } from "@/config/navigation";
import { ArrowRight, CheckCircle2 } from "lucide-react";

export default function FeaturesOverviewPage() {
  const featureGroup = marketingNavigation.main.find((m) => m.title === "Features");
  const items = featureGroup?.items || [];

  return (
    <div className="min-h-screen bg-canvas text-mainText flex flex-col">
      <Navbar />

      <main className="flex-1 py-16 md:py-24">
        <div className="tp-container space-y-12">
          <div className="max-w-3xl space-y-4">
            <span className="text-xs font-bold uppercase tracking-wider text-burgundy">
              Connected Hospitality Platform
            </span>
            <h1 className="font-serif text-4xl sm:text-5xl font-bold text-mainText tracking-tight">
              Every operational layer, calmly connected.
            </h1>
            <p className="text-lg text-mainText-muted leading-relaxed">
              From tabletop QR discovery to multi-station KDS pacing and invoice-to-recipe margin protection.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {items.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="bg-white rounded-tp-xl border border-tpBorder shadow-card p-6 flex flex-col justify-between space-y-5 hover:border-burgundy/60 hover:shadow-elevated transition-all group"
              >
                <div className="space-y-3">
                  <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-roseSurface text-burgundy">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Included in Platform</span>
                  </div>
                  <h2 className="font-serif text-2xl font-bold text-mainText group-hover:text-burgundy transition-colors">
                    {item.title}
                  </h2>
                  <p className="text-sm text-mainText-muted leading-relaxed">
                    {item.description}
                  </p>
                </div>

                <div className="flex items-center gap-1.5 text-xs font-bold text-burgundy">
                  <span>Explore details</span>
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
