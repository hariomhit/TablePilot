"use client";

import React, { useEffect, useState } from "react";
import QRCode from "qrcode";
import { formatPaise, paiseToRupees } from "@/lib/money/paise";
import { Badge } from "@/components/ui";
import { QrCode } from "lucide-react";

interface UpiQrCardProps {
  upiId: string;
  payeeName: string;
  amountPaise: number;
  note?: string;
}

export const UpiQrCard: React.FC<UpiQrCardProps> = ({
  upiId,
  payeeName,
  amountPaise,
  note = "TablePilot Dining Order",
}) => {
  const [qrDataUrl, setQrDataUrl] = useState<string>("");
  const amountRupees = paiseToRupees(amountPaise).toFixed(2);

  const upiUri = `upi://pay?pa=${encodeURIComponent(upiId)}&pn=${encodeURIComponent(
    payeeName
  )}&am=${amountRupees}&cu=INR&tn=${encodeURIComponent(note)}`;

  useEffect(() => {
    QRCode.toDataURL(upiUri, {
      width: 220,
      margin: 2,
      color: {
        dark: "#4D0516",
        light: "#FFFFFF",
      },
    })
      .then((url) => setQrDataUrl(url))
      .catch(() => setQrDataUrl(""));
  }, [upiUri]);

  return (
    <div className="p-5 rounded-2xl border-2 border-burgundy/20 bg-white shadow-card flex flex-col items-center text-center space-y-3">
      <div className="flex items-center gap-2">
        <QrCode className="w-4 h-4 text-burgundy" />
        <span className="text-xs font-bold uppercase tracking-wider text-burgundy">
          Scan &amp; Pay via Any UPI App
        </span>
      </div>

      {qrDataUrl ? (
        <div className="p-2.5 rounded-2xl border border-tpBorder bg-white shadow-fine">
          <img
            src={qrDataUrl}
            alt={`UPI Payment QR for ${formatPaise(amountPaise)}`}
            className="w-44 h-44"
          />
        </div>
      ) : (
        <div className="w-44 h-44 rounded-2xl bg-canvas-subtle animate-pulse" />
      )}

      <div className="space-y-1">
        <div className="font-serif text-2xl font-bold text-mainText">
          {formatPaise(amountPaise)}
        </div>
        <div className="text-xs font-mono text-mainText-muted bg-canvas-subtle px-2.5 py-1 rounded-full border border-tpBorder">
          UPI ID: {upiId}
        </div>
        <p className="text-[11px] text-mainText-muted pt-1">
          Payee: <strong>{payeeName}</strong>
        </p>
      </div>

      <Badge variant="outline" size="sm">
        GPay • PhonePe • Paytm • BHIM
      </Badge>
    </div>
  );
};
