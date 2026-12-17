import React from "react";
import Link from "next/link";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { ArrowRight, CheckCircle2 } from "lucide-react";

export default function HowItWorksPage() {
  const steps = [
    {
      num: "01",
      title: "Configure your venue & review your menu",
      desc: "Set up branches, dining zones, GST/service charge rules, and revocable tabletop QR tokens. Upload an existing PDF, photo, or CSV menu and confirm prices and allergens before publishing.",
      link: "/onboarding/1",
      cta: "Preview 9-Step Onboarding",
    },
    {
      num: "02",
      title: "Guests scan & order from their mobile browser",
      desc: "Diners scan their table QR code with no app download required. They filter verified dietary options, customize spice/add-ons, receive server-quoted totals in integer paise, and track live status.",
      link: "/q/demo-table-04",
      cta: "Try Guest QR Menu",
    },
    {
      num: "03",
      title: "Kitchen stations sync with staff & cashier",
      desc: "Confirmed orders split automatically into station KDS tickets (Tandoor, Hot Line, Oven, Cold, Beverage). Waiters, runners, and cashiers coordinate delivery, split bills, and day close.",
      link: "/kitchen",
      cta: "Open Kitchen Display",
    },
    {
      num: "04",
      title: "Protect margins with reviewed invoice & recipe costs",
      desc: "Upload supplier bills for OCR extraction, review unit-cost deltas against your 30-day rolling average, and let Margin Guard alert you when dish contribution margins fall below target.",
      link: "/app",
      cta: "Open Owner Autopilot",
    },
  ];

  return (
    <div className="min-h-screen bg-canvas text-mainText flex flex-col">
      <Navbar />

      <main className="flex-1 py-16 md:py-24">
        <div className="tp-container max-w-4xl space-y-12">
          <div className="space-y-4">
            <span className="text-xs font-bold uppercase tracking-wider text-burgundy">
              End-to-End Hospitality Workflow
            </span>
            <h1 className="font-serif text-4xl sm:text-5xl font-bold text-mainText tracking-tight">
              From first table scan to protected margins.
            </h1>
            <p className="text-lg text-mainText-muted leading-relaxed">
              Every step pairs fast guest convenience with explicit owner and chef controls.
            </p>
          </div>

          <div className="space-y-6">
            {steps.map((s) => (
              <div
                key={s.num}
                className="bg-white rounded-tp-xl border border-tpBorder shadow-card p-6 sm:p-8 flex flex-col sm:flex-row items-start gap-6 justify-between"
              >
                <div className="flex items-start gap-5">
                  <div className="w-12 h-12 rounded-full bg-burgundy text-white font-serif font-bold text-lg flex items-center justify-center flex-shrink-0">
                    {s.num}
                  </div>
                  <div className="space-y-2">
                    <h2 className="font-serif text-2xl font-bold text-mainText">
                      {s.title}
                    </h2>
                    <p className="text-sm text-mainText-muted leading-relaxed max-w-xl">
                      {s.desc}
                    </p>
                    <div className="flex items-center gap-2 text-xs text-emerald-800 font-medium pt-1">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Human-reviewed controls enabled</span>
                    </div>
                  </div>
                </div>
                <Link
                  href={s.link}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-burgundy bg-roseSurface hover:bg-roseSurface/70 rounded-tp flex-shrink-0"
                >
                  <span>{s.cta}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
