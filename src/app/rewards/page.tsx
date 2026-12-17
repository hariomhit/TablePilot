"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Button, Input } from "@/components/ui";
import { Gift, Sparkles, CheckCircle2, ArrowRight } from "lucide-react";

export default function CustomerRewardsPage() {
  const [phone, setPhone] = useState("");
  const [searched, setSearched] = useState(false);

  const handleLookup = (e: React.FormEvent) => {
    e.preventDefault();
    if (phone.trim()) {
      setSearched(true);
    }
  };

  return (
    <div className="min-h-screen bg-canvas text-mainText flex flex-col">
      <Navbar />

      <main className="flex-1 py-16 md:py-24">
        <div className="tp-container max-w-xl space-y-10 text-center">
          <div className="space-y-3">
            <span className="text-xs font-bold uppercase tracking-wider text-burgundy">
              Diner Rewards & Loyalty
            </span>
            <h1 className="font-serif text-3xl sm:text-5xl font-bold text-mainText tracking-tight">
              Customer Stamp Card
            </h1>
            <p className="text-base sm:text-lg text-mainText-muted leading-relaxed">
              Enter your mobile number to check your visit stamps and available dining vouchers.
            </p>
          </div>

          <div className="bg-white p-8 sm:p-10 rounded-tp-xl border border-tpBorder shadow-card space-y-6 text-left">
            <form onSubmit={handleLookup} className="space-y-4">
              <Input
                label="Mobile Phone Number"
                type="tel"
                placeholder="+91 98765 43210"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                helperText="We check verified visit records only. No spam marketing."
                required
              />

              <Button type="submit" className="w-full h-12">
                <span>Find My Rewards</span>
                <ArrowRight className="w-4 h-4 ml-1" />
              </Button>
            </form>

            {searched && (
              <div className="pt-4 border-t border-tpBorder space-y-5 animate-scale-up">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="font-serif font-bold text-mainText text-lg block">
                      Juniper Courtyard & Bar
                    </span>
                    <span className="text-xs text-mainText-muted">Indiranagar (Demo Account)</span>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-champagne-subtle text-champagne-dark font-bold text-xs">
                    3 of 5 Stamps
                  </span>
                </div>

                {/* 5-Stamp Visual Progress */}
                <div className="grid grid-cols-5 gap-2 pt-2">
                  {[1, 2, 3, 4, 5].map((idx) => {
                    const isEarned = idx <= 3;
                    return (
                      <div
                        key={idx}
                        className={`h-16 rounded-tp border flex flex-col items-center justify-center gap-1 ${
                          isEarned
                            ? "bg-roseSurface border-burgundy text-burgundy font-bold shadow-fine"
                            : "bg-canvas-subtle border-tpBorder text-mainText-muted border-dashed"
                        }`}
                      >
                        {isEarned ? (
                          <CheckCircle2 className="w-5 h-5 text-burgundy" />
                        ) : (
                          <Gift className="w-5 h-5 text-tpBorder-strong" />
                        )}
                        <span className="text-[10px]">Visit {idx}</span>
                      </div>
                    );
                  })}
                </div>

                <div className="p-3.5 rounded bg-canvas-subtle border border-tpBorder text-xs text-mainText-muted space-y-1">
                  <span className="font-semibold text-mainText block">
                    Upcoming Reward on 5th Visit:
                  </span>
                  <p>
                    Complimentary Chef&apos;s Artisan Dessert (up to ₹350 value). Automatically applied at tabletop QR checkout.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
