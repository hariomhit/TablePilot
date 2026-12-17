import React from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";

export default function AccessibilityPage() {
  return (
    <div className="min-h-screen bg-canvas text-mainText flex flex-col">
      <Navbar />

      <main className="flex-1 py-16">
        <div className="tp-container max-w-4xl space-y-8 bg-white p-8 sm:p-14 rounded-tp-xl border border-tpBorder shadow-card">
          <div className="space-y-2 border-b border-tpBorder pb-6">
            <span className="text-xs font-bold uppercase tracking-wider text-burgundy">
              Universal Access Commitment
            </span>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-mainText">
              Accessibility Statement
            </h1>
          </div>

          <div className="space-y-6 text-sm text-mainText-muted leading-relaxed">
            <p>
              TablePilot is committed to providing digital hospitality interfaces that are accessible to all diners, kitchen staff, and restaurant managers regardless of disability or device constraints.
            </p>

            <h3 className="font-serif text-xl font-bold text-mainText">1. Standards Target</h3>
            <p>
              We design and audit our web applications following the Web Content Accessibility Guidelines (WCAG) 2.2 Level AA criteria.
            </p>

            <h3 className="font-serif text-xl font-bold text-mainText">2. Implemented Capabilities</h3>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>Semantic HTML landmarks across all public, guest, and kitchen routes.</li>
              <li>Visible high-contrast focus indicators for all interactive buttons and inputs.</li>
              <li>Respect for user-preferred reduced motion settings via CSS media queries.</li>
              <li>Touch targets sized at or above 48x48px for mobile table dining and kitchen screens.</li>
              <li>Status and error states communicated through text and distinct icons, never color alone.</li>
              <li>No autoplay audio or distracting unsolicited popups.</li>
            </ul>

            <h3 className="font-serif text-xl font-bold text-mainText">3. Feedback</h3>
            <p>
              If you experience any accessibility barrier while browsing our menus or platform, please contact us at support@tablepilot.internal so our engineering team can address it promptly.
            </p>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
