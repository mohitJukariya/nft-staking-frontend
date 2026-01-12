import React from "react";
import { cn } from "@/lib/utils";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "ghost";
  size?: "sm" | "md" | "lg";
  isLoading?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", isLoading = false, disabled, children, ...props }, ref) => {
    const baseStyles = "font-medium rounded-lg transition-smooth focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed";

    const variants = {
      primary: "bg-gradient-to-r from-violet-600 to-violet-700 text-white hover:shadow-lg hover:shadow-violet-500/50",
      secondary: "bg-gradient-to-r from-pink-600 to-pink-700 text-white hover:shadow-lg hover:shadow-pink-500/50",
      outline: "border-2 border-violet-600 text-violet-600 hover:bg-violet-600/10",
      ghost: "text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-slate-800",
    };

    const sizes = {
      sm: "px-3 py-1.5 text-sm",
      md: "px-4 py-2.5 text-base",
      lg: "px-6 py-3 text-lg",
    };

    return (
      <button
        ref={ref}
        className={cn(baseStyles, variants[variant], sizes[size], className)}
        disabled={disabled || isLoading}
        {...props}
      >
        <div className="flex items-center justify-center gap-2">
          {isLoading && <div className="h-4 w-4 animate-spin rounded-full border-2 border-current border-r-transparent" />}
          {children}
        </div>
      </button>
    );
  }
);

Button.displayName = "Button";
