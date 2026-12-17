"use client";

import React from "react";
import Link from "next/link";
import { Wordmark } from "@/components/brand/Wordmark";
import { ModeBadge } from "@/components/brand/ModeBadge";
import { Badge, Card } from "@/components/ui";
import { useWorkspace } from "@/services/demo/WorkspaceContext";
import { featureFlags } from "@/config/features";
import { adapterRegistry } from "@/services/adapters/registry";
import { ArrowLeft, Shield, Server, Activity, Lock } from "lucide-react";

export default function PlatformAdminPage() {
  const { organization, restaurant, branches, auditLogs } = useWorkspace();
  const adapters = adapterRegistry.getAllHealth();

  return (
    <div className="min-h-screen bg-canvas text-mainText flex flex-col">
      <header className="bg-darkSurface text-white border-b border-darkSurface-soft px-4 sm:px-6 py-3 flex items-center justify-between gap-4 sticky top-0 z-30">
        <div className="flex items-center gap-4">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#D4C7BA] hover:text-white"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Home</span>
          </Link>
          <Wordmark size="sm" variant="light" />
          <Badge variant="champagne" size="sm">Restricted SaaS Platform Admin</Badge>
        </div>
        <ModeBadge />
      </header>

      <main className="tp-container py-8 space-y-8 flex-1">
        <div className="p-4 rounded-tp-lg bg-roseSurface/60 border border-burgundy/20 flex items-start gap-3 text-xs text-mainText">
          <Lock className="w-4 h-4 text-burgundy flex-shrink-0 mt-0.5" />
          <div>
            <strong>Support &amp; Security Policy:</strong> Live access to `/platformAdmin` is blocked in Firestore Security Rules (`allow read, write: if false;`) and restricted strictly to verified service-account operations. Support access is time-limited, justified, and logged—silent impersonation is prohibited.
          </div>
        </div>

        {/* Tenant Accounts & Subscriptions */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card padding="md" className="space-y-4">
            <div className="flex items-center justify-between border-b border-tpBorder pb-3">
              <div className="flex items-center gap-2 font-serif font-bold text-lg text-mainText">
                <Shield className="w-5 h-5 text-burgundy" />
                <span>Active Tenant Accounts (Demo)</span>
              </div>
              <Badge variant="demo" size="sm">1 Organization</Badge>
            </div>

            <div className="p-4 rounded-tp bg-canvas-subtle border border-tpBorder space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-bold text-sm text-mainText">{organization.name}</span>
                <Badge variant="success" size="sm">{organization.billingStatus}</Badge>
              </div>
              <div className="text-mainText-muted">
                Plan: <strong>{organization.billingPlan.toUpperCase()}</strong> • Venue:{" "}
                {restaurant.name} ({branches.length} branches)
              </div>
            </div>
          </Card>

          <Card padding="md" className="space-y-4">
            <div className="flex items-center justify-between border-b border-tpBorder pb-3">
              <div className="flex items-center gap-2 font-serif font-bold text-lg text-mainText">
                <Server className="w-5 h-5 text-burgundy" />
                <span>External Adapter Health</span>
              </div>
            </div>
            <div className="space-y-2 text-xs">
              {adapters.map((a) => (
                <div
                  key={a.name}
                  className="p-2.5 rounded bg-canvas-subtle border border-tpBorder flex items-center justify-between"
                >
                  <span className="font-semibold text-mainText">{a.name}</span>
                  <Badge
                    size="sm"
                    variant={a.status === "configured" ? "success" : "demo"}
                  >
                    {a.status}
                  </Badge>
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* Feature Flags */}
        <Card padding="md" className="space-y-3">
          <h2 className="font-serif font-bold text-lg text-mainText">
            Global Feature Flag Matrix
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            {Object.entries(featureFlags).map(([flag, enabled]) => (
              <div
                key={flag}
                className="p-2.5 rounded bg-canvas-subtle border border-tpBorder flex items-center justify-between"
              >
                <span className="font-mono text-[11px]">{flag}</span>
                <Badge size="sm" variant={enabled ? "success" : "default"}>
                  {enabled ? "ON" : "OFF"}
                </Badge>
              </div>
            ))}
          </div>
        </Card>

        {/* Security & Audit Events */}
        <Card padding="md" className="space-y-3">
          <div className="flex items-center gap-2 font-serif font-bold text-lg text-mainText border-b border-tpBorder pb-3">
            <Activity className="w-5 h-5 text-burgundy" />
            <span>Platform Security &amp; Audit Events</span>
          </div>
          <div className="divide-y divide-tpBorder text-xs">
            {auditLogs.slice(0, 8).map((log) => (
              <div key={log.id} className="py-2 flex items-center justify-between gap-2">
                <span>
                  <strong className="font-mono">{log.action}</strong> — {log.actorName} ({log.resourceType})
                </span>
                <span className="font-mono text-mainText-muted">
                  {new Date(log.timestamp).toLocaleTimeString()}
                </span>
              </div>
            ))}
          </div>
        </Card>
      </main>
    </div>
  );
}
