"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Wordmark } from "@/components/brand/Wordmark";
import { Badge, Button, Card } from "@/components/ui";
import { useWorkspace } from "@/services/demo/WorkspaceContext";
import { AlertTriangle, ArrowRight, QrCode } from "lucide-react";

export default function ResolveTableTokenPage({
  params,
}: {
  params: { tableToken: string };
}) {
  const router = useRouter();
  const { tables, restaurant, setActiveTableToken, loadGuestVenueBySlug } = useWorkspace();

  useEffect(() => {
    if (typeof window === "undefined") return;
    const paramsObj = new URLSearchParams(window.location.search);
    const rSlug = paramsObj.get("r");
    if (rSlug) {
      void loadGuestVenueBySlug(rSlug);
    }
  }, [loadGuestVenueBySlug]);

  const matched = tables.find((t) => t.token === params.tableToken);

  useEffect(() => {
    if (matched && matched.isTokenActive) {
      setActiveTableToken(matched.token);
      const timer = setTimeout(() => {
        router.replace(`/r/${restaurant.slug}/menu`);
      }, 650);
      return () => clearTimeout(timer);
    }
  }, [matched, restaurant.slug, router, setActiveTableToken]);

  if (!matched) {
    return (
      <div className="min-h-screen bg-canvas flex flex-col items-center justify-center p-6">
        <Card padding="lg" className="max-w-md w-full text-center space-y-5">
          <div className="w-12 h-12 rounded-full bg-red-100 text-red-700 flex items-center justify-center mx-auto">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <h1 className="font-serif text-2xl font-bold text-mainText">
            Unrecognized Table QR Code
          </h1>
          <p className="text-sm text-mainText-muted">
            This table token (<span className="font-mono">{params.tableToken}</span>) is not active.
            Please ask a staff member for a valid tabletop QR stand.
          </p>
          <div className="flex flex-col gap-2">
            <Link
              href="/q/demo-table-04"
              className="inline-flex items-center justify-center gap-2 h-11 px-6 text-sm font-semibold text-white bg-burgundy rounded-tp"
            >
              <span>Try Valid Demo Table 04</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link href="/" className="text-xs font-semibold text-mainText-muted hover:text-burgundy">
              Return to TablePilot Home
            </Link>
          </div>
        </Card>
      </div>
    );
  }

  if (!matched.isTokenActive) {
    return (
      <div className="min-h-screen bg-canvas flex flex-col items-center justify-center p-6">
        <Card padding="lg" className="max-w-md w-full text-center space-y-5">
          <div className="w-12 h-12 rounded-full bg-amber-100 text-amber-800 flex items-center justify-center mx-auto">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <h1 className="font-serif text-2xl font-bold text-mainText">
            QR Code Revoked
          </h1>
          <p className="text-sm text-mainText-muted">
            The QR token for <strong>{matched.tableNumber}</strong> has been rotated or revoked by venue management.
            Please scan the updated tabletop QR stand.
          </p>
          <Link
            href="/q/demo-table-04"
            className="inline-flex items-center justify-center gap-2 h-11 px-6 text-sm font-semibold text-white bg-burgundy rounded-tp"
          >
            <span>Open Active Demo Table 04</span>
          </Link>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-canvas flex flex-col items-center justify-center p-6">
      <Card padding="lg" className="max-w-md w-full text-center space-y-5">
        <div className="flex justify-center">
          <Wordmark size="sm" />
        </div>
        <div className="w-14 h-14 rounded-full bg-roseSurface text-burgundy flex items-center justify-center mx-auto animate-pulse">
          <QrCode className="w-7 h-7" />
        </div>
        <div className="space-y-1">
          <Badge variant="burgundy" size="sm">{matched.tableNumber} • {matched.zone}</Badge>
          <h1 className="font-serif text-2xl font-bold text-mainText pt-1">
            Welcome to {restaurant.name}
          </h1>
          <p className="text-xs text-mainText-muted">
            Opening your digital menu—no app download required...
          </p>
        </div>
        <Button
          className="w-full"
          onClick={() => router.replace(`/r/${restaurant.slug}/menu`)}
          rightIcon={<ArrowRight className="w-4 h-4" />}
        >
          Open Menu Now
        </Button>
      </Card>
    </div>
  );
}
