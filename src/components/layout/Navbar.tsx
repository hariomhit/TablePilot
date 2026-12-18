"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { Wordmark } from "@/components/brand/Wordmark";
import { ProfileMenu } from "@/components/auth/ProfileMenu";
import { useAuth } from "@/lib/auth/AuthContext";
import {
  ChevronDown,
  Menu,
  X,
  ArrowRight,
  QrCode,
  Flame,
  LayoutDashboard,
  FileSpreadsheet,
  TrendingDown,
  Gift,
  Coffee,
  Utensils,
  Croissant,
  ChefHat,
  Wine,
  Building2,
} from "lucide-react";
import { brandConfig } from "@/config/brand";

export const Navbar: React.FC = () => {
  const { session } = useAuth();
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const [mobileFeaturesOpen, setMobileFeaturesOpen] = useState(false);
  const [mobileIndustriesOpen, setMobileIndustriesOpen] = useState(false);

  const navRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 15);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Handle escape to close
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setActiveDropdown(null);
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Click outside listener for dropdowns
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setActiveDropdown(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const featureItems = [
    {
      title: "Smart QR Ordering",
      href: "/#features",
      icon: <QrCode className="w-5 h-5 text-burgundy" />,
      desc: "Instant browser ordering for guests. No app download.",
    },
    {
      title: "Kitchen Display (KDS)",
      href: "/#features",
      icon: <Flame className="w-5 h-5 text-burgundy" />,
      desc: "Live multi-station routing with pacing & prep alerts.",
    },
    {
      title: "Owner Autopilot",
      href: "/#owner-preview",
      icon: <LayoutDashboard className="w-5 h-5 text-burgundy" />,
      desc: "Three clean cards: daily revenue, margin & action radar.",
    },
    {
      title: "Smart Menu Import",
      href: "/#how-it-works",
      icon: <FileSpreadsheet className="w-5 h-5 text-burgundy" />,
      desc: "Digitize PDF or paper menus with owner price confirmation.",
    },
    {
      title: "Margin Guard & Food Costs",
      href: "/#features",
      icon: <TrendingDown className="w-5 h-5 text-burgundy" />,
      desc: "Recipe costing that alerts before margins slip below target.",
    },
    {
      title: "Loyalty Stamps & Rewards",
      href: "/#features",
      icon: <Gift className="w-5 h-5 text-burgundy" />,
      desc: "Digital 5-visit stamps with single-use server redemption.",
    },
  ];

  const industryItems = [
    {
      title: "Restaurants",
      href: "/#industries",
      icon: <Utensils className="w-5 h-5 text-burgundy" />,
      desc: "Speed up table turn times without losing hospitality touch.",
    },
    {
      title: "Cafés & Coffee Shops",
      href: "/#industries",
      icon: <Coffee className="w-5 h-5 text-burgundy" />,
      desc: "Quick counter & table re-ordering with digital stamps.",
    },
    {
      title: "Bakeries & Patisseries",
      href: "/#industries",
      icon: <Croissant className="w-5 h-5 text-burgundy" />,
      desc: "Batch use-by expiry monitoring and morning specials.",
    },
    {
      title: "Cloud Kitchens",
      href: "/#industries",
      icon: <ChefHat className="w-5 h-5 text-burgundy" />,
      desc: "Multi-brand station load balancing & rapid dispatch.",
    },
    {
      title: "Fine Dining",
      href: "/#industries",
      icon: <Wine className="w-5 h-5 text-burgundy" />,
      desc: "Discreet guest pacing, sommelier notes & split billing.",
    },
    {
      title: "Restaurant Groups",
      href: "/#industries",
      icon: <Building2 className="w-5 h-5 text-burgundy" />,
      desc: "Centralized menus, unified purchasing & multi-branch rollups.",
    },
  ];

  return (
    <header
      ref={navRef}
      className={`sticky top-0 z-50 w-full transition-all duration-200 ${
        isScrolled
          ? "bg-canvas/95 backdrop-blur-md border-b border-tpBorder shadow-fine py-3.5"
          : "bg-canvas border-b border-tpBorder/70 py-4 sm:py-5"
      }`}
    >
      <div className="tp-container flex items-center justify-between">
        {/* Brand Logo & Wordmark */}
        <Link href="/" className="flex items-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-burgundy rounded">
          <Wordmark size="md" />
        </Link>

        {/* Desktop Navigation Links */}
        <nav className="hidden lg:flex items-center gap-1 xl:gap-2">
          {/* Features Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() =>
                setActiveDropdown(activeDropdown === "features" ? null : "features")
              }
              aria-expanded={activeDropdown === "features"}
              className={`flex items-center gap-1.5 px-3.5 py-2 text-[15px] font-medium rounded-tp transition-colors ${
                activeDropdown === "features"
                  ? "text-burgundy bg-roseSurface/50"
                  : "text-mainText hover:text-burgundy hover:bg-roseSurface/30"
              }`}
            >
              <span>Features</span>
              <ChevronDown
                className={`w-4 h-4 transition-transform duration-200 ${
                  activeDropdown === "features" ? "rotate-180 text-burgundy" : "text-mainText-muted"
                }`}
              />
            </button>

            {activeDropdown === "features" && (
              <div className="absolute top-full left-0 mt-2 w-[540px] bg-white rounded-tp-xl shadow-elevated border border-tpBorder p-4 grid grid-cols-2 gap-3 animate-scale-up">
                {featureItems.map((item) => (
                  <Link
                    key={item.title}
                    href={item.href}
                    onClick={() => setActiveDropdown(null)}
                    className="flex items-start gap-3 p-2.5 rounded-tp hover:bg-canvas-subtle transition-colors group"
                  >
                    <div className="p-2 rounded bg-roseSurface group-hover:bg-roseSurface/80 mt-0.5 flex-shrink-0">
                      {item.icon}
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-mainText group-hover:text-burgundy transition-colors">
                        {item.title}
                      </div>
                      <p className="text-xs text-mainText-muted leading-snug mt-0.5">
                        {item.desc}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>

          <Link
            href="/#how-it-works"
            className="px-3.5 py-2 text-[15px] font-medium text-mainText hover:text-burgundy hover:bg-roseSurface/30 rounded-tp transition-colors"
          >
            How It Works
          </Link>

          {/* Industries Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() =>
                setActiveDropdown(activeDropdown === "industries" ? null : "industries")
              }
              aria-expanded={activeDropdown === "industries"}
              className={`flex items-center gap-1.5 px-3.5 py-2 text-[15px] font-medium rounded-tp transition-colors ${
                activeDropdown === "industries"
                  ? "text-burgundy bg-roseSurface/50"
                  : "text-mainText hover:text-burgundy hover:bg-roseSurface/30"
              }`}
            >
              <span>Industries</span>
              <ChevronDown
                className={`w-4 h-4 transition-transform duration-200 ${
                  activeDropdown === "industries" ? "rotate-180 text-burgundy" : "text-mainText-muted"
                }`}
              />
            </button>

            {activeDropdown === "industries" && (
              <div className="absolute top-full left-0 mt-2 w-[540px] bg-white rounded-tp-xl shadow-elevated border border-tpBorder p-4 grid grid-cols-2 gap-3 animate-scale-up">
                {industryItems.map((item) => (
                  <Link
                    key={item.title}
                    href={item.href}
                    onClick={() => setActiveDropdown(null)}
                    className="flex items-start gap-3 p-2.5 rounded-tp hover:bg-canvas-subtle transition-colors group"
                  >
                    <div className="p-2 rounded bg-roseSurface group-hover:bg-roseSurface/80 mt-0.5 flex-shrink-0">
                      {item.icon}
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-mainText group-hover:text-burgundy transition-colors">
                        {item.title}
                      </div>
                      <p className="text-xs text-mainText-muted leading-snug mt-0.5">
                        {item.desc}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>

          <Link
            href="/#pricing"
            className="px-3.5 py-2 text-[15px] font-medium text-mainText hover:text-burgundy hover:bg-roseSurface/30 rounded-tp transition-colors"
          >
            Pricing
          </Link>

          <Link
            href="/careers"
            className="px-3.5 py-2 text-[15px] font-medium text-mainText hover:text-burgundy hover:bg-roseSurface/30 rounded-tp transition-colors"
          >
            Careers
          </Link>

          <Link
            href="/contact"
            className="px-3.5 py-2 text-[15px] font-medium text-mainText hover:text-burgundy hover:bg-roseSurface/30 rounded-tp transition-colors"
          >
            Contact
          </Link>
        </nav>

        {/* Right CTA Actions */}
        <div className="hidden sm:flex items-center gap-3">
          {session && !session.isDemo ? (
            <>
              <Link
                href="/app"
                className="inline-flex items-center justify-center h-10 px-4 text-sm font-semibold text-white bg-burgundy hover:bg-burgundy-hover rounded-tp transition-all"
              >
                Dashboard
              </Link>
              <ProfileMenu />
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="inline-flex items-center justify-center h-11 px-5 text-[15px] font-medium text-burgundy bg-transparent border border-burgundy hover:bg-roseSurface/60 rounded-tp transition-all"
              >
                Sign In
              </Link>
              <Link
                href="/signup"
                className="inline-flex items-center justify-center gap-2 h-11 px-6 text-[15px] font-medium text-white bg-burgundy hover:bg-burgundy-hover shadow-fine border border-burgundy-dark rounded-tp transition-all"
              >
                <span>Start Free Trial</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </>
          )}
        </div>

        {/* Mobile Hamburger Button */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label={mobileMenuOpen ? "Close navigation" : "Open navigation"}
          className="lg:hidden p-2.5 rounded-tp text-mainText hover:text-burgundy hover:bg-roseSurface/40 transition-colors"
        >
          {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 top-[73px] z-50 lg:hidden bg-darkSurface/50 backdrop-blur-sm"
          onClick={(e) => {
            if (e.target === e.currentTarget) setMobileMenuOpen(false);
          }}
        >
          <div className="w-full max-h-[85vh] bg-canvas border-b border-tpBorder shadow-modal overflow-y-auto px-5 py-6 space-y-5 animate-slide-left">
            {/* Features Collapsible */}
            <div className="border-b border-tpBorder pb-3">
              <button
                type="button"
                onClick={() => setMobileFeaturesOpen(!mobileFeaturesOpen)}
                className="w-full flex items-center justify-between text-base font-semibold text-mainText py-2"
              >
                <span>Features</span>
                <ChevronDown
                  className={`w-5 h-5 transition-transform ${mobileFeaturesOpen ? "rotate-180 text-burgundy" : ""}`}
                />
              </button>
              {mobileFeaturesOpen && (
                <div className="pt-2 pl-2 space-y-2.5">
                  {featureItems.map((item) => (
                    <Link
                      key={item.title}
                      href={item.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex items-center gap-2.5 text-sm font-medium text-mainText-muted hover:text-burgundy py-1"
                    >
                      {item.icon}
                      <span>{item.title}</span>
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <Link
              href="/#how-it-works"
              onClick={() => setMobileMenuOpen(false)}
              className="block text-base font-semibold text-mainText py-1.5"
            >
              How It Works
            </Link>

            {/* Industries Collapsible */}
            <div className="border-b border-tpBorder pb-3">
              <button
                type="button"
                onClick={() => setMobileIndustriesOpen(!mobileIndustriesOpen)}
                className="w-full flex items-center justify-between text-base font-semibold text-mainText py-2"
              >
                <span>Industries</span>
                <ChevronDown
                  className={`w-5 h-5 transition-transform ${mobileIndustriesOpen ? "rotate-180 text-burgundy" : ""}`}
                />
              </button>
              {mobileIndustriesOpen && (
                <div className="pt-2 pl-2 space-y-2.5">
                  {industryItems.map((item) => (
                    <Link
                      key={item.title}
                      href={item.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex items-center gap-2.5 text-sm font-medium text-mainText-muted hover:text-burgundy py-1"
                    >
                      {item.icon}
                      <span>{item.title}</span>
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <Link
              href="/#pricing"
              onClick={() => setMobileMenuOpen(false)}
              className="block text-base font-semibold text-mainText py-1.5"
            >
              Pricing
            </Link>

            <Link
              href="/careers"
              onClick={() => setMobileMenuOpen(false)}
              className="block text-base font-semibold text-mainText py-1.5"
            >
              Careers
            </Link>

            <Link
              href="/contact"
              onClick={() => setMobileMenuOpen(false)}
              className="block text-base font-semibold text-mainText py-1.5"
            >
              Contact
            </Link>

            {/* Mobile Auth Buttons */}
            <div className="pt-4 border-t border-tpBorder space-y-3">
              <Link
                href="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full flex items-center justify-center h-12 text-base font-medium text-burgundy border border-burgundy rounded-tp"
              >
                Sign In
              </Link>
              <Link
                href="/signup"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full flex items-center justify-center gap-2 h-12 text-base font-medium text-white bg-burgundy rounded-tp shadow-fine"
              >
                <span>Start Free Trial</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
