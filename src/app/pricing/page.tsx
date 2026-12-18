"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { brandConfig } from "@/config/brand";
import { formatPaise } from "@/lib/money/paise";
import { Check } from "lucide-react";

export default function PricingPage() {
  const [isYearly, setIsYearly] = useState(false);

  return (
    <div className="min-h-screen bg-canvas text-mainText flex flex-col">
      <Navbar />

      <main className="flex-1 py-16 md:py-24">
        <div className="tp-container space-y-12">
          <div className="text-center max-w-2xl mx-auto space-y-4">
            <span className="text-xs font-bold uppercase tracking-wider text-burgundy">
              Transparent Subscriptions
            </span>
            <h1 className="font-serif text-4xl sm:text-5xl font-bold text-mainText tracking-tight">
              Clear plans. No confusing surprises.
            </h1>
            <p className="text-base sm:text-lg text-mainText-muted">
              All plans run on Firebase-isolated multi-tenant infrastructure with human-reviewed controls.
            </p>

            <div className="pt-2 inline-flex items-center gap-3 bg-white p-1.5 rounded-full border border-tpBorder shadow-fine">
              <button
                type="button"
                onClick={() => setIsYearly(false)}
                className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all ${
                  !isYearly ? "bg-burgundy text-white" : "text-mainText hover:text-burgundy"
                }`}
              >
                Monthly Billing
              </button>
              <button
                type="button"
                onClick={() => setIsYearly(true)}
                className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all ${
                  isYearly ? "bg-burgundy text-white" : "text-mainText hover:text-burgundy"
                }`}
              >
                Annual Billing
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="bg-white rounded-tp-xl border border-tpBorder shadow-card p-8 flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <h2 className="font-serif text-2xl font-bold text-mainText">
                  {brandConfig.pricing.starter.name}
                </h2>
                <p className="text-xs text-mainText-muted">
                  {brandConfig.pricing.starter.description}
                </p>
                <div className="text-4xl font-serif font-bold text-mainText">
                  {formatPaise(
                    isYearly
                      ? brandConfig.pricing.starter.yearlyPaisePerMonth
                      : brandConfig.pricing.starter.monthlyPaise
                  )}
                  <span className="text-sm font-sans font-normal text-mainText-muted">
                    /month
                  </span>
                </div>
                <ul className="space-y-2.5 text-sm pt-4 border-t border-tpBorder">
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-600" />
                    <span>1 branch • up to 25 tables</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-600" />
                    <span>Smart QR ordering & Menu Review</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-600" />
                    <span>2 KDS screens</span>
                  </li>
                </ul>
              </div>
              <Link
                href="/app/billing?plan=starter"
                className="w-full h-12 flex items-center justify-center font-semibold text-sm text-burgundy border border-burgundy hover:bg-roseSurface/40 rounded-tp"
              >
                Subscribe to Starter
              </Link>
            </div>

            <div className="bg-darkSurface text-white rounded-tp-xl border-2 border-champagne shadow-elevated p-8 flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <h2 className="font-serif text-2xl font-bold text-white">
                  {brandConfig.pricing.growth.name}
                </h2>
                <p className="text-xs text-[#D4C7BA]">
                  {brandConfig.pricing.growth.description}
                </p>
                <div className="text-4xl font-serif font-bold text-white">
                  {formatPaise(
                    isYearly
                      ? brandConfig.pricing.growth.yearlyPaisePerMonth
                      : brandConfig.pricing.growth.monthlyPaise
                  )}
                  <span className="text-sm font-sans font-normal text-[#B4A89B]">
                    /month
                  </span>
                </div>
                <ul className="space-y-2.5 text-sm text-[#D4C7BA] pt-4 border-t border-darkSurface-soft">
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-champagne" />
                    <span>Up to 3 branches • 5 KDS screens</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-champagne" />
                    <span>Recipe costing & Margin Guard alerts</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-champagne" />
                    <span>5-Visit stamp cards & batch expiry radar</span>
                  </li>
                </ul>
              </div>
              <Link
                href="/app/billing?plan=growth"
                className="w-full h-12 flex items-center justify-center font-bold text-sm text-darkSurface bg-champagne hover:bg-champagne-light rounded-tp"
              >
                Subscribe to Pro Growth
              </Link>
            </div>

            <div className="bg-white rounded-tp-xl border border-tpBorder shadow-card p-8 flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <h2 className="font-serif text-2xl font-bold text-mainText">
                  {brandConfig.pricing.autopilotPro.name}
                </h2>
                <p className="text-xs text-mainText-muted">
                  {brandConfig.pricing.autopilotPro.description}
                </p>
                <div className="text-4xl font-serif font-bold text-mainText">
                  {formatPaise(
                    isYearly
                      ? brandConfig.pricing.autopilotPro.yearlyPaisePerMonth
                      : brandConfig.pricing.autopilotPro.monthlyPaise
                  )}
                  <span className="text-sm font-sans font-normal text-mainText-muted">
                    /month
                  </span>
                </div>
                <ul className="space-y-2.5 text-sm pt-4 border-t border-tpBorder">
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-600" />
                    <span>Multi-branch groups & unlimited KDS</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-600" />
                    <span>Supplier Invoice OCR & predictive POs</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-600" />
                    <span>Voice Assistant & priority onboarding</span>
                  </li>
                </ul>
              </div>
              <Link
                href="/app/billing?plan=autopilot_pro"
                className="w-full h-12 flex items-center justify-center font-semibold text-sm text-mainText bg-canvas-subtle hover:bg-canvas border border-tpBorder-strong rounded-tp"
              >
                Subscribe to Enterprise
              </Link>
            </div>
          </div>

          <div className="max-w-3xl mx-auto bg-white p-6 rounded-tp-lg border border-tpBorder text-xs text-mainText-muted space-y-2 leading-relaxed">
            <p className="font-semibold text-mainText">Billing & Usage Disclosures</p>
            <p>
              Applicable 18% GST applies in India. Third-party payment gateway fees, WhatsApp BSP messaging charges, and paid AI/OCR overages (when external provider keys are connected) are billed transparently based on provider tariffs. Subscriptions renew automatically unless cancelled before the billing cycle ends.
            </p>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
