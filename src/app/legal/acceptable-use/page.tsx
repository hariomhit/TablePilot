import React from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";

export default function AcceptableUsePage() {
  return (
    <div className="min-h-screen bg-canvas text-mainText flex flex-col">
      <Navbar />

      <main className="flex-1 py-16">
        <div className="tp-container max-w-4xl space-y-8 bg-white p-8 sm:p-14 rounded-tp-xl border border-tpBorder shadow-card">
          <div className="space-y-2 border-b border-tpBorder pb-6">
            <span className="text-xs font-bold uppercase tracking-wider text-burgundy">
              Draft Legal Template (Subject to Business Review)
            </span>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-mainText">
              Acceptable Use Policy
            </h1>
          </div>

          <div className="space-y-6 text-sm text-mainText-muted leading-relaxed">
            <h3 className="font-serif text-xl font-bold text-mainText">1. Accurate Food & Allergen Information</h3>
            <p>
              Venues must never publish unreviewed AI-extracted allergen claims, fabricated nutrition values, or expired batch inventory as safe Mystery Box or special offers.
            </p>

            <h3 className="font-serif text-xl font-bold text-mainText">2. Anti-Spam & Consent Integrity</h3>
            <p>
              WhatsApp campaigns, cross-table gifting, and loyalty messages must only target guests who provided explicit, unbundled opt-in consent.
            </p>

            <h3 className="font-serif text-xl font-bold text-mainText">3. Security & Tenant Boundaries</h3>
            <p>
              Probing table tokens, attempting cross-tenant Firestore reads, bypassing server quote validation, or uploading malicious documents to invoice OCR endpoints is strictly prohibited.
            </p>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
