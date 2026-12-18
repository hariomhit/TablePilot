"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Wordmark } from "@/components/brand/Wordmark";
import { Button, Input, PasswordInput, Select, Checkbox } from "@/components/ui";
import { getClientAuth } from "@/lib/firebase/client";
import { createUserWithEmailAndPassword, updateProfile } from "firebase/auth";
import { Sparkles, ArrowRight, ArrowLeft, ShieldCheck, Check } from "lucide-react";
import { validateClientEnv } from "@/lib/firebase/config";
import { useAuth } from "@/lib/auth/AuthContext";
import { GoogleSignInButton } from "@/components/auth/GoogleSignInButton";

export default function SignupPage() {
  const router = useRouter();
  const { signInDemo } = useAuth();
  const [step, setStep] = useState<1 | 2>(1);

  // Step 1: User credentials
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [marketingConsent, setMarketingConsent] = useState(false); // Unchecked by default

  // Step 2: Restaurant Profile
  const [restaurantName, setRestaurantName] = useState("");
  const [cuisineType, setCuisineType] = useState("multicuisine");
  const [city, setCity] = useState("Bengaluru");
  const [branchCount, setBranchCount] = useState("1");

  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const envInfo = validateClientEnv();

  const handleNextStep = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!acceptTerms) {
      setErrorMessage("Please accept the Terms of Service to proceed.");
      return;
    }
    if (password.length < 8) {
      setErrorMessage("Password must be at least 8 characters long.");
      return;
    }

    setStep(2);
  };

  const handleFinalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setIsLoading(true);

    try {
      if (envInfo.isDemoMode) {
        signInDemo({ email, displayName: fullName, role: "owner" });
        setTimeout(() => {
          setIsLoading(false);
          router.push("/onboarding/1");
        }, 450);
        return;
      }

      const auth = getClientAuth();
      if (!auth) {
        throw new Error("Firebase Auth client is not initialized.");
      }

      const cred = await createUserWithEmailAndPassword(auth, email, password);
      if (fullName.trim()) {
        await updateProfile(cred.user, { displayName: fullName.trim() });
      }
      try {
        window.localStorage.setItem(
          "tablepilot_pending_venue_setup",
          JSON.stringify({
            restaurantName: restaurantName.trim(),
            city: city.trim(),
            cuisineType,
            branchCount,
          })
        );
      } catch {
        // ignore storage error
      }
      router.push("/onboarding/1");
    } catch (err: any) {
      console.error("Sign up error:", err);
      if (err.code === "auth/email-already-in-use") {
        setErrorMessage("An account with this email address already exists.");
      } else {
        setErrorMessage(err.message || "Failed to create account. Please try again.");
      }
    } finally {
      if (!envInfo.isDemoMode) {
        setIsLoading(false);
      }
    }
  };

  return (
    <div className="min-h-screen bg-canvas flex flex-col lg:flex-row">
      {/* Left Column: Visual (Desktop) */}
      <div className="hidden lg:flex lg:w-1/2 relative bg-darkSurface text-white p-12 xl:p-16 flex-col justify-between overflow-hidden">
        <div className="absolute inset-0">
          <img
            src="https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=80"
            alt="Warm hospitality dining area"
            className="w-full h-full object-cover opacity-35"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-darkSurface via-darkSurface/60 to-darkSurface/40" />
        </div>

        <div className="relative z-10">
          <Link href="/" className="inline-block">
            <Wordmark size="md" variant="light" />
          </Link>
        </div>

        <div className="relative z-10 space-y-6 max-w-lg">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-champagne/20 text-champagne text-xs font-semibold tracking-wide uppercase">
            <Sparkles className="w-3.5 h-3.5" />
            <span>14-Day Free Trial</span>
          </div>
          <h2 className="font-serif text-3xl xl:text-4xl font-bold leading-snug">
            “No credit card required. Up and running for tonight’s shift.”
          </h2>
          <div className="space-y-3 text-sm text-[#D4C7BA]">
            <div className="flex items-center gap-2.5">
              <Check className="w-4 h-4 text-champagne flex-shrink-0" />
              <span>Full KDS and table QR ordering access</span>
            </div>
            <div className="flex items-center gap-2.5">
              <Check className="w-4 h-4 text-champagne flex-shrink-0" />
              <span>AI menu digitization from photo or PDF</span>
            </div>
            <div className="flex items-center gap-2.5">
              <Check className="w-4 h-4 text-champagne flex-shrink-0" />
              <span>Recipe costing and Margin Guard alerts</span>
            </div>
          </div>
        </div>

        <div className="relative z-10 text-xs text-[#968F8C] flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <span>Strict deny-by-default multi-tenant security architecture</span>
        </div>
      </div>

      {/* Right Column: Registration Form */}
      <div className="w-full lg:w-1/2 flex flex-col justify-between p-6 sm:p-10 lg:p-16">
        <div>
          <div className="flex items-center justify-between mb-8">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-mainText-muted hover:text-burgundy transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to TablePilot</span>
            </Link>
            <div className="lg:hidden">
              <Wordmark size="sm" />
            </div>
          </div>

          <div className="max-w-md mx-auto space-y-6">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-burgundy">
                  Step {step} of 2
                </span>
                <span className="text-xs text-mainText-muted font-medium">
                  {step === 1 ? "Owner Details" : "Restaurant Profile"}
                </span>
              </div>
              <h1 className="font-serif text-3xl sm:text-4xl font-bold text-mainText tracking-tight">
                {step === 1 ? "Create your owner account" : "Tell us about your venue"}
              </h1>
              <p className="text-sm text-mainText-muted leading-relaxed">
                {step === 1
                  ? "Start your 14-day free trial. No card required."
                  : "We'll configure your initial menu and branch settings."}
              </p>
            </div>

            {errorMessage && (
              <div
                role="alert"
                className="p-3.5 rounded-tp bg-red-50 border border-red-200 text-xs text-red-800 leading-relaxed font-medium"
              >
                {errorMessage}
              </div>
            )}

            {step === 1 ? (
              /* Step 1: User Information */
              <div className="space-y-4">
                <GoogleSignInButton
                  label="Sign up with Google"
                  redirectTo="/onboarding/1"
                  onError={(msg) => setErrorMessage(msg || null)}
                />
                <div className="relative flex items-center justify-center">
                  <div className="border-t border-tpBorder w-full" />
                  <span className="bg-canvas px-3 text-[11px] font-semibold uppercase tracking-wider text-mainText-muted whitespace-nowrap">
                    or continue with email
                  </span>
                  <div className="border-t border-tpBorder w-full" />
                </div>

                <form onSubmit={handleNextStep} className="space-y-4">
                <Input
                  label="Your Full Name"
                  placeholder="e.g. Vikramaditya Sharma"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  autoComplete="name"
                  required
                />

                <Input
                  label="Business Email"
                  type="email"
                  placeholder="vikram@restaurant.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                  required
                />

                <PasswordInput
                  label="Create Password"
                  placeholder="At least 8 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="new-password"
                  required
                />

                <div className="space-y-3 pt-2">
                  <Checkbox
                    label={
                      <span>
                        I agree to the{" "}
                        <Link href="/legal/terms" className="text-burgundy underline">
                          Terms of Service
                        </Link>{" "}
                        and{" "}
                        <Link href="/legal/privacy" className="text-burgundy underline">
                          Privacy Policy
                        </Link>
                      </span>
                    }
                    checked={acceptTerms}
                    onChange={(e) => setAcceptTerms(e.target.checked)}
                    required
                  />

                  <Checkbox
                    label="Send me occasional hospitality product updates and tips (Optional)"
                    checked={marketingConsent}
                    onChange={(e) => setMarketingConsent(e.target.checked)}
                  />
                </div>

                <div className="pt-2">
                  <Button type="submit" className="w-full h-12">
                    <span>Continue to Venue Setup</span>
                    <ArrowRight className="w-4 h-4 ml-1" />
                  </Button>
                </div>
              </form>
              </div>
            ) : (
              /* Step 2: Venue Profile */
              <form onSubmit={handleFinalSubmit} className="space-y-4">
                <Input
                  label="Restaurant or Café Trade Name"
                  placeholder="e.g. Saffron Bistro"
                  value={restaurantName}
                  onChange={(e) => setRestaurantName(e.target.value)}
                  required
                />

                <Select
                  label="Primary Cuisine Category"
                  value={cuisineType}
                  onChange={(e) => setCuisineType(e.target.value)}
                  options={[
                    { label: "Casual Dining & Multi-Cuisine", value: "multicuisine" },
                    { label: "Café, Coffee & Brunch", value: "cafe" },
                    { label: "Artisan Bakery & Patisserie", value: "bakery" },
                    { label: "Cloud Kitchen & Delivery Brand", value: "cloud_kitchen" },
                    { label: "Fine Dining & Bar", value: "fine_dining" },
                  ]}
                />

                <div className="grid grid-cols-2 gap-4">
                  <Input
                    label="City"
                    placeholder="e.g. Bengaluru"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    required
                  />

                  <Select
                    label="Active Outlets"
                    value={branchCount}
                    onChange={(e) => setBranchCount(e.target.value)}
                    options={[
                      { label: "1 Location", value: "1" },
                      { label: "2 - 3 Locations", value: "3" },
                      { label: "4+ Locations (Group)", value: "5" },
                    ]}
                  />
                </div>

                <div className="flex items-center gap-3 pt-3">
                  <Button
                    type="button"
                    variant="outline"
                    className="w-1/3 h-12"
                    onClick={() => setStep(1)}
                  >
                    Back
                  </Button>
                  <Button
                    type="submit"
                    className="w-2/3 h-12"
                    isLoading={isLoading}
                  >
                    <span>Complete Signup</span>
                    <ArrowRight className="w-4 h-4 ml-1" />
                  </Button>
                </div>
              </form>
            )}

            <div className="pt-4 border-t border-tpBorder text-center">
              <p className="text-xs text-mainText-muted">
                Already have an account?{" "}
                <Link
                  href="/login"
                  className="font-bold text-burgundy hover:underline ml-1"
                >
                  Sign in here
                </Link>
              </p>
            </div>
          </div>
        </div>

        <div className="text-center text-xs text-mainText-muted pt-8">
          © 2026 TablePilot. Protected under applicable Indian & international privacy regulations.
        </div>
      </div>
    </div>
  );
}
