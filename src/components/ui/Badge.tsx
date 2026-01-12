import React from "react";
import { cn } from "@/lib/utils";

interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "success" | "error" | "warning" | "info";
}

export const Badge = React.forwardRef<HTMLDivElement, BadgeProps>(
  ({ className, variant = "default", ...props }, ref) => {
    const variants = {
      default: "bg-slate-700 text-gray-200",
      success: "bg-emerald-900/30 text-emerald-300 border border-emerald-600/30",
      error: "bg-red-900/30 text-red-300 border border-red-600/30",
      warning: "bg-yellow-900/30 text-yellow-300 border border-yellow-600/30",
      info: "bg-blue-900/30 text-blue-300 border border-blue-600/30",
    };

    return (
      <div
        ref={ref}
        className={cn(
          "inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold",
          variants[variant],
          className
        )}
        {...props}
      />
    );
  }
);

Badge.displayName = "Badge";
