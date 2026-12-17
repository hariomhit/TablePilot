"use client";

import React from "react";
import Link from "next/link";
import { Wordmark } from "@/components/brand/Wordmark";
import { brandConfig } from "@/config/brand";
import { Mail, Phone, MapPin, Globe } from "lucide-react";

export const Footer: React.FC = () => {
  return (
    <footer className="w-full bg-darkSurface text-white border-t border-darkSurface-soft pt-16 pb-12">
      <div className="tp-container space-y-14">
        {/* Main 5-Column Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8">
          {/* Column 1: Brand (Spans 4 columns on large screens) */}
          <div className="lg:col-span-4 space-y-5">
            <Wordmark size="md" variant="light" />
            <p className="text-sm text-[#D4C7BA] leading-relaxed max-w-sm">
              A calmer, more connected way to coordinate restaurant ordering,
              kitchen service, and business profit protection.
            </p>
            <div className="space-y-2.5 text-xs text-[#B4A89B] pt-2">
              <div className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-champagne" />
                <a
                  href={`mailto:${brandConfig.contact.supportEmail}`}
                  className="hover:text-champagne transition-colors"
                >
                  {brandConfig.contact.supportEmail}
                </a>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-champagne" />
                <span>{brandConfig.contact.phone}</span>
              </div>
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-champagne mt-0.5 flex-shrink-0" />
                <span>
                  {brandConfig.contact.address.line1},{" "}
                  {brandConfig.contact.address.city},{" "}
                  {brandConfig.contact.address.state}
                </span>
              </div>
            </div>
          </div>

          {/* Column 2: Product */}
          <div className="lg:col-span-2 space-y-4">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-champagne">
              Product
            </h4>
            <ul className="space-y-2.5 text-sm text-[#D4C7BA]">
              <li>
                <Link href="/features" className="hover:text-white transition-colors">
                  Features
                </Link>
              </li>
              <li>
                <Link href="/how-it-works" className="hover:text-white transition-colors">
                  How It Works
                </Link>
              </li>
              <li>
                <Link href="/pricing" className="hover:text-white transition-colors">
                  Pricing
                </Link>
              </li>
              <li>
                <Link href="/demo" className="hover:text-white transition-colors">
                  Interactive Demo
                </Link>
              </li>
              <li>
                <Link href="/#faq" className="hover:text-white transition-colors">
                  FAQ
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Industries */}
          <div className="lg:col-span-2 space-y-4">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-champagne">
              Industries
            </h4>
            <ul className="space-y-2.5 text-sm text-[#D4C7BA]">
              <li>
                <Link href="/#industries" className="hover:text-white transition-colors">
                  Restaurants
                </Link>
              </li>
              <li>
                <Link href="/#industries" className="hover:text-white transition-colors">
                  Cafés & Coffee
                </Link>
              </li>
              <li>
                <Link href="/#industries" className="hover:text-white transition-colors">
                  Bakeries
                </Link>
              </li>
              <li>
                <Link href="/#industries" className="hover:text-white transition-colors">
                  Cloud Kitchens
                </Link>
              </li>
              <li>
                <Link href="/#industries" className="hover:text-white transition-colors">
                  Fine Dining
                </Link>
              </li>
              <li>
                <Link href="/#industries" className="hover:text-white transition-colors">
                  Restaurant Groups
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Company */}
          <div className="lg:col-span-2 space-y-4">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-champagne">
              Company
            </h4>
            <ul className="space-y-2.5 text-sm text-[#D4C7BA]">
              <li>
                <Link href="/about" className="hover:text-white transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/careers" className="hover:text-white transition-colors">
                  Careers
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-white transition-colors">
                  Contact
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-white transition-colors">
                  Business Sign In
                </Link>
              </li>
              <li>
                <Link href="/rewards" className="hover:text-white transition-colors">
                  Customer Rewards
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 5: Legal */}
          <div className="lg:col-span-2 space-y-4">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-champagne">
              Legal
            </h4>
            <ul className="space-y-2.5 text-sm text-[#D4C7BA]">
              <li>
                <Link href="/legal/terms" className="hover:text-white transition-colors">
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link href="/legal/privacy" className="hover:text-white transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/legal/refunds" className="hover:text-white transition-colors">
                  Refund & Cancellation
                </Link>
              </li>
              <li>
                <Link href="/legal/cookies" className="hover:text-white transition-colors">
                  Cookie Policy
                </Link>
              </li>
              <li>
                <Link href="/legal/acceptable-use" className="hover:text-white transition-colors">
                  Acceptable Use
                </Link>
              </li>
              <li>
                <Link href="/legal/data-requests" className="hover:text-white transition-colors">
                  Data Requests
                </Link>
              </li>
              <li>
                <Link href="/accessibility" className="hover:text-white transition-colors">
                  Accessibility
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar Divider */}
        <div className="border-t border-darkSurface-soft pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#968F8C]">
          <p>© 2026 {brandConfig.name}. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={() => alert("Cookie preferences dialog will open in settings.")}
              className="hover:text-white transition-colors"
            >
              Cookie Preferences
            </button>
            <div className="flex items-center gap-1.5 text-champagne">
              <Globe className="w-3.5 h-3.5" />
              <span>English (IN)</span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};
