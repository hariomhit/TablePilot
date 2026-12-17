"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Wordmark } from "@/components/brand/Wordmark";
import { ModeBadge } from "@/components/brand/ModeBadge";
import {
  Badge,
  Button,
  Card,
  Checkbox,
  FileUploadShell,
  Input,
  Select,
  useToast,
} from "@/components/ui";
import { useWorkspace } from "@/services/demo/WorkspaceContext";
import { formatPaise, rupeesToPaise } from "@/lib/money/paise";
import { adapterRegistry } from "@/services/adapters/registry";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  QrCode,
  RefreshCw,
  ShieldAlert,
  Sparkles,
  Utensils,
} from "lucide-react";

const ONBOARDING_STEPS = [
  { step: 1, label: "Restaurant Profile" },
  { step: 2, label: "Branches & Tables" },
  { step: 3, label: "Menu Import" },
  { step: 4, label: "Menu Review" },
  { step: 5, label: "Recipes & BOM" },
  { step: 6, label: "Suppliers & Stock" },
  { step: 7, label: "Staff & Stations" },
  { step: 8, label: "Integrations" },
  { step: 9, label: "Test & Publish" },
];

export default function OnboardingStepPage({
  params,
}: {
  params: { step: string };
}) {
  const router = useRouter();
  const { showToast } = useToast();
  const currentStep = Math.min(9, Math.max(1, parseInt(params.step, 10) || 1));

  const {
    restaurant,
    updateRestaurantSettings,
    branches,
    tables,
    addTable,
    regenerateTableToken,
    menuItems,
    approveMenuItemAllergens,
    recipes,
    suppliers,
    batches,
    staff,
  } = useWorkspace();

  // Step 1 Local Edits
  const [name, setName] = useState(restaurant.name);
  const [gstPercent, setGstPercent] = useState(String(restaurant.taxConfig.gstPercentage));
  const [scPercent, setScPercent] = useState(String(restaurant.taxConfig.serviceChargePercentage));
  const [gstin, setGstin] = useState(restaurant.gstin || "");
  const [hours, setHours] = useState(restaurant.operatingHours);

  // Step 2 New Table
  const [newTableNo, setNewTableNo] = useState("");
  const [newZone, setNewZone] = useState("Courtyard");
  const [newCap, setNewCap] = useState("4");

  // Step 3 Import Simulation
  const [importStatus, setImportStatus] = useState<"idle" | "extracting" | "ready">("ready");
  const [extractedRows] = useState([
    { name: "Saffron Paneer Tikka", price: 380, confidence: 0.96, allergenCandidate: "dairy" },
    { name: "Wood-Fired Burrata Margherita", price: 590, confidence: 0.91, allergenCandidate: "dairy, gluten" },
    { name: "24-Hour Dal Makhani", price: 420, confidence: 0.88, allergenCandidate: "dairy" },
  ]);

  // Step 9 Accuracy Gate
  const [accuracyConfirmed, setAccuracyConfirmed] = useState(false);

  const adapters = adapterRegistry.getAllHealth();

  const goStep = (next: number) => {
    router.push(`/onboarding/${next}`);
  };

  const handleSaveProfileAndNext = () => {
    updateRestaurantSettings({
      name,
      gstin,
      operatingHours: hours,
      taxConfig: {
        ...restaurant.taxConfig,
        gstPercentage: parseFloat(gstPercent) || 5,
        serviceChargePercentage: parseFloat(scPercent) || 0,
      },
    });
    showToast("Restaurant profile saved.", "success");
    goStep(2);
  };

  return (
    <div className="min-h-screen bg-canvas text-mainText flex flex-col">
      {/* Top Bar */}
      <header className="bg-white border-b border-tpBorder sticky top-0 z-30 px-4 sm:px-8 py-3.5 flex items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Link href="/">
            <Wordmark size="sm" />
          </Link>
          <span className="hidden sm:inline text-xs font-semibold text-mainText-muted border-l border-tpBorder pl-4">
            Guided Restaurant Onboarding ({currentStep} of 9)
          </span>
        </div>
        <div className="flex items-center gap-3">
          <ModeBadge />
          <Link
            href="/app"
            className="text-xs font-semibold text-burgundy hover:underline"
          >
            Exit to Dashboard
          </Link>
        </div>
      </header>

      <div className="tp-container py-8 flex-1 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Stepper Sidebar */}
        <aside className="lg:col-span-3 space-y-2">
          <Card padding="sm" className="space-y-1">
            {ONBOARDING_STEPS.map((s) => {
              const isCurrent = s.step === currentStep;
              const isDone = s.step < currentStep;
              return (
                <Link
                  key={s.step}
                  href={`/onboarding/${s.step}`}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-tp text-xs font-medium transition-colors ${
                    isCurrent
                      ? "bg-burgundy text-white font-semibold shadow-fine"
                      : isDone
                      ? "text-emerald-800 bg-emerald-50/70 hover:bg-emerald-50"
                      : "text-mainText-muted hover:bg-canvas-subtle"
                  }`}
                >
                  <span
                    className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-bold flex-shrink-0 ${
                      isCurrent
                        ? "bg-white text-burgundy"
                        : isDone
                        ? "bg-emerald-700 text-white"
                        : "bg-canvas-subtle text-mainText-muted border border-tpBorder"
                    }`}
                  >
                    {isDone ? "✓" : s.step}
                  </span>
                  <span className="truncate">{s.label}</span>
                </Link>
              );
            })}
          </Card>
        </aside>

        {/* Step Workspace */}
        <main className="lg:col-span-9">
          <Card padding="lg" className="space-y-6">
            {/* STEP 1 */}
            {currentStep === 1 && (
              <div className="space-y-6">
                <div className="space-y-1">
                  <Badge variant="burgundy">Step 1 of 9</Badge>
                  <h1 className="font-serif text-3xl font-bold text-mainText pt-1">
                    Restaurant Profile &amp; Tax Rules
                  </h1>
                  <p className="text-sm text-mainText-muted">
                    Configure official venue metadata, service hours, and disclosed tax percentages.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input
                    label="Trade Name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                  <Input
                    label="Operating Hours"
                    value={hours}
                    onChange={(e) => setHours(e.target.value)}
                  />
                  <Input
                    label="GSTIN (Optional / Reviewed)"
                    value={gstin}
                    onChange={(e) => setGstin(e.target.value)}
                    helperText="Tax configuration must be verified for your registered business entity."
                  />
                  <Input
                    label="Timezone"
                    value={restaurant.timezone}
                    disabled
                  />
                  <Input
                    label="GST Rate (%)"
                    type="number"
                    value={gstPercent}
                    onChange={(e) => setGstPercent(e.target.value)}
                  />
                  <Input
                    label="Disclosed Service Charge (%)"
                    type="number"
                    value={scPercent}
                    onChange={(e) => setScPercent(e.target.value)}
                  />
                </div>

                <div className="flex justify-end pt-4 border-t border-tpBorder">
                  <Button onClick={handleSaveProfileAndNext} rightIcon={<ArrowRight className="w-4 h-4" />}>
                    Save &amp; Continue to Branches
                  </Button>
                </div>
              </div>
            )}

            {/* STEP 2 */}
            {currentStep === 2 && (
              <div className="space-y-6">
                <div className="space-y-1">
                  <Badge variant="burgundy">Step 2 of 9</Badge>
                  <h1 className="font-serif text-3xl font-bold text-mainText pt-1">
                    Branches &amp; Revocable Table QR Tokens
                  </h1>
                  <p className="text-sm text-mainText-muted">
                    Every table uses an unguessable, revocable token. Revoking a QR code immediately blocks stale prints.
                  </p>
                </div>

                <div className="p-4 rounded-tp bg-canvas-subtle border border-tpBorder grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
                  <Input
                    label="Table Label"
                    placeholder="e.g. Table 10"
                    value={newTableNo}
                    onChange={(e) => setNewTableNo(e.target.value)}
                  />
                  <Select
                    label="Zone"
                    value={newZone}
                    onChange={(e) => setNewZone(e.target.value)}
                    options={[
                      { label: "Courtyard", value: "Courtyard" },
                      { label: "Main Hall", value: "Main Hall" },
                      { label: "Balcony", value: "Balcony" },
                    ]}
                  />
                  <Input
                    label="Seats"
                    type="number"
                    value={newCap}
                    onChange={(e) => setNewCap(e.target.value)}
                  />
                  <Button
                    onClick={() => {
                      if (!newTableNo.trim()) return;
                      addTable({
                        branchId: branches[0].id,
                        restaurantId: restaurant.id,
                        orgId: restaurant.orgId,
                        tableNumber: newTableNo.trim(),
                        zone: newZone,
                        capacity: parseInt(newCap, 10) || 4,
                        currentStatus: "available",
                      });
                      setNewTableNo("");
                      showToast("Table & unique QR token created.", "success");
                    }}
                  >
                    Add Table QR
                  </Button>
                </div>

                <div className="divide-y divide-tpBorder border border-tpBorder rounded-tp overflow-hidden">
                  {tables.map((t) => (
                    <div
                      key={t.id}
                      className="p-3.5 bg-white flex flex-wrap items-center justify-between gap-3 text-sm"
                    >
                      <div className="flex items-center gap-3">
                        <div className="p-2 rounded bg-roseSurface text-burgundy">
                          <QrCode className="w-4 h-4" />
                        </div>
                        <div>
                          <div className="font-semibold text-mainText">
                            {t.tableNumber}{" "}
                            <span className="text-xs font-normal text-mainText-muted">
                              • {t.zone} ({t.capacity} seats)
                            </span>
                          </div>
                          <div className="text-xs font-mono text-mainText-muted">
                            /q/{t.token}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant={t.isTokenActive ? "success" : "danger"} size="sm">
                          {t.isTokenActive ? "Active Token" : "Revoked"}
                        </Badge>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            regenerateTableToken(t.id);
                            showToast(`Token rotated for ${t.tableNumber}`, "info");
                          }}
                          leftIcon={<RefreshCw className="w-3.5 h-3.5" />}
                        >
                          Rotate
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex justify-between pt-4 border-t border-tpBorder">
                  <Button variant="outline" onClick={() => goStep(1)} leftIcon={<ArrowLeft className="w-4 h-4" />}>
                    Back
                  </Button>
                  <Button onClick={() => goStep(3)} rightIcon={<ArrowRight className="w-4 h-4" />}>
                    Continue to Menu Import
                  </Button>
                </div>
              </div>
            )}

            {/* STEP 3 */}
            {currentStep === 3 && (
              <div className="space-y-6">
                <div className="space-y-1">
                  <Badge variant="burgundy">Step 3 of 9</Badge>
                  <h1 className="font-serif text-3xl font-bold text-mainText pt-1">
                    Smart Menu Import
                  </h1>
                  <p className="text-sm text-mainText-muted">
                    Upload PDF, image, or CSV menus. Extracted rows display confidence scores and remain unpublished until reviewed.
                  </p>
                </div>

                <FileUploadShell
                  label="Upload Restaurant Menu (PDF, Image, or CSV)"
                  accept=".pdf,.csv,image/*"
                  onFileSelect={() => {
                    setImportStatus("extracting");
                    setTimeout(() => {
                      setImportStatus("ready");
                      showToast("Sample menu rows extracted for review.", "info");
                    }, 500);
                  }}
                />

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <h2 className="text-sm font-bold text-mainText">
                      Extracted Candidate Dishes (Demo Sample)
                    </h2>
                    <Badge variant="demo" size="sm">
                      {importStatus === "extracting" ? "Processing..." : "Requires Owner Review"}
                    </Badge>
                  </div>
                  <div className="border border-tpBorder rounded-tp divide-y divide-tpBorder">
                    {extractedRows.map((row) => (
                      <div key={row.name} className="p-3 bg-white flex items-center justify-between text-xs">
                        <div>
                          <span className="font-semibold text-mainText block">{row.name}</span>
                          <span className="text-mainText-muted">
                            Candidate Allergens: {row.allergenCandidate}
                          </span>
                        </div>
                        <div className="flex items-center gap-3">
                          <Badge variant="warning" size="sm">
                            {Math.round(row.confidence * 100)}% Conf
                          </Badge>
                          <span className="font-mono font-bold text-burgundy">
                            {formatPaise(rupeesToPaise(row.price))}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex justify-between pt-4 border-t border-tpBorder">
                  <Button variant="outline" onClick={() => goStep(2)} leftIcon={<ArrowLeft className="w-4 h-4" />}>
                    Back
                  </Button>
                  <Button onClick={() => goStep(4)} rightIcon={<ArrowRight className="w-4 h-4" />}>
                    Continue to Menu Review
                  </Button>
                </div>
              </div>
            )}

            {/* STEP 4 */}
            {currentStep === 4 && (
              <div className="space-y-6">
                <div className="space-y-1">
                  <Badge variant="burgundy">Step 4 of 9</Badge>
                  <h1 className="font-serif text-3xl font-bold text-mainText pt-1">
                    Menu &amp; Allergen Review Gate
                  </h1>
                  <p className="text-sm text-mainText-muted">
                    Safety rule: Unreviewed allergen declarations cannot be published to guest QR menus.
                  </p>
                </div>

                <div className="divide-y divide-tpBorder border border-tpBorder rounded-tp">
                  {menuItems.map((item) => (
                    <div key={item.id} className="p-4 bg-white flex flex-wrap items-center justify-between gap-4">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-mainText text-sm">{item.name}</span>
                          <Badge variant="outline" size="sm">{item.station}</Badge>
                        </div>
                        <p className="text-xs text-mainText-muted">
                          Allergens: {item.allergens.join(", ") || "None declared"} •{" "}
                          {formatPaise(item.pricePaise)}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        {item.allergenReviewed ? (
                          <Badge variant="success" size="sm">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Allergens Verified
                          </Badge>
                        ) : (
                          <Button
                            size="sm"
                            onClick={() => {
                              approveMenuItemAllergens(item.id);
                              showToast(`Approved allergens for ${item.name}`, "success");
                            }}
                          >
                            Confirm Allergens
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex justify-between pt-4 border-t border-tpBorder">
                  <Button variant="outline" onClick={() => goStep(3)} leftIcon={<ArrowLeft className="w-4 h-4" />}>
                    Back
                  </Button>
                  <Button onClick={() => goStep(5)} rightIcon={<ArrowRight className="w-4 h-4" />}>
                    Continue to Recipes
                  </Button>
                </div>
              </div>
            )}

            {/* STEP 5 */}
            {currentStep === 5 && (
              <div className="space-y-6">
                <div className="space-y-1">
                  <Badge variant="burgundy">Step 5 of 9</Badge>
                  <h1 className="font-serif text-3xl font-bold text-mainText pt-1">
                    Recipes &amp; Bill of Materials (BOM)
                  </h1>
                  <p className="text-sm text-mainText-muted">
                    Confirm ingredient quantities, waste percentages, and verified unit costs for accurate Margin Guard tracking.
                  </p>
                </div>

                <div className="space-y-3">
                  {recipes.map((r) => (
                    <div key={r.id} className="p-4 rounded-tp border border-tpBorder bg-white space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-serif font-bold text-base text-mainText">
                          {r.menuItemName}
                        </span>
                        <div className="flex items-center gap-2">
                          <Badge variant={r.isReviewed ? "success" : "warning"} size="sm">
                            {r.isReviewed ? "Confirmed BOM" : "AI Estimate"}
                          </Badge>
                          <span className="font-mono font-bold text-sm text-burgundy">
                            Cost: {formatPaise(r.totalConfirmedCostPaise)}
                          </span>
                        </div>
                      </div>
                      <div className="text-xs text-mainText-muted flex flex-wrap gap-3">
                        {r.lines.map((l) => (
                          <span key={l.ingredientId} className="px-2 py-1 bg-canvas-subtle rounded border border-tpBorder">
                            {l.ingredientName}: {l.quantity} {l.unit} (Waste {l.wastePercent}%)
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex justify-between pt-4 border-t border-tpBorder">
                  <Button variant="outline" onClick={() => goStep(4)} leftIcon={<ArrowLeft className="w-4 h-4" />}>
                    Back
                  </Button>
                  <Button onClick={() => goStep(6)} rightIcon={<ArrowRight className="w-4 h-4" />}>
                    Continue to Suppliers &amp; Stock
                  </Button>
                </div>
              </div>
            )}

            {/* STEP 6 */}
            {currentStep === 6 && (
              <div className="space-y-6">
                <div className="space-y-1">
                  <Badge variant="burgundy">Step 6 of 9</Badge>
                  <h1 className="font-serif text-3xl font-bold text-mainText pt-1">
                    Suppliers &amp; Opening Stock Batches
                  </h1>
                  <p className="text-sm text-mainText-muted">
                    Configure supplier delivery schedules and initial perishable batch use-by dates.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {suppliers.map((s) => (
                    <div key={s.id} className="p-4 rounded-tp border border-tpBorder bg-white space-y-1">
                      <span className="font-semibold text-sm text-mainText block">{s.name}</span>
                      <span className="text-xs text-mainText-muted block">
                        Contact: {s.contactPerson} • {s.phone}
                      </span>
                      <span className="text-xs text-burgundy font-medium block">
                        {s.deliverySchedule} • {s.paymentTerms}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="space-y-2">
                  <h2 className="text-sm font-bold text-mainText">Opening Stock Batches</h2>
                  {batches.map((b) => (
                    <div key={b.id} className="p-3 rounded-tp border border-tpBorder bg-canvas-subtle flex items-center justify-between text-xs">
                      <span>
                        <strong>{b.ingredientName}</strong> ({b.batchCode}) — {b.quantity} {b.unit}
                      </span>
                      <Badge variant={b.safetyStatus === "ok" ? "success" : "warning"} size="sm">
                        {b.safetyStatus === "ok" ? "Freshness OK" : "Review Required (< 6h)"}
                      </Badge>
                    </div>
                  ))}
                </div>

                <div className="flex justify-between pt-4 border-t border-tpBorder">
                  <Button variant="outline" onClick={() => goStep(5)} leftIcon={<ArrowLeft className="w-4 h-4" />}>
                    Back
                  </Button>
                  <Button onClick={() => goStep(7)} rightIcon={<ArrowRight className="w-4 h-4" />}>
                    Continue to Staff &amp; Stations
                  </Button>
                </div>
              </div>
            )}

            {/* STEP 7 */}
            {currentStep === 7 && (
              <div className="space-y-6">
                <div className="space-y-1">
                  <Badge variant="burgundy">Step 7 of 9</Badge>
                  <h1 className="font-serif text-3xl font-bold text-mainText pt-1">
                    Staff Roles &amp; Kitchen Stations
                  </h1>
                  <p className="text-sm text-mainText-muted">
                    Provisioned staff accounts across Owner, Manager, Cashier, Waiter, Chef, and Runner roles.
                  </p>
                </div>

                <div className="divide-y divide-tpBorder border border-tpBorder rounded-tp">
                  {staff.map((m) => (
                    <div key={m.id} className="p-3.5 bg-white flex items-center justify-between text-sm">
                      <div>
                        <span className="font-semibold text-mainText block">{m.displayName}</span>
                        <span className="text-xs text-mainText-muted">{m.email}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        {m.station && <Badge variant="outline" size="sm">{m.station}</Badge>}
                        <Badge variant="burgundy" size="sm">{m.role.toUpperCase()}</Badge>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex justify-between pt-4 border-t border-tpBorder">
                  <Button variant="outline" onClick={() => goStep(6)} leftIcon={<ArrowLeft className="w-4 h-4" />}>
                    Back
                  </Button>
                  <Button onClick={() => goStep(8)} rightIcon={<ArrowRight className="w-4 h-4" />}>
                    Continue to Integrations
                  </Button>
                </div>
              </div>
            )}

            {/* STEP 8 */}
            {currentStep === 8 && (
              <div className="space-y-6">
                <div className="space-y-1">
                  <Badge variant="burgundy">Step 8 of 9</Badge>
                  <h1 className="font-serif text-3xl font-bold text-mainText pt-1">
                    External Provider Adapters
                  </h1>
                  <p className="text-sm text-mainText-muted">
                    Optional integrations (hosted payments, WhatsApp, thermal printers) can remain in demo/unconfigured mode without blocking your menu launch.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {adapters.map((a) => (
                    <div key={a.name} className="p-4 rounded-tp border border-tpBorder bg-canvas-subtle space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-mainText">{a.name}</span>
                        <Badge
                          size="sm"
                          variant={a.status === "configured" ? "success" : a.status === "demo_only" ? "demo" : "warning"}
                        >
                          {a.status}
                        </Badge>
                      </div>
                      <p className="text-xs text-mainText-muted">{a.notes}</p>
                    </div>
                  ))}
                </div>

                <div className="flex justify-between pt-4 border-t border-tpBorder">
                  <Button variant="outline" onClick={() => goStep(7)} leftIcon={<ArrowLeft className="w-4 h-4" />}>
                    Back
                  </Button>
                  <Button onClick={() => goStep(9)} rightIcon={<ArrowRight className="w-4 h-4" />}>
                    Continue to Test &amp; Publish
                  </Button>
                </div>
              </div>
            )}

            {/* STEP 9 */}
            {currentStep === 9 && (
              <div className="space-y-6">
                <div className="space-y-1">
                  <Badge variant="burgundy">Step 9 of 9</Badge>
                  <h1 className="font-serif text-3xl font-bold text-mainText pt-1">
                    Test Service Flow &amp; Publish
                  </h1>
                  <p className="text-sm text-mainText-muted">
                    Verify your live QR menu, KDS ticket dispatch, and bill calculation before opening to guests.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <Link
                    href="/q/demo-table-04"
                    className="p-4 rounded-tp border border-tpBorder bg-canvas-subtle hover:border-burgundy space-y-1.5"
                  >
                    <QrCode className="w-5 h-5 text-burgundy" />
                    <span className="font-bold text-sm block text-mainText">1. Test Guest QR</span>
                    <span className="text-xs text-mainText-muted block">Open /q/demo-table-04</span>
                  </Link>
                  <Link
                    href="/kitchen"
                    className="p-4 rounded-tp border border-tpBorder bg-canvas-subtle hover:border-burgundy space-y-1.5"
                  >
                    <Utensils className="w-5 h-5 text-burgundy" />
                    <span className="font-bold text-sm block text-mainText">2. Test KDS Sync</span>
                    <span className="text-xs text-mainText-muted block">Open /kitchen station view</span>
                  </Link>
                  <Link
                    href="/cashier"
                    className="p-4 rounded-tp border border-tpBorder bg-canvas-subtle hover:border-burgundy space-y-1.5"
                  >
                    <Sparkles className="w-5 h-5 text-burgundy" />
                    <span className="font-bold text-sm block text-mainText">3. Test Cashier Bill</span>
                    <span className="text-xs text-mainText-muted block">Open /cashier desk</span>
                  </Link>
                </div>

                <div className="p-4 rounded-tp bg-roseSurface/50 border border-burgundy/20 space-y-3">
                  <div className="flex items-start gap-2.5 text-xs text-mainText">
                    <ShieldAlert className="w-4 h-4 text-burgundy flex-shrink-0 mt-0.5" />
                    <span>
                      <strong>Accuracy Confirmation Required:</strong> I confirm that all published menu prices,
                      GST rates, service charges, and allergen declarations have been reviewed by venue management.
                    </span>
                  </div>
                  <Checkbox
                    label="I confirm menu pricing, taxes, and allergen accuracy for public launch"
                    checked={accuracyConfirmed}
                    onChange={(e) => setAccuracyConfirmed(e.target.checked)}
                  />
                </div>

                <div className="flex justify-between pt-4 border-t border-tpBorder">
                  <Button variant="outline" onClick={() => goStep(8)} leftIcon={<ArrowLeft className="w-4 h-4" />}>
                    Back
                  </Button>
                  <Button
                    disabled={!accuracyConfirmed}
                    onClick={() => {
                      updateRestaurantSettings({ isPublished: true });
                      showToast("Restaurant published! Launching Owner Autopilot.", "success");
                      router.push("/app");
                    }}
                    rightIcon={<CheckCircle2 className="w-4 h-4" />}
                  >
                    Confirm &amp; Launch Workspace
                  </Button>
                </div>
              </div>
            )}
          </Card>
        </main>
      </div>
    </div>
  );
}
