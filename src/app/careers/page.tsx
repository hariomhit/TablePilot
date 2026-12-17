import React from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { brandConfig } from "@/config/brand";
import { Briefcase, Mail } from "lucide-react";

export default function CareersPage() {
  return (
    <div className="min-h-screen bg-canvas text-mainText flex flex-col">
      <Navbar />

      <main className="flex-1 py-16 md:py-24">
        <div className="tp-container max-w-3xl space-y-10 text-center">
          <div className="space-y-3">
            <span className="text-xs font-bold uppercase tracking-wider text-burgundy">
              Join Our Engineering & Hospitality Team
            </span>
            <h1 className="font-serif text-3xl sm:text-5xl font-bold text-mainText tracking-tight">
              Careers at TablePilot
            </h1>
            <p className="text-base sm:text-lg text-mainText-muted leading-relaxed">
              We build calm, reliable, and deeply empathetic technology for kitchen crews and restaurant owners.
            </p>
          </div>

          {/* Honest Status Card */}
          <div className="bg-white p-10 sm:p-14 rounded-tp-xl border border-tpBorder shadow-card space-y-5">
            <div className="w-14 h-14 rounded-full bg-roseSurface text-burgundy flex items-center justify-center mx-auto">
              <Briefcase className="w-7 h-7" />
            </div>
            <h3 className="font-serif text-2xl font-bold text-mainText">
              No open positions right now
            </h3>
            <p className="text-sm text-mainText-muted max-w-md mx-auto leading-relaxed">
              We are not actively hiring for any open vacancies at this moment. However, we always welcome thoughtful introductions from exceptional hospitality technologists.
            </p>
            <div className="pt-2 text-xs text-mainText-muted flex items-center justify-center gap-2">
              <Mail className="w-4 h-4 text-burgundy" />
              <span>
                Reach us at{" "}
                <a
                  href={`mailto:${brandConfig.contact.supportEmail}`}
                  className="font-semibold text-burgundy hover:underline"
                >
                  {brandConfig.contact.supportEmail}
                </a>
              </span>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
