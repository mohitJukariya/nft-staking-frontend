"use client";

import { useAppKitAccount } from "@reown/appkit/react";
import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import type { StakingInfo } from "@/types";

export function useStakingInfo() {
  const { address, isConnected } = useAppKitAccount();

  return useQuery({
    queryKey: ["stakingInfo", address],
    queryFn: async () => {
      if (!address) return null;
      const response = await axios.get<StakingInfo>(
        `${process.env.NEXT_PUBLIC_API_BASE_URL}/staking/info`,
        {
          params: { address },
        }
      );
      return response.data;
    },
    enabled: isConnected && !!address,
    refetchInterval: 5000,
  });
}

export function useNFTs() {
  const { address, isConnected } = useAppKitAccount();

  return useQuery({
    queryKey: ["nfts", address],
    queryFn: async () => {
      if (!address) return [];
      const response = await axios.get(
        `${process.env.NEXT_PUBLIC_API_BASE_URL}/nfts`,
        {
          params: { address },
        }
      );
      return response.data;
    },
    enabled: isConnected && !!address,
    refetchInterval: 10000,
  });
}

export function useTransactionHistory() {
  const { address, isConnected } = useAppKitAccount();

  return useQuery({
    queryKey: ["transactions", address],
    queryFn: async () => {
      if (!address) return [];
      const response = await axios.get(
        `${process.env.NEXT_PUBLIC_API_BASE_URL}/transactions`,
        {
          params: { address },
        }
      );
      return response.data;
    },
    enabled: isConnected && !!address,
    refetchInterval: 5000,
  });
}
