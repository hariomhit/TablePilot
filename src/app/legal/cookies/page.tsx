import React from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";

export default function CookiesPage() {
  return (
    <div className="min-h-screen bg-canvas text-mainText flex flex-col">
      <Navbar />

      <main className="flex-1 py-16">
        <div className="tp-container max-w-4xl space-y-8 bg-white p-8 sm:p-14 rounded-tp-xl border border-tpBorder shadow-card">
          <div className="space-y-2 border-b border-tpBorder pb-6">
            <span className="text-xs font-bold uppercase tracking-wider text-burgundy">
              Cookie Disclosures
            </span>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-mainText">
              Cookie Policy
            </h1>
          </div>

          <div className="space-y-6 text-sm text-mainText-muted leading-relaxed">
            <p>
              TablePilot uses strictly necessary session cookies and local storage tokens to preserve active table ordering sessions, authenticate staff workspaces, and remember essential interface settings.
            </p>
            <h3 className="font-serif text-xl font-bold text-mainText">1. Essential Operational Cookies</h3>
            <p>
              Essential for tabletop QR routing, preventing duplicate food order submissions, and maintaining authenticated Firebase tokens for kitchen displays.
            </p>
            <h3 className="font-serif text-xl font-bold text-mainText">2. No Third-Party Ad Trackers</h3>
            <p>
              TablePilot does not sell diner behavioral profiles or embed third-party advertising tracking pixels on public dining menus.
            </p>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
