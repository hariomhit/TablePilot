"use client";

import React from "react";
import { OwnerShell } from "@/components/layout/OwnerShell";
import { Badge, Card } from "@/components/ui";
import { useWorkspace } from "@/services/demo/WorkspaceContext";
import { Truck } from "lucide-react";

export default function OwnerSuppliersPage() {
  const { suppliers } = useWorkspace();

  return (
    <OwnerShell
      title="Suppliers & Delivery Schedules"
      subtitle="Manage vendor contacts, payment terms, and category supply coverage."
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {suppliers.map((sup) => (
          <Card key={sup.id} padding="md" className="space-y-4">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded bg-roseSurface text-burgundy">
                  <Truck className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="font-serif font-bold text-lg text-mainText">
                    {sup.name}
                  </h2>
                  <p className="text-xs text-mainText-muted">
                    Contact: {sup.contactPerson} • {sup.phone}
                  </p>
                </div>
              </div>
              <Badge variant="outline" size="sm">{sup.paymentTerms}</Badge>
            </div>

            <div className="text-xs text-mainText-muted space-y-1 bg-canvas-subtle p-3 rounded border border-tpBorder">
              <div><strong>Delivery Schedule:</strong> {sup.deliverySchedule}</div>
              <div><strong>Email:</strong> {sup.email}</div>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {sup.categories.map((c) => (
                  <Badge key={c} variant="champagne" size="sm">{c}</Badge>
                ))}
              </div>
            </div>
          </Card>
        ))}
      </div>
    </OwnerShell>
  );
}
