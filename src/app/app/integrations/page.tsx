"use client";

import React from "react";
import { OwnerShell } from "@/components/layout/OwnerShell";
import { Badge, Card } from "@/components/ui";
import { adapterRegistry } from "@/services/adapters/registry";
import { Plug } from "lucide-react";

export default function OwnerIntegrationsPage() {
  const healthList = adapterRegistry.getAllHealth();

  return (
    <OwnerShell
      title="External Service Adapters & Integrations"
      subtitle="Honest operational state for third-party payment, OCR, messaging, printer, and weather providers."
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {healthList.map((adapter) => (
          <Card key={adapter.name} padding="md" className="space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded bg-roseSurface text-burgundy">
                  <Plug className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="font-serif font-bold text-base text-mainText">
                    {adapter.name}
                  </h2>
                  <span className="text-[11px] font-mono text-mainText-muted uppercase">
                    {adapter.category} • {adapter.provider}
                  </span>
                </div>
              </div>
              <Badge
                size="sm"
                variant={
                  adapter.status === "configured"
                    ? "success"
                    : adapter.status === "demo_only"
                    ? "demo"
                    : "warning"
                }
              >
                {adapter.status}
              </Badge>
            </div>
            <p className="text-xs text-mainText-muted leading-relaxed">
              {adapter.notes}
            </p>
          </Card>
        ))}
      </div>
    </OwnerShell>
  );
}
