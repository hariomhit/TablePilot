"use client";

import React, { useState } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Button, Input, Select, Textarea } from "@/components/ui";
import { ShieldCheck, CheckCircle2 } from "lucide-react";

export default function DataRequestsPage() {
  const [submitted, setSubmitted] = useState(false);

  return (
    <div className="min-h-screen bg-canvas text-mainText flex flex-col">
      <Navbar />

      <main className="flex-1 py-16">
        <div className="tp-container max-w-2xl space-y-8 bg-white p-8 sm:p-12 rounded-tp-xl border border-tpBorder shadow-card">
          <div className="space-y-2 border-b border-tpBorder pb-4 text-center">
            <span className="text-xs font-bold uppercase tracking-wider text-burgundy">
              Privacy Rights & Compliance
            </span>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-mainText">
              Submit a Data Request
            </h1>
            <p className="text-sm text-mainText-muted">
              Exercise your DPDP / GDPR rights to data export, correction, or deletion.
            </p>
          </div>

          {submitted ? (
            <div className="py-10 text-center space-y-4">
              <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <h3 className="font-serif text-xl font-bold text-mainText">
                Request Registered
              </h3>
              <p className="text-sm text-mainText-muted max-w-sm mx-auto">
                Your data request reference has been recorded. Our privacy officer will verify identity and confirm processing within 30 days.
              </p>
            </div>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setSubmitted(true);
              }}
              className="space-y-4"
            >
              <Input label="Your Full Name" placeholder="e.g. Rohini Sen" required />
              <Input label="Email Address" type="email" placeholder="rohini@example.com" required />
              <Select
                label="Request Category"
                options={[
                  { label: "Export My Personal Data (JSON format)", value: "export" },
                  { label: "Delete My Personal Identifiers", value: "delete" },
                  { label: "Correction of Information", value: "rectify" },
                  { label: "Opt-Out of Loyalty Communications", value: "optout" },
                ]}
              />
              <Textarea
                label="Additional Context / Mobile Phone Number"
                placeholder="Include phone number used for table rewards lookup..."
                rows={3}
                required
              />
              <Button type="submit" className="w-full h-12">
                Submit Formal Request
              </Button>
            </form>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
