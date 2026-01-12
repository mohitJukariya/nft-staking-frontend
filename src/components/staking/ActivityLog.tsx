"use client";

import { motion } from "framer-motion";
import { AlertCircle, Activity } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { useAppStore } from "@/lib/store";

/**
 * Activity Log Component
 * Displays all staking-related transactions from the Zustand store
 */
export function ActivityLog() {
  const activityLogs = useAppStore((state) => state.activityLogs);

  const getStatusColor = (status: string) => {
    switch (status) {
      case "success":
        return "success";
      case "pending":
        return "warning";
      case "error":
        return "error";
      default:
        return "info";
    }
  };

  const formatTime = (timestamp: number) => {
    const date = new Date(timestamp * 1000);
    return date.toLocaleString();
  };

  if (!activityLogs || activityLogs.length === 0) {
    return (
      <Card variant="glass">
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <AlertCircle className="h-8 w-8 text-gray-500 mb-3" />
          <p className="text-gray-400">No transactions yet</p>
          <p className="text-xs text-gray-500 mt-1">
            Your activity will appear here
          </p>
        </div>
      </Card>
    );
  }

  return (
    <Card variant="glass">
      <div className="flex items-center gap-2 mb-4 pb-4 border-b border-slate-700/50">
        <Activity className="h-5 w-5 text-violet-400" />
        <h3 className="text-lg font-semibold text-white">Activity Log</h3>
        <span className="ml-auto text-xs text-gray-400">
          {activityLogs.length} transactions
        </span>
      </div>

      <div className="space-y-2 max-h-96 overflow-y-auto">
        {activityLogs.map((log, index) => (
          <motion.div
            key={log.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.05 }}
            className="flex items-center justify-between p-3 rounded-lg bg-slate-800/50 hover:bg-slate-800 transition-colors"
          >
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-white truncate">
                {log.action}
              </p>
              <p className="text-xs text-gray-400">
                {formatTime(log.timestamp)}
              </p>
            </div>

            <div className="flex items-center gap-3 ml-4">
              <Badge variant={getStatusColor(log.status)}>
                {log.status === "pending" && "⏳"}
                {log.status === "success" && "✓"}
                {log.status === "error" && "✕"}
                {log.status.charAt(0).toUpperCase() + log.status.slice(1)}
              </Badge>
            </div>
          </motion.div>
        ))}
      </div>
    </Card>
  );
}
