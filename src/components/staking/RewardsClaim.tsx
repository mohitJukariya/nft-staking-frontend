"use client";

import { useState, useEffect } from "react";
import { useAppKitAccount } from "@reown/appkit/react";
import { useAccount } from "wagmi";
import { writeContract, waitForTransactionReceipt, readContract } from "@wagmi/core";
import { motion } from "framer-motion";
import { Gift } from "lucide-react";
import { toast } from "sonner";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { config } from "@/lib/reown";
import { NFT_STAKING_ABI } from "@/lib/abi/NFTStakingABI";
import { useAppStore } from "@/lib/store";
import { env } from "@/lib/env";
import { formatUnits } from "viem";

const REWARD_TOKEN_ADDRESS = env.NEXT_PUBLIC_REWARD_TOKEN_ADDRESS_SEPOLIA as `0x${string}`;
const NFT_STAKING_ADDRESS = env.NEXT_PUBLIC_NFT_STAKING_ADDRESS_SEPOLIA as `0x${string}`;

/**
 * Rewards Claim Component
 * Displays pending rewards from contract and allows user to claim them
 * Reads directly from blockchain - no backend API required
 */
export function RewardsClaim() {
  const { address: evmAddress } = useAccount();
  const { address: solanaAddress } = useAppKitAccount({ namespace: "solana" });
  const chainType = useAppStore((state) => state.chainType);
  const addActivityLog = useAppStore((state) => state.addActivityLog);
  
  const [pendingRewards, setPendingRewards] = useState("0");
  const [isClaiming, setIsClaiming] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Fetch pending rewards directly from blockchain contract
  useEffect(() => {
    if (!evmAddress || chainType !== "evm") {
      setPendingRewards("0");
      return;
    }

    const fetchRewards = async () => {
      try {
        setIsLoading(true);
        // Read getPendingRewards from contract directly
        const result = await readContract(config, {
          address: NFT_STAKING_ADDRESS,
          abi: NFT_STAKING_ABI,
          functionName: "getPendingRewards",
          args: [evmAddress],
        });

        // Convert from wei to readable format (assuming 18 decimals)
        const rewards = formatUnits(result as bigint, 18);
        setPendingRewards(rewards);
      } catch (error) {
        console.warn("Failed to fetch rewards from contract:", error);
        // If contract read fails, show 0 but don't error
        setPendingRewards("0");
      } finally {
        setIsLoading(false);
      }
    };

    fetchRewards();
    // Refresh every 10 seconds to keep rewards calculation current
    const interval = setInterval(fetchRewards, 10000);
    return () => clearInterval(interval);
  }, [evmAddress, chainType]);

  const handleClaim = async () => {
    if (!evmAddress) {
      toast.error("Wallet not connected");
      return;
    }

    if (parseFloat(pendingRewards) === 0) {
      toast.error("No rewards to claim");
      return;
    }

    setIsClaiming(true);
    const logId = Math.random().toString();

    try {
      addActivityLog({
        id: logId,
        action: "Claiming Rewards",
        timestamp: Math.floor(Date.now() / 1000),
        status: "pending",
      });

      // Call claimRewards on contract
      const hash = await writeContract(config, {
        address: NFT_STAKING_ADDRESS,
        abi: NFT_STAKING_ABI,
        functionName: "claimRewards",
        args: [],
      });

      addActivityLog({
        id: logId,
        action: "Claiming Rewards",
        timestamp: Math.floor(Date.now() / 1000),
        status: "pending",
        details: hash,
      });

      // Wait for transaction receipt
      const receipt = await waitForTransactionReceipt(config, { hash });

      if (receipt?.status === "success") {
        // Immediately re-fetch rewards after successful claim
        const updatedRewards = await readContract(config, {
          address: NFT_STAKING_ADDRESS,
          abi: NFT_STAKING_ABI,
          functionName: "getPendingRewards",
          args: [evmAddress],
        });
        setPendingRewards(formatUnits(updatedRewards as bigint, 18));

        toast.success("Rewards claimed successfully! ✓");
        addActivityLog({
          id: logId,
          action: "Claimed Rewards",
          timestamp: Math.floor(Date.now() / 1000),
          status: "success",
          details: hash,
        });
      }
    } catch (error) {
      console.error("Claim error:", error);
      const errorMsg = error instanceof Error ? error.message : "Failed to claim rewards";
      toast.error("Claim failed", { description: errorMsg.slice(0, 100) });
      addActivityLog({
        id: logId,
        action: "Claiming Rewards",
        timestamp: Math.floor(Date.now() / 1000),
        status: "error",
        details: errorMsg,
      });
    } finally {
      setIsClaiming(false);
    }
  };

  if (chainType !== "evm" || !evmAddress) {
    return null;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <Card variant="glass" className="relative overflow-hidden border-2 border-pink-500/30">
        <div className="absolute inset-0 bg-gradient-to-br from-pink-600/20 via-transparent to-transparent" />
        <div className="relative z-10">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="h-12 w-12 rounded-lg bg-gradient-to-br from-pink-500 to-pink-600 flex items-center justify-center">
                <Gift className="h-6 w-6 text-white" />
              </div>
              <div>
                <p className="text-gray-400 text-sm">Ready to Claim</p>
                <p className="font-semibold text-white">Pending Rewards</p>
              </div>
            </div>
            <Badge variant="success" className="text-xs">
              EVM
            </Badge>
          </div>
          <div className="bg-slate-800/50 rounded-lg p-4 mb-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm mb-1">Amount</p>
                <p className="text-2xl font-bold text-white">
                  {isLoading ? "..." : parseFloat(pendingRewards).toFixed(2)}
                </p>
                <p className="text-xs text-gray-500 mt-1">Reward Tokens</p>
              </div>
            </div>
          </div>

          <Button
            variant="secondary"
            className="w-full"
            onClick={handleClaim}
            isLoading={isClaiming}
            disabled={isClaiming || isLoading || parseFloat(pendingRewards) === 0}
          >
            <Gift className="h-4 w-4" />
            Claim Rewards
          </Button>

          <p className="text-xs text-gray-500 mt-4 text-center">
            Rewards are calculated at 0.01 tokens/sec per staked NFT
          </p>
        </div>
      </Card>
    </motion.div>
  );
}
