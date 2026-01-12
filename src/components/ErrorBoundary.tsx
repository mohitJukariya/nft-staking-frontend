"use client";

import { useState, useEffect, ReactNode } from "react";
import { motion } from "framer-motion";
import { AlertCircle, RefreshCw } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

interface ErrorBoundaryProps {
  children: ReactNode;
  fallback?: ReactNode;
}

/**
 * Error boundary that catches client-side errors and displays a user-friendly UI
 * Also listens for unhandled promise rejections
 */
export function ErrorBoundary({ children, fallback }: ErrorBoundaryProps) {
  const [error, setError] = useState<Error | null>(null);
  const [isRecovering, setIsRecovering] = useState(false);

  useEffect(() => {
    const handleError = (event: ErrorEvent) => {
      // Ignore non-critical extension-related errors
      const message = event.error?.message || String(event.error) || "";
      if (
        message.includes("chrome.runtime") ||
        message.includes("chrome.extension") ||
        message.includes("Could not establish connection") ||
        message.includes("Extension context invalidated")
      ) {
        console.debug("Extension error (suppressed):", message);
        event.preventDefault();
        return;
      }

      console.error("Uncaught error:", event.error);
      setError(event.error instanceof Error ? event.error : new Error(String(event.error)));
      event.preventDefault();
    };

    const handleUnhandledRejection = (event: PromiseRejectionEvent) => {
      // Ignore non-critical extension-related errors
      const message = String(event.reason) || "";
      if (
        message.includes("chrome.runtime") ||
        message.includes("chrome.extension") ||
        message.includes("Could not establish connection") ||
        message.includes("Extension context invalidated")
      ) {
        console.debug("Extension rejection (suppressed):", message);
        event.preventDefault();
        return;
      }

      console.error("Unhandled promise rejection:", event.reason);
      const error = event.reason instanceof Error ? event.reason : new Error(String(event.reason));
      setError(error);
      event.preventDefault();
    };

    window.addEventListener("error", handleError);
    window.addEventListener("unhandledrejection", handleUnhandledRejection);

    return () => {
      window.removeEventListener("error", handleError);
      window.removeEventListener("unhandledrejection", handleUnhandledRejection);
    };
  }, []);

  const handleReset = () => {
    setIsRecovering(true);
    setError(null);
    setTimeout(() => {
      setIsRecovering(false);
      window.location.reload();
    }, 500);
  };

  if (error) {
    return (
      fallback || (
        <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-md"
          >
            <Card variant="glass" className="border-red-500/30">
              <div className="flex gap-4 mb-4">
                <AlertCircle className="h-6 w-6 text-red-400 flex-shrink-0 mt-1" />
                <div className="flex-1">
                  <h2 className="text-xl font-bold text-white">Something went wrong</h2>
                  <p className="text-sm text-red-300 mt-1">
                    An unexpected error occurred while loading the application.
                  </p>
                </div>
              </div>

              <div className="bg-slate-800/50 rounded-lg p-3 mb-4 max-h-32 overflow-auto">
                <p className="text-xs text-gray-300 font-mono break-all">
                  {error.message}
                </p>
              </div>

              <div className="flex gap-2">
                <Button
                  onClick={handleReset}
                  disabled={isRecovering}
                  className="flex-1 gap-2"
                >
                  {isRecovering ? (
                    <>
                      <RefreshCw className="h-4 w-4 animate-spin" />
                      Reloading...
                    </>
                  ) : (
                    <>
                      <RefreshCw className="h-4 w-4" />
                      Reload Page
                    </>
                  )}
                </Button>
              </div>

              <p className="text-xs text-gray-500 mt-4 text-center">
                If the problem persists, try clearing your browser cache or check the console for details.
              </p>
            </Card>
          </motion.div>
        </div>
      )
    );
  }

  return <>{children}</>;
}
