"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Wordmark } from "@/components/brand/Wordmark";
import { Badge, Button, Card } from "@/components/ui";
import { useWorkspace } from "@/services/demo/WorkspaceContext";
import { ArrowRight, QrCode, Users } from "lucide-react";

export default function TableQrAliasPage({
  params,
}: {
  params: { tableId: string };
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

  const raw = decodeURIComponent(params.tableId).trim().toLowerCase();
  const paddedNum = raw.padStart(2, "0");

  const matched =
    tables.find(
      (t) =>
        t.token.toLowerCase() === raw ||
        t.id.toLowerCase() === raw ||
        t.tableNumber.toLowerCase() === `table ${paddedNum}` ||
        t.tableNumber.toLowerCase() === `table ${raw}`
    ) || tables[1]; // Fallback to Table 04 in demo sandbox

  useEffect(() => {
    if (matched && matched.isTokenActive) {
      setActiveTableToken(matched.token);
      const timer = setTimeout(() => {
        router.replace(`/r/${restaurant.slug}/menu`);
      }, 600);
      return () => clearTimeout(timer);
    }
  }, [matched, restaurant.slug, router, setActiveTableToken]);

  return (
    <div className="min-h-screen bg-canvas flex flex-col items-center justify-center p-6">
      <Card padding="lg" className="max-w-md w-full text-center space-y-5 rounded-2xl">
        <div className="flex justify-center">
          <Wordmark size="sm" />
        </div>
        <div className="w-14 h-14 rounded-full bg-roseSurface text-burgundy flex items-center justify-center mx-auto animate-pulse">
          <QrCode className="w-7 h-7" />
        </div>
        <div className="space-y-1.5">
          <Badge variant="burgundy" size="sm">
            {matched.tableNumber} • {matched.zone}
          </Badge>
          <h1 className="font-serif text-2xl font-bold text-mainText pt-1">
            Syncing {matched.tableNumber} Cart
          </h1>
          <p className="text-xs text-mainText-muted flex items-center justify-center gap-1.5">
            <Users className="w-3.5 h-3.5 text-burgundy" />
            <span>Shared table session active for {restaurant.name}</span>
          </p>
        </div>
        <Button
          className="w-full"
          onClick={() => router.replace(`/r/${restaurant.slug}/menu`)}
          rightIcon={<ArrowRight className="w-4 h-4" />}
        >
          Open Table Menu
        </Button>
        <Link href="/demo" className="text-xs text-mainText-muted hover:text-burgundy block">
          Back to Sandbox Hub
        </Link>
      </Card>
    </div>
  );
}
