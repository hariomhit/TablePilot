"use client";

import React, { useState } from "react";
import { Wordmark } from "@/components/brand/Wordmark";
import { ModeBadge } from "@/components/brand/ModeBadge";
import {
  Button,
  IconButton,
  Input,
  PasswordInput,
  Textarea,
  Select,
  Checkbox,
  RadioGroup,
  Card,
  Badge,
  Tabs,
  Accordion,
  Dialog,
  Drawer,
  ConfirmationDialog,
  MetricCard,
  FileUploadShell,
  Skeleton,
  EmptyState,
  ErrorState,
  useToast,
} from "@/components/ui";
import { brandConfig } from "@/config/brand";
import { formatPaise } from "@/lib/money/paise";
import { adapterRegistry } from "@/services/adapters/registry";
import {
  Sparkles,
  Flame,
  Clock,
  ShieldCheck,
  Server,
  Layers,
  UtensilsCrossed,
  DollarSign,
  Printer,
  ChevronRight,
  TrendingUp,
  AlertCircle,
} from "lucide-react";

export default function FoundationPreviewPage() {
  const { showToast } = useToast();

  // State for interactive UI components
  const [activeTab, setActiveTab] = useState("overview");
  const [radioVal, setRadioVal] = useState("dine_in");
  const [checkboxVal, setCheckboxVal] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  // Sample kitchen ticket status
  const [ticketStatus, setTicketStatus] = useState<"preparing" | "ready">("preparing");

  const adapterHealthList = adapterRegistry.getAllHealth();

  return (
    <div className="min-h-screen bg-canvas text-mainText flex flex-col">
      {/* Top Utility & Environment Bar */}
      <header className="border-b border-tpBorder bg-white/80 backdrop-blur sticky top-0 z-30 px-4 sm:px-8 py-3 flex items-center justify-between gap-4">
        <Wordmark size="sm" showTagline />
        <div className="flex items-center gap-3">
          <ModeBadge />
          <Button
            variant="outline"
            size="sm"
            onClick={() => showToast("Toast notification verified active!", "success")}
          >
            Test Toast
          </Button>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-8 py-8 space-y-12">
        {/* Foundation Hero Header */}
        <section className="bg-roseSurface/40 border border-tpBorder-strong rounded-tp-xl p-6 sm:p-10 relative overflow-hidden">
          <div className="max-w-3xl space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-roseSurface text-burgundy text-xs font-semibold uppercase tracking-wider border border-burgundy/20">
              <Sparkles className="w-3.5 h-3.5" />
              Part 1 of 8: Firebase Setup & Design Foundation
            </div>
            <h1 className="text-3xl sm:text-5xl font-serif font-bold text-mainText tracking-tight">
              TablePilot Design System & Architecture Workbench
            </h1>
            <p className="text-base sm:text-lg text-mainText-muted leading-relaxed">
              {brandConfig.valueProposition}
            </p>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-4 text-xs text-mainText-muted border-t border-tpBorder pt-4">
            <span className="flex items-center gap-1.5 font-medium text-mainText">
              <ShieldCheck className="w-4 h-4 text-emerald-700" />
              Deny-by-Default Firestore & Storage Rules
            </span>
            <span className="text-tpBorder">•</span>
            <span className="flex items-center gap-1.5 font-medium text-mainText">
              <Server className="w-4 h-4 text-blue-700" />
              Isolated Server Admin SDK
            </span>
            <span className="text-tpBorder">•</span>
            <span className="flex items-center gap-1.5 font-medium text-mainText">
              <Layers className="w-4 h-4 text-burgundy" />
              Integer Paise Money Math Verified
            </span>
          </div>
        </section>

        {/* Brand Colors & Tokens */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-serif font-bold text-mainText">
              1. Brand Palette Tokens
            </h2>
            <span className="text-xs text-mainText-muted">Warm Hospitality Aesthetic</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            {[
              { name: "Canvas", hex: "#F8F4EC", border: true },
              { name: "Burgundy", hex: "#790D1B", textLight: true },
              { name: "Burgundy Hover", hex: "#590813", textLight: true },
              { name: "Dark Surface", hex: "#19090C", textLight: true },
              { name: "Main Text", hex: "#211A19", textLight: true },
              { name: "Muted Text", hex: "#716B69", textLight: true },
              { name: "Champagne Gold", hex: "#B48B4F", textLight: true },
              { name: "Rose Surface", hex: "#F3E8E7", border: true },
              { name: "Border", hex: "#E8DED5", border: true },
              { name: "Card White", hex: "#FFFFFF", border: true },
            ].map((color) => (
              <div
                key={color.name}
                className={`p-3.5 rounded-tp flex flex-col justify-between h-24 ${
                  color.border ? "border border-tpBorder-strong" : ""
                }`}
                style={{ backgroundColor: color.hex }}
              >
                <span
                  className={`text-xs font-semibold ${
                    color.textLight ? "text-white" : "text-mainText"
                  }`}
                >
                  {color.name}
                </span>
                <span
                  className={`text-[11px] font-mono ${
                    color.textLight ? "text-white/80" : "text-mainText-muted"
                  }`}
                >
                  {color.hex}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* Metric Cards (Demo Data) */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-serif font-bold text-mainText">
              2. Three-Card Owner Overview (Metric Card Foundation)
            </h2>
            <Badge variant="demo">Demo Data</Badge>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <MetricCard
              label="Business Today"
              value={formatPaise(14850000)} // ₹1,48,500
              comparison="vs. ₹1,29,000 yesterday"
              trend="up"
              trendPercent="+15.1%"
              icon={<DollarSign className="w-5 h-5" />}
            />
            <MetricCard
              label="Profit & Stock (Margin Guard)"
              value="41.8%"
              comparison="Target: >35% contribution"
              trend="up"
              trendPercent="Healthy"
              icon={<TrendingUp className="w-5 h-5" />}
            />
            <MetricCard
              label="Action Center"
              value="3 Pending"
              comparison="1 invoice review, 2 batch expiries"
              trend="neutral"
              trendPercent="Attention"
              icon={<AlertCircle className="w-5 h-5" />}
            />
          </div>
        </section>

        {/* Small Sample Kitchen Ticket & Interactive Flow */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-serif font-bold text-mainText">
              3. Sample Kitchen Display Ticket (KDS Primitive)
            </h2>
            <Badge variant="demo">Interactive Demo Ticket</Badge>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card className="border-t-4 border-t-burgundy" padding="md">
              <div className="flex items-center justify-between border-b border-tpBorder pb-3 mb-3">
                <div className="flex items-center gap-2">
                  <span className="font-serif font-bold text-lg text-mainText">
                    Table 04
                  </span>
                  <Badge variant="outline" size="sm">
                    Dine-In
                  </Badge>
                </div>
                <div className="flex items-center gap-1.5 text-xs text-mainText-muted font-mono">
                  <Clock className="w-3.5 h-3.5 text-burgundy" />
                  <span>07m 42s</span>
                </div>
              </div>

              <div className="space-y-2.5 mb-5 text-sm">
                <div className="flex items-start justify-between">
                  <div>
                    <span className="font-semibold text-mainText">2x Tandoori Paneer Tikka</span>
                    <p className="text-xs text-mainText-muted">Station: Tandoor • Less Spicy</p>
                  </div>
                  <span className="font-mono text-xs">{formatPaise(76000)}</span>
                </div>
                <div className="flex items-start justify-between">
                  <div>
                    <span className="font-semibold text-mainText">4x Butter Garlic Naan</span>
                    <p className="text-xs text-mainText-muted">Station: Oven • Crisp</p>
                  </div>
                  <span className="font-mono text-xs">{formatPaise(36000)}</span>
                </div>
                <div className="flex items-start justify-between">
                  <div>
                    <span className="font-semibold text-mainText">1x Dal Makhani Special</span>
                    <p className="text-xs text-mainText-muted">Station: Hot Line</p>
                  </div>
                  <span className="font-mono text-xs">{formatPaise(42000)}</span>
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-tpBorder pt-3">
                <Badge
                  variant={ticketStatus === "ready" ? "success" : "warning"}
                  size="sm"
                >
                  {ticketStatus === "ready" ? "Ready for Table" : "Preparing"}
                </Badge>
                <Button
                  size="sm"
                  variant={ticketStatus === "ready" ? "outline" : "primary"}
                  onClick={() =>
                    setTicketStatus(ticketStatus === "ready" ? "preparing" : "ready")
                  }
                >
                  {ticketStatus === "ready" ? "Recall to Kitchen" : "Mark as Ready"}
                </Button>
              </div>
            </Card>

            {/* External Adapters Status Panel */}
            <Card className="lg:col-span-2" padding="md">
              <div className="flex items-center justify-between border-b border-tpBorder pb-3 mb-4">
                <h3 className="font-serif font-bold text-base text-mainText">
                  Third-Party Service Adapters Health
                </h3>
                <span className="text-xs text-mainText-muted">
                  Truthful Provider Reporting
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {adapterHealthList.map((adapter) => (
                  <div
                    key={adapter.name}
                    className="p-3 rounded-tp border border-tpBorder bg-canvas-subtle flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-bold text-mainText">
                          {adapter.name}
                        </span>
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
                      <p className="text-xs text-mainText-muted mb-2">
                        {adapter.notes}
                      </p>
                    </div>
                    <span className="text-[10px] uppercase tracking-wider font-mono text-mainText-subtle">
                      Provider: {adapter.provider}
                    </span>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </section>

        {/* Component Showcase Workbench */}
        <section className="space-y-6">
          <div className="border-b border-tpBorder pb-2">
            <h2 className="text-xl font-serif font-bold text-mainText">
              4. Reusable Accessible UI Component Library
            </h2>
            <p className="text-xs text-mainText-muted">
              Built with WCAG 2.2 AA accessibility, semantic HTML, and keyboard navigation.
            </p>
          </div>

          {/* Buttons Showcase */}
          <Card padding="md" className="space-y-4">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-mainText">
              Buttons & Action Controls
            </h3>
            <div className="flex flex-wrap items-center gap-3">
              <Button variant="primary">Primary Button</Button>
              <Button variant="secondary">Secondary Button</Button>
              <Button variant="outline">Outline</Button>
              <Button variant="ghost">Ghost</Button>
              <Button variant="danger">Destructive</Button>
              <Button variant="primary" isLoading>
                Loading
              </Button>
              <Button variant="primary" leftIcon={<Flame className="w-4 h-4" />}>
                Kitchen Sync
              </Button>
            </div>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Button size="sm">Small</Button>
              <Button size="md">Medium Default</Button>
              <Button size="lg">Large Marketing</Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsDialogOpen(true)}
              >
                Open Dialog
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsConfirmOpen(true)}
              >
                Open Confirmation
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsDrawerOpen(true)}
              >
                Open Drawer
              </Button>
            </div>
          </Card>

          {/* Form Controls Showcase */}
          <Card padding="md" className="space-y-5">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-mainText">
              Form Controls & Input Fields
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Restaurant Name"
                placeholder="e.g. Saffron Courtyard"
                helperText="Enter your official registered trade name."
              />
              <PasswordInput
                label="Owner Password"
                placeholder="••••••••••••"
                helperText="At least 8 characters with numbers."
              />
              <Select
                label="Cuisine Category"
                options={[
                  { label: "North Indian & Mughlai", value: "north_indian" },
                  { label: "South Indian Coastal", value: "south_indian" },
                  { label: "Artisan Bakery & Café", value: "bakery" },
                  { label: "Pan-Asian & Dim Sum", value: "asian" },
                ]}
              />
              <Textarea
                label="Hospitality Tagline"
                placeholder="A brief welcoming line for your digital QR menu header..."
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
              <RadioGroup
                name="service_mode"
                label="Primary Service Mode"
                value={radioVal}
                onChange={setRadioVal}
                options={[
                  {
                    value: "dine_in",
                    label: "Dine-In QR Table Ordering",
                    description: "Guests scan QR at table, orders route directly to KDS.",
                  },
                  {
                    value: "counter",
                    label: "Counter & Takeaway Express",
                    description: "Direct token issuance with ready-screen notification.",
                  },
                ]}
              />
              <div className="space-y-4">
                <Checkbox
                  label="Enable Margin Guard automatic alerts"
                  description="Receive instant alerts if ingredient recipe cost exceeds 35%."
                  checked={checkboxVal}
                  onChange={(e) => setCheckboxVal(e.target.checked)}
                />
                <FileUploadShell
                  label="Supplier Invoice OCR Upload (Shell)"
                  helperText="Upload sample PDF or JPEG invoice for testing."
                />
              </div>
            </div>
          </Card>

          {/* Feedback & State Primitives */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <EmptyState
              title="No Pending Invoices"
              description="All supplier deliveries for this billing period have been verified and reconciled."
              actionLabel="Upload Sample Invoice"
              onAction={() => showToast("Invoice upload trigger registered.", "info")}
            />
            <ErrorState
              title="Printer Connection Warning"
              message="Network thermal printer at station 'Tandoor' is in demo simulation mode."
              retryLabel="Recheck Network Socket"
              onRetry={() => showToast("Network socket retry dispatched.", "info")}
            />
          </div>

          {/* Tabs & Accordion */}
          <Card padding="md" className="space-y-4">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-semibold uppercase tracking-wider text-mainText">
                Platform Architecture Roadmap (Part 1 to 8)
              </h3>
            </div>
            <Tabs
              tabs={[
                { id: "overview", label: "Foundation (Part 1)", badge: "Active" },
                { id: "marketing", label: "Marketing Site (Part 2)" },
                { id: "auth", label: "Auth & Onboarding (Part 3)" },
                { id: "operations", label: "KDS & QR (Part 4-6)" },
              ]}
              activeTab={activeTab}
              onChange={setActiveTab}
            />
            <div className="pt-3">
              {activeTab === "overview" && (
                <Accordion
                  items={[
                    {
                      id: "item-1",
                      title: "How does TablePilot guarantee tenant isolation in Firestore?",
                      content:
                        "Every document path is explicitly prefixed with /organizations/{orgId}/restaurants/{restaurantId}/... The Firestore security rules enforce membership checks via request.auth.uid and exists(...) queries. Client components never bypass rules.",
                    },
                    {
                      id: "item-2",
                      title: "Why are monetary values calculated in integer paise?",
                      content:
                        "Floating point numbers in JavaScript cause catastrophic rounding errors (e.g. 0.1 + 0.2 = 0.30000000000000004). TablePilot enforces all monetary values as integer minor units (paise for INR) across formulas, receipts, taxes, and KOTs.",
                    },
                    {
                      id: "item-3",
                      title: "How is UI Demo Mode separated from live operations?",
                      content:
                        "Demo mode uses self-contained synthetic fixtures. No write requests touch production databases, and external adapters clearly report their 'demo_only' status instead of fabricating live confirmations.",
                    },
                  ]}
                />
              )}
              {activeTab !== "overview" && (
                <div className="py-6 text-center text-sm text-mainText-muted">
                  Detailed documentation for subsequent parts will unlock as implementation progresses.
                </div>
              )}
            </div>
          </Card>
        </section>
      </main>

      {/* Reusable Dialog Demo */}
      <Dialog
        isOpen={isDialogOpen}
        onClose={() => setIsDialogOpen(false)}
        title="Interactive Dialog Preview"
        description="This modal demonstrates accessible focus management, backdrop dismiss, and Escape handling."
        footer={
          <>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsDialogOpen(false)}
            >
              Cancel
            </Button>
            <Button
              size="sm"
              onClick={() => {
                setIsDialogOpen(false);
                showToast("Dialog form saved.", "success");
              }}
            >
              Save Changes
            </Button>
          </>
        }
      >
        <div className="space-y-3">
          <Input label="Table Identifier" placeholder="e.g. Table 12 (Balcony)" />
          <Select
            label="Branch Zone"
            options={[
              { label: "Main Dining Hall", value: "main" },
              { label: "Terrace Garden", value: "terrace" },
              { label: "Private Dining Room", value: "pdr" },
            ]}
          />
        </div>
      </Dialog>

      {/* Confirmation Dialog Demo */}
      <ConfirmationDialog
        isOpen={isConfirmOpen}
        onClose={() => setIsConfirmOpen(false)}
        onConfirm={() => {
          setIsConfirmOpen(false);
          showToast("Batch action confirmed.", "success");
        }}
        title="Revoke Table QR Token?"
        message="Revoking this QR token will immediately invalidate any physical QR codes printed for Table 04. Ongoing active orders will not be interrupted."
        confirmLabel="Revoke Token"
        isDestructive
      />

      {/* Drawer Demo */}
      <Drawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        title="Quick Order Drawer"
      >
        <div className="space-y-4">
          <p className="text-sm text-mainText-muted">
            The drawer primitive is optimized for responsive mobile navigation and fast waiter table management.
          </p>
          <Skeleton height={32} />
          <Skeleton height={64} />
          <Button
            className="w-full"
            onClick={() => {
              setIsDrawerOpen(false);
              showToast("Drawer item confirmed.", "info");
            }}
          >
            Close Drawer
          </Button>
        </div>
      </Drawer>

      {/* Footer */}
      <footer className="border-t border-tpBorder bg-white py-6 px-4 sm:px-8 mt-12 text-center text-xs text-mainText-muted">
        <p>
          © 2026 {brandConfig.name}. Designed with warm hospitality aesthetics. Part 1 Complete.
        </p>
      </footer>
    </div>
  );
}
