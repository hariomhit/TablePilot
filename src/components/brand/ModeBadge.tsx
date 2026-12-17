import React from "react";
import { validateClientEnv } from "@/lib/firebase/config";

export const ModeBadge: React.FC<{ className?: string }> = ({ className = "" }) => {
  const envInfo = validateClientEnv();

  const styles = {
    demo: "bg-amber-100 text-amber-900 border-amber-300",
    emulator: "bg-blue-100 text-blue-900 border-blue-300",
    connected: "bg-emerald-100 text-emerald-900 border-emerald-300",
  };

  const labels = {
    demo: "UI Demo • Synthetic Data",
    emulator: "Firebase Emulator (Local)",
    connected: "Firebase Connected",
  };

  return (
    <div
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${styles[envInfo.mode]} ${className}`}
      title={envInfo.diagnosticMessage}
      role="status"
    >
      <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse" />
      <span>{labels[envInfo.mode]}</span>
    </div>
  );
};
