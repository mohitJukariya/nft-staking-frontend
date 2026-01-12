import React from "react";
import { cn } from "@/lib/utils";

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "glass";
}

export const Card = React.forwardRef<HTMLDivElement, CardProps>(
  ({ className, variant = "default", ...props }, ref) => {
    const variants = {
      default: "bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800",
      glass: "glass-dark",
    };

    return (
      <div
        ref={ref}
        className={cn(
          "rounded-xl p-6 transition-smooth",
          variants[variant],
          className
        )}
        {...props}
      />
    );
  }
);

Card.displayName = "Card";
