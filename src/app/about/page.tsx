import React from "react";
import Link from "next/link";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { brandConfig } from "@/config/brand";
import { ShieldCheck, Heart, Sparkles, ArrowRight } from "lucide-react";

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-canvas text-mainText flex flex-col">
      <Navbar />

      <main className="flex-1 py-16 md:py-24">
        <div className="tp-container max-w-4xl space-y-16">
          <div className="space-y-4">
            <span className="text-xs font-bold uppercase tracking-wider text-burgundy">
              Our Vision
            </span>
            <h1 className="font-serif text-3xl sm:text-5xl font-bold text-mainText tracking-tight">
              Hospitality deserves calm, connected software.
            </h1>
            <p className="text-lg sm:text-xl text-mainText-muted leading-relaxed">
              {brandConfig.valueProposition}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white p-6 rounded-tp-xl border border-tpBorder shadow-card space-y-3">
              <div className="p-2.5 rounded bg-roseSurface text-burgundy w-fit">
                <Heart className="w-5 h-5" />
              </div>
              <h3 className="font-serif text-lg font-bold text-mainText">Guest-First Dignity</h3>
              <p className="text-xs text-mainText-muted leading-relaxed">
                No forced mobile app downloads, no invasive surveillance, and no cluttered advertising on dining tables.
              </p>
            </div>

            <div className="bg-white p-6 rounded-tp-xl border border-tpBorder shadow-card space-y-3">
              <div className="p-2.5 rounded bg-roseSurface text-burgundy w-fit">
                <Sparkles className="w-5 h-5" />
              </div>
              <h3 className="font-serif text-lg font-bold text-mainText">Chef & Station Sync</h3>
              <p className="text-xs text-mainText-muted leading-relaxed">
                Clear multi-station kitchen display tickets that respect real cooking pace and kitchen coordination.
              </p>
            </div>

            <div className="bg-white p-6 rounded-tp-xl border border-tpBorder shadow-card space-y-3">
              <div className="p-2.5 rounded bg-roseSurface text-burgundy w-fit">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h3 className="font-serif text-lg font-bold text-mainText">Margin Protection</h3>
              <p className="text-xs text-mainText-muted leading-relaxed">
                Accurate recipe costing in integer minor units (paise) with honest alerts before profit margins slip.
              </p>
            </div>
          </div>

          <div className="bg-roseSurface/40 p-8 rounded-tp-xl border border-tpBorder-strong flex flex-col sm:flex-row items-center justify-between gap-6">
            <div className="space-y-1">
              <h4 className="font-serif text-xl font-bold text-mainText">
                Experience TablePilot for your venue
              </h4>
              <p className="text-xs text-mainText-muted">
                Start your 14-day free trial or talk with our team.
              </p>
            </div>
            <Link
              href="/signup"
              className="inline-flex items-center gap-2 h-11 px-6 text-sm font-semibold text-white bg-burgundy hover:bg-burgundy-hover rounded-tp shadow-fine transition-all"
            >
              <span>Get Started</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
