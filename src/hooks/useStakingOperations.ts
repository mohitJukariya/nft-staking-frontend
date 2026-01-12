"use client";

import { useCallback, useState } from "react";
import { toast } from "sonner";
import { stakingService } from "@/services/stakingService";
import { useAppStore } from "@/lib/store";
import type { ChainType } from "@/types";

export function useStakingOperations() {
  const [isLoading, setIsLoading] = useState(false);
  const addActivityLog = useAppStore((state) => state.addActivityLog);

  const logActivity = useCallback(
    (action: string, status: "pending" | "success" | "error", details?: string) => {
      addActivityLog({
        id: Math.random().toString(),
        action,
        timestamp: Math.floor(Date.now() / 1000),
        status,
        details,
      });
    },
    [addActivityLog]
  );

  const claimRewards = useCallback(
    async (address: string, chainType: ChainType, txHash: string) => {
      setIsLoading(true);
      try {
        logActivity("Claiming rewards", "pending", txHash);

        if (chainType === "evm") {
          await stakingService.claimRewardsEVM(address, txHash);
        } else {
          await stakingService.claimRewardsSolana(address, txHash);
        }

        logActivity("Rewards claimed", "success", txHash);
        toast.success("Rewards claimed successfully!");
      } catch (error) {
        console.error("Claim error:", error);
        logActivity("Claim failed", "error");
        toast.error("Failed to claim rewards");
      } finally {
        setIsLoading(false);
      }
    },
    [logActivity]
  );

  return {
    isLoading,
    claimRewards,
    logActivity,
  };
}
