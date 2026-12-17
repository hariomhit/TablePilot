"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { GuestShell } from "@/components/layout/GuestShell";
import {
  Badge,
  Button,
  Card,
  Checkbox,
  Input,
  RadioGroup,
  useToast,
} from "@/components/ui";
import { useWorkspace } from "@/services/demo/WorkspaceContext";
import { formatPaise } from "@/lib/money/paise";
import { splitBillEqually } from "@/lib/engines/quoteEngine";
import { adapterRegistry } from "@/services/adapters/registry";
import {
  AlertCircle,
  CheckCircle2,
  Dices,
  ShieldCheck,
} from "lucide-react";

export default function GuestCheckoutPage({
  params,
}: {
  params: { restaurantSlug: string };
}) {
  const router = useRouter();
  const { showToast } = useToast();
  const {
    cart,
    currentQuote,
    generateCartQuote,
    placeGuestOrder,
    loyaltyAccount,
    redeemLoyaltyReward,
  } = useWorkspace();

  const [paymentOption, setPaymentOption] = useState("table_demo");
  const [splitPeople, setSplitPeople] = useState(1);
  const [selectedRewardId, setSelectedRewardId] = useState("");
  const [whatsappOptIn, setWhatsappOptIn] = useState(false); // Separate unchecked consent
  const [guestPhone, setGuestPhone] = useState("");

  // Optional Who Pays entertainment wheel (consenting, manual confirmation)
  const [wheelNames, setWheelNames] = useState("Aarav, Diya, Kabir");
  const [wheelWinner, setWheelWinner] = useState<string | null>(null);
  const [payerConfirmed, setPayerConfirmed] = useState(true);

  const [idempotencyKey] = useState(
    () => `idem_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`
  );

  const paymentHealth = adapterRegistry.payment.getHealth();

  if (cart.length === 0) {
    return (
      <GuestShell restaurantSlug={params.restaurantSlug} hideAssistantOrb>
        <Card padding="lg" className="text-center space-y-4">
          <h1 className="font-serif text-2xl font-bold text-mainText">
            No Active Items in Cart
          </h1>
          <Link
            href={`/r/${params.restaurantSlug}/menu`}
            className="inline-flex items-center justify-center h-11 px-6 bg-burgundy text-white rounded-tp text-sm font-semibold"
          >
            Return to Menu
          </Link>
        </Card>
      </GuestShell>
    );
  }

  const activeReward = loyaltyAccount.availableRewards.find(
    (r) => r.id === selectedRewardId && !r.redeemed
  );
  const discountPaise = activeReward ? activeReward.discountPaise : 0;
  const quote = currentQuote || generateCartQuote(discountPaise);
  const splits = splitBillEqually(quote.totalPaise, Math.max(1, splitPeople));

  const handleSpinWheel = () => {
    const candidates = wheelNames
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    if (candidates.length === 0) return;
    const pick = candidates[Math.floor(Math.random() * candidates.length)];
    setWheelWinner(pick);
    setPayerConfirmed(false); // Selected payer must explicitly confirm!
  };

  const handlePlaceOrder = () => {
    if (wheelWinner && !payerConfirmed) {
      showToast(`${wheelWinner} must confirm before submitting.`, "error");
      return;
    }

    if (activeReward) {
      redeemLoyaltyReward(activeReward.id);
    }

    const order = placeGuestOrder({
      idempotencyKey,
      whatsappOptIn,
      guestPhone: whatsappOptIn ? guestPhone : undefined,
      discountPaise,
    });

    showToast(`Order ${order.orderNumber} dispatched to kitchen!`, "success");
    router.push(`/r/${params.restaurantSlug}/orders/${order.orderToken}`);
  };

  return (
    <GuestShell restaurantSlug={params.restaurantSlug} hideAssistantOrb>
      <h1 className="font-serif text-2xl sm:text-3xl font-bold text-mainText">
        Confirm &amp; Place Order
      </h1>

      {/* Honest Payment Adapter Notice */}
      <div className="p-3.5 rounded-tp bg-amber-50 border border-amber-300 text-xs text-amber-950 flex items-start gap-2.5">
        <AlertCircle className="w-4 h-4 text-amber-700 flex-shrink-0 mt-0.5" />
        <div>
          <strong className="block">Payment Adapter: {paymentHealth.status}</strong>
          <span>{paymentHealth.notes}</span>
        </div>
      </div>

      {/* Reward Voucher Selection */}
      {loyaltyAccount.availableRewards.some((r) => !r.redeemed) && (
        <Card padding="md" className="space-y-2">
          <span className="text-xs font-bold uppercase tracking-wider text-burgundy block">
            Apply Single-Use Loyalty Reward
          </span>
          <select
            value={selectedRewardId}
            onChange={(e) => {
              const id = e.target.value;
              setSelectedRewardId(id);
              const rw = loyaltyAccount.availableRewards.find((r) => r.id === id);
              generateCartQuote(rw ? rw.discountPaise : 0);
            }}
            className="w-full bg-white border border-tpBorder rounded-tp p-2.5 text-sm"
          >
            <option value="">No voucher applied</option>
            {loyaltyAccount.availableRewards
              .filter((r) => !r.redeemed)
              .map((r) => (
                <option key={r.id} value={r.id}>
                  {r.title} (-{formatPaise(r.discountPaise)}) • Code: {r.code}
                </option>
              ))}
          </select>
        </Card>
      )}

      {/* Split Bill & Optional Who Pays Wheel */}
      <Card padding="md" className="space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-sm font-bold text-mainText">Split Bill Equally</span>
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => setSplitPeople((p) => Math.max(1, p - 1))}
            >
              -
            </Button>
            <span className="font-mono text-sm font-bold w-5 text-center">
              {splitPeople}
            </span>
            <Button
              size="sm"
              variant="outline"
              onClick={() => setSplitPeople((p) => Math.min(8, p + 1))}
            >
              +
            </Button>
          </div>
        </div>
        {splitPeople > 1 && (
          <div className="text-xs text-mainText-muted bg-canvas-subtle p-2.5 rounded border border-tpBorder">
            Share per diner: {splits.map((s) => formatPaise(s.amountPaise)).join(" / ")}
          </div>
        )}

        <div className="pt-3 border-t border-tpBorder space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-mainText flex items-center gap-1.5">
              <Dices className="w-4 h-4 text-burgundy" />
              Optional &ldquo;Who Pays&rdquo; Table Wheel (Entertainment Only)
            </span>
            <Button size="sm" variant="outline" onClick={handleSpinWheel}>
              Spin Wheel
            </Button>
          </div>
          <Input
            placeholder="Comma-separated diner names"
            value={wheelNames}
            onChange={(e) => setWheelNames(e.target.value)}
            helperText="No automatic charges or wagering. Selected diner confirms manually."
          />
          {wheelWinner && (
            <div className="p-3 rounded bg-roseSurface/50 border border-burgundy/20 space-y-2 text-xs">
              <div className="font-bold text-burgundy">
                Selected by wheel: {wheelWinner}
              </div>
              <Checkbox
                label={`${wheelWinner} consents to confirm this order`}
                checked={payerConfirmed}
                onChange={(e) => setPayerConfirmed(e.target.checked)}
              />
            </div>
          )}
        </div>
      </Card>

      {/* Settlement Mode */}
      <Card padding="md" className="space-y-4">
        <RadioGroup
          name="checkout_mode"
          label="Checkout Method"
          value={paymentOption}
          onChange={setPaymentOption}
          options={[
            {
              value: "table_demo",
              label: "Demo Hosted Checkout / Pay at Table",
              description: "Simulates payment confirmation in UI Demo Mode.",
            },
            {
              value: "cashier_bill",
              label: "Add to Table Running Tab (Settle at Cashier)",
              description: "Routes order to kitchen now; pay final bill via Cashier.",
            },
          ]}
        />

        <div className="pt-2 border-t border-tpBorder space-y-3">
          <Checkbox
            label="Send live kitchen status updates via WhatsApp (Optional)"
            description="Requires configured WhatsApp provider. Never pre-checked."
            checked={whatsappOptIn}
            onChange={(e) => setWhatsappOptIn(e.target.checked)}
          />
          {whatsappOptIn && (
            <Input
              label="WhatsApp Number"
              type="tel"
              placeholder="+91 98765 43210"
              value={guestPhone}
              onChange={(e) => setGuestPhone(e.target.value)}
            />
          )}
        </div>
      </Card>

      {/* Final Confirm Button */}
      <div className="space-y-2">
        <Button className="w-full h-14 text-base" onClick={handlePlaceOrder}>
          <CheckCircle2 className="w-5 h-5 mr-1" />
          Confirm &amp; Send to Kitchen • {formatPaise(quote.totalPaise)}
        </Button>
        <div className="flex items-center justify-center gap-1.5 text-[11px] text-mainText-muted">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" />
          <span>Protected by idempotency key {idempotencyKey.slice(0, 14)}…</span>
        </div>
      </div>
    </GuestShell>
  );
}
