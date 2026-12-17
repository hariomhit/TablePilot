import React, { forwardRef } from "react";
import { Check } from "lucide-react";

export interface CheckboxProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "type"> {
  label: React.ReactNode;
  description?: string;
}

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(
  ({ label, description, id, className = "", checked, disabled, ...props }, ref) => {
    const checkId =
      id || (typeof label === "string" ? label.toLowerCase().replace(/\s+/g, "-") : undefined);

    return (
      <label
        htmlFor={checkId}
        className={`inline-flex items-start gap-2.5 cursor-pointer select-none group ${
          disabled ? "opacity-50 cursor-not-allowed" : ""
        } ${className}`}
      >
        <div className="relative flex items-center justify-center mt-0.5">
          <input
            ref={ref}
            id={checkId}
            type="checkbox"
            checked={checked}
            disabled={disabled}
            className="peer sr-only"
            {...props}
          />
          <div className="w-4 h-4 rounded border border-tpBorder bg-white transition-all peer-checked:bg-burgundy peer-checked:border-burgundy peer-focus-visible:ring-2 peer-focus-visible:ring-burgundy peer-focus-visible:ring-offset-1 group-hover:border-tpBorder-strong" />
          <Check className="w-3 h-3 text-white absolute opacity-0 peer-checked:opacity-100 pointer-events-none transition-opacity" />
        </div>
        <div className="flex flex-col">
          <span className="text-sm font-medium text-mainText">{label}</span>
          {description && (
            <span className="text-xs text-mainText-muted">{description}</span>
          )}
        </div>
      </label>
    );
  }
);

Checkbox.displayName = "Checkbox";
