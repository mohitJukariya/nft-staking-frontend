"use client";

import { motion } from "framer-motion";
import { TrendingUp, Users, Lock, Zap } from "lucide-react";
import { Card } from "@/components/ui/Card";

interface DashboardStatsProps {
  totalStaked: number;
  totalEarned: number;
  networkCount: number;
  activeUsers?: number;
  className?: string;
}

/**
 * Dashboard statistics component showing aggregate staking metrics
 */
export function DashboardStats({
  totalStaked,
  totalEarned,
  networkCount,
  activeUsers = 0,
  className = "",
}: DashboardStatsProps) {
  const stats = [
    {
      label: "Total Staked",
      value: totalStaked.toString(),
      unit: "NFTs",
      icon: Lock,
      color: "violet",
    },
    {
      label: "Total Earned",
      value: totalEarned.toFixed(4),
      unit: "tokens",
      icon: TrendingUp,
      color: "green",
    },
    {
      label: "Networks",
      value: networkCount.toString(),
      unit: "chains",
      icon: Zap,
      color: "cyan",
    },
    {
      label: "Active Users",
      value: activeUsers.toString(),
      unit: "users",
      icon: Users,
      color: "pink",
    },
  ];

  const colorMap = {
    violet: "from-violet-600 to-violet-700",
    green: "from-green-600 to-emerald-700",
    cyan: "from-cyan-600 to-blue-700",
    pink: "from-pink-600 to-rose-700",
  };

  const bgMap = {
    violet: "bg-violet-100 dark:bg-violet-900/30",
    green: "bg-green-100 dark:bg-green-900/30",
    cyan: "bg-cyan-100 dark:bg-cyan-900/30",
    pink: "bg-pink-100 dark:bg-pink-900/30",
  };

  const textMap = {
    violet: "text-violet-600 dark:text-violet-400",
    green: "text-green-600 dark:text-green-400",
    cyan: "text-cyan-600 dark:text-cyan-400",
    pink: "text-pink-600 dark:text-pink-400",
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 ${className}`}
    >
      {stats.map((stat, idx) => {
        const IconComponent = stat.icon;
        const bgColor =
          bgMap[stat.color as keyof typeof bgMap];
        const textColor =
          textMap[stat.color as keyof typeof textMap];
        const gradientColor =
          colorMap[stat.color as keyof typeof colorMap];

        return (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: idx * 0.1 }}
          >
            <Card className="overflow-hidden bg-white dark:bg-slate-900 border-gray-200 dark:border-slate-800">
              <div className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className={`p-3 rounded-lg ${bgColor}`}>
                    <IconComponent className={`h-6 w-6 ${textColor}`} />
                  </div>
                  <span className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">
                    {stat.unit}
                  </span>
                </div>

                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">
                    {stat.label}
                  </p>
                  <p className={`text-3xl font-bold bg-gradient-to-r ${gradientColor} bg-clip-text text-transparent`}>
                    {stat.value}
                  </p>
                </div>
              </div>

              {/* Small trend indicator */}
              <div className="h-1 bg-gradient-to-r from-transparent via-gray-200 to-transparent dark:via-gray-700" />
            </Card>
          </motion.div>
        );
      })}
    </motion.div>
  );
}

/**
 * Simple compact stats display
 */
export function CompactStats({ totalStaked, totalEarned }: { totalStaked: number; totalEarned: number }) {
  return (
    <div className="flex gap-4 flex-wrap">
      <div className="px-4 py-2 rounded-lg bg-slate-800/50 border border-slate-700/50">
        <p className="text-xs text-gray-400">Staked</p>
        <p className="text-lg font-bold text-violet-400">{totalStaked}</p>
      </div>
      <div className="px-4 py-2 rounded-lg bg-slate-800/50 border border-slate-700/50">
        <p className="text-xs text-gray-400">Earned</p>
        <p className="text-lg font-bold text-green-400">{totalEarned.toFixed(4)}</p>
      </div>
    </div>
  );
}
