import React from "react";
import { Logo } from "./Logo";
import { brandConfig } from "@/config/brand";

interface WordmarkProps {
  className?: string;
  size?: "sm" | "md" | "lg";
  variant?: "dark" | "light";
  showTagline?: boolean;
}

export const Wordmark: React.FC<WordmarkProps> = ({
  className = "",
  size = "md",
  variant = "dark",
  showTagline = false,
}) => {
  const isLight = variant === "light";
  const iconSize = size === "sm" ? 24 : size === "lg" ? 40 : 32;

  const titleSizes = {
    sm: "text-lg",
    md: "text-xl md:text-2xl",
    lg: "text-2xl md:text-3xl",
  };

  return (
    <div className={`flex items-center gap-3 select-none ${className}`}>
      <Logo
        size={iconSize}
        variant={isLight ? "gold" : "burgundy"}
      />
      <div className="flex flex-col">
        <span
          className={`font-serif tracking-tight font-bold ${titleSizes[size]} ${
            isLight ? "text-white" : "text-mainText"
          }`}
        >
          {brandConfig.name}
        </span>
        {showTagline && (
          <span
            className={`text-xs tracking-wider uppercase ${
              isLight ? "text-champagne-light" : "text-mainText-muted"
            }`}
          >
            Restaurant OS
          </span>
        )}
      </div>
    </div>
  );
};
