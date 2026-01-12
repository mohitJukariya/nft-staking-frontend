"use client";

import { useEffect, useState } from "react";
import { useAccount } from "wagmi";
import { readContract } from "@wagmi/core";
import { motion } from "framer-motion";
import { TrendingUp, Lock, Unlock } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { config } from "@/lib/reown";
import { NFT_STAKING_ABI } from "@/lib/abi/NFTStakingABI";
import { useAppStore } from "@/lib/store";
import { env } from "@/lib/env";
import { formatUnits } from "viem";

const NFT_STAKING_ADDRESS = env.NEXT_PUBLIC_NFT_STAKING_ADDRESS_SEPOLIA as `0x${string}`;
const MOCK_NFT_ADDRESS = env.NEXT_PUBLIC_MOCK_NFT_ADDRESS_SEPOLIA as `0x${string}`;

export function StakingStats() {
  const { address } = useAccount();
  const chainType = useAppStore((state) => state.chainType);
  const [stats, setStats] = useState({
    totalStaked: 0,
    pendingRewards: "0",
    apy: 25.5, // Fixed APY based on 0.01 tokens/sec
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!address || chainType !== "evm") {
      setStats({ totalStaked: 0, pendingRewards: "0", apy: 25.5 });
      return;
    }

    const fetchStats = async () => {
      setLoading(true);
      try {
        // Fetch staked tokens for this user and NFT collection
        const stakedTokens = await readContract(config, {
          address: NFT_STAKING_ADDRESS,
          abi: NFT_STAKING_ABI,
          functionName: "getStakedTokens",
          args: [address, MOCK_NFT_ADDRESS],
        });

        // Fetch pending rewards
        const rewards = await readContract(config, {
          address: NFT_STAKING_ADDRESS,
          abi: NFT_STAKING_ABI,
          functionName: "getPendingRewards",
          args: [address],
        });

        const stakedCount = Array.isArray(stakedTokens) ? stakedTokens.length : 0;
        const rewardsFormatted = formatUnits(rewards as bigint, 18);

        setStats({
          totalStaked: stakedCount,
          pendingRewards: parseFloat(rewardsFormatted).toFixed(2),
          apy: 25.5, // 0.01 tokens/sec = ~25.5% APY based on 365 days
        });
      } catch (error) {
        console.warn("Failed to fetch staking stats from contract:", error);
        // On error, keep previous stats
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
    // Refetch every 15 seconds to keep data current
    const interval = setInterval(fetchStats, 15000);
    return () => clearInterval(interval);
  }, [address, chainType]);

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1 },
    },
  };

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 },
  };

  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="show"
      className="grid grid-cols-1 md:grid-cols-3 gap-6"
    >
      {/* Total Staked */}
      <motion.div variants={item}>
        <Card variant="glass" className="relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-violet-600/10 to-transparent" />
          <div className="relative z-10">
            <div className="flex items-center justify-between mb-4">
              <p className="text-gray-400 text-sm">Total Staked</p>
              <Lock className="h-5 w-5 text-violet-400" />
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-bold text-white">
                {loading ? "..." : stats.totalStaked}
              </span>
              <span className="text-gray-500">NFTs</span>
            </div>
            <Badge variant="info" className="mt-4">
              EVM - Sepolia
            </Badge>
          </div>
        </Card>
      </motion.div>

      {/* Pending Rewards */}
      <motion.div variants={item}>
        <Card variant="glass" className="relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-pink-600/10 to-transparent" />
          <div className="relative z-10">
            <div className="flex items-center justify-between mb-4">
              <p className="text-gray-400 text-sm">Pending Rewards</p>
              <TrendingUp className="h-5 w-5 text-pink-400" />
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-bold text-white">
                {loading ? "..." : stats.pendingRewards}
              </span>
              <span className="text-gray-500">tokens</span>
            </div>
            <p className="text-xs text-gray-500 mt-4">
              Claim anytime to collect rewards
            </p>
          </div>
        </Card>
      </motion.div>

      {/* APY */}
      <motion.div variants={item}>
        <Card variant="glass" className="relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-cyan-600/10 to-transparent" />
          <div className="relative z-10">
            <div className="flex items-center justify-between mb-4">
              <p className="text-gray-400 text-sm">Annual Yield</p>
              <Unlock className="h-5 w-5 text-cyan-400" />
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-bold text-white">
                {stats.apy}
              </span>
              <span className="text-gray-500">%</span>
            </div>
            <p className="text-xs text-gray-500 mt-4">
              0.01 tokens per second per NFT
            </p>
          </div>
        </Card>
      </motion.div>
    </motion.div>
  );
}
