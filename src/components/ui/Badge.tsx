import React from "react";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?:
    | "default"
    | "burgundy"
    | "champagne"
    | "success"
    | "warning"
    | "danger"
    | "outline"
    | "demo";
  size?: "sm" | "md";
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  className = "",
  variant = "default",
  size = "md",
  ...props
}) => {
  const sizeStyles = {
    sm: "px-2 py-0.5 text-[11px]",
    md: "px-2.5 py-1 text-xs",
  };

  const variantStyles = {
    default: "bg-canvas-subtle text-mainText border border-tpBorder",
    burgundy: "bg-roseSurface text-burgundy border border-burgundy/20 font-semibold",
    champagne: "bg-champagne-subtle text-champagne-dark border border-champagne/30 font-medium",
    success: "bg-emerald-50 text-emerald-800 border border-emerald-200 font-medium",
    warning: "bg-amber-50 text-amber-800 border border-amber-200 font-medium",
    danger: "bg-red-50 text-red-800 border border-red-200 font-medium",
    outline: "bg-transparent text-mainText border border-tpBorder-strong",
    demo: "bg-amber-100 text-amber-900 border border-amber-300 font-bold uppercase tracking-wider",
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full font-medium leading-none select-none ${sizeStyles[size]} ${variantStyles[variant]} ${className}`}
      {...props}
    >
      {children}
    </span>
  );
};
