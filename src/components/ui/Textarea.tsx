import React, { forwardRef } from "react";

export interface TextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  helperText?: string;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ label, error, helperText, id, className = "", disabled, ...props }, ref) => {
    const textareaId =
      id || (label ? label.toLowerCase().replace(/\s+/g, "-") : undefined);

    return (
      <div className="w-full flex flex-col gap-1.5">
        {label && (
          <label
            htmlFor={textareaId}
            className="text-xs font-semibold uppercase tracking-wider text-mainText"
          >
            {label}
          </label>
        )}
        <textarea
          ref={ref}
          id={textareaId}
          disabled={disabled}
          aria-invalid={Boolean(error)}
          rows={props.rows || 3}
          className={`w-full rounded-tp bg-white px-3.5 py-2 text-sm text-mainText border transition-colors placeholder:text-mainText-subtle focus:outline-none focus:ring-2 focus:ring-burgundy focus:border-burgundy disabled:bg-canvas-subtle disabled:text-mainText-muted disabled:cursor-not-allowed ${
            error
              ? "border-red-500 focus:ring-red-500 focus:border-red-500"
              : "border-tpBorder hover:border-tpBorder-strong"
          } ${className}`}
          {...props}
        />
        {error ? (
          <p className="text-xs text-red-600 font-medium">{error}</p>
        ) : helperText ? (
          <p className="text-xs text-mainText-muted">{helperText}</p>
        ) : null}
      </div>
    );
  }
);

Textarea.displayName = "Textarea";
