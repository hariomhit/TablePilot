"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import QRCode from "qrcode";
import { OwnerShell } from "@/components/layout/OwnerShell";
import { Badge, Button, Card, Input, Select, useToast } from "@/components/ui";
import { useWorkspace } from "@/services/demo/WorkspaceContext";
import { QrCode, RefreshCw, ShieldOff, ShieldCheck, ExternalLink, Download } from "lucide-react";

function TabletopQrPreview({ url, tableNumber }: { url: string; tableNumber: string }) {
  const [dataUrl, setDataUrl] = useState<string>("");

  useEffect(() => {
    QRCode.toDataURL(url, {
      width: 200,
      margin: 1,
      color: { dark: "#4D0516", light: "#FFFFFF" },
    })
      .then(setDataUrl)
      .catch(() => setDataUrl(""));
  }, [url]);

  if (!dataUrl) {
    return (
      <div className="w-24 h-24 rounded-xl bg-canvas-subtle border border-tpBorder flex items-center justify-center">
        <QrCode className="w-7 h-7 text-burgundy/40" />
      </div>
    );
  }

  return (
    <div className="flex items-center gap-3">
      <img
        src={dataUrl}
        alt={`QR Code for ${tableNumber}`}
        className="w-24 h-24 rounded-xl border border-tpBorder bg-white p-1 shadow-sm"
      />
      <a
        href={dataUrl}
        download={`TablePilot-${tableNumber.replace(/\s+/g, "-")}-QR.png`}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-burgundy bg-roseSurface/70 hover:bg-roseSurface border border-burgundy/20 transition-colors"
      >
        <Download className="w-3.5 h-3.5" />
        <span>Download QR</span>
      </a>
    </div>
  );
}

export default function OwnerTablesPage() {
  const { showToast } = useToast();
  const {
    tables,
    activeBranchId,
    restaurant,
    addTable,
    toggleTableToken,
    regenerateTableToken,
  } = useWorkspace();

  const [tableNo, setTableNo] = useState("");
  const [zone, setZone] = useState("Courtyard");
  const [capacity, setCapacity] = useState("4");

  const branchTables = tables.filter((t) => t.branchId === activeBranchId);

  return (
    <OwnerShell
      title="Tables & QR Tokens"
      subtitle="Manage seating zones, printable tabletop QR links, and revocable unguessable tokens."
    >
      <Card padding="md" className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
        <Input
          label="New Table Number"
          placeholder="e.g. Table 12"
          value={tableNo}
          onChange={(e) => setTableNo(e.target.value)}
        />
        <Select
          label="Zone"
          value={zone}
          onChange={(e) => setZone(e.target.value)}
          options={[
            { label: "Courtyard", value: "Courtyard" },
            { label: "Balcony", value: "Balcony" },
            { label: "Main Hall", value: "Main Hall" },
            { label: "Private Dining", value: "Private Dining" },
          ]}
        />
        <Input
          label="Seating Capacity"
          type="number"
          value={capacity}
          onChange={(e) => setCapacity(e.target.value)}
        />
        <Button
          onClick={() => {
            if (!tableNo.trim()) return;
            addTable({
              branchId: activeBranchId,
              restaurantId: restaurant.id,
              orgId: restaurant.orgId,
              tableNumber: tableNo.trim(),
              zone,
              capacity: parseInt(capacity, 10) || 4,
              currentStatus: "available",
            });
            setTableNo("");
            showToast("Table added with unique revocable token.", "success");
          }}
        >
          Create Table QR
        </Button>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {branchTables.map((t) => (
          <Card key={t.id} padding="md" className="space-y-4">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-tp bg-roseSurface text-burgundy">
                  <QrCode className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="font-serif font-bold text-lg text-mainText">
                    {t.tableNumber}
                  </h2>
                  <p className="text-xs text-mainText-muted">
                    {t.zone} • {t.capacity} seats
                  </p>
                </div>
              </div>
              <Badge variant={t.isTokenActive ? "success" : "danger"} size="sm">
                {t.isTokenActive ? "QR Active" : "Revoked"}
              </Badge>
            </div>

            <div className="space-y-3">
              <TabletopQrPreview
                url={`${
                  typeof window !== "undefined" ? window.location.origin : "https://table-pilot-nine.vercel.app"
                }/q/${t.token}?r=${encodeURIComponent(restaurant.slug)}`}
                tableNumber={t.tableNumber}
              />
              <div className="p-2.5 rounded bg-canvas-subtle border border-tpBorder text-[11px] font-mono text-mainText break-all">
                /q/{t.token}?r={restaurant.slug}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-tpBorder">
              <div className="flex items-center gap-1.5">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    toggleTableToken(t.id);
                    showToast(
                      t.isTokenActive ? "Table token revoked." : "Table token re-activated.",
                      "info"
                    );
                  }}
                  leftIcon={
                    t.isTokenActive ? (
                      <ShieldOff className="w-3.5 h-3.5" />
                    ) : (
                      <ShieldCheck className="w-3.5 h-3.5" />
                    )
                  }
                >
                  {t.isTokenActive ? "Revoke" : "Activate"}
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => {
                    regenerateTableToken(t.id);
                    showToast("Generated new unguessable token.", "success");
                  }}
                  leftIcon={<RefreshCw className="w-3.5 h-3.5" />}
                >
                  Rotate
                </Button>
              </div>
              <Link
                href={`/q/${t.token}?r=${encodeURIComponent(restaurant.slug)}`}
                className="text-xs font-bold text-burgundy hover:underline inline-flex items-center gap-1"
              >
                Scan Test <ExternalLink className="w-3 h-3" />
              </Link>
            </div>
          </Card>
        ))}
      </div>
    </OwnerShell>
  );
}
