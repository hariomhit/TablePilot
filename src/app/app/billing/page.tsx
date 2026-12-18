"use client";

import React, { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { OwnerShell } from "@/components/layout/OwnerShell";
import { Badge, Button, Card, Dialog, RadioGroup, useToast } from "@/components/ui";
import { brandConfig } from "@/config/brand";
import { computeTaxPaise, formatPaise, sumPaise } from "@/lib/money/paise";
import { adapterRegistry } from "@/services/adapters/registry";
import { useWorkspace } from "@/services/demo/WorkspaceContext";
import { AlertCircle, Check, CheckCircle2, CreditCard, ShieldCheck } from "lucide-react";

type PlanKey = "starter" | "growth" | "autopilot_pro";

function BillingContent() {
  const searchParams = useSearchParams();
  const { showToast } = useToast();
  const { organization, recordAudit } = useWorkspace();

  const initialParam = searchParams.get("plan");
  const initialPlan: PlanKey =
    initialParam === "starter" || initialParam === "growth" || initialParam === "autopilot_pro"
      ? initialParam
      : organization.billingPlan;

  const [activePlan, setActivePlan] = useState<PlanKey>(initialPlan);
  const [isYearly, setIsYearly] = useState(false);
  const [checkoutPlan, setCheckoutPlan] = useState<PlanKey | null>(null);
  const [gateway, setGateway] = useState("razorpay");
  const [isProcessing, setIsProcessing] = useState(false);

  const paymentHealth = adapterRegistry.payment.getHealth();

  const plans: {
    key: PlanKey;
    name: string;
    desc: string;
    monthlyPaise: number;
    yearlyPaisePerMonth: number;
    features: string[];
    highlight?: boolean;
  }[] = [
    {
      key: "starter",
      name: brandConfig.pricing.starter.name,
      desc: brandConfig.pricing.starter.description,
      monthlyPaise: brandConfig.pricing.starter.monthlyPaise,
      yearlyPaisePerMonth: brandConfig.pricing.starter.yearlyPaisePerMonth,
      features: [
        "1 branch • up to 25 tables",
        "Smart QR Ordering & Digital Receipts",
        "2 KDS station screens",
      ],
    },
    {
      key: "growth",
      name: brandConfig.pricing.growth.name,
      desc: brandConfig.pricing.growth.description,
      monthlyPaise: brandConfig.pricing.growth.monthlyPaise,
      yearlyPaisePerMonth: brandConfig.pricing.growth.yearlyPaisePerMonth,
      highlight: true,
      features: [
        "Up to 3 branches • 5 KDS screens",
        "Recipe costing & Margin Guard alerts",
        "Scratch Card, 5-Visit Stamps & Diner Wallet",
      ],
    },
    {
      key: "autopilot_pro",
      name: brandConfig.pricing.autopilotPro.name,
      desc: brandConfig.pricing.autopilotPro.description,
      monthlyPaise: brandConfig.pricing.autopilotPro.monthlyPaise,
      yearlyPaisePerMonth: brandConfig.pricing.autopilotPro.yearlyPaisePerMonth,
      features: [
        "Unlimited branches & KDS screens",
        "Invoice OCR & Predictive Stock POs",
        "Voice-to-Cart & Dedicated Account Support",
      ],
    },
  ];

  const selectedPlanObj = plans.find((p) => p.key === checkoutPlan);
  const basePaise = selectedPlanObj
    ? isYearly
      ? selectedPlanObj.yearlyPaisePerMonth * 12
      : selectedPlanObj.monthlyPaise
    : 0;
  const gstPaise = computeTaxPaise(basePaise, 18); // 18% GST on SaaS in India
  const totalPayablePaise = sumPaise([basePaise, gstPaise]);

  const handleConfirmSubscription = async () => {
    if (!selectedPlanObj) return;
    setIsProcessing(true);

    try {
      await adapterRegistry.payment.createPaymentIntent({
        amountPaise: totalPayablePaise,
        orderId: `sub_${selectedPlanObj.key}_${Date.now()}`,
      });

      setActivePlan(selectedPlanObj.key);
      recordAudit("SAAS_SUBSCRIPTION_CHECKOUT", "organization", organization.id, {
        plan: selectedPlanObj.key,
        gateway,
        totalPayablePaise,
        adapterStatus: paymentHealth.status,
      });

      showToast(
        paymentHealth.status === "configured"
          ? `Subscribed to ${selectedPlanObj.name}!`
          : `Demo Mode: Previewed ${selectedPlanObj.name} subscription (${paymentHealth.status}).`,
        "success"
      );
      setCheckoutPlan(null);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <OwnerShell
      title="Subscription Plan & Billing"
      subtitle="Manage your TablePilot SaaS subscription with Razorpay & Stripe ready checkout."
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-mainText-muted uppercase">
            Current Active Plan:
          </span>
          <Badge variant="burgundy" size="md">
            {plans.find((p) => p.key === activePlan)?.name || "Pro Growth"}
          </Badge>
        </div>

        <div className="inline-flex items-center gap-2 bg-white p-1 rounded-full border border-tpBorder shadow-fine">
          <button
            type="button"
            onClick={() => setIsYearly(false)}
            className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all ${
              !isYearly ? "bg-burgundy-deep text-white" : "text-mainText"
            }`}
          >
            Monthly
          </button>
          <button
            type="button"
            onClick={() => setIsYearly(true)}
            className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all ${
              isYearly ? "bg-burgundy-deep text-white" : "text-mainText"
            }`}
          >
            Annual (Save 20%)
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {plans.map((plan) => {
          const isCurrent = activePlan === plan.key;
          const displayPrice = isYearly ? plan.yearlyPaisePerMonth : plan.monthlyPaise;

          return (
            <Card
              key={plan.key}
              padding="lg"
              variant={plan.highlight ? "dark" : "default"}
              className={`rounded-2xl flex flex-col justify-between space-y-6 ${
                plan.highlight ? "border-2 border-champagne" : ""
              }`}
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-serif text-2xl font-bold">{plan.name}</h2>
                  {isCurrent && (
                    <Badge variant={plan.highlight ? "champagne" : "success"} size="sm">
                      Current
                    </Badge>
                  )}
                </div>
                <p
                  className={`text-xs leading-relaxed ${
                    plan.highlight ? "text-[#D4C7BA]" : "text-mainText-muted"
                  }`}
                >
                  {plan.desc}
                </p>
                <div className="text-3xl font-serif font-bold">
                  {formatPaise(displayPrice)}
                  <span className="text-sm font-sans font-normal opacity-75">/mo</span>
                </div>
                <ul
                  className={`space-y-2 text-xs pt-4 border-t ${
                    plan.highlight
                      ? "border-darkSurface-soft text-[#D4C7BA]"
                      : "border-tpBorder text-mainText"
                  }`}
                >
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-center gap-2">
                      <Check
                        className={`w-4 h-4 flex-shrink-0 ${
                          plan.highlight ? "text-champagne" : "text-emerald-600"
                        }`}
                      />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <Button
                variant={plan.highlight ? "secondary" : "primary"}
                className="w-full h-11"
                onClick={() => setCheckoutPlan(plan.key)}
              >
                {isCurrent ? "Renew / Manage Plan" : `Subscribe to ${plan.name}`}
              </Button>
            </Card>
          );
        })}
      </div>

      {/* Razorpay / Stripe Ready Checkout Modal */}
      <Dialog
        isOpen={Boolean(checkoutPlan)}
        onClose={() => setCheckoutPlan(null)}
        title={`Subscribe to ${selectedPlanObj?.name || ""}`}
        description="Integer paise billing with 18% Indian SaaS GST calculation."
        footer={
          <>
            <Button variant="outline" size="sm" onClick={() => setCheckoutPlan(null)}>
              Cancel
            </Button>
            <Button
              size="sm"
              isLoading={isProcessing}
              onClick={handleConfirmSubscription}
              leftIcon={<CreditCard className="w-4 h-4" />}
            >
              Confirm Checkout • {formatPaise(totalPayablePaise)}
            </Button>
          </>
        }
      >
        {selectedPlanObj && (
          <div className="space-y-4">
            <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-950 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-amber-700 flex-shrink-0 mt-0.5" />
              <span>
                <strong>Gateway Status ({paymentHealth.status}):</strong>{" "}
                {paymentHealth.status === "configured"
                  ? "Connected to live billing provider."
                  : "Razorpay/Stripe keys are not configured in server env yet—checkout simulates activation safely without charging any card."}
              </span>
            </div>

            <RadioGroup
              name="billing_gateway"
              label="Select Payment Gateway"
              value={gateway}
              onChange={setGateway}
              options={[
                {
                  value: "razorpay",
                  label: "Razorpay (UPI AutoPay, Cards, NetBanking)",
                  description: "Recommended for Indian INR SaaS subscriptions.",
                },
                {
                  value: "stripe",
                  label: "Stripe International Checkout",
                  description: "Global cards and multi-currency invoicing.",
                },
              ]}
            />

            <div className="p-3.5 rounded-xl bg-canvas-subtle border border-tpBorder space-y-1.5 text-xs">
              <div className="flex justify-between">
                <span>
                  {selectedPlanObj.name} ({isYearly ? "Annual" : "Monthly"})
                </span>
                <span className="font-mono">{formatPaise(basePaise)}</span>
              </div>
              <div className="flex justify-between text-mainText-muted">
                <span>GST (18%)</span>
                <span className="font-mono">{formatPaise(gstPaise)}</span>
              </div>
              <div className="flex justify-between font-bold text-sm text-burgundy-deep border-t border-tpBorder pt-2">
                <span>Total Payable</span>
                <span className="font-mono">{formatPaise(totalPayablePaise)}</span>
              </div>
            </div>

            <div className="flex items-center gap-1.5 text-[11px] text-mainText-muted">
              <ShieldCheck className="w-4 h-4 text-emerald-700" />
              <span>Hosted checkout only—no card details stored by TablePilot.</span>
            </div>
          </div>
        )}
      </Dialog>
    </OwnerShell>
  );
}

export default function OwnerBillingPage() {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-mainText-muted">Loading billing...</div>}>
      <BillingContent />
    </Suspense>
  );
}
