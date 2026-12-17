import React from "react";
import { FolderOpen } from "lucide-react";
import { Button } from "./Button";

export interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  title,
  description,
  actionLabel,
  onAction,
  className = "",
}) => {
  return (
    <div
      className={`flex flex-col items-center justify-center p-8 sm:p-12 text-center rounded-tp-lg border border-dashed border-tpBorder-strong bg-white/60 ${className}`}
    >
      <div className="w-12 h-12 rounded-full bg-roseSurface flex items-center justify-center text-burgundy mb-4">
        {icon || <FolderOpen className="w-6 h-6" />}
      </div>
      <h3 className="font-serif font-bold text-lg text-mainText mb-1.5">
        {title}
      </h3>
      <p className="text-sm text-mainText-muted max-w-sm mb-6 leading-relaxed">
        {description}
      </p>
      {actionLabel && onAction && (
        <Button variant="primary" size="sm" onClick={onAction}>
          {actionLabel}
        </Button>
      )}
    </div>
  );
};
