"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth/AuthContext";
import {
  ChevronDown,
  CreditCard,
  LayoutDashboard,
  LogOut,
  QrCode,
  Settings,
  User as UserIcon,
} from "lucide-react";

export const ProfileMenu: React.FC = () => {
  const { session, isLoading, signOut } = useAuth();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEsc);
    };
  }, []);

  if (isLoading) {
    return <div className="w-9 h-9 rounded-full bg-tpBorder animate-pulse" />;
  }

  if (!session) {
    return (
      <Link
        href="/login"
        className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold text-burgundy bg-roseSurface/70 hover:bg-roseSurface border border-burgundy/20 transition-colors"
      >
        <UserIcon className="w-3.5 h-3.5" />
        <span>Sign In</span>
      </Link>
    );
  }

  const initials = (session.displayName || session.email || "TP")
    .split(" ")
    .map((part) => part[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  const handleLogout = async () => {
    setOpen(false);
    await signOut();
    router.push("/login");
  };

  return (
    <div ref={menuRef} className="relative inline-block">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-haspopup="menu"
        className="flex items-center gap-2.5 pl-1.5 pr-3 py-1 rounded-full bg-white hover:bg-canvas-subtle border border-tpBorder shadow-fine transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-burgundy"
      >
        {session.photoURL ? (
          <img
            src={session.photoURL}
            alt={session.displayName || "Profile"}
            referrerPolicy="no-referrer"
            className="w-8 h-8 rounded-full object-cover border border-burgundy/20"
          />
        ) : (
          <div className="w-8 h-8 rounded-full bg-burgundy text-white text-xs font-bold flex items-center justify-center">
            {initials}
          </div>
        )}
        <div className="hidden md:flex flex-col text-left leading-tight max-w-[140px]">
          <span className="text-xs font-semibold text-mainText truncate">
            {session.displayName || "Owner"}
          </span>
          <span className="text-[10px] text-mainText-muted truncate">
            {session.email}
          </span>
        </div>
        <ChevronDown
          className={`w-3.5 h-3.5 text-mainText-muted transition-transform ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 mt-2 w-64 rounded-2xl bg-white/95 backdrop-blur-md shadow-modal border border-tpBorder p-2 z-50 animate-scale-up"
        >
          {/* Identity Header */}
          <div className="px-3 py-2.5 border-b border-tpBorder mb-1 flex items-center gap-2.5">
            {session.photoURL ? (
              <img
                src={session.photoURL}
                alt={session.displayName || "Profile"}
                referrerPolicy="no-referrer"
                className="w-9 h-9 rounded-full object-cover border border-tpBorder flex-shrink-0"
              />
            ) : (
              <div className="w-9 h-9 rounded-full bg-burgundy text-white text-xs font-bold flex items-center justify-center flex-shrink-0">
                {initials}
              </div>
            )}
            <div className="min-w-0">
              <div className="text-xs font-bold text-mainText truncate">
                {session.displayName || "Restaurant Owner"}
              </div>
              <div className="text-[11px] text-mainText-muted truncate">
                {session.email}
              </div>
            </div>
          </div>

          <Link
            href="/app"
            role="menuitem"
            onClick={() => setOpen(false)}
            className="flex items-center gap-2.5 px-3 py-2 rounded-tp text-xs font-medium text-mainText hover:bg-roseSurface/50 hover:text-burgundy transition-colors"
          >
            <LayoutDashboard className="w-4 h-4 text-burgundy" />
            <span>Owner Dashboard</span>
          </Link>

          <Link
            href="/app/settings"
            role="menuitem"
            onClick={() => setOpen(false)}
            className="flex items-center gap-2.5 px-3 py-2 rounded-tp text-xs font-medium text-mainText hover:bg-roseSurface/50 hover:text-burgundy transition-colors"
          >
            <Settings className="w-4 h-4 text-burgundy" />
            <span>Restaurant Settings</span>
          </Link>

          <Link
            href="/app/settings#upi"
            role="menuitem"
            onClick={() => setOpen(false)}
            className="flex items-center gap-2.5 px-3 py-2 rounded-tp text-xs font-medium text-mainText hover:bg-roseSurface/50 hover:text-burgundy transition-colors"
          >
            <QrCode className="w-4 h-4 text-burgundy" />
            <span>UPI QR Setup</span>
          </Link>

          <Link
            href="/app/billing"
            role="menuitem"
            onClick={() => setOpen(false)}
            className="flex items-center gap-2.5 px-3 py-2 rounded-tp text-xs font-medium text-mainText hover:bg-roseSurface/50 hover:text-burgundy transition-colors"
          >
            <CreditCard className="w-4 h-4 text-burgundy" />
            <span>Subscription Plan</span>
          </Link>

          <div className="border-t border-tpBorder mt-1 pt-1">
            <button
              type="button"
              role="menuitem"
              onClick={handleLogout}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-tp text-xs font-semibold text-red-700 hover:bg-red-50 transition-colors text-left"
            >
              <LogOut className="w-4 h-4" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
