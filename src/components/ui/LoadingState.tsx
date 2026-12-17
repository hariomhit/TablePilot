import React from "react";
import { Loader2 } from "lucide-react";

export interface LoadingStateProps {
  label?: string;
  className?: string;
}

export const LoadingState: React.FC<LoadingStateProps> = ({
  label = "Loading restaurant data...",
  className = "",
}) => {
  return (
    <div
      role="status"
      className={`flex flex-col items-center justify-center p-10 text-center gap-3 ${className}`}
    >
      <Loader2 className="w-8 h-8 animate-spin text-burgundy" />
      <span className="text-sm font-medium text-mainText-muted">{label}</span>
    </div>
  );
};
