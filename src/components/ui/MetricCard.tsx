import React from "react";
import { Card } from "./Card";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";

export interface MetricCardProps {
  label: string;
  value: string | React.ReactNode;
  comparison?: string;
  trend?: "up" | "down" | "neutral";
  trendPercent?: string;
  icon?: React.ReactNode;
  badge?: React.ReactNode;
  isDemo?: boolean;
  className?: string;
}

export const MetricCard: React.FC<MetricCardProps> = ({
  label,
  value,
  comparison,
  trend,
  trendPercent,
  icon,
  badge,
  isDemo = true,
  className = "",
}) => {
  return (
    <Card className={`relative flex flex-col justify-between ${className}`} padding="md">
      <div className="flex items-start justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-mainText-muted">
            {label}
          </span>
          {isDemo && (
            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-100 text-amber-900 border border-amber-300 uppercase">
              Demo
            </span>
          )}
        </div>
        {badge ||
          (icon && (
            <div className="p-2 rounded bg-roseSurface text-burgundy flex-shrink-0">
              {icon}
            </div>
          ))}
      </div>

      <div className="flex flex-col gap-1">
        <div className="text-2xl sm:text-3xl font-serif font-bold text-mainText tracking-tight">
          {value}
        </div>

        {(comparison || trendPercent) && (
          <div className="flex items-center gap-1.5 text-xs text-mainText-muted mt-1">
            {trend === "up" && (
              <span className="inline-flex items-center text-emerald-700 font-semibold">
                <TrendingUp className="w-3.5 h-3.5 mr-0.5" />
                {trendPercent}
              </span>
            )}
            {trend === "down" && (
              <span className="inline-flex items-center text-red-700 font-semibold">
                <TrendingDown className="w-3.5 h-3.5 mr-0.5" />
                {trendPercent}
              </span>
            )}
            {trend === "neutral" && (
              <span className="inline-flex items-center text-mainText-muted font-semibold">
                <Minus className="w-3.5 h-3.5 mr-0.5" />
                {trendPercent}
              </span>
            )}
            {comparison && <span>{comparison}</span>}
          </div>
        )}
      </div>
    </Card>
  );
};
