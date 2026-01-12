"use client";

import { useAccount } from "wagmi";
import { motion } from "framer-motion";
import { writeContract, waitForTransactionReceipt, readContract } from "@wagmi/core";
import { useQuery } from "@tanstack/react-query";
import { Lock, TrendingUp, Clock, DollarSign } from "lucide-react";
import Image from "next/image";
import { toast } from "sonner";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { NFT_STAKING_ABI } from "@/lib/abi/NFTStakingABI";
import { config } from "@/lib/reown";
import { useAppStore } from "@/lib/store";
import { env } from "@/lib/env";
import { formatUnits } from "viem";

const NFT_STAKING_ADDRESS = env
  .NEXT_PUBLIC_NFT_STAKING_ADDRESS_SEPOLIA as `0x${string}`;

const MOCK_NFT_ADDRESS = env
  .NEXT_PUBLIC_MOCK_NFT_ADDRESS_SEPOLIA as `0x${string}`;

interface StakedNFT {
  tokenId: number;
  stakedAt: number;
  pendingRewards: bigint;
  name: string;
  image: string;
}

/**
 * Component to display user's staked NFTs and their rewards
 */
export function StakedNFTs() {
  const { address, isConnected } = useAccount();
  const addActivityLog = useAppStore((state) => state.addActivityLog);
  const [isClaiming, setIsClaiming] = React.useState(false);

  // Fetch staked token IDs
  const { data: stakedTokenIds, isLoading: loadingTokenIds, refetch: refetchStaked } = useQuery({
    queryKey: ["stakedTokenIds", address],
    queryFn: async () => {
      if (!address) return [];

      try {
        const result = await readContract(config, {
          address: NFT_STAKING_ADDRESS,
          abi: NFT_STAKING_ABI,
          functionName: "getStakedTokens",
          args: [address, MOCK_NFT_ADDRESS],
        });

        return ((result as any) || []).map((id: bigint) => Number(id));
      } catch (error) {
        console.error("Error fetching staked tokens:", error);
        return [];
      }
    },
    enabled: isConnected && !!address,
    refetchInterval: 5000, // Refetch every 5 seconds
  });

  // Fetch pending rewards
  const { data: totalRewards, isLoading: loadingRewards, refetch: refetchRewards } = useQuery({
    queryKey: ["pendingRewards", address],
    queryFn: async () => {
      if (!address) return 0n;

      try {
        const result = await readContract(config, {
          address: NFT_STAKING_ADDRESS,
          abi: NFT_STAKING_ABI,
          functionName: "getPendingRewards",
          args: [address],
        });

        return result as bigint;
      } catch (error) {
        console.error("Error fetching rewards:", error);
        return 0n;
      }
    },
    enabled: isConnected && !!address,
    refetchInterval: 1000, // Refetch every second for live updates
  });

  // Format reward display
  const formattedRewards = totalRewards
    ? formatUnits(totalRewards as bigint, 18)
    : "0.0000";

  // Calculate staking duration
  const formatDuration = (startTime: number) => {
    const duration = Math.floor((Date.now() / 1000 - startTime) / 60); // in minutes
    if (duration < 60) return `${duration}m`;
    const hours = Math.floor(duration / 60);
    if (hours < 24) return `${hours}h`;
    const days = Math.floor(hours / 24);
    return `${days}d`;
  };

  // Calculate estimated earnings per NFT
  const earningsPerSecond = 0.01; // 0.01 tokens/sec
  const estimatedDailyEarnings =
    (stakedTokenIds?.length || 0) * earningsPerSecond * 86400;

  const handleClaimRewards = async () => {
    if (!address) {
      toast.error("Please connect your wallet");
      return;
    }

    if (Number(totalRewards) === 0) {
      toast.error("No rewards to claim");
      return;
    }

    setIsClaiming(true);
    const logId = Math.random().toString();

    try {
      addActivityLog({
        id: logId,
        action: `Claiming rewards`,
        timestamp: Math.floor(Date.now() / 1000),
        status: "pending",
      });

      // Call claimRewards directly on contract
      const hash = await writeContract(config, {
        address: NFT_STAKING_ADDRESS,
        abi: NFT_STAKING_ABI,
        functionName: "claimRewards",
        args: [],
      });

      addActivityLog({
        id: logId,
        action: `Claiming rewards`,
        timestamp: Math.floor(Date.now() / 1000),
        status: "pending",
        details: hash,
      });

      // Wait for confirmation
      const receipt = await waitForTransactionReceipt(config, { hash });

      if (receipt?.status === "success") {
        // Refetch rewards after successful claim
        await refetchRewards();
        
        addActivityLog({
          id: logId,
          action: `Claimed rewards`,
          timestamp: Math.floor(Date.now() / 1000),
          status: "success",
          details: hash,
        });

        toast.success(`Claimed ${parseFloat(formattedRewards).toFixed(2)} tokens! 🎉`);
      }
    } catch (error) {
      console.error("Claim error:", error);
      const errorMsg =
        error instanceof Error ? error.message : "Failed to claim rewards";

      addActivityLog({
        id: logId,
        action: "Failed to claim rewards",
        timestamp: Math.floor(Date.now() / 1000),
        status: "error",
        details: errorMsg,
      });

      toast.error("Claim failed", {
        description: errorMsg.slice(0, 100),
      });
    } finally {
      setIsClaiming(false);
    }
  };

  // Return null if wallet is not connected to prevent errors
  if (!isConnected || !address) {
    return null;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-4"
    >
      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="border-violet-200 bg-gradient-to-br from-violet-50 to-transparent dark:border-violet-900/30 dark:from-violet-900/20">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                NFTs Staked
              </p>
              <p className="mt-2 text-3xl font-bold text-violet-600 dark:text-violet-400">
                {loadingTokenIds ? "..." : stakedTokenIds?.length || 0}
              </p>
            </div>
            <Lock className="h-8 w-8 text-violet-400 opacity-50" />
          </div>
        </Card>

        <Card className="border-green-200 bg-gradient-to-br from-green-50 to-transparent dark:border-green-900/30 dark:from-green-900/20">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Pending Rewards
              </p>
              <p className="mt-2 text-3xl font-bold text-green-600 dark:text-green-400">
                {loadingRewards ? "..." : parseFloat(formattedRewards).toFixed(2)}
              </p>
              <p className="mt-1 text-xs text-gray-500">tokens</p>
            </div>
            <TrendingUp className="h-8 w-8 text-green-400 opacity-50" />
          </div>
        </Card>

        <Card className="border-blue-200 bg-gradient-to-br from-blue-50 to-transparent dark:border-blue-900/30 dark:from-blue-900/20">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Daily Earnings
              </p>
              <p className="mt-2 text-3xl font-bold text-blue-600 dark:text-blue-400">
                {loadingTokenIds ? "..." : estimatedDailyEarnings.toFixed(2)}
              </p>
              <p className="mt-1 text-xs text-gray-500">tokens/day</p>
            </div>
            <DollarSign className="h-8 w-8 text-blue-400 opacity-50" />
          </div>
        </Card>
      </div>

      {/* Staked NFTs List */}
      {stakedTokenIds && stakedTokenIds.length > 0 ? (
        <Card variant="glass">
          <div className="space-y-4">
            <div className="border-b border-gray-700/50 pb-4">
              <h3 className="text-lg font-semibold text-white">
                Your Staked NFTs
              </h3>
              <p className="mt-1 text-sm text-gray-400">
                {stakedTokenIds.length} NFT{stakedTokenIds.length !== 1 ? "s" : ""}{" "}
                earning rewards
              </p>
            </div>

            <div className="space-y-3">
              {(stakedTokenIds || []).map((tokenId: number, idx: number) => (
                <motion.div
                  key={tokenId}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.1 }}
                  className="flex items-center justify-between rounded-lg border border-gray-700/30 bg-gray-800/50 p-4 hover:border-violet-500/50 transition-colors"
                >
                  <div className="flex items-center gap-4 flex-1">
                    {/* NFT Preview */}
                    <div className="h-16 w-16 flex-shrink-0 rounded-lg overflow-hidden bg-gradient-to-br from-violet-500 to-pink-500">
                      <Image
                        src={`https://api.dicebear.com/7.x/pixel-art/svg?seed=nft${tokenId}`}
                        alt={`NFT #${tokenId}`}
                        width={64}
                        height={64}
                        className="h-full w-full object-cover"
                      />
                    </div>

                    {/* NFT Info */}
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <p className="font-semibold text-white">NFT #{tokenId}</p>
                        <Badge variant="success" className="text-xs">
                          Staking
                        </Badge>
                      </div>

                      <div className="mt-2 grid grid-cols-2 gap-3 text-xs">
                        <div className="flex items-center gap-1 text-gray-400">
                          <Clock className="h-3 w-3" />
                          <span>
                            Staked: {formatDuration(Math.floor(Date.now() / 1000))}
                          </span>
                        </div>
                        <div className="flex items-center gap-1 text-gray-400">
                          <TrendingUp className="h-3 w-3" />
                          <span>Earning: 0.01 tokens/sec</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Estimated Rewards for this NFT */}
                  <div className="text-right">
                    <p className="text-sm text-gray-400">Est. Earned</p>
                    <p className="mt-1 text-lg font-bold text-green-400">
                      ~
                      {(
                        (Number(totalRewards) / 1e18 /
                          (stakedTokenIds.length || 1)) *
                        1000
                      ).toFixed(3)}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Claim All Button */}
            <div className="pt-4 border-t border-gray-700/50">
              <Button
                onClick={handleClaimRewards}
                disabled={isClaiming || loadingRewards || Number(totalRewards) === 0}
                isLoading={isClaiming}
                variant="primary"
                className="w-full"
              >
                <TrendingUp className="h-4 w-4" />
                Claim All Rewards ({parseFloat(formattedRewards).toFixed(2)} tokens)
              </Button>
              <p className="mt-2 text-xs text-gray-500 text-center">
                Claiming will receive your earned tokens and reset earnings timer
              </p>
            </div>
          </div>
        </Card>
      ) : (
        <Card className="border-2 border-dashed border-gray-400 bg-gray-50 dark:border-gray-700 dark:bg-gray-900/30">
          <div className="py-12 text-center">
            <Lock className="h-12 w-12 mx-auto text-gray-400 opacity-30 mb-3" />
            <p className="text-gray-600 dark:text-gray-400">
              {loadingTokenIds ? "Loading staked NFTs..." : "No staked NFTs yet"}
            </p>
            <p className="text-sm text-gray-500 dark:text-gray-500 mt-1">
              Stake your NFTs to start earning rewards!
            </p>
          </div>
        </Card>
      )}

      {/* Reward Rate Info */}
      <Card className="border-blue-200 bg-blue-50 dark:border-blue-900/30 dark:bg-blue-900/20">
        <div className="flex gap-3">
          <TrendingUp className="h-5 w-5 flex-shrink-0 text-blue-600 dark:text-blue-400 mt-0.5" />
          <div className="text-sm text-blue-900 dark:text-blue-200">
            <p className="font-semibold">Reward Rate: 0.01 tokens per second</p>
            <p className="mt-1 text-xs opacity-75">
              Each staked NFT earns continuously. Claim anytime to receive your
              rewards.
            </p>
          </div>
        </div>
      </Card>
    </motion.div>
  );
}

// Add React import for useState
import React from "react";
