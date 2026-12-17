"use client";

import React from "react";
import Link from "next/link";
import { OwnerShell } from "@/components/layout/OwnerShell";
import { Badge, Card } from "@/components/ui";
import { validateClientEnv } from "@/lib/firebase/config";
import { brandConfig } from "@/config/brand";
import { HelpCircle, Server, ShieldCheck } from "lucide-react";

export default function OwnerHelpPage() {
  const envInfo = validateClientEnv();

  return (
    <OwnerShell
      title="Help & Environment Diagnostics"
      subtitle="Setup verification, Firebase mode diagnostics, and hospitality support contacts."
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card padding="md" className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 font-serif font-bold text-lg text-mainText">
              <Server className="w-5 h-5 text-burgundy" />
              <span>Active Execution Mode</span>
            </div>
            <Badge variant="demo" size="sm">{envInfo.mode}</Badge>
          </div>
          <p className="text-xs text-mainText-muted leading-relaxed">
            {envInfo.diagnosticMessage}
          </p>
        </Card>

        <Card padding="md" className="space-y-3">
          <div className="flex items-center gap-2 font-serif font-bold text-lg text-mainText">
            <HelpCircle className="w-5 h-5 text-burgundy" />
            <span>Support Contact</span>
          </div>
          <p className="text-xs text-mainText-muted">
            Email: <strong>{brandConfig.contact.supportEmail}</strong>
            <br />
            Phone: <strong>{brandConfig.contact.phone}</strong>
          </p>
          <Link href="/legal/data-requests" className="text-xs font-bold text-burgundy hover:underline block pt-1">
            Submit Privacy / Data Export Request →
          </Link>
        </Card>
      </div>

      <Card padding="md" className="space-y-2 text-xs text-mainText-muted">
        <div className="flex items-center gap-2 font-semibold text-mainText">
          <ShieldCheck className="w-4 h-4 text-emerald-700" />
          <span>Operational Safety &amp; Security Reminders</span>
        </div>
        <p>
          • Client-side route guards are UI conveniences only; Firestore Rules and Cloud Functions independently enforce tenant and branch authorization.
          <br />
          • Offline Firestore persistence does not allow connectivity-dependent payment or reward redemptions to confirm offline.
        </p>
      </Card>
    </OwnerShell>
  );
}
