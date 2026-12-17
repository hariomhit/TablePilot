import React from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";

export default function RefundsPage() {
  return (
    <div className="min-h-screen bg-canvas text-mainText flex flex-col">
      <Navbar />

      <main className="flex-1 py-16">
        <div className="tp-container max-w-4xl space-y-8 bg-white p-8 sm:p-14 rounded-tp-xl border border-tpBorder shadow-card">
          <div className="space-y-2 border-b border-tpBorder pb-6">
            <span className="text-xs font-bold uppercase tracking-wider text-burgundy">
              Subscription & Order Policies
            </span>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-mainText">
              Refund & Cancellation Policy
            </h1>
          </div>

          <div className="space-y-6 text-sm text-mainText-muted leading-relaxed">
            <h3 className="font-serif text-xl font-bold text-mainText">1. SaaS Subscriptions</h3>
            <p>
              Restaurant subscriptions can be cancelled at any time from the Owner Workspace. Cancellations take effect at the end of the current paid billing cycle. No retroactive refunds are provided for partial months.
            </p>

            <h3 className="font-serif text-xl font-bold text-mainText">2. Diner Food Orders & Table Refunds</h3>
            <p>
              Food preparation and fulfillment are executed directly by the independent venue. Any order cancellation, dish return, or billing refund must be authorized and processed by the restaurant cashier or manager via the TablePilot cashier terminal.
            </p>

            <h3 className="font-serif text-xl font-bold text-mainText">3. Disputed Payment Transactions</h3>
            <p>
              TablePilot integrates with PCI-DSS compliant hosted payment gateways. If an incorrect deduction occurs due to network timeout or gateway sync, refunds are initiated back to the original source account within standard banking turnaround times (5–7 business days).
            </p>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
