"use client";

import React from "react";
import { OwnerShell } from "@/components/layout/OwnerShell";
import { Badge, Button, Card, useToast } from "@/components/ui";
import { adapterRegistry } from "@/services/adapters/registry";
import { Megaphone, Sparkles, Clock } from "lucide-react";

export default function OwnerCampaignsPage() {
  const { showToast } = useToast();
  const waHealth = adapterRegistry.whatsapp.getHealth();

  return (
    <OwnerShell
      title="Campaigns, Mystery Box & Chef Drops"
      subtitle="Consent-gated WhatsApp updates, safe closing-stock Mystery Boxes, and scheduled Chef Drops."
    >
      <Card padding="md" className="space-y-3 border-l-4 border-l-amber-500">
        <div className="flex items-center justify-between">
          <span className="font-semibold text-sm text-mainText">
            WhatsApp Messaging Adapter Status
          </span>
          <Badge variant="demo" size="sm">{waHealth.status}</Badge>
        </div>
        <p className="text-xs text-mainText-muted">{waHealth.notes}</p>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card padding="md" className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-burgundy" />
              <h2 className="font-serif font-bold text-lg text-mainText">
                Closing Mystery Box (Safe Eligible Stock)
              </h2>
            </div>
            <Badge variant="warning" size="sm">Requires Freshness Check</Badge>
          </div>
          <p className="text-xs text-mainText-muted leading-relaxed">
            Offer verified-safe surplus bakery items near closing (9:30 PM – 10:30 PM) with explicit allergen disclosures and quantity caps. Expired food is strictly prohibited.
          </p>
          <Button
            size="sm"
            variant="outline"
            onClick={() =>
              showToast("Mystery Box staging requires batch safety approval first.", "info")
            }
          >
            Stage Evening Mystery Box (Cap: 5)
          </Button>
        </Card>

        <Card padding="md" className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Clock className="w-5 h-5 text-burgundy" />
              <h2 className="font-serif font-bold text-lg text-mainText">
                Limited Chef Drop
              </h2>
            </div>
            <Badge variant="champagne" size="sm">Atomic Cap</Badge>
          </div>
          <p className="text-xs text-mainText-muted leading-relaxed">
            Scheduled weekend specials with strict branch scope and atomic server inventory enforcement (e.g., 20 portions of Kashmiri Saffron Nihari).
          </p>
          <Button
            size="sm"
            onClick={() =>
              showToast("Demo Chef Drop preview logged (no external WhatsApp sent).", "info")
            }
            leftIcon={<Megaphone className="w-4 h-4" />}
          >
            Preview Chef Drop Campaign
          </Button>
        </Card>
      </div>
    </OwnerShell>
  );
}
