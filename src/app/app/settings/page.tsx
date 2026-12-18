"use client";

import React, { useState } from "react";
import { OwnerShell } from "@/components/layout/OwnerShell";
import { Button, Card, Input, useToast } from "@/components/ui";
import { UpiQrCard } from "@/components/guest/UpiQrCard";
import { useWorkspace } from "@/services/demo/WorkspaceContext";
import { QrCode } from "lucide-react";

export default function OwnerSettingsPage() {
  const { showToast } = useToast();
  const { restaurant, updateRestaurantSettings } = useWorkspace();

  const [name, setName] = useState(restaurant.name);
  const [gst, setGst] = useState(String(restaurant.taxConfig.gstPercentage));
  const [sc, setSc] = useState(String(restaurant.taxConfig.serviceChargePercentage));
  const [threshold, setThreshold] = useState(
    String(restaurant.marginGuardThresholdPercent)
  );
  const [upiId, setUpiId] = useState(
    restaurant.upiId || "juniper.courtyard@okicici"
  );
  const [upiPayeeName, setUpiPayeeName] = useState(
    restaurant.upiPayeeName || restaurant.name
  );

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateRestaurantSettings({
      name,
      upiId: upiId.trim(),
      upiPayeeName: upiPayeeName.trim(),
      marginGuardThresholdPercent: parseFloat(threshold) || 35,
      taxConfig: {
        ...restaurant.taxConfig,
        gstPercentage: parseFloat(gst) || 5,
        serviceChargePercentage: parseFloat(sc) || 0,
      },
    });
    showToast("Venue settings & UPI QR updated and synced.", "success");
  };

  return (
    <OwnerShell
      title="Venue Settings, Tax & UPI QR Setup"
      subtitle="Configure trade identity, GST/service charge disclosures, Margin Guard thresholds, and your guest UPI payment QR."
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <Card padding="lg" className="lg:col-span-7 rounded-2xl">
          <form onSubmit={handleSave} className="space-y-5">
            <Input
              label="Restaurant Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Input
                label="GST (%)"
                type="number"
                value={gst}
                onChange={(e) => setGst(e.target.value)}
              />
              <Input
                label="Service Charge (%)"
                type="number"
                value={sc}
                onChange={(e) => setSc(e.target.value)}
              />
              <Input
                label="Margin Guard Alert (%)"
                type="number"
                value={threshold}
                onChange={(e) => setThreshold(e.target.value)}
              />
            </div>

            <div id="upi" className="pt-4 border-t border-tpBorder space-y-4">
              <div className="flex items-center gap-2 font-serif font-bold text-lg text-mainText">
                <QrCode className="w-5 h-5 text-burgundy" />
                <span>Owner UPI QR Setup (For Table Checkout)</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Merchant / Owner UPI ID"
                  placeholder="yourvenue@okicici"
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                  helperText="Pre-fills exact discounted bill amount on guest checkout QR."
                  required
                />
                <Input
                  label="Payee Display Name"
                  placeholder="Restaurant Trade Name"
                  value={upiPayeeName}
                  onChange={(e) => setUpiPayeeName(e.target.value)}
                  required
                />
              </div>
            </div>

            <Button type="submit" className="h-11 px-6">
              Save Configuration &amp; UPI QR
            </Button>
          </form>
        </Card>

        <div className="lg:col-span-5 space-y-3">
          <span className="text-xs font-bold uppercase tracking-wider text-mainText-muted block">
            Live Guest UPI QR Preview (Sample ₹500)
          </span>
          <UpiQrCard
            upiId={upiId || "juniper.courtyard@okicici"}
            payeeName={upiPayeeName || name}
            amountPaise={50000}
            note="Sample Preview"
          />
        </div>
      </div>
    </OwnerShell>
  );
}
