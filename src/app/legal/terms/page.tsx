import React from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { brandConfig } from "@/config/brand";

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-canvas text-mainText flex flex-col">
      <Navbar />

      <main className="flex-1 py-16">
        <div className="tp-container max-w-4xl space-y-8 bg-white p-8 sm:p-14 rounded-tp-xl border border-tpBorder shadow-card">
          <div className="space-y-2 border-b border-tpBorder pb-6">
            <span className="text-xs font-bold uppercase tracking-wider text-burgundy">
              Draft Legal Template (Subject to Local Review)
            </span>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-mainText">
              Terms of Service
            </h1>
            <p className="text-xs text-mainText-muted">
              Last updated: November 2026 • Version 1.0
            </p>
          </div>

          <div className="prose prose-sm max-w-none text-mainText space-y-6 leading-relaxed">
            <div className="p-4 rounded bg-amber-50 border border-amber-200 text-xs text-amber-900 leading-relaxed">
              <strong>Notice:</strong> This document represents a working operational draft for TablePilot software subscription and venue ordering terms. Restaurant subscribers should obtain independent legal counsel to review local commercial applicability.
            </div>

            <h3 className="font-serif text-xl font-bold text-mainText">1. Service Scope</h3>
            <p className="text-sm text-mainText-muted">
              TablePilot provides cloud-hosted restaurant operating software, digital QR dining menus, kitchen display routing, and food-cost analytics. The software is delivered as-is with configurable venue controls.
            </p>

            <h3 className="font-serif text-xl font-bold text-mainText">2. Restaurant Owner Responsibilities</h3>
            <p className="text-sm text-mainText-muted">
              Restaurant owners are solely responsible for ensuring the accuracy of menu prices, disclosed taxes (GST), service charges, allergen declarations, and food safety standards. TablePilot provides menu review tools and does not publish unverified allergen claims autonomously.
            </p>

            <h3 className="font-serif text-xl font-bold text-mainText">3. Subscriptions & Billing</h3>
            <p className="text-sm text-mainText-muted">
              Software subscription fees are billed in advance on a monthly or annual cadence in Indian Rupees (INR) or local currency. Payment gateway transaction fees for diner checkout and third-party messaging costs (WhatsApp) are billed directly by respective authorized service providers.
            </p>

            <h3 className="font-serif text-xl font-bold text-mainText">4. Data Ownership & Tenant Boundaries</h3>
            <p className="text-sm text-mainText-muted">
              All recipe data, customer order histories, supplier bills, and proprietary financial metrics remain the sole property of the subscriber organization. TablePilot enforces strict database rules denying unauthorized cross-tenant data access.
            </p>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
