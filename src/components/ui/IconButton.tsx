import React, { forwardRef } from "react";
import { Loader2 } from "lucide-react";

export interface IconButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  "aria-label": string;
  variant?: "primary" | "secondary" | "outline" | "ghost";
  size?: "sm" | "md" | "lg";
  isLoading?: boolean;
}

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(
  (
    {
      children,
      className = "",
      variant = "ghost",
      size = "md",
      isLoading = false,
      disabled = false,
      "aria-label": ariaLabel,
      ...props
    },
    ref
  ) => {
    const sizeStyles = {
      sm: "w-8 h-8 p-1.5",
      md: "w-10 h-10 p-2",
      lg: "w-12 h-12 p-3",
    };

    const variantStyles = {
      primary: "bg-burgundy text-white hover:bg-burgundy-hover shadow-fine",
      secondary: "bg-roseSurface text-burgundy hover:bg-roseSurface-subtle border border-tpBorder",
      outline: "bg-transparent text-mainText border border-tpBorder hover:bg-canvas-subtle",
      ghost: "bg-transparent text-mainText hover:bg-canvas-subtle hover:text-burgundy",
    };

    return (
      <button
        ref={ref}
        aria-label={ariaLabel}
        disabled={disabled || isLoading}
        className={`inline-flex items-center justify-center rounded-tp transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-burgundy disabled:opacity-50 disabled:cursor-not-allowed ${sizeStyles[size]} ${variantStyles[variant]} ${className}`}
        {...props}
      >
        {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : children}
      </button>
    );
  }
);

IconButton.displayName = "IconButton";
