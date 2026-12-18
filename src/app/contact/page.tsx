"use client";

import React, { useState } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { brandConfig } from "@/config/brand";
import { Button, Input, Textarea } from "@/components/ui";
import { validateClientEnv } from "@/lib/firebase/config";
import { submitPublicInquiryToFirestore } from "@/services/firebase/liveSync";
import { Mail, Phone, MapPin, AlertCircle, ArrowRight, CheckCircle2 } from "lucide-react";

export default function ContactPage() {
  const envInfo = validateClientEnv();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [restaurantName, setRestaurantName] = useState("");
  const [message, setMessage] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setStatusNotice(null);

    if (!name.trim() || !email.includes("@") || !restaurantName.trim() || message.trim().length < 10) {
      setErrorMsg("Please fill out all required fields (message must be at least 10 characters).");
      return;
    }

    setIsLoading(true);
    try {
      if (envInfo.isDemoMode || !envInfo.isConnectedMode) {
        setStatusNotice(
          `Contact delivery is currently in "${envInfo.mode.toUpperCase()}" mode (outbound email/CRM provider is unconfigured). No external message was transmitted. For live inquiries, email ${brandConfig.contact.supportEmail} directly.`
        );
        return;
      }

      // Connected mode persists inquiry to Firestore /publicInquiries
      const inquiryId = await submitPublicInquiryToFirestore({
        name,
        email,
        phone,
        restaurantName,
        message,
      });
      setStatusNotice(
        `Thank you! Your inquiry (${inquiryId}) has been saved to TablePilot Firebase. Our team will reach out to ${email} shortly.`
      );
      setName("");
      setEmail("");
      setPhone("");
      setRestaurantName("");
      setMessage("");
    } catch (err: any) {
      setErrorMsg(
        err?.message ||
          `Could not submit inquiry right now. Please email ${brandConfig.contact.supportEmail} directly.`
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-canvas text-mainText flex flex-col">
      <Navbar />

      <main className="flex-1 py-12 md:py-20">
        <div className="tp-container max-w-5xl space-y-12">
          <div className="max-w-2xl space-y-3">
            <span className="text-xs font-bold uppercase tracking-wider text-burgundy">
              Contact & Hospitality Advisory
            </span>
            <h1 className="font-serif text-3xl sm:text-5xl font-bold text-mainText tracking-tight">
              Let&apos;s talk about your restaurant.
            </h1>
            <p className="text-base sm:text-lg text-mainText-muted leading-relaxed">
              Have questions about multi-branch setups, thermal printer routing, or custom
              menu integrations? Our team is here to help.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
            <div className="lg:col-span-5 space-y-8 bg-white p-8 rounded-tp-xl border border-tpBorder shadow-card">
              <div className="space-y-4">
                <h2 className="font-serif text-xl font-bold text-mainText">
                  Direct Inquiries
                </h2>
                <p className="text-sm text-mainText-muted leading-relaxed">
                  Reach our hospitality specialists directly using the configured channels below.
                </p>
              </div>

              <div className="space-y-4 text-sm text-mainText">
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded bg-roseSurface text-burgundy mt-0.5">
                    <Mail className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-xs text-mainText-muted block font-semibold uppercase tracking-wider">
                      Support & Advice
                    </span>
                    <a
                      href={`mailto:${brandConfig.contact.supportEmail}`}
                      className="font-medium text-mainText hover:text-burgundy transition-colors"
                    >
                      {brandConfig.contact.supportEmail}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="p-2 rounded bg-roseSurface text-burgundy mt-0.5">
                    <Phone className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-xs text-mainText-muted block font-semibold uppercase tracking-wider">
                      Hospitality Desk
                    </span>
                    <span className="font-medium">{brandConfig.contact.phone}</span>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="p-2 rounded bg-roseSurface text-burgundy mt-0.5">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-xs text-mainText-muted block font-semibold uppercase tracking-wider">
                      Registered Office
                    </span>
                    <span className="font-medium text-mainText-muted leading-relaxed">
                      {brandConfig.contact.address.line1}, {brandConfig.contact.address.city},{" "}
                      {brandConfig.contact.address.state} - {brandConfig.contact.address.postalCode}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 bg-white p-8 sm:p-10 rounded-tp-xl border border-tpBorder shadow-card space-y-5">
              {errorMsg && (
                <div
                  role="alert"
                  className="p-3.5 rounded-tp bg-red-50 border border-red-200 text-xs text-red-800 font-medium"
                >
                  {errorMsg}
                </div>
              )}

              {statusNotice && (
                <div
                  role="status"
                  className="p-4 rounded-tp bg-amber-50 border border-amber-300 text-xs text-amber-950 flex items-start gap-3 leading-relaxed"
                >
                  <AlertCircle className="w-4 h-4 text-amber-700 flex-shrink-0 mt-0.5" />
                  <div>
                    <strong className="block mb-1">Delivery Unconfigured (Honest Mode Notice)</strong>
                    <span>{statusNotice}</span>
                  </div>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input
                    label="Your Name"
                    placeholder="e.g. Ananya Rao"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                  <Input
                    label="Business Email"
                    type="email"
                    placeholder="ananya@cafe.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input
                    label="Restaurant / Venue Name"
                    placeholder="e.g. Saffron Bistro"
                    value={restaurantName}
                    onChange={(e) => setRestaurantName(e.target.value)}
                    required
                  />
                  <Input
                    label="Phone Number"
                    type="tel"
                    placeholder="+91 98765 43210"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                  />
                </div>

                <Textarea
                  label="How can we assist your venue?"
                  placeholder="Tell us about your table count, cuisine type, or specific workflow requirements..."
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  required
                />

                <div className="pt-2">
                  <Button type="submit" className="w-full h-12" isLoading={isLoading}>
                    <span>Send Advisory Note</span>
                    <ArrowRight className="w-4 h-4 ml-1" />
                  </Button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
