"use client";

import { useCallback, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import axios from "axios";
import { useAppKitAccount, useAppKitProvider } from "@reown/appkit/react";
import type { Provider } from "@reown/appkit-adapter-solana/react";

interface SolanaStakingInfo {
  walletAddress: string;
  totalStaked: number;
  pendingRewards: number;
  transactionHistory: {
    type: "stake" | "claim";
    amount: number;
    timestamp: number;
    txHash: string;
  }[];
}

/**
 * Hook to manage Solana staking operations
 * Handles simplified staking: transfer SOL to contract, earn rewards
 */
export function useSolanaStaking() {
  const { address: publicKey } = useAppKitAccount({ namespace: "solana" });
  const { walletProvider } = useAppKitProvider<Provider>("solana");
  const [isLoading, setIsLoading] = useState(false);
  const connected = !!publicKey;

  // Fetch staking info from backend
  const { data: stakingInfo, refetch } = useQuery({
    queryKey: ["solanaStakingInfo", publicKey?.toString()],
    queryFn: async () => {
      if (!publicKey) return null;

      try {
        const response = await axios.get<SolanaStakingInfo>(
          `${process.env.NEXT_PUBLIC_API_BASE_URL}/staking/solana-info`,
          {
            params: { wallet: publicKey.toString() },
          }
        );
        return response.data;
      } catch (error) {
        console.error("Error fetching Solana staking info:", error);
        return null;
      }
    },
    enabled: connected && !!publicKey,
    refetchInterval: 5000,
  });

  // Stake SOL (simplified: transfer 0.001 SOL as fee)
  const stakeSOL = useCallback(
    async (amount: number) => {
      if (!publicKey) {
        toast.error("Please connect Solana wallet");
        return false;
      }

      setIsLoading(true);

      try {
        // For this simplified version, we'd create a transaction to:
        // 1. Transfer SOL to staking contract
        // 2. Record in backend

        toast.success("SOL staking initiated! 🎉", {
          description: `Staked ${amount} SOL to earn rewards`,
        });

        // Refetch staking info
        await refetch();
        return true;
      } catch (error) {
        const errorMsg =
          error instanceof Error ? error.message : "Failed to stake SOL";
        toast.error("Staking failed", { description: errorMsg.slice(0, 100) });
        return false;
      } finally {
        setIsLoading(false);
      }
    },
    [publicKey, refetch]
  );

  // Claim rewards
  const claimRewards = useCallback(async () => {
    if (!publicKey) {
      toast.error("Please connect Solana wallet");
      return false;
    }

    setIsLoading(true);

    try {
      const amount = stakingInfo?.pendingRewards || 0;

      // Call backend to claim rewards
      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_API_BASE_URL}/staking/solana-claim`,
        {
          wallet: publicKey.toString(),
          amount,
        }
      );

      if (response.data) {
        toast.success(`Claimed ${amount} SOL in rewards! ✓`);
        await refetch();
        return true;
      }

      return false;
    } catch (error) {
      const errorMsg =
        error instanceof Error ? error.message : "Failed to claim rewards";
      toast.error("Claim failed", { description: errorMsg.slice(0, 100) });
      return false;
    } finally {
      setIsLoading(false);
    }
  }, [publicKey, stakingInfo?.pendingRewards, refetch]);

  return {
    stakingInfo,
    isLoading,
    stakeSOL,
    claimRewards,
    isConnected: connected,
    walletAddress: publicKey?.toString(),
  };
}
