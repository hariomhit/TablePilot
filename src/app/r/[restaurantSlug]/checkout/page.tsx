"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { GuestShell } from "@/components/layout/GuestShell";
import {
  Button,
  Card,
  Checkbox,
  Input,
  RadioGroup,
  useToast,
} from "@/components/ui";
import { ScratchCardModal } from "@/components/guest/ScratchCardModal";
import { UpiQrCard } from "@/components/guest/UpiQrCard";
import { useWorkspace } from "@/services/demo/WorkspaceContext";
import { formatPaise } from "@/lib/money/paise";
import { splitBillEqually } from "@/lib/engines/quoteEngine";
import { adapterRegistry } from "@/services/adapters/registry";
import {
  AlertCircle,
  CheckCircle2,
  Dices,
  ShieldCheck,
  Sparkles,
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
    scratchDiscountPaise,
    setScratchDiscountPaise,
    restaurant,
    tables,
    activeTableToken,
  } = useWorkspace();

  const [paymentOption, setPaymentOption] = useState("upi_qr");
  const [splitEquallyEnabled, setSplitEquallyEnabled] = useState(false);
  const [splitPeople, setSplitPeople] = useState(2);
  const [selectedRewardId, setSelectedRewardId] = useState("");
  const [whatsappOptIn, setWhatsappOptIn] = useState(false);
  const [guestPhone, setGuestPhone] = useState("");
  const [scratchOpen, setScratchOpen] = useState(false);

  // Optional Who Pays entertainment wheel
  const [wheelNames, setWheelNames] = useState("Aarav, Diya, Kabir");
  const [wheelWinner, setWheelWinner] = useState<string | null>(null);
  const [payerConfirmed, setPayerConfirmed] = useState(true);

  const [idempotencyKey] = useState(
    () => `idem_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`
  );

  const paymentHealth = adapterRegistry.payment.getHealth();
  const activeTable =
    tables.find((t) => t.token === activeTableToken) || tables[1];

  if (cart.length === 0) {
    return (
      <GuestShell restaurantSlug={params.restaurantSlug} hideAssistantOrb>
        <Card padding="lg" className="rounded-2xl text-center space-y-4">
          <h1 className="font-serif text-2xl font-bold text-mainText">
            No Active Items in Cart
          </h1>
          <Link
            href={`/r/${params.restaurantSlug}/menu`}
            className="inline-flex items-center justify-center h-11 px-6 bg-burgundy-deep text-white rounded-tp text-sm font-semibold"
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
  const totalDiscountPaise =
    scratchDiscountPaise + (activeReward ? activeReward.discountPaise : 0);
  const quote = currentQuote || generateCartQuote(totalDiscountPaise);

  const effectiveSplitCount = splitEquallyEnabled ? Math.max(2, splitPeople) : 1;
  const splits = splitBillEqually(quote.totalPaise, effectiveSplitCount);
  const qrPayAmountPaise = splitEquallyEnabled
    ? splits[0].amountPaise
    : quote.totalPaise;

  const handleSpinWheel = () => {
    const candidates = wheelNames
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    if (candidates.length === 0) return;
    const pick = candidates[Math.floor(Math.random() * candidates.length)];
    setWheelWinner(pick);
    setPayerConfirmed(false);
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
      discountPaise: totalDiscountPaise,
      paymentMethodLabel:
        paymentOption === "upi_qr" ? "Owner UPI QR" : "Cashier Running Tab",
    });

    showToast(
      `Payment Done! ${order.tableNumber} Paid ${formatPaise(order.totalPaise)}`,
      "success"
    );
    router.push(`/r/${params.restaurantSlug}/orders/${order.orderToken}`);
  };

  return (
    <GuestShell restaurantSlug={params.restaurantSlug} hideAssistantOrb>
      <div className="space-y-1">
        <span className="text-xs font-bold uppercase tracking-wider text-burgundy">
          {activeTable?.tableNumber} • Checkout
        </span>
        <h1 className="font-serif text-2xl sm:text-3xl font-bold text-mainText">
          Review, Scratch &amp; Pay
        </h1>
      </div>

      {/* Interactive Scratch Card Offer (if not yet won) */}
      {scratchDiscountPaise === 0 ? (
        <div className="p-4 rounded-2xl bg-gradient-to-r from-champagne-subtle to-white border border-champagne/40 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-xs">
            <Sparkles className="w-4 h-4 text-burgundy flex-shrink-0" />
            <span>
              <strong>Wait!</strong> Scratch your table reward card before paying for an instant discount.
            </span>
          </div>
          <Button
            size="sm"
            className="bg-champagne hover:bg-champagne-dark text-darkSurface border-champagne-dark"
            onClick={() => setScratchOpen(true)}
          >
            Play Scratch Card
          </Button>
        </div>
      ) : (
        <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 flex items-center justify-between">
          <span className="font-semibold">
            🎉 Scratch Card Discount Applied: -{formatPaise(scratchDiscountPaise)}
          </span>
          <span className="font-mono font-bold">Final: {formatPaise(quote.totalPaise)}</span>
        </div>
      )}

      {/* Reward Voucher Selection */}
      {loyaltyAccount.availableRewards.some((r) => !r.redeemed) && (
        <Card padding="md" className="rounded-2xl space-y-2">
          <span className="text-xs font-bold uppercase tracking-wider text-burgundy block">
            Apply Diner Wallet Cashback / Voucher
          </span>
          <select
            value={selectedRewardId}
            onChange={(e) => {
              const id = e.target.value;
              setSelectedRewardId(id);
              const rw = loyaltyAccount.availableRewards.find((r) => r.id === id);
              generateCartQuote(scratchDiscountPaise + (rw ? rw.discountPaise : 0));
            }}
            className="w-full bg-white border border-tpBorder rounded-tp p-2.5 text-sm"
          >
            <option value="">No extra wallet voucher applied</option>
            {loyaltyAccount.availableRewards
              .filter((r) => !r.redeemed)
              .map((r) => (
                <option key={r.id} value={r.id}>
                  {r.title} (-{formatPaise(r.discountPaise)}) • {r.code}
                </option>
              ))}
          </select>
        </Card>
      )}

      {/* Split Bill Equally Toggle & Who Pays Wheel */}
      <Card padding="md" className="rounded-2xl space-y-4">
        <Checkbox
          label="Split Bill Equally Across Table Group"
          description="Divides final bill evenly and configures the UPI QR for each person's share."
          checked={splitEquallyEnabled}
          onChange={(e) => setSplitEquallyEnabled(e.target.checked)}
        />

        {splitEquallyEnabled && (
          <div className="space-y-3 pt-2 border-t border-tpBorder">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-mainText">Number of Diners</span>
              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setSplitPeople((p) => Math.max(2, p - 1))}
                >
                  -
                </Button>
                <span className="font-mono text-sm font-bold w-6 text-center">
                  {splitPeople}
                </span>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setSplitPeople((p) => Math.min(10, p + 1))}
                >
                  +
                </Button>
              </div>
            </div>
            <div className="text-xs text-mainText-muted bg-canvas-subtle p-3 rounded-xl border border-tpBorder">
              Individual shares:{" "}
              <strong className="text-burgundy">
                {splits.map((s) => formatPaise(s.amountPaise)).join(" • ")}
              </strong>
            </div>
          </div>
        )}

        <div className="pt-3 border-t border-tpBorder space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-mainText flex items-center gap-1.5">
              <Dices className="w-4 h-4 text-burgundy" />
              Optional &ldquo;Who Pays&rdquo; Table Wheel
            </span>
            <Button size="sm" variant="outline" onClick={handleSpinWheel}>
              Spin Wheel
            </Button>
          </div>
          <Input
            placeholder="Comma-separated diner names"
            value={wheelNames}
            onChange={(e) => setWheelNames(e.target.value)}
            helperText="Consenting entertainment only. Selected diner confirms manually."
          />
          {wheelWinner && (
            <div className="p-3 rounded-xl bg-roseSurface/50 border border-burgundy/20 space-y-2 text-xs">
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

      {/* Payment Mode + Owner's Saved UPI QR Code */}
      <Card padding="md" className="rounded-2xl space-y-4">
        <RadioGroup
          name="checkout_mode"
          label="Payment Method"
          value={paymentOption}
          onChange={setPaymentOption}
          options={[
            {
              value: "upi_qr",
              label: "Scan Restaurant Owner's UPI QR Code",
              description: "Pre-filled with exact discounted total (or your split share).",
            },
            {
              value: "cashier_bill",
              label: "Pay Later at Cashier Desk",
              description: "Routes order to kitchen now; settle bill at the counter.",
            },
          ]}
        />

        {paymentOption === "upi_qr" && (
          <UpiQrCard
            upiId={restaurant.upiId || "juniper.courtyard@okicici"}
            payeeName={restaurant.upiPayeeName || restaurant.name}
            amountPaise={qrPayAmountPaise}
            note={`${activeTable?.tableNumber || "Table"} - ${restaurant.name}`}
          />
        )}

        <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-950 flex items-start gap-2">
          <AlertCircle className="w-4 h-4 text-amber-700 flex-shrink-0 mt-0.5" />
          <span>
            <strong>Payment Status ({paymentHealth.status}):</strong> Direct UPI QR scans are verified by the venue owner/cashier upon clicking Payment Done.
          </span>
        </div>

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

      {/* Payment Done Action */}
      <div className="space-y-2">
        <Button
          className="w-full h-14 text-base rounded-2xl bg-burgundy-deep hover:bg-burgundy"
          onClick={handlePlaceOrder}
        >
          <CheckCircle2 className="w-5 h-5 mr-1" />
          Payment Done • Send Order ({formatPaise(quote.totalPaise)})
        </Button>
        <div className="flex items-center justify-center gap-1.5 text-[11px] text-mainText-muted">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" />
          <span>Protected by idempotency key {idempotencyKey.slice(0, 14)}…</span>
        </div>
      </div>

      <ScratchCardModal
        isOpen={scratchOpen}
        onClose={() => setScratchOpen(false)}
        onRewardWon={(paise, label) => {
          setScratchDiscountPaise(paise);
          generateCartQuote(paise + (activeReward ? activeReward.discountPaise : 0));
          showToast(`Unlocked ${label}!`, "success");
        }}
      />
    </GuestShell>
  );
}
