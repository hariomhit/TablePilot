import React from "react";

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "elevated" | "accent" | "dark";
  padding?: "none" | "sm" | "md" | "lg";
}

export const Card: React.FC<CardProps> = ({
  children,
  className = "",
  variant = "default",
  padding = "md",
  ...props
}) => {
  const paddingStyles = {
    none: "p-0",
    sm: "p-3 sm:p-4",
    md: "p-5 sm:p-6",
    lg: "p-6 sm:p-8",
  };

  const variantStyles = {
    default: "bg-white border border-tpBorder shadow-card text-mainText",
    elevated: "bg-white border border-tpBorder-subtle shadow-elevated text-mainText",
    accent: "bg-roseSurface border border-tpBorder-strong shadow-card text-mainText",
    dark: "bg-darkSurface border border-darkSurface-soft shadow-elevated text-white",
  };

  return (
    <div
      className={`rounded-tp-lg overflow-hidden transition-all duration-150 ${paddingStyles[padding]} ${variantStyles[variant]} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};
