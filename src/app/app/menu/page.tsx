"use client";

import React, { useMemo, useState } from "react";
import { OwnerShell } from "@/components/layout/OwnerShell";
import {
  Badge,
  Button,
  Card,
  Checkbox,
  Input,
  Select,
  Textarea,
  useToast,
} from "@/components/ui";
import { useWorkspace } from "@/services/demo/WorkspaceContext";
import { formatPaise, rupeesToPaise } from "@/lib/money/paise";
import {
  FULL_RESTAURANT_MENU_TEMPLATE,
  parseBulkMenuInput,
  toMenuItemsPayload,
} from "@/lib/engines/menuBulkParser";
import {
  CheckCircle2,
  FileSpreadsheet,
  FolderPlus,
  Plus,
  ShieldAlert,
  Sparkles,
  Upload,
} from "lucide-react";
import { KitchenStation } from "@/types";

export default function OwnerMenuStudioPage() {
  const { showToast } = useToast();
  const {
    categories,
    menuItems,
    restaurant,
    toggleMenuItemAvailability,
    approveMenuItemAllergens,
    addMenuItem,
    addMenuItemsBulk,
    addCategory,
    publishAllMenuItems,
  } = useWorkspace();

  const sortedCategories = useMemo(
    () => [...categories].sort((a, b) => a.sortOrder - b.sortOrder),
    [categories]
  );

  // Single Dish Form
  const [newName, setNewName] = useState("");
  const [newPriceRupees, setNewPriceRupees] = useState("280");
  const [newCategory, setNewCategory] = useState(
    sortedCategories[0]?.id || "cat_tandoor"
  );
  const [newStation, setNewStation] = useState<KitchenStation>("tandoor");
  const [newDesc, setNewDesc] = useState("");
  const [publishNow, setPublishNow] = useState(true);

  // Custom Category Creator
  const [newCatName, setNewCatName] = useState("");

  // Bulk Menu Upload (Paste, CSV/TXT/JSON file, or 1-Click Full Menu)
  const [bulkText, setBulkText] = useState("");
  const [bulkPublishNow, setBulkPublishNow] = useState(true);

  const parsedBulk = useMemo(
    () => parseBulkMenuInput(bulkText, sortedCategories),
    [bulkText, sortedCategories]
  );

  const unreviewedCount = menuItems.filter(
    (m) => !m.allergenReviewed || !m.isPublished
  ).length;

  const handleAddSingle = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    addMenuItem({
      restaurantId: restaurant.id,
      categoryId: newCategory,
      name: newName.trim(),
      description:
        newDesc.trim() ||
        "Prepared fresh to order in our kitchen.",
      pricePaise: rupeesToPaise(parseFloat(newPriceRupees) || 250),
      assetSource: "original",
      station: newStation,
      prepMinutes: newStation === "beverage" ? 4 : newStation === "dessert" ? 5 : 14,
      dietaryTags: ["veg"],
      allergens: newStation === "beverage" ? [] : ["dairy"],
      allergenReviewed: publishNow,
      variants: [],
      modifierGroups: [],
      isAvailable: true,
      isPublished: publishNow,
    });
    setNewName("");
    setNewDesc("");
    showToast(
      publishNow
        ? `"${newName.trim()}" added & published live with Add to Cart!`
        : `"${newName.trim()}" saved as draft. Click Publish to make it live.`,
      publishNow ? "success" : "info"
    );
  };

  const handleCreateCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim()) return;
    const created = addCategory(newCatName.trim());
    setNewCategory(created.id);
    setNewCatName("");
    showToast(`Added course category "${created.name}".`, "success");
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const content = String(reader.result || "");
      setBulkText(content);
      showToast(`Loaded "${file.name}" — review parsed dishes below.`, "info");
    };
    reader.readAsText(file);
  };

  const handleBulkUploadCommit = () => {
    if (parsedBulk.length === 0) {
      showToast("Please paste or upload at least 1 dish first.", "error");
      return;
    }
    const payload = toMenuItemsPayload(parsedBulk, restaurant.id, bulkPublishNow);
    const created = addMenuItemsBulk(payload);
    setBulkText("");
    showToast(
      `${created.length} menu items uploaded${
        bulkPublishNow ? " & live on Guest Menu (Add to Cart active)!" : " as drafts."
      }`,
      "success"
    );
  };

  return (
    <OwnerShell
      title="Menu & Allergen Studio"
      subtitle="Build or bulk-upload any restaurant menu organized from Starters to Main Course, Beverages & Desserts — ready for instant Add to Cart."
    >
      {/* Top Status & 1-Click Publish Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 text-xs text-mainText-muted">
          <Badge variant="burgundy">{menuItems.length} Total Dishes</Badge>
          <Badge variant="outline">{sortedCategories.length} Courses</Badge>
          {unreviewedCount > 0 && (
            <Badge variant="warning">{unreviewedCount} Drafts Pending Publish</Badge>
          )}
        </div>

        {unreviewedCount > 0 && (
          <Button
            size="sm"
            onClick={() => {
              const count = publishAllMenuItems();
              showToast(
                `Published ${count} dishes! Guests can now Add to Cart.`,
                "success"
              );
            }}
            leftIcon={<CheckCircle2 className="w-4 h-4" />}
          >
            Publish All {unreviewedCount} Drafts to Guest Menu
          </Button>
        )}
      </div>

      {/* BULK MENU UPLOADER (File / Text / Full Restaurant Menu Template) */}
      <Card padding="lg" className="rounded-2xl border-burgundy/25 bg-white space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <FileSpreadsheet className="w-5 h-5 text-burgundy" />
              <h2 className="font-serif text-xl font-bold text-mainText">
                Bulk Upload Restaurant Menu (All Courses)
              </h2>
            </div>
            <p className="text-xs text-mainText-muted mt-1">
              Upload any <code className="font-mono">.csv</code>, <code className="font-mono">.txt</code>, or <code className="font-mono">.json</code> menu OR paste dishes below. Items automatically sort into <strong>Starters → Main Course → Breads &amp; Rice → Beverages → Desserts</strong> with working Add to Cart.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => setBulkText(FULL_RESTAURANT_MENU_TEMPLATE)}
              leftIcon={<Sparkles className="w-3.5 h-3.5" />}
            >
              Load Full Starters–Desserts Sample
            </Button>

            <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-tp text-xs font-semibold bg-roseSurface/70 text-burgundy hover:bg-roseSurface border border-burgundy/20 cursor-pointer">
              <Upload className="w-3.5 h-3.5" />
              <span>Upload CSV / TXT / JSON</span>
              <input
                type="file"
                accept=".csv,.txt,.json"
                onChange={handleFileUpload}
                className="sr-only"
              />
            </label>
          </div>
        </div>

        <Textarea
          label="Paste or Edit Menu Items (Format: Category: Dish Name - Price)"
          rows={5}
          placeholder={`Starters: Chilli Paneer Dry - 280\nMain Course: Paneer Butter Masala - 350\nBreads & Rice: Butter Naan - 70\nBeverages: Masala Chaas - 90\nDesserts: Gulab Jamun - 120`}
          value={bulkText}
          onChange={(e) => setBulkText(e.target.value)}
        />

        {parsedBulk.length > 0 && (
          <div className="p-4 rounded-xl bg-canvas-subtle border border-tpBorder space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold text-mainText uppercase tracking-wider">
                Ready to Upload: {parsedBulk.length} Items Detected
              </span>
              <Checkbox
                label="Auto-publish all items (enable Add to Cart on Guest QR Menu immediately)"
                checked={bulkPublishNow}
                onChange={(e) => setBulkPublishNow(e.target.checked)}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 max-h-48 overflow-y-auto">
              {parsedBulk.map((item, idx) => (
                <div
                  key={`${item.name}-${idx}`}
                  className="p-2.5 rounded-lg bg-white border border-tpBorder flex items-center justify-between gap-2 text-xs"
                >
                  <div className="min-w-0">
                    <span className="font-semibold text-mainText block truncate">
                      {item.name}
                    </span>
                    <span className="text-[11px] text-burgundy font-medium">
                      {item.categoryName}
                    </span>
                  </div>
                  <span className="font-mono font-bold text-mainText flex-shrink-0">
                    {formatPaise(item.pricePaise)}
                  </span>
                </div>
              ))}
            </div>

            <div className="flex justify-end">
              <Button
                type="button"
                onClick={handleBulkUploadCommit}
                leftIcon={<Plus className="w-4 h-4" />}
              >
                Upload &amp; Publish {parsedBulk.length} Items
              </Button>
            </div>
          </div>
        )}
      </Card>

      {/* ADD SINGLE DISH + ADD COURSE CATEGORY */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card padding="md" className="lg:col-span-2 space-y-4">
          <h2 className="font-serif text-lg font-bold text-mainText">
            Add Single Dish
          </h2>
          <form onSubmit={handleAddSingle} className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <div className="sm:col-span-2">
                <Input
                  label="Dish Name"
                  placeholder="e.g. Crispy Chilli Baby Corn"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  required
                />
              </div>
              <Select
                label="Course / Category"
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
                options={sortedCategories.map((c) => ({
                  label: c.name,
                  value: c.id,
                }))}
              />
              <Input
                label="Price (₹)"
                type="number"
                value={newPriceRupees}
                onChange={(e) => setNewPriceRupees(e.target.value)}
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
              <div className="sm:col-span-2">
                <Input
                  label="Short Description (Optional)"
                  placeholder="Ingredients, spice note, or portion size"
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                />
              </div>
              <Select
                label="Kitchen Station"
                value={newStation}
                onChange={(e) => setNewStation(e.target.value as KitchenStation)}
                options={[
                  { label: "Tandoor (Starters / Breads)", value: "tandoor" },
                  { label: "Hot Line (Main Course)", value: "hot_line" },
                  { label: "Oven (Pizza / Bake)", value: "oven" },
                  { label: "Grill", value: "grill" },
                  { label: "Cold / Salads", value: "cold" },
                  { label: "Beverage", value: "beverage" },
                  { label: "Dessert", value: "dessert" },
                ]}
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <Checkbox
                label="Publish to Guest Menu immediately (Add to Cart active)"
                checked={publishNow}
                onChange={(e) => setPublishNow(e.target.checked)}
              />
              <Button type="submit" leftIcon={<Plus className="w-4 h-4" />}>
                Add Dish to Menu
              </Button>
            </div>
          </form>
        </Card>

        <Card padding="md" className="space-y-4">
          <div className="flex items-center gap-2">
            <FolderPlus className="w-4 h-4 text-burgundy" />
            <h2 className="font-serif text-lg font-bold text-mainText">
              Add Custom Course
            </h2>
          </div>
          <p className="text-xs text-mainText-muted">
            Add extra menu sections (e.g. Soups, Chinese, Thalis, Chef Specials).
          </p>
          <form onSubmit={handleCreateCategory} className="space-y-3">
            <Input
              label="Category Name"
              placeholder="e.g. Soups & Salads"
              value={newCatName}
              onChange={(e) => setNewCatName(e.target.value)}
              required
            />
            <Button type="submit" variant="outline" className="w-full">
              + Create Course Section
            </Button>
          </form>
        </Card>
      </div>

      {/* MENU LIST GROUPED BY COURSE ORDER */}
      <div className="space-y-6">
        {sortedCategories.map((cat) => {
          const catItems = menuItems.filter((m) => m.categoryId === cat.id);
          if (catItems.length === 0) return null;

          return (
            <div key={cat.id} className="space-y-3">
              <div className="flex items-center justify-between border-b border-tpBorder pb-2">
                <div>
                  <h2 className="font-serif text-xl font-bold text-mainText">
                    {cat.name}
                  </h2>
                  <p className="text-xs text-mainText-muted">{cat.description}</p>
                </div>
                <Badge variant="outline" size="sm">
                  {catItems.length} {catItems.length === 1 ? "dish" : "dishes"}
                </Badge>
              </div>

              <div className="space-y-3">
                {catItems.map((item) => (
                  <Card
                    key={item.id}
                    padding="md"
                    className="flex flex-wrap items-center justify-between gap-4"
                  >
                    <div className="flex items-start gap-4">
                      {item.imageUrl ? (
                        <img
                          src={item.imageUrl}
                          alt={item.name}
                          className="w-16 h-16 rounded-tp object-cover border border-tpBorder flex-shrink-0"
                        />
                      ) : (
                        <div className="w-16 h-16 rounded-tp bg-roseSurface flex items-center justify-center text-xs font-bold text-burgundy flex-shrink-0 text-center px-1">
                          {cat.name.slice(0, 8)}
                        </div>
                      )}
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-serif font-bold text-lg text-mainText">
                            {item.name}
                          </h3>
                          <Badge variant="champagne" size="sm">
                            {item.station}
                          </Badge>
                        </div>
                        <p className="text-xs text-mainText-muted max-w-xl">
                          {item.description}
                        </p>
                        <div className="flex flex-wrap items-center gap-3 text-xs pt-1">
                          <span className="font-mono font-bold text-burgundy">
                            {formatPaise(item.pricePaise)}
                          </span>
                          <span className="text-mainText-muted">
                            Dietary: {item.dietaryTags.join(", ")}
                          </span>
                          <span className="text-mainText-muted">
                            Allergens: {item.allergens.join(", ") || "None"}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {!item.allergenReviewed ? (
                        <Button
                          size="sm"
                          onClick={() => {
                            approveMenuItemAllergens(item.id);
                            showToast(
                              `Allergens verified & ${item.name} published!`,
                              "success"
                            );
                          }}
                          leftIcon={<ShieldAlert className="w-3.5 h-3.5" />}
                        >
                          Publish to Menu
                        </Button>
                      ) : (
                        <Badge variant="success" size="sm">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Live on Menu
                        </Badge>
                      )}

                      <Button
                        size="sm"
                        variant={item.isAvailable ? "outline" : "danger"}
                        onClick={() => {
                          toggleMenuItemAvailability(item.id);
                          showToast(
                            item.isAvailable
                              ? `${item.name} marked Sold Out.`
                              : `${item.name} marked Available.`,
                            "info"
                          );
                        }}
                      >
                        {item.isAvailable ? "In Stock" : "Sold Out"}
                      </Button>
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </OwnerShell>
  );
}
