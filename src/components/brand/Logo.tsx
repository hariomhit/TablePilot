import React from "react";

interface LogoProps {
  className?: string;
  size?: number;
  variant?: "burgundy" | "light" | "gold";
}

export const Logo: React.FC<LogoProps> = ({
  className = "",
  size = 32,
  variant = "burgundy",
}) => {
  const primaryColor =
    variant === "light" ? "#FFFFFF" : variant === "gold" ? "#B48B4F" : "#790D1B";
  const accentColor = variant === "gold" ? "#F8F4EC" : "#B48B4F";

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`inline-block flex-shrink-0 ${className}`}
      aria-label="TablePilot Emblem"
    >
      {/* Outer cloche dome silhouette */}
      <path
        d="M6 34C6 24.0589 14.0589 16 24 16C33.9411 16 42 24.0589 42 34"
        stroke={primaryColor}
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      {/* Dome finial / compass pointer */}
      <circle cx="24" cy="11" r="3" fill={accentColor} />
      <line
        x1="24"
        y1="14"
        x2="24"
        y2="17"
        stroke={primaryColor}
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      {/* Platter base rim */}
      <path
        d="M4 36H44"
        stroke={primaryColor}
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      {/* Precision compass delta / pilot wing internal symbol */}
      <path
        d="M24 22L30 30H18L24 22Z"
        fill={accentColor}
      />
      {/* Center navigation focal dot */}
      <circle cx="24" cy="27" r="1.5" fill={primaryColor} />
    </svg>
  );
};
