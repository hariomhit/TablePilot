"use client";

import React from "react";
import Link from "next/link";
import { OwnerShell } from "@/components/layout/OwnerShell";
import { Badge, Card } from "@/components/ui";
import { useWorkspace } from "@/services/demo/WorkspaceContext";
import { ShieldCheck, UserCog } from "lucide-react";

export default function OwnerStaffPage() {
  const { staff } = useWorkspace();

  return (
    <OwnerShell
      title="Staff & Station Permissions"
      subtitle="Role assignments enforced server-side across Owner, Manager, Chef, Waiter, Runner, and Cashier."
    >
      <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-tp bg-canvas-subtle border border-tpBorder text-xs">
        <div className="flex items-center gap-2 text-mainText-muted">
          <ShieldCheck className="w-4 h-4 text-emerald-700" />
          <span>PIN shortcuts are bound to provisioned staff identities and revocable per branch device.</span>
        </div>
        <Link href="/staff-login" className="font-bold text-burgundy hover:underline">
          Open Staff Terminal Login →
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {staff.map((m) => (
          <Card key={m.id} padding="md" className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-full bg-roseSurface text-burgundy">
                <UserCog className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-serif font-bold text-base text-mainText">
                  {m.displayName}
                </h2>
                <p className="text-xs text-mainText-muted">{m.email}</p>
                <div className="flex items-center gap-2 mt-1.5">
                  <Badge variant="burgundy" size="sm">{m.role.toUpperCase()}</Badge>
                  {m.station && <Badge variant="outline" size="sm">Station: {m.station}</Badge>}
                </div>
              </div>
            </div>
            <Badge variant={m.isActive ? "success" : "danger"} size="sm">
              {m.isActive ? "Active" : "Revoked"}
            </Badge>
          </Card>
        ))}
      </div>
    </OwnerShell>
  );
}
