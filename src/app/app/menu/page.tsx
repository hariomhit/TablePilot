"use client";

import React, { useState } from "react";
import { OwnerShell } from "@/components/layout/OwnerShell";
import { Badge, Button, Card, Input, Select, useToast } from "@/components/ui";
import { useWorkspace } from "@/services/demo/WorkspaceContext";
import { formatPaise, rupeesToPaise } from "@/lib/money/paise";
import { CheckCircle2, Plus, ShieldAlert } from "lucide-react";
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
  } = useWorkspace();

  const [newName, setNewName] = useState("");
  const [newPriceRupees, setNewPriceRupees] = useState("350");
  const [newCategory, setNewCategory] = useState(categories[0].id);
  const [newStation, setNewStation] = useState<KitchenStation>("hot_line");

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    addMenuItem({
      restaurantId: restaurant.id,
      categoryId: newCategory,
      name: newName.trim(),
      description: "Draft dish added in Menu Studio — review allergens before publishing.",
      pricePaise: rupeesToPaise(parseFloat(newPriceRupees) || 250),
      assetSource: "original",
      station: newStation,
      prepMinutes: 12,
      dietaryTags: ["veg"],
      allergens: ["dairy"],
      allergenReviewed: false, // Locked from publishing until reviewed!
      variants: [],
      modifierGroups: [],
      isAvailable: true,
      isPublished: false,
    });
    setNewName("");
    showToast("Draft dish added. Allergen review required before public publish.", "info");
  };

  return (
    <OwnerShell
      title="Menu & Allergen Studio"
      subtitle="Manage dish availability, variants, station routing, and mandatory allergen review gates."
    >
      <Card padding="md">
        <form onSubmit={handleAdd} className="grid grid-cols-1 sm:grid-cols-5 gap-3 items-end">
          <div className="sm:col-span-2">
            <Input
              label="New Dish Name"
              placeholder="e.g. Truffle Mushroom Kulcha"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              required
            />
          </div>
          <Input
            label="Price (₹)"
            type="number"
            value={newPriceRupees}
            onChange={(e) => setNewPriceRupees(e.target.value)}
            required
          />
          <Select
            label="Kitchen Station"
            value={newStation}
            onChange={(e) => setNewStation(e.target.value as KitchenStation)}
            options={[
              { label: "Tandoor", value: "tandoor" },
              { label: "Hot Line", value: "hot_line" },
              { label: "Oven", value: "oven" },
              { label: "Grill", value: "grill" },
              { label: "Cold", value: "cold" },
              { label: "Dessert", value: "dessert" },
              { label: "Beverage", value: "beverage" },
            ]}
          />
          <Button type="submit" leftIcon={<Plus className="w-4 h-4" />}>
            Add Draft Dish
          </Button>
        </form>
      </Card>

      <div className="space-y-4">
        {menuItems.map((item) => {
          const catName =
            categories.find((c) => c.id === item.categoryId)?.name || "Menu";

          return (
            <Card key={item.id} padding="md" className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-start gap-4">
                {item.imageUrl ? (
                  <img
                    src={item.imageUrl}
                    alt={item.name}
                    className="w-16 h-16 rounded-tp object-cover border border-tpBorder flex-shrink-0"
                  />
                ) : (
                  <div className="w-16 h-16 rounded-tp bg-roseSurface flex items-center justify-center text-xs font-bold text-burgundy flex-shrink-0">
                    Draft
                  </div>
                )}
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-serif font-bold text-lg text-mainText">
                      {item.name}
                    </h2>
                    <Badge variant="outline" size="sm">{catName}</Badge>
                    <Badge variant="champagne" size="sm">{item.station}</Badge>
                  </div>
                  <p className="text-xs text-mainText-muted max-w-xl">{item.description}</p>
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
                      showToast(`Allergens verified & ${item.name} published!`, "success");
                    }}
                    leftIcon={<ShieldAlert className="w-3.5 h-3.5" />}
                  >
                    Review Allergens &amp; Publish
                  </Button>
                ) : (
                  <Badge variant="success" size="sm">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Published
                  </Badge>
                )}

                <Button
                  size="sm"
                  variant={item.isAvailable ? "outline" : "danger"}
                  onClick={() => {
                    toggleMenuItemAvailability(item.id);
                    showToast(
                      `${item.name} marked ${item.isAvailable ? "Sold Out" : "Available"}`,
                      "info"
                    );
                  }}
                >
                  {item.isAvailable ? "Mark Sold Out" : "Sold Out (Restore)"}
                </Button>
              </div>
            </Card>
          );
        })}
      </div>
    </OwnerShell>
  );
}
