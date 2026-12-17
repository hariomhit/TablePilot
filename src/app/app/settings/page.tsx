"use client";

import React, { useState } from "react";
import { OwnerShell } from "@/components/layout/OwnerShell";
import { Button, Card, Input, useToast } from "@/components/ui";
import { useWorkspace } from "@/services/demo/WorkspaceContext";

export default function OwnerSettingsPage() {
  const { showToast } = useToast();
  const { restaurant, updateRestaurantSettings } = useWorkspace();

  const [name, setName] = useState(restaurant.name);
  const [gst, setGst] = useState(String(restaurant.taxConfig.gstPercentage));
  const [sc, setSc] = useState(String(restaurant.taxConfig.serviceChargePercentage));
  const [threshold, setThreshold] = useState(
    String(restaurant.marginGuardThresholdPercent)
  );

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateRestaurantSettings({
      name,
      marginGuardThresholdPercent: parseFloat(threshold) || 35,
      taxConfig: {
        ...restaurant.taxConfig,
        gstPercentage: parseFloat(gst) || 5,
        serviceChargePercentage: parseFloat(sc) || 0,
      },
    });
    showToast("Venue settings updated and audited.", "success");
  };

  return (
    <OwnerShell
      title="Venue Settings & Tax Rules"
      subtitle="Configure trade identity, GST/service charge disclosures, and Margin Guard thresholds."
    >
      <Card padding="lg" className="max-w-2xl">
        <form onSubmit={handleSave} className="space-y-4">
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
          <Button type="submit">Save Configuration</Button>
        </form>
      </Card>
    </OwnerShell>
  );
}
