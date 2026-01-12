"use client";

import { useEffect, useState } from "react";
import { TrendingUp } from "lucide-react";

interface RewardsTimerProps {
  stakedTokenIds: number[];
  totalRewards: bigint;
  earningsPerSecond?: number;
  className?: string;
}

/**
 * Component to display real-time reward calculation with live updates
 */
export function RewardsTimer({
  stakedTokenIds,
  totalRewards,
  earningsPerSecond = 0.01,
  className = "",
}: RewardsTimerProps) {
  const [displayRewards, setDisplayRewards] = useState(
    (Number(totalRewards) / 1e18).toFixed(4)
  );
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      // Update elapsed seconds
      setElapsedSeconds((prev) => prev + 1);

      // Calculate total rewards including base + earned since last claim
      const baseRewards = Number(totalRewards) / 1e18;
      const nftCount = stakedTokenIds.length;
      const earnedSinceBase = nftCount * earningsPerSecond * elapsedSeconds;
      const total = baseRewards + earnedSinceBase;

      setDisplayRewards(total.toFixed(4));
    }, 1000); // Update every second

    return () => clearInterval(interval);
  }, [stakedTokenIds.length, totalRewards, earningsPerSecond, elapsedSeconds]);

  const dailyEarnings =
    stakedTokenIds.length * earningsPerSecond * 86400; // seconds per day

  return (
    <div className={`space-y-3 ${className}`}>
      {/* Main Rewards Display */}
      <div className="rounded-lg bg-gradient-to-br from-green-900/30 to-emerald-900/30 border border-green-700/50 p-4">
        <div className="flex items-baseline gap-2">
          <span className="text-4xl font-bold text-green-400">
            {displayRewards}
          </span>
          <span className="text-sm text-green-300">tokens</span>
        </div>
        <p className="mt-1 text-xs text-green-200/70">Pending Rewards</p>
      </div>

      {/* Earnings Info */}
      <div className="grid grid-cols-2 gap-2">
        <div className="rounded bg-slate-800/50 p-2">
          <p className="text-xs text-gray-400">Rate</p>
          <p className="mt-1 text-sm font-semibold text-violet-400">
            {earningsPerSecond} / sec
          </p>
        </div>
        <div className="rounded bg-slate-800/50 p-2">
          <p className="text-xs text-gray-400">Daily</p>
          <p className="mt-1 text-sm font-semibold text-violet-400">
            ~{dailyEarnings.toFixed(2)}
          </p>
        </div>
      </div>

      {/* Active NFTs */}
      <div className="rounded bg-slate-800/50 p-2">
        <p className="text-xs text-gray-400">Staked</p>
        <div className="mt-1 flex items-center gap-1">
          <TrendingUp className="h-4 w-4 text-green-400" />
          <p className="text-sm font-semibold text-green-400">
            {stakedTokenIds.length} NFT{stakedTokenIds.length !== 1 ? "s" : ""}
          </p>
        </div>
      </div>
    </div>
  );
}

/**
 * Simpler inline display of just the number
 */
export function RewardDisplay({ rewards }: { rewards: bigint }) {
  const [displayValue, setDisplayValue] = useState(
    (Number(rewards) / 1e18).toFixed(4)
  );

  useEffect(() => {
    const interval = setInterval(() => {
      const baseValue = Number(rewards) / 1e18;
      const animated = baseValue + Math.random() * 0.0001;
      setDisplayValue(animated.toFixed(4));
    }, 1000);

    return () => clearInterval(interval);
  }, [rewards]);

  return (
    <div className="font-mono text-2xl font-bold text-green-400">
      {displayValue}
      <span className="text-sm text-gray-400 ml-1">tokens</span>
    </div>
  );
}
