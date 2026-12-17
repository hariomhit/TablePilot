"use client";

import React from "react";
import { OwnerShell } from "@/components/layout/OwnerShell";
import { Badge, Card, FileUploadShell } from "@/components/ui";
import { useWorkspace } from "@/services/demo/WorkspaceContext";

export default function OwnerMediaPage() {
  const { menuItems } = useWorkspace();

  return (
    <OwnerShell
      title="Media & Reel Studio"
      subtitle="Separate original/licensed dish assets from AI-generated visuals; approval required before publishing."
    >
      <Card padding="md" className="space-y-4">
        <FileUploadShell
          label="Upload Approved Dish Photography or Short Plating Clip"
          accept="image/*,video/mp4"
          helperText="Original photos or licensed media only. Max 10MB."
        />
      </Card>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {menuItems.map((item) => (
          <Card key={item.id} padding="none" className="overflow-hidden">
            <div className="h-44 bg-roseSurface relative">
              {item.imageUrl ? (
                <img
                  src={item.imageUrl}
                  alt={item.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-xs text-mainText-muted">
                  No Image Assigned
                </div>
              )}
              <div className="absolute top-2.5 right-2.5">
                <Badge variant="champagne" size="sm">
                  {item.assetSource.replace(/_/g, " ")}
                </Badge>
              </div>
            </div>
            <div className="p-4 flex items-center justify-between">
              <div>
                <h2 className="font-serif font-bold text-base text-mainText">
                  {item.name}
                </h2>
                <span className="text-xs text-mainText-muted">
                  Reel Clip: {item.hasReelVideo ? "Attached (Muted default)" : "Poster fallback"}
                </span>
              </div>
              <Badge variant={item.isPublished ? "success" : "warning"} size="sm">
                {item.isPublished ? "Live" : "Draft"}
              </Badge>
            </div>
          </Card>
        ))}
      </div>
    </OwnerShell>
  );
}
