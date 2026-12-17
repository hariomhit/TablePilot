"use client";

import React from "react";
import { OwnerShell } from "@/components/layout/OwnerShell";
import { Badge, Card } from "@/components/ui";
import { useWorkspace } from "@/services/demo/WorkspaceContext";
import { ShieldCheck, Users } from "lucide-react";

export default function OwnerCustomersPage() {
  const { loyaltyAccount } = useWorkspace();

  return (
    <OwnerShell
      title="Customers & Opt-In VIP Radar"
      subtitle="Privacy-first guest recognition using opt-in verified identities only—never inferred from anonymous table QR scans alone."
    >
      <div className="p-4 rounded-tp bg-canvas-subtle border border-tpBorder flex items-start gap-3 text-xs text-mainText-muted">
        <ShieldCheck className="w-4 h-4 text-emerald-700 flex-shrink-0 mt-0.5" />
        <span>
          VIP recognition applies strictly to verified opt-in guests who explicitly consented to hospitality notes.
        </span>
      </div>

      <Card padding="md" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-full bg-roseSurface text-burgundy">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-serif font-bold text-lg text-mainText">
                {loyaltyAccount.guestName}
              </h2>
              <p className="text-xs text-mainText-muted">
                Verified Phone: {loyaltyAccount.phone} • {loyaltyAccount.totalVisits} qualifying visits
              </p>
            </div>
          </div>
          <Badge variant="champagne" size="sm">
            {loyaltyAccount.stampsCount} / 5 Visit Stamps
          </Badge>
        </div>

        <div className="p-3 rounded bg-canvas-subtle border border-tpBorder text-xs text-mainText-muted">
          <strong>Authorized Hospitality Note:</strong> Prefers quiet balcony corner tables and less spicy tandoor plates.
        </div>
      </Card>
    </OwnerShell>
  );
}
