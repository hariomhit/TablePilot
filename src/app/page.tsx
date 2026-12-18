"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { brandConfig } from "@/config/brand";
import { formatPaise } from "@/lib/money/paise";
import {
  ArrowRight,
  CheckCircle2,
  QrCode,
  Flame,
  LayoutDashboard,
  FileSpreadsheet,
  TrendingDown,
  Gift,
  Clock,
  Sparkles,
  TrendingUp,
  AlertCircle,
  DollarSign,
  ChevronDown,
  Check,
  Smartphone,
} from "lucide-react";

export default function MarketingHomePage() {
  // Billing cycle toggle: monthly or yearly
  const [isYearlyBilling, setIsYearlyBilling] = useState(false);

  // Interactive Demo Section State
  const [demoTab, setDemoTab] = useState<"guest" | "owner" | "kitchen">("guest");
  const [demoStep, setDemoStep] = useState(1);

  // FAQ Accordion State
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const toggleFaq = (idx: number) => {
    setOpenFaqIndex(openFaqIndex === idx ? null : idx);
  };

  const faqItems = [
    {
      q: "What is TablePilot?",
      a: "TablePilot is a unified restaurant operating system and digital QR dining platform. It connects guest table ordering, multi-station kitchen display (KDS), digital loyalty stamps, inventory tracking, and recipe cost intelligence in one calm, integrated workspace.",
    },
    {
      q: "Do guests need to download an app?",
      a: "No. Guests simply scan a tabletop QR code with their smartphone camera to open your interactive menu in their mobile browser. They can browse, customize dish modifiers, and order without any app installation or sign-up friction.",
    },
    {
      q: "How do I upload my menu?",
      a: "You can upload existing menu files as PDFs, high-resolution photos, or CSV spreadsheets via Smart Menu Import. The system extracts categories, dishes, prices, descriptions, and candidate allergens into a reviewable draft.",
    },
    {
      q: "Can I review imported menu information?",
      a: "Yes, completely. TablePilot enforces human owner review before anything is published. You can adjust prices, confirm tax settings, verify allergens, assign kitchen stations, and preview the guest experience before making it live.",
    },
    {
      q: "How do orders reach the kitchen?",
      a: "When a guest confirms an order, it is automatically validated and routed in real time to the Kitchen Display System (KDS). Each dish appears at its assigned station (e.g., Tandoor, Grill, Hot Line, Beverage) with table number, elapsed time, and custom notes.",
    },
    {
      q: "Can I manage multiple branches?",
      a: "Yes. TablePilot supports multi-branch operations. You can maintain a central menu catalog while configuring branch-specific pricing, unique tabletop QR codes, local staff roles, and comparative sales reports from a single owner account.",
    },
    {
      q: "How are food costs calculated?",
      a: "Food costs are calculated by linking confirmed ingredient purchase costs (from your suppliers or scanned invoices) with your dish recipe bills-of-materials. TablePilot tracks unit cost changes and ingredient contribution margins in integer minor units (paise) to avoid rounding drift.",
    },
    {
      q: "Can I control pricing changes?",
      a: "Always. TablePilot's Margin Guard alerts you when ingredient costs rise or when a dish falls below your target margin threshold (e.g. 35%), but no menu prices or availability changes occur without your explicit review and approval.",
    },
    {
      q: "How do customer rewards work?",
      a: "TablePilot offers digital 5-visit stamp cards and surprise scratch rewards. Qualifying scans are verified on the server to prevent repeat fake scans, and rewards are redeemed securely via single-use verification codes at checkout.",
    },
    {
      q: "How do I get started?",
      a: "You can click 'Start Free Trial' to create your owner account. Our guided onboarding steps will help you set up your restaurant profile, generate your table QR codes, and review your initial menu in minutes.",
    },
  ];

  return (
    <div className="min-h-screen bg-canvas text-mainText flex flex-col">
      <Navbar />

      <main className="flex-1">
        {/* ================================================================= */}
        {/* 1. HERO SECTION                                                   */}
        {/* ================================================================= */}
        <section className="pt-8 pb-16 md:pt-14 md:pb-24 lg:pt-16 lg:pb-28">
          <div className="tp-container">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
              {/* Left Column: Editorial Copy (54% / 7 cols) */}
              <div className="lg:col-span-7 space-y-6 sm:space-y-8">
                {/* Eyebrow */}
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-roseSurface text-burgundy text-xs sm:text-sm font-semibold tracking-wide uppercase border border-burgundy/15">
                  <Sparkles className="w-3.5 h-3.5 text-burgundy" />
                  <span>One Connected Workspace for Your Restaurant</span>
                </div>

                {/* Main Headline */}
                <h1 className="font-serif text-[44px] sm:text-[64px] lg:text-[76px] xl:text-[84px] font-bold text-mainText leading-[1.06] tracking-tight">
                  Great hospitality.{" "}
                  <span className="italic text-burgundy font-normal block sm:inline">
                    Effortlessly run.
                  </span>
                </h1>

                {/* Subtitle / Description */}
                <p className="text-lg sm:text-xl lg:text-[21px] text-mainText-muted leading-relaxed max-w-2xl">
                  Bring QR ordering, kitchen service, customer rewards, and food-cost
                  clarity together—so your team can focus on every guest.
                </p>

                {/* CTA Action Buttons */}
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 pt-2">
                  <Link
                    href="/signup"
                    className="inline-flex items-center justify-center gap-2.5 h-14 px-8 text-base font-semibold text-white bg-burgundy hover:bg-burgundy-hover shadow-card rounded-tp border border-burgundy-dark transition-all active:scale-[0.98]"
                  >
                    <span>Start Free Trial</span>
                    <ArrowRight className="w-5 h-5" />
                  </Link>

                  <Link
                    href="/#how-it-works"
                    className="inline-flex items-center justify-center h-14 px-7 text-base font-medium text-mainText bg-white/70 hover:bg-white border border-tpBorder-strong hover:border-burgundy rounded-tp transition-all"
                  >
                    See How It Works
                  </Link>
                </div>

                {/* Supporting Points */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 pt-2 text-sm text-mainText">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-burgundy flex-shrink-0" />
                    <span>Browser-based guest ordering</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-burgundy flex-shrink-0" />
                    <span>Connected kitchen workflow</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-burgundy flex-shrink-0" />
                    <span>Clear owner controls</span>
                  </div>
                </div>

                {/* Subtle Divider for Existing Users / Guests */}
                <div className="border-t border-tpBorder pt-5 flex flex-wrap items-center gap-6 text-xs sm:text-sm text-mainText-muted">
                  <div>
                    Already a business customer?{" "}
                    <Link
                      href="/login"
                      className="font-semibold text-burgundy hover:underline ml-1"
                    >
                      Sign in
                    </Link>
                  </div>
                  <span className="text-tpBorder">•</span>
                  <div>
                    Dining here?{" "}
                    <Link
                      href="/rewards"
                      className="font-semibold text-burgundy hover:underline ml-1"
                    >
                      Open your rewards
                    </Link>
                  </div>
                </div>
              </div>

              {/* Right Column: Original Arch Visual + Overlapping Cards (46% / 5 cols) */}
              <div className="lg:col-span-5 relative mt-6 lg:mt-0 flex justify-center">
                {/* Arch-Framed Hospitality Photograph */}
                <div className="relative w-full max-w-[420px] h-[520px] sm:h-[580px] bg-white p-3 rounded-t-[140px] rounded-b-2xl shadow-elevated border border-tpBorder/80">
                  <div className="relative w-full h-full rounded-t-[130px] rounded-b-xl overflow-hidden bg-roseSurface">
                    <img
                      src="https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1000&q=80"
                      alt="Warm restaurant dining room with amber lights"
                      className="w-full h-full object-cover"
                      loading="eager"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-darkSurface/60 via-transparent to-transparent pointer-events-none" />

                    {/* Venue Badge on image */}
                    <div className="absolute bottom-4 left-4 right-4 bg-white/90 backdrop-blur-md p-3.5 rounded-tp border border-tpBorder text-xs flex items-center justify-between">
                      <div>
                        <span className="font-serif font-bold text-mainText text-sm block">
                          Juniper Courtyard & Bar
                        </span>
                        <span className="text-mainText-muted text-[11px]">
                          Indiranagar • Demo Venue
                        </span>
                      </div>
                      <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-semibold text-[10px]">
                        Service Active
                      </span>
                    </div>
                  </div>

                  {/* Overlapping Card 1: Phone Mockup with TablePilot QR Menu */}
                  <div className="absolute -left-6 sm:-left-12 -bottom-8 w-[250px] sm:w-[270px] bg-white rounded-2xl shadow-modal border-2 border-tpBorder p-3.5 animate-fade-in z-20">
                    <div className="flex items-center justify-between pb-2 mb-2 border-b border-tpBorder text-[11px]">
                      <div className="flex items-center gap-1.5 font-bold text-mainText">
                        <Smartphone className="w-3.5 h-3.5 text-burgundy" />
                        <span>Table 04 • QR Menu</span>
                      </div>
                      <span className="text-[10px] bg-amber-100 text-amber-900 font-bold px-1.5 py-0.5 rounded">
                        DEMO
                      </span>
                    </div>

                    <div className="rounded-lg overflow-hidden h-24 relative mb-2 bg-roseSurface">
                      <img
                        src="https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=500&q=80"
                        alt="Artisan wild mushroom bowl"
                        className="w-full h-full object-cover"
                      />
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-mainText truncate">
                          Truffle Wild Mushroom
                        </span>
                        <span className="text-xs font-mono font-bold text-burgundy">
                          ₹480
                        </span>
                      </div>
                      <p className="text-[10px] text-mainText-muted line-clamp-1">
                        Portobello, shaved parmesan, garlic thyme
                      </p>
                    </div>

                    <div className="mt-2.5 pt-2 border-t border-tpBorder flex items-center justify-between">
                      <span className="text-[10px] text-mainText-muted font-medium">
                        1 item selected
                      </span>
                      <span className="text-[11px] font-bold bg-burgundy text-white px-2.5 py-1 rounded-tp">
                        Order Now
                      </span>
                    </div>
                  </div>

                  {/* Overlapping Card 2: Floating KDS / Order Status Card */}
                  <div className="absolute -right-4 sm:-right-8 top-16 w-[200px] sm:w-[220px] bg-white rounded-tp-xl shadow-elevated border border-tpBorder p-3 animate-fade-in z-10">
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-[11px] font-bold text-mainText">
                        Table 08
                      </span>
                      <span className="inline-flex items-center gap-1 text-[10px] font-mono text-burgundy">
                        <Clock className="w-3 h-3" />
                        06m ago
                      </span>
                    </div>
                    <div className="text-xs font-semibold text-emerald-800 bg-emerald-50 px-2 py-1 rounded border border-emerald-200 mb-1">
                      Kitchen Preparing (2 items)
                    </div>
                    <p className="text-[10px] text-mainText-muted">
                      • 2x Garlic Butter Naan
                      <br />• 1x Saffron Dal Makhani
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ================================================================= */}
        {/* 2. RESTAURANT-TYPE STRIP (Full-width deep burgundy)               */}
        {/* ================================================================= */}
        <section className="w-full bg-burgundy text-[#F8F4EC] py-6 sm:py-7 border-y border-burgundy-dark overflow-hidden">
          <div className="tp-container flex flex-wrap items-center justify-around gap-6 sm:gap-8 text-center">
            {[
              "Dine-In Restaurants",
              "Cafés & Coffee Shops",
              "Bakeries & Patisseries",
              "Cloud Kitchens",
              "Fine Dining",
              "Restaurant Groups",
            ].map((venue, idx) => (
              <div key={venue} className="flex items-center gap-5 sm:gap-8">
                <span className="font-serif text-base sm:text-xl font-medium tracking-wide">
                  {venue}
                </span>
                {idx < 5 && (
                  <span className="text-champagne-light/70 text-xs select-none">
                    ✦
                  </span>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* ================================================================= */}
        {/* 3. HOW IT WORKS                                                   */}
        {/* ================================================================= */}
        <section id="how-it-works" className="tp-section">
          <div className="tp-container space-y-12 sm:space-y-16">
            {/* Section Header */}
            <div className="max-w-2xl space-y-3">
              <span className="text-xs font-bold uppercase tracking-wider text-burgundy">
                How It Works
              </span>
              <h2 className="font-serif text-3xl sm:text-5xl font-bold text-mainText tracking-tight">
                From first scan to smooth service.
              </h2>
              <p className="text-base sm:text-lg text-mainText-muted leading-relaxed">
                An easier experience for your guests. A clearer workflow for your team.
              </p>
            </div>

            {/* Three Visual Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {/* Card 1 */}
              <div className="bg-white rounded-tp-xl border border-tpBorder shadow-card p-6 sm:p-7 flex flex-col justify-between space-y-6 hover:border-burgundy/40 transition-colors">
                <div className="space-y-4">
                  <div className="w-10 h-10 rounded-full bg-burgundy text-white font-serif font-bold text-lg flex items-center justify-center">
                    1
                  </div>
                  <h3 className="font-serif text-2xl font-bold text-mainText">
                    Set up your restaurant.
                  </h3>
                  <p className="text-sm text-mainText-muted leading-relaxed">
                    Add your tables, upload your menu, and review the details before publishing.
                  </p>
                </div>

                {/* Card 1 Visual Mockup */}
                <div className="bg-canvas-subtle rounded-tp-lg border border-tpBorder p-4 space-y-2.5">
                  <div className="flex items-center justify-between text-xs font-semibold text-mainText border-b border-tpBorder pb-2">
                    <span className="flex items-center gap-1.5">
                      <FileSpreadsheet className="w-4 h-4 text-burgundy" />
                      Smart Menu Import
                    </span>
                    <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-1.5 py-0.5 rounded">
                      Extracted
                    </span>
                  </div>
                  <div className="space-y-2 text-xs">
                    <div className="flex items-center justify-between bg-white p-2 rounded border border-tpBorder">
                      <span className="font-medium text-mainText">Crispy Calamari</span>
                      <span className="font-mono font-bold text-burgundy">₹420</span>
                    </div>
                    <div className="flex items-center justify-between bg-white p-2 rounded border border-tpBorder">
                      <span className="font-medium text-mainText">Avocado Sourdough</span>
                      <span className="font-mono font-bold text-burgundy">₹340</span>
                    </div>
                  </div>
                  <span className="text-[10px] text-mainText-muted block text-right">
                    Owner review required before live publish
                  </span>
                </div>
              </div>

              {/* Card 2 */}
              <div className="bg-white rounded-tp-xl border border-tpBorder shadow-card p-6 sm:p-7 flex flex-col justify-between space-y-6 hover:border-burgundy/40 transition-colors">
                <div className="space-y-4">
                  <div className="w-10 h-10 rounded-full bg-burgundy text-white font-serif font-bold text-lg flex items-center justify-center">
                    2
                  </div>
                  <h3 className="font-serif text-2xl font-bold text-mainText">
                    Let guests scan and order.
                  </h3>
                  <p className="text-sm text-mainText-muted leading-relaxed">
                    Guests explore dishes, customize their choices, and order from their browser.
                  </p>
                </div>

                {/* Card 2 Visual Mockup */}
                <div className="bg-canvas-subtle rounded-tp-lg border border-tpBorder overflow-hidden">
                  <div className="h-32 w-full relative">
                    <img
                      src="https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=600&q=80"
                      alt="Artisan wood fired pizza"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-3.5 space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-mainText">Burrata Margherita</span>
                      <span className="font-mono font-bold text-burgundy">₹590</span>
                    </div>
                    <div className="flex items-center gap-1 text-[11px] text-mainText-muted">
                      <span className="px-1.5 py-0.5 rounded bg-roseSurface text-burgundy font-medium text-[10px]">
                        Vegetarian
                      </span>
                      <span>• Hand-tossed crust</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Card 3 */}
              <div className="bg-white rounded-tp-xl border border-tpBorder shadow-card p-6 sm:p-7 flex flex-col justify-between space-y-6 hover:border-burgundy/40 transition-colors">
                <div className="space-y-4">
                  <div className="w-10 h-10 rounded-full bg-burgundy text-white font-serif font-bold text-lg flex items-center justify-center">
                    3
                  </div>
                  <h3 className="font-serif text-2xl font-bold text-mainText">
                    Keep the whole team connected.
                  </h3>
                  <p className="text-sm text-mainText-muted leading-relaxed">
                    Kitchen tickets and order updates stay connected to a clear owner overview.
                  </p>
                </div>

                {/* Card 3 Visual Mockup */}
                <div className="bg-canvas-subtle rounded-tp-lg border border-tpBorder p-4 space-y-2.5">
                  <div className="flex items-center justify-between text-xs font-semibold text-mainText border-b border-tpBorder pb-2">
                    <span className="flex items-center gap-1.5">
                      <Flame className="w-4 h-4 text-burgundy" />
                      Station: Hot Line
                    </span>
                    <span className="font-mono text-burgundy text-xs">Table 06</span>
                  </div>
                  <div className="bg-white p-2.5 rounded border border-tpBorder text-xs space-y-1">
                    <div className="flex items-center justify-between font-bold text-mainText">
                      <span>2x Dal Makhani Special</span>
                      <span className="text-amber-800 text-[10px] bg-amber-50 px-1 rounded">
                        04m elapsed
                      </span>
                    </div>
                    <p className="text-[10px] text-mainText-muted">
                      Mod: Less cream, extra cilantro
                    </p>
                  </div>
                  <div className="flex items-center justify-between pt-1 text-[11px] text-mainText-muted">
                    <span>Synced with Cashier & Owner</span>
                    <span className="font-semibold text-emerald-700">● Live</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ================================================================= */}
        {/* 4. FEATURE GRID                                                   */}
        {/* ================================================================= */}
        <section id="features" className="tp-section bg-roseSurface/30 border-y border-tpBorder">
          <div className="tp-container space-y-12">
            {/* Header */}
            <div className="max-w-2xl space-y-3">
              <span className="text-xs font-bold uppercase tracking-wider text-burgundy">
                Built for Your Restaurant
              </span>
              <h2 className="font-serif text-3xl sm:text-5xl font-bold text-mainText tracking-tight">
                One platform. <br />
                A smoother working day.
              </h2>
              <p className="text-base sm:text-lg text-mainText-muted leading-relaxed">
                Connect the guest experience with the tools your team uses behind the scenes.
              </p>
            </div>

            {/* 3x2 Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[
                {
                  title: "Smart QR Ordering",
                  desc: "Let guests browse, customize, and order from their phones.",
                  icon: <QrCode className="w-6 h-6 text-burgundy" />,
                  badge: "Live in Platform",
                },
                {
                  title: "Kitchen Display",
                  desc: "Give every station a clear view of what to prepare next.",
                  icon: <Flame className="w-6 h-6 text-burgundy" />,
                  badge: "Live in Platform",
                },
                {
                  title: "Owner Overview",
                  desc: "See sales, stock alerts, and important actions in one place.",
                  icon: <LayoutDashboard className="w-6 h-6 text-burgundy" />,
                  badge: "Live in Platform",
                },
                {
                  title: "Menu & Invoice Import",
                  desc: "Turn uploaded documents into reviewable digital records.",
                  icon: <FileSpreadsheet className="w-6 h-6 text-burgundy" />,
                  badge: "AI Review Engine",
                },
                {
                  title: "Recipes & Food Costs",
                  desc: "Understand ingredient costs and review margin changes.",
                  icon: <TrendingDown className="w-6 h-6 text-burgundy" />,
                  badge: "Margin Guard",
                },
                {
                  title: "Loyalty & Rewards",
                  desc: "Give guests a reason to return with transparent reward rules.",
                  icon: <Gift className="w-6 h-6 text-burgundy" />,
                  badge: "5-Visit Stamps",
                },
              ].map((feat) => (
                <div
                  key={feat.title}
                  className="bg-white rounded-tp-xl border border-tpBorder shadow-card p-6 flex flex-col justify-between space-y-4 hover:border-burgundy/50 hover:shadow-elevated transition-all group"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="p-2.5 rounded bg-roseSurface group-hover:bg-roseSurface/80 text-burgundy transition-colors">
                        {feat.icon}
                      </div>
                      <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-canvas-subtle text-mainText-muted border border-tpBorder">
                        {feat.badge}
                      </span>
                    </div>
                    <h3 className="font-serif text-xl font-bold text-mainText group-hover:text-burgundy transition-colors">
                      {feat.title}
                    </h3>
                    <p className="text-sm text-mainText-muted leading-relaxed">
                      {feat.desc}
                    </p>
                  </div>

                  <div className="pt-2 flex items-center gap-1.5 text-xs font-semibold text-burgundy group-hover:translate-x-1 transition-transform">
                    <span>Learn how it works</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </div>
                </div>
              ))}
            </div>

            <div className="text-center pt-4">
              <Link
                href="/signup"
                className="inline-flex items-center justify-center gap-2 h-12 px-7 text-sm font-semibold text-burgundy bg-white border border-burgundy hover:bg-roseSurface/50 rounded-tp transition-all"
              >
                <span>Explore All Features</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </section>

        {/* ================================================================= */}
        {/* 5. OWNER DASHBOARD SHOWCASE (The whole business. Three cards.)     */}
        {/* ================================================================= */}
        <section id="owner-preview" className="tp-section">
          <div className="tp-container space-y-12">
            <div className="text-center max-w-2xl mx-auto space-y-3">
              <span className="text-xs font-bold uppercase tracking-wider text-burgundy">
                Owner Autopilot
              </span>
              <h2 className="font-serif text-3xl sm:text-5xl font-bold text-mainText tracking-tight">
                The whole business. <br />
                Three clear cards.
              </h2>
              <p className="text-base sm:text-lg text-mainText-muted leading-relaxed">
                Stay on top of today&apos;s trade, monitor recipe margins, and review urgent action
                items from one calm screen.
              </p>
              <div className="pt-1">
                <span className="text-xs font-bold px-2 py-0.5 rounded bg-amber-100 text-amber-900 border border-amber-300 uppercase tracking-wider">
                  Demo Data Preview
                </span>
              </div>
            </div>

            {/* Three Cards Container */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Card 1: Business Today */}
              <div className="bg-white rounded-tp-xl border-2 border-tpBorder shadow-card p-6 space-y-5">
                <div className="flex items-center justify-between border-b border-tpBorder pb-3">
                  <div className="flex items-center gap-2">
                    <DollarSign className="w-5 h-5 text-burgundy" />
                    <h3 className="font-serif font-bold text-lg text-mainText">
                      Business Today
                    </h3>
                  </div>
                  <span className="text-xs text-mainText-muted font-mono">
                    Live Shift
                  </span>
                </div>

                <div className="space-y-1">
                  <span className="text-xs font-semibold text-mainText-muted uppercase tracking-wider">
                    Net Sales
                  </span>
                  <div className="text-3xl font-serif font-bold text-mainText tracking-tight">
                    {formatPaise(14850000)} {/* ₹1,48,500 */}
                  </div>
                  <div className="flex items-center gap-1.5 text-xs text-emerald-700 font-semibold pt-1">
                    <TrendingUp className="w-3.5 h-3.5" />
                    <span>+15.1% vs. yesterday</span>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 pt-2 border-t border-tpBorder text-center">
                  <div className="bg-canvas-subtle p-2 rounded">
                    <span className="text-[10px] text-mainText-muted block">Orders</span>
                    <span className="font-mono font-bold text-mainText text-sm">84</span>
                  </div>
                  <div className="bg-canvas-subtle p-2 rounded">
                    <span className="text-[10px] text-mainText-muted block">Avg Bill</span>
                    <span className="font-mono font-bold text-mainText text-sm">₹1,767</span>
                  </div>
                  <div className="bg-canvas-subtle p-2 rounded">
                    <span className="text-[10px] text-mainText-muted block">Tables</span>
                    <span className="font-mono font-bold text-mainText text-sm">18 / 24</span>
                  </div>
                </div>
              </div>

              {/* Card 2: Profit & Stock */}
              <div className="bg-white rounded-tp-xl border-2 border-tpBorder shadow-card p-6 space-y-5">
                <div className="flex items-center justify-between border-b border-tpBorder pb-3">
                  <div className="flex items-center gap-2">
                    <TrendingDown className="w-5 h-5 text-burgundy" />
                    <h3 className="font-serif font-bold text-lg text-mainText">
                      Profit & Stock
                    </h3>
                  </div>
                  <span className="text-xs text-emerald-700 font-semibold bg-emerald-50 px-2 py-0.5 rounded">
                    Healthy
                  </span>
                </div>

                <div className="space-y-1">
                  <span className="text-xs font-semibold text-mainText-muted uppercase tracking-wider">
                    Ingredient Contribution Margin
                  </span>
                  <div className="text-3xl font-serif font-bold text-mainText tracking-tight">
                    41.8%
                  </div>
                  <p className="text-[11px] text-mainText-muted pt-1">
                    Target: &gt;35% contribution. (Ingredient contribution is not net profit).
                  </p>
                </div>

                <div className="space-y-2 pt-2 border-t border-tpBorder text-xs">
                  <div className="flex items-center justify-between p-2 rounded bg-amber-50/80 border border-amber-200">
                    <span className="font-medium text-amber-900">
                      Dairy Paneer batch low (4.2 kg)
                    </span>
                    <span className="font-bold text-amber-800">Review</span>
                  </div>
                  <div className="flex items-center justify-between p-2 rounded bg-canvas-subtle border border-tpBorder">
                    <span className="text-mainText-muted">Supplier cost trend (30d)</span>
                    <span className="font-semibold text-mainText">+2.4%</span>
                  </div>
                </div>
              </div>

              {/* Card 3: Action Center */}
              <div className="bg-white rounded-tp-xl border-2 border-tpBorder shadow-card p-6 space-y-5">
                <div className="flex items-center justify-between border-b border-tpBorder pb-3">
                  <div className="flex items-center gap-2">
                    <AlertCircle className="w-5 h-5 text-burgundy" />
                    <h3 className="font-serif font-bold text-lg text-mainText">
                      Action Center
                    </h3>
                  </div>
                  <span className="text-xs font-bold text-burgundy bg-roseSurface px-2 py-0.5 rounded-full">
                    3 Pending
                  </span>
                </div>

                <div className="space-y-2.5">
                  <div className="p-3 rounded-tp border border-tpBorder bg-canvas-subtle space-y-1.5">
                    <div className="flex items-center justify-between text-xs font-semibold text-mainText">
                      <span>Review Metro Supplier Invoice</span>
                      <span className="text-[10px] text-burgundy font-bold">OCR Ready</span>
                    </div>
                    <p className="text-[11px] text-mainText-muted">
                      12 line items extracted. 2 unit cost changes detected.
                    </p>
                  </div>

                  <div className="p-3 rounded-tp border border-tpBorder bg-canvas-subtle space-y-1.5">
                    <div className="flex items-center justify-between text-xs font-semibold text-mainText">
                      <span>Batch Expiry Watch (Bakery)</span>
                      <span className="text-[10px] text-amber-800 font-bold">&lt; 6 hrs</span>
                    </div>
                    <p className="text-[11px] text-mainText-muted">
                      Almond Croissant batch requires evening special review.
                    </p>
                  </div>
                </div>

                <div className="pt-2 border-t border-tpBorder text-center">
                  <Link
                    href="/login"
                    className="text-xs font-bold text-burgundy hover:underline inline-flex items-center gap-1"
                  >
                    <span>Open Owner Workspace</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ================================================================= */}
        {/* 6. DEMO SECTION (Full-width dark espresso-burgundy)               */}
        {/* ================================================================= */}
        <section id="demo" className="w-full bg-darkSurface text-white py-16 sm:py-24 border-y border-darkSurface-soft">
          <div className="tp-container space-y-12">
            <div className="text-center max-w-2xl mx-auto space-y-3">
              <span className="text-xs font-bold uppercase tracking-wider text-champagne">
                See TablePilot in Action
              </span>
              <h2 className="font-serif text-3xl sm:text-5xl font-bold text-white tracking-tight">
                One service. Everything connected.
              </h2>
              <p className="text-base sm:text-lg text-[#D4C7BA] leading-relaxed">
                Explore how guests, kitchen stations, and restaurant owners experience
                TablePilot in daily service.
              </p>
            </div>

            {/* Interactive Rounded Walkthrough Panel */}
            <div className="max-w-4xl mx-auto bg-darkSurface-elevated rounded-2xl border border-darkSurface-soft shadow-modal overflow-hidden p-6 sm:p-10 space-y-8">
              {/* Tab Selector */}
              <div className="flex items-center justify-center gap-2 sm:gap-4 border-b border-darkSurface-soft pb-4">
                {[
                  { id: "guest", label: "Guest Experience" },
                  { id: "kitchen", label: "Kitchen Workflow" },
                  { id: "owner", label: "Owner Overview" },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setDemoTab(tab.id as any);
                      setDemoStep(1);
                    }}
                    className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all ${
                      demoTab === tab.id
                        ? "bg-burgundy text-white shadow-fine"
                        : "text-[#B4A89B] hover:text-white hover:bg-darkSurface-soft"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* Dynamic Walkthrough Content */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center min-h-[280px]">
                {/* Left Description */}
                <div className="md:col-span-6 space-y-4">
                  <div className="inline-flex items-center gap-2 text-xs font-bold text-champagne uppercase tracking-wider">
                    <span>Step {demoStep} of 3</span>
                    <span>•</span>
                    <span className="capitalize">{demoTab} Mode</span>
                  </div>

                  {demoTab === "guest" && (
                    <>
                      <h3 className="font-serif text-2xl font-bold text-white">
                        {demoStep === 1 && "1. Instant Table QR Scan"}
                        {demoStep === 2 && "2. Smart Dish Customization"}
                        {demoStep === 3 && "3. Real-Time Order Tracking"}
                      </h3>
                      <p className="text-sm text-[#D4C7BA] leading-relaxed">
                        {demoStep === 1 &&
                          "Guests scan the physical table token. The mobile browser opens the live venue menu with current prices, verified dietary tags, and photos."}
                        {demoStep === 2 &&
                          "Diners select portions, spice levels, and side modifiers with transparent price adjustments calculated instantly."}
                        {demoStep === 3 &&
                          "Orders route directly to the kitchen. Guests receive real-time preparation updates without waiting for a waiter."}
                      </p>
                    </>
                  )}

                  {demoTab === "kitchen" && (
                    <>
                      <h3 className="font-serif text-2xl font-bold text-white">
                        {demoStep === 1 && "1. Multi-Station Ticket Routing"}
                        {demoStep === 2 && "2. Prep Timing & Pacing Alerts"}
                        {demoStep === 3 && "3. One-Touch Ready Status"}
                      </h3>
                      <p className="text-sm text-[#D4C7BA] leading-relaxed">
                        {demoStep === 1 &&
                          "Dishes are automatically split across stations (Tandoor, Hot Line, Bakery, Grill) to ensure synchronized preparation."}
                        {demoStep === 2 &&
                          "Elapsed time timers change from amber to red as target prep times approach, keeping chefs synchronized."}
                        {demoStep === 3 &&
                          "Tapping 'Ready' immediately notifies table runners and updates the guest's mobile tracking screen."}
                      </p>
                    </>
                  )}

                  {demoTab === "owner" && (
                    <>
                      <h3 className="font-serif text-2xl font-bold text-white">
                        {demoStep === 1 && "1. Three-Card Live Autopilot"}
                        {demoStep === 2 && "2. Margin Guard Protections"}
                        {demoStep === 3 && "3. Controlled Multi-Branch Oversight"}
                      </h3>
                      <p className="text-sm text-[#D4C7BA] leading-relaxed">
                        {demoStep === 1 &&
                          "Overview of real-time sales, open tickets, table occupancy, and urgent action items on a single calm dashboard."}
                        {demoStep === 2 &&
                          "Monitors supplier invoice costs against recipe BOMs, alerting owners before margins drop below target."}
                        {demoStep === 3 &&
                          "Manage multiple restaurant branches with unified menu publishing and comparative location analytics."}
                      </p>
                    </>
                  )}

                  {/* Next / Prev Controls */}
                  <div className="flex items-center gap-3 pt-4">
                    <button
                      type="button"
                      disabled={demoStep === 1}
                      onClick={() => setDemoStep((prev) => Math.max(1, prev - 1))}
                      className="px-4 py-2 rounded-tp text-xs font-semibold text-white bg-darkSurface-soft hover:bg-darkSurface border border-darkSurface-soft disabled:opacity-40 transition-colors"
                    >
                      Previous Step
                    </button>
                    <button
                      type="button"
                      disabled={demoStep === 3}
                      onClick={() => setDemoStep((prev) => Math.min(3, prev + 1))}
                      className="px-5 py-2 rounded-tp text-xs font-semibold text-white bg-burgundy hover:bg-burgundy-hover shadow-fine disabled:opacity-40 transition-colors"
                    >
                      Next Step →
                    </button>
                  </div>
                </div>

                {/* Right Interactive Visual */}
                <div className="md:col-span-6 bg-darkSurface p-5 rounded-xl border border-darkSurface-soft font-sans">
                  <div className="flex items-center justify-between pb-3 border-b border-darkSurface-soft text-xs text-[#B4A89B]">
                    <span>TablePilot Visual Simulator</span>
                    <span className="text-champagne font-mono">Live Demo</span>
                  </div>

                  <div className="py-6 space-y-3">
                    {demoTab === "guest" && (
                      <div className="space-y-2">
                        <div className="p-3 rounded bg-darkSurface-elevated border border-darkSurface-soft flex items-center justify-between text-xs">
                          <span className="font-semibold text-white">Table 04 • Balcony</span>
                          <span className="text-emerald-400 font-mono">Connected</span>
                        </div>
                        <div className="p-3 rounded bg-darkSurface-elevated border border-darkSurface-soft text-xs space-y-1">
                          <div className="flex items-center justify-between text-white font-medium">
                            <span>Saffron Paneer Tikka</span>
                            <span className="font-mono text-champagne">₹380</span>
                          </div>
                          <span className="text-[10px] text-[#B4A89B] block">
                            Modifier: Mint chutney, extra charred
                          </span>
                        </div>
                      </div>
                    )}

                    {demoTab === "kitchen" && (
                      <div className="p-3 rounded bg-darkSurface-elevated border-l-4 border-l-burgundy border-darkSurface-soft text-xs space-y-2">
                        <div className="flex items-center justify-between text-white font-bold">
                          <span>Ticket #1042 — Table 08</span>
                          <span className="text-amber-400 font-mono">05m 20s</span>
                        </div>
                        <p className="text-[11px] text-[#D4C7BA]">
                          Station: Tandoor • 2x Garlic Naan, 1x Tandoori Chicken
                        </p>
                        <span className="inline-block text-[10px] bg-burgundy/80 text-white px-2 py-0.5 rounded font-semibold">
                          In Progress
                        </span>
                      </div>
                    )}

                    {demoTab === "owner" && (
                      <div className="space-y-2">
                        <div className="p-3 rounded bg-darkSurface-elevated border border-darkSurface-soft flex items-center justify-between text-xs">
                          <span className="text-[#B4A89B]">Current Shift Sales</span>
                          <span className="font-mono font-bold text-white text-sm">
                            ₹1,48,500
                          </span>
                        </div>
                        <div className="p-3 rounded bg-darkSurface-elevated border border-darkSurface-soft flex items-center justify-between text-xs">
                          <span className="text-[#B4A89B]">Margin Guard Status</span>
                          <span className="text-emerald-400 font-semibold">41.8% (Safe)</span>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="pt-3 border-t border-darkSurface-soft text-[11px] text-[#B4A89B] text-center">
                    Synthetic test data for preview. No actual orders dispatched.
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ================================================================= */}
        {/* 7. INDUSTRIES SECTION                                             */}
        {/* ================================================================= */}
        <section id="industries" className="tp-section">
          <div className="tp-container space-y-12">
            <div className="max-w-2xl space-y-3">
              <span className="text-xs font-bold uppercase tracking-wider text-burgundy">
                Industries
              </span>
              <h2 className="font-serif text-3xl sm:text-5xl font-bold text-mainText tracking-tight">
                Made for the way you serve.
              </h2>
              <p className="text-base sm:text-lg text-mainText-muted leading-relaxed">
                Whether you run a bustling city café, fine dining establishment, or multi-outlet group.
              </p>
            </div>

            {/* 6 Image-Led Industry Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[
                {
                  title: "Cafés & Coffee Shops",
                  benefit: "Fast table and counter re-orders with digital stamp cards.",
                  img: "https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=700&q=80",
                },
                {
                  title: "Dine-In Restaurants",
                  benefit: "Quicker table turn times, clear kitchen sync, and split bills.",
                  img: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=700&q=80",
                },
                {
                  title: "Bakeries & Patisseries",
                  benefit: "Batch expiry management, morning specials, and custom pre-orders.",
                  img: "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=700&q=80",
                },
                {
                  title: "Cloud Kitchens",
                  benefit: "Multi-brand station load balancing, unified orders, and KDS pacing.",
                  img: "https://images.unsplash.com/photo-1556910103-1c02745aae4d?auto=format&fit=crop&w=700&q=80",
                },
                {
                  title: "Fine Dining",
                  benefit: "Discreet guest pacing, sommelier tasting notes, and course management.",
                  img: "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=700&q=80",
                },
                {
                  title: "Restaurant Groups",
                  benefit: "Centralized recipes, group supplier purchasing, and multi-branch rollups.",
                  img: "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=700&q=80",
                },
              ].map((ind) => (
                <div
                  key={ind.title}
                  className="bg-white rounded-tp-xl border border-tpBorder shadow-card overflow-hidden group hover:border-burgundy/50 hover:shadow-elevated transition-all flex flex-col justify-between"
                >
                  <div className="h-48 w-full relative overflow-hidden bg-roseSurface">
                    <img
                      src={ind.img}
                      alt={ind.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-darkSurface/50 via-transparent to-transparent pointer-events-none" />
                  </div>

                  <div className="p-6 space-y-2 flex-1 flex flex-col justify-between">
                    <div>
                      <h3 className="font-serif text-xl font-bold text-mainText group-hover:text-burgundy transition-colors">
                        {ind.title}
                      </h3>
                      <p className="text-sm text-mainText-muted mt-1 leading-relaxed">
                        {ind.benefit}
                      </p>
                    </div>

                    <div className="pt-4 border-t border-tpBorder flex items-center justify-between text-xs font-semibold text-burgundy">
                      <span>Explore workflow</span>
                      <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ================================================================= */}
        {/* 8. PRICING SECTION                                                */}
        {/* ================================================================= */}
        <section id="pricing" className="tp-section bg-roseSurface/20 border-t border-tpBorder">
          <div className="tp-container space-y-12">
            <div className="text-center max-w-2xl mx-auto space-y-4">
              <span className="text-xs font-bold uppercase tracking-wider text-burgundy">
                Pricing
              </span>
              <h2 className="font-serif text-3xl sm:text-5xl font-bold text-mainText tracking-tight">
                Clear plans. <br />
                No confusing surprises.
              </h2>
              <p className="text-base sm:text-lg text-mainText-muted leading-relaxed">
                Simple, transparent subscriptions with all core features included.
              </p>

              {/* Monthly / Yearly Toggle */}
              <div className="pt-3 inline-flex items-center gap-3 bg-white p-1.5 rounded-full border border-tpBorder shadow-fine">
                <button
                  type="button"
                  onClick={() => setIsYearlyBilling(false)}
                  className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all ${
                    !isYearlyBilling
                      ? "bg-burgundy text-white shadow-fine"
                      : "text-mainText hover:text-burgundy"
                  }`}
                >
                  Monthly Billing
                </button>
                <button
                  type="button"
                  onClick={() => setIsYearlyBilling(true)}
                  className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all flex items-center gap-1.5 ${
                    isYearlyBilling
                      ? "bg-burgundy text-white shadow-fine"
                      : "text-mainText hover:text-burgundy"
                  }`}
                >
                  <span>Annual Billing</span>
                  <span className="text-[10px] bg-champagne text-white font-bold px-1.5 py-0.2 rounded-full">
                    Save 20%
                  </span>
                </button>
              </div>
            </div>

            {/* Three Cards */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-stretch">
              {/* Plan 1: Starter */}
              <div className="bg-white rounded-tp-xl border border-tpBorder shadow-card p-8 flex flex-col justify-between space-y-6">
                <div className="space-y-4">
                  <div>
                    <h3 className="font-serif text-2xl font-bold text-mainText">
                      {brandConfig.pricing.starter.name}
                    </h3>
                    <p className="text-xs text-mainText-muted mt-1 leading-relaxed">
                      {brandConfig.pricing.starter.description}
                    </p>
                  </div>

                  <div className="space-y-1">
                    <div className="text-4xl font-serif font-bold text-mainText tracking-tight">
                      {formatPaise(
                        isYearlyBilling
                          ? brandConfig.pricing.starter.yearlyPaisePerMonth
                          : brandConfig.pricing.starter.monthlyPaise
                      )}
                      <span className="text-sm font-sans font-normal text-mainText-muted">
                        /month
                      </span>
                    </div>
                    <span className="text-xs text-mainText-muted block">
                      {isYearlyBilling
                        ? "Billed annually • Excl. applicable GST"
                        : "Billed monthly • Excl. applicable GST"}
                    </span>
                  </div>

                  <ul className="space-y-2.5 text-sm text-mainText pt-4 border-t border-tpBorder">
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                      <span>Single branch venue</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                      <span>Unlimited guest QR table scans</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                      <span>Kitchen Display System (Up to 2 screens)</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                      <span>Smart Menu Import & Review</span>
                    </li>
                  </ul>
                </div>

                <Link
                  href="/app/billing?plan=starter"
                  className="w-full h-12 flex items-center justify-center font-medium text-sm text-burgundy bg-transparent border border-burgundy hover:bg-roseSurface/40 rounded-tp transition-all"
                >
                  Choose {brandConfig.pricing.starter.name}
                </Link>
              </div>

              {/* Plan 2: Growth (Highlighted in Dark Burgundy) */}
              <div className="bg-darkSurface text-white rounded-tp-xl border-2 border-champagne shadow-elevated p-8 flex flex-col justify-between space-y-6 relative">
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-champagne text-darkSurface text-[11px] font-bold px-3 py-0.5 rounded-full uppercase tracking-wider shadow-fine">
                  Most Popular for Busy Venues
                </div>

                <div className="space-y-4">
                  <div>
                    <h3 className="font-serif text-2xl font-bold text-white">
                      {brandConfig.pricing.growth.name}
                    </h3>
                    <p className="text-xs text-[#D4C7BA] mt-1 leading-relaxed">
                      {brandConfig.pricing.growth.description}
                    </p>
                  </div>

                  <div className="space-y-1">
                    <div className="text-4xl font-serif font-bold text-white tracking-tight">
                      {formatPaise(
                        isYearlyBilling
                          ? brandConfig.pricing.growth.yearlyPaisePerMonth
                          : brandConfig.pricing.growth.monthlyPaise
                      )}
                      <span className="text-sm font-sans font-normal text-[#B4A89B]">
                        /month
                      </span>
                    </div>
                    <span className="text-xs text-[#B4A89B] block">
                      {isYearlyBilling
                        ? "Billed annually • Excl. applicable GST"
                        : "Billed monthly • Excl. applicable GST"}
                    </span>
                  </div>

                  <ul className="space-y-2.5 text-sm text-[#D4C7BA] pt-4 border-t border-darkSurface-soft">
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-champagne flex-shrink-0" />
                      <span>Up to 3 branch outlets</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-champagne flex-shrink-0" />
                      <span>Full KDS multi-station routing (5 screens)</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-champagne flex-shrink-0" />
                      <span>Recipe costing & Margin Guard alerts</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-champagne flex-shrink-0" />
                      <span>5-Visit digital stamp cards & scratch rewards</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-champagne flex-shrink-0" />
                      <span>Batch inventory expiry tracking</span>
                    </li>
                  </ul>
                </div>

                <Link
                  href="/app/billing?plan=growth"
                  className="w-full h-12 flex items-center justify-center font-bold text-sm text-darkSurface bg-champagne hover:bg-champagne-light rounded-tp shadow-card transition-all"
                >
                  Choose {brandConfig.pricing.growth.name}
                </Link>
              </div>

              {/* Plan 3: Autopilot Pro */}
              <div className="bg-white rounded-tp-xl border border-tpBorder shadow-card p-8 flex flex-col justify-between space-y-6">
                <div className="space-y-4">
                  <div>
                    <h3 className="font-serif text-2xl font-bold text-mainText">
                      {brandConfig.pricing.autopilotPro.name}
                    </h3>
                    <p className="text-xs text-mainText-muted mt-1 leading-relaxed">
                      {brandConfig.pricing.autopilotPro.description}
                    </p>
                  </div>

                  <div className="space-y-1">
                    <div className="text-4xl font-serif font-bold text-mainText tracking-tight">
                      {formatPaise(
                        isYearlyBilling
                          ? brandConfig.pricing.autopilotPro.yearlyPaisePerMonth
                          : brandConfig.pricing.autopilotPro.monthlyPaise
                      )}
                      <span className="text-sm font-sans font-normal text-mainText-muted">
                        /month
                      </span>
                    </div>
                    <span className="text-xs text-mainText-muted block">
                      {isYearlyBilling
                        ? "Billed annually • Excl. applicable GST"
                        : "Billed monthly • Excl. applicable GST"}
                    </span>
                  </div>

                  <ul className="space-y-2.5 text-sm text-mainText pt-4 border-t border-tpBorder">
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                      <span>Unlimited branches & KDS screens</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                      <span>Supplier Invoice OCR & cost delta radar</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                      <span>Predictive stock sourcing recommendations</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                      <span>Hinglish voice-to-cart assistant engine</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                      <span>Dedicated account manager & priority support</span>
                    </li>
                  </ul>
                </div>

                <Link
                  href="/app/billing?plan=autopilot_pro"
                  className="w-full h-12 flex items-center justify-center font-medium text-sm text-mainText bg-canvas-subtle hover:bg-canvas border border-tpBorder-strong rounded-tp transition-all"
                >
                  Choose {brandConfig.pricing.autopilotPro.name}
                </Link>
              </div>
            </div>

            {/* Billing Disclosures */}
            <p className="text-center text-xs text-mainText-muted max-w-xl mx-auto leading-relaxed pt-4">
              Disclosed charges: Applicable 18% GST applies to software subscriptions in India. Payment gateway
              processing fees and WhatsApp message volumes (if enabled) are billed directly by respective providers.
            </p>
          </div>
        </section>

        {/* ================================================================= */}
        {/* 9. FAQ ACCORDION                                                  */}
        {/* ================================================================= */}
        <section id="faq" className="tp-section">
          <div className="tp-container max-w-3xl space-y-10">
            <div className="text-center space-y-3">
              <span className="text-xs font-bold uppercase tracking-wider text-burgundy">
                Questions, Answered
              </span>
              <h2 className="font-serif text-3xl sm:text-5xl font-bold text-mainText tracking-tight">
                A little more clarity.
              </h2>
            </div>

            <div className="divide-y divide-tpBorder border-y border-tpBorder">
              {faqItems.map((item, idx) => {
                const isOpen = openFaqIndex === idx;

                return (
                  <div key={item.q} className="py-4">
                    <button
                      type="button"
                      onClick={() => toggleFaq(idx)}
                      aria-expanded={isOpen}
                      className="w-full flex items-center justify-between text-left py-2 font-medium text-mainText hover:text-burgundy transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-burgundy rounded"
                    >
                      <span className="text-lg font-serif font-bold text-mainText">
                        {item.q}
                      </span>
                      <ChevronDown
                        className={`w-5 h-5 text-mainText-muted transition-transform duration-200 flex-shrink-0 ml-4 ${
                          isOpen ? "rotate-180 text-burgundy" : ""
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <p className="pt-2 pb-4 text-sm sm:text-base text-mainText-muted leading-relaxed">
                        {item.a}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ================================================================= */}
        {/* 10. FINAL CTA BANNER                                              */}
        {/* ================================================================= */}
        <section className="pb-16 md:pb-24">
          <div className="tp-container">
            <div className="bg-burgundy text-white rounded-2xl p-8 sm:p-14 lg:p-16 relative overflow-hidden shadow-elevated border border-burgundy-dark">
              {/* Subtle Decorative Cloche / Flight Arcs */}
              <div className="absolute -right-16 -bottom-16 w-80 h-80 rounded-full border-8 border-white/5 pointer-events-none" />
              <div className="absolute right-10 -bottom-8 w-48 h-48 rounded-full border-4 border-champagne/20 pointer-events-none" />

              <div className="max-w-2xl space-y-5 relative z-10">
                <span className="text-xs font-bold uppercase tracking-wider text-champagne-light">
                  Get Started with TablePilot
                </span>
                <h2 className="font-serif text-3xl sm:text-5xl font-bold text-white tracking-tight leading-[1.12]">
                  More time for your guests. <br />
                  More clarity for your business.
                </h2>
                <p className="text-base sm:text-lg text-roseSurface-subtle leading-relaxed">
                  Bring your restaurant&apos;s daily work into one thoughtfully connected platform.
                  Start your 14-day trial without entering a credit card.
                </p>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 pt-3">
                  <Link
                    href="/signup"
                    className="inline-flex items-center justify-center gap-2 h-13 px-8 text-base font-bold text-burgundy bg-white hover:bg-roseSurface rounded-tp shadow-card transition-all"
                  >
                    <span>Get Started</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>

                  <Link
                    href="/contact"
                    className="inline-flex items-center justify-center h-13 px-7 text-base font-semibold text-white bg-burgundy-dark/60 hover:bg-burgundy-dark border border-white/30 rounded-tp transition-all"
                  >
                    Talk to Our Team
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
