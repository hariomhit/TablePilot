import React from "react";

export interface RadioOption {
  value: string;
  label: string;
  description?: string;
}

export interface RadioGroupProps {
  name: string;
  label?: string;
  options: RadioOption[];
  value: string;
  onChange: (value: string) => void;
  className?: string;
  disabled?: boolean;
}

export const RadioGroup: React.FC<RadioGroupProps> = ({
  name,
  label,
  options,
  value,
  onChange,
  className = "",
  disabled = false,
}) => {
  return (
    <div className={`flex flex-col gap-2 ${className}`}>
      {label && (
        <span className="text-xs font-semibold uppercase tracking-wider text-mainText">
          {label}
        </span>
      )}
      <div className="flex flex-col gap-2.5">
        {options.map((option) => {
          const isSelected = value === option.value;
          const id = `${name}-${option.value}`;

          return (
            <label
              key={option.value}
              htmlFor={id}
              className={`flex items-start gap-3 p-3 rounded-tp border transition-all cursor-pointer ${
                isSelected
                  ? "border-burgundy bg-roseSurface/40 shadow-fine"
                  : "border-tpBorder bg-white hover:border-tpBorder-strong"
              } ${disabled ? "opacity-50 cursor-not-allowed" : ""}`}
            >
              <input
                id={id}
                type="radio"
                name={name}
                value={option.value}
                checked={isSelected}
                disabled={disabled}
                onChange={() => onChange(option.value)}
                className="sr-only peer"
              />
              <div className="w-4 h-4 rounded-full border border-tpBorder flex items-center justify-center mt-0.5 peer-checked:border-burgundy peer-focus-visible:ring-2 peer-focus-visible:ring-burgundy">
                {isSelected && (
                  <div className="w-2 h-2 rounded-full bg-burgundy" />
                )}
              </div>
              <div className="flex flex-col">
                <span className="text-sm font-medium text-mainText">
                  {option.label}
                </span>
                {option.description && (
                  <span className="text-xs text-mainText-muted mt-0.5">
                    {option.description}
                  </span>
                )}
              </div>
            </label>
          );
        })}
      </div>
    </div>
  );
};
